/* =====================================================================
   HABIB'S · NÚCLEO DE ANIMACIÓN (v4)
   - Decide si hay movimiento (prefers-reduced-motion lo apaga TODO).
   - Registra ScrollTrigger, crea Lenis (solo si index.html lo cargó:
     mouse o trackpad) y expone window.HM para scroll.js y cart.js.
   - Revelados genéricos: títulos con máscara, bloques, fotos que se destapan.
   Reglas: solo transform, opacity y clip-path; nada entra dos veces;
   nada que ya esté en pantalla se oculta.
   ===================================================================== */
(function () {
  "use strict";

  var raiz = document.documentElement;
  var mqReducido = window.matchMedia("(prefers-reduced-motion: reduce)");
  var g = window.gsap;
  var ST = window.ScrollTrigger;

  // Sin GSAP o con movimiento reducido: todo queda estático y visible
  if (mqReducido.matches || !g || !ST) {
    raiz.classList.remove("motion");
    window.HM = { activo: false };
    return;
  }

  g.registerPlugin(ST);
  ST.config({ ignoreMobileResize: true }); // la barra del navegador móvil no recalcula todo
  g.defaults({ ease: "power3.out", duration: 0.9 });
  raiz.classList.add("con-gsap");

  function $$(s, c) {
    return Array.prototype.slice.call((c || document).querySelectorAll(s));
  }

  // ---------- Lenis (scroll suave) sincronizado con ScrollTrigger ----------
  var lenis = null;
  var velocidad = 0; // la usan las cintas
  if (window.Lenis) {
    lenis = new window.Lenis({
      duration: 1.05,
      easing: function (t) {
        return Math.min(1, 1.001 - Math.pow(2, -10 * t));
      },
      smoothWheel: true,
      syncTouch: false
    });
    lenis.on("scroll", function (e) {
      velocidad = e.velocity || 0;
      ST.update();
    });
    g.ticker.add(function (t) {
      lenis.raf(t * 1000);
    });
    g.ticker.lagSmoothing(0);
    raiz.classList.add("con-lenis");

    // La hoja del pedido bloquea el scroll de fondo
    document.addEventListener("habibs:hoja", function (e) {
      if (e.detail && e.detail.abierta) lenis.stop();
      else lenis.start();
    });
  }

  // ---------- Anclas internas: salto suave (Lenis si está, scrollTo si no) ----------
  // El CSS apaga scroll-behavior: smooth cuando hay GSAP (ver motion.css).
  document.addEventListener("click", function (e) {
    var a = e.target.closest('a[href^="#"]');
    if (!a) return;
    var id = a.getAttribute("href");
    if (id.length < 2) return;
    var destino = document.querySelector(id);
    if (!destino) return;
    e.preventDefault();
    function enfocar() {
      // Accesibilidad: el foco acompaña al salto (link "Saltar al menú", nav)
      if (!destino.hasAttribute("tabindex")) destino.setAttribute("tabindex", "-1");
      destino.focus({ preventScroll: true });
    }
    if (lenis) {
      lenis.scrollTo(destino, { offset: 0, duration: 1.1, onComplete: enfocar });
    } else {
      window.scrollTo({ top: destino.getBoundingClientRect().top + window.pageYOffset, behavior: "smooth" });
      setTimeout(enfocar, 700);
    }
    if (history.replaceState) history.replaceState(null, "", id);
  });

  // Si el usuario activa "reducir movimiento" con la página abierta, se recarga estática
  if (mqReducido.addEventListener) {
    mqReducido.addEventListener("change", function () {
      location.reload();
    });
  }

  // ---------- Cola de tareas ----------
  // Cada bloque de animación se prepara en una tarea propia: ninguna pasa de unos
  // milisegundos y el celular sigue respondiendo al toque mientras tanto.
  var cola = [];
  var corriendo = false;
  function siguiente() {
    var f = cola.shift();
    if (!f) {
      corriendo = false;
      return;
    }
    try {
      f();
    } catch (e) {
      if (window.console) console.error(e);
    }
    setTimeout(siguiente, 0);
  }
  function luego(f) {
    cola.push(f);
    if (!corriendo) {
      corriendo = true;
      setTimeout(siguiente, 0);
    }
  }

  function debajoDelPliegue(el) {
    return el.getBoundingClientRect().top > window.innerHeight * 0.95;
  }

  // ---------- Títulos: suben desde una máscara ----------
  luego(function () {
    $$(".titulo, .franja__titulo, .servicio__titulo, .local__nombre, .contacto__tel, .clasico__titulo").forEach(function (el) {
      if (!debajoDelPliegue(el)) return;
      var interior = document.createElement("span");
      while (el.firstChild) interior.appendChild(el.firstChild);
      var mascara = document.createElement("span");
      mascara.className = "mascara";
      mascara.appendChild(interior);
      el.appendChild(mascara);
      g.fromTo(
        interior,
        { yPercent: 108 },
        { yPercent: 0, duration: 1, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } }
      );
    });
  });

  // ---------- Bloques: suben y aparecen ----------
  luego(function () {
    $$(".revelar").forEach(function (el) {
      if (!debajoDelPliegue(el)) return;
      g.fromTo(
        el,
        { y: 48, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, scrollTrigger: { trigger: el, start: "top 90%", once: true } }
      );
    });
  });

  // ---------- Fotos: se destapan de abajo hacia arriba y después hacen parallax ----------
  luego(function () {
    $$(".destapar").forEach(function (caja) {
      var img = caja.querySelector("img");
      if (!img) return;
      if (debajoDelPliegue(caja)) {
        g.fromTo(
          caja,
          { clipPath: "inset(100% 0% 0% 0%)" },
          { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.out", clearProps: "clipPath", scrollTrigger: { trigger: caja, start: "top 85%", once: true } }
        );
      }
      g.fromTo(
        img,
        { yPercent: -7, scale: 1.16 },
        { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: caja, start: "top bottom", end: "bottom top", scrub: true } }
      );
    });
  });

  // ---------- Recalcular posiciones cuando cambia el alto de la página ----------
  var pendiente = null;
  function refrescar() {
    clearTimeout(pendiente);
    pendiente = setTimeout(function () {
      ST.refresh();
    }, 120);
  }
  window.addEventListener("load", refrescar);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(refrescar);
  document.addEventListener("habibs:filtro", refrescar); // filtrar la carta cambia su alto
  document.addEventListener("habibs:layout", refrescar); // abrir un mapa también

  window.HM = {
    activo: true,
    gsap: g,
    ST: ST,
    lenis: lenis,
    velocidad: function () {
      return velocidad;
    },
    debajoDelPliegue: debajoDelPliegue,
    luego: luego
  };
})();
