/* =====================================================================
   HABIB'S · ANIMACIONES DE SCROLL (v4)
   1. Hero: parallax de la foto, deriva del titular, sello que gira.
   2. Cintas: loop que acelera con la velocidad del scroll (se pausan fuera de pantalla).
   3. Riel "Para esta noche": scroll vertical → recorrido horizontal (desktop).
   4. El clásico: capas que se encienden, sello de censura, precio.
   5. Carta: los platos entran en tandas.
   6. Tira de fotos: cruza la pantalla con el scroll.
   7. Reseñas: los números cuentan.
   8. Footer: el logotipo sube.
   Los "pin" son position: sticky en CSS; acá GSAP solo mide el progreso.
   Cada bloque corre en su propia tarea (HM.luego) para no trabar el hilo principal.
   ===================================================================== */
(function () {
  "use strict";
  var HM = window.HM;
  if (!HM || !HM.activo) return;
  var g = HM.gsap;
  var ST = HM.ST;

  function $(s, c) {
    return (c || document).querySelector(s);
  }
  function $$(s, c) {
    return Array.prototype.slice.call((c || document).querySelectorAll(s));
  }

  // ---------- 1. Hero ----------
  HM.luego(function () {
    // Se arma recién cuando termina la entrada en CSS (motion.css): si GSAP leyera los
    // elementos a mitad de esa animación, se quedaría con ese estado intermedio.
    var hero = $(".hero");
    function armarHero() {
      var tlHero = g.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
      });
      tlHero.fromTo(".hero__foto", { yPercent: 0, scale: 1 }, { yPercent: 9, scale: 1.08 }, 0);
      $$(".hero__titulo .renglon > span").forEach(function (linea, i) {
        tlHero.fromTo(linea, { xPercent: 0, y: 0 }, { xPercent: i % 2 ? 5 : -5, y: 0 }, 0);
      });
      if ($(".sello")) tlHero.fromTo(".sello", { rotation: -12, scale: 1 }, { rotation: 50, scale: 1 }, 0);
    }
    if (hero) {
      var enCurso = hero.getAnimations ? hero.getAnimations({ subtree: true }) : [];
      Promise.all(enCurso.map(function (a) { return a.finished.catch(function () {}); })).then(armarHero);
    }
  });

  // ---------- 2. Cintas ----------
  HM.luego(function () {
    var cintas = $$("[data-cinta]").map(function (m) {
      var dir = +m.getAttribute("data-cinta");
      var pista = $(".cinta__pista", m);
      if (!pista || !pista.children.length) return null;
      // se duplica para que el loop no tenga cortes; la copia es decorativa
      var copia = pista.innerHTML;
      pista.insertAdjacentHTML("beforeend", copia);
      Array.prototype.forEach.call(pista.children, function (el, i, todos) {
        if (i >= todos.length / 2) el.setAttribute("aria-hidden", "true");
      });
      g.set(pista, { xPercent: dir > 0 ? -50 : 0 });
      var tw = g.to(pista, { xPercent: dir > 0 ? 0 : -50, duration: dir > 0 ? 46 : 30, ease: "none", repeat: -1, paused: true });
      ST.create({
        trigger: m,
        start: "top bottom",
        end: "bottom top",
        onToggle: function (s) {
          if (s.isActive) tw.play();
          else tw.pause();
        }
      });
      return { tw: tw, skew: g.quickTo(pista, "skewX", { duration: 0.4, ease: "power3.out" }), zona: m };
    }).filter(Boolean);

    if (cintas.length) {
      var suave = 0;
      var rastreo = HM.lenis ? null : ST.create({ start: 0, end: "max" });
      g.ticker.add(function () {
        if (cintas[0].tw.paused() && cintas[cintas.length - 1].tw.paused()) return; // fuera de pantalla: nada que hacer
        var v = rastreo ? rastreo.getVelocity() / 60 : HM.velocidad();
        suave += (v - suave) * 0.12;
        var fuerza = Math.min(Math.abs(suave) / 8, 5);
        var signo = suave < 0 ? -1 : 1;
        cintas.forEach(function (c) {
          c.tw.timeScale(1 + fuerza * 1.4);
          c.skew(-signo * Math.min(fuerza * 2.2, 9));
        });
      });
    }
  });

  // ---------- 3. Riel "Para esta noche" (solo desktop con mouse) ----------
  HM.luego(function () {
    var noche = $(".noche");
    var riel = $(".riel", noche);
    if (noche && riel && riel.children.length) {
      var mm = g.matchMedia();
      mm.add("(min-width: 900px) and (hover: hover) and (pointer: fine)", function () {
        noche.classList.add("is-scrub");
        riel.scrollLeft = 0;
        function recorrido() {
          return Math.max(0, riel.scrollWidth - document.documentElement.clientWidth);
        }
        function medir() {
          noche.style.setProperty("--recorrido", recorrido() + "px");
        }
        medir();
        ST.addEventListener("refreshInit", medir);
        var tw = g.to(riel, {
          x: function () {
            return -recorrido();
          },
          ease: "none",
          scrollTrigger: { trigger: noche, start: "top top", end: "bottom bottom", scrub: 0.5, invalidateOnRefresh: true }
        });
        // Teclado: al enfocar un panel que quedó fuera de pantalla, el scroll lo trae
        function alFoco(e) {
          var p = e.target.closest(".panel");
          var st = tw.scrollTrigger;
          if (!p || !st) return;
          var r = p.getBoundingClientRect();
          var fijo = noche.getBoundingClientRect();
          var fijado = fijo.top <= 1 && fijo.bottom >= window.innerHeight - 1;
          if (fijado && r.left >= 0 && r.right <= window.innerWidth) return; // ya se ve entero
          var total = recorrido() || 1;
          var y = st.start + (st.end - st.start) * Math.min(1, Math.max(0, p.offsetLeft - 56) / total);
          y = Math.min(y, st.end - 2); // sin pasarse del tramo fijado
          // Un instante después: el navegador ya hizo su propio scroll hacia el elemento enfocado
          setTimeout(function () {
            window.scrollTo(0, y); // scroll nativo: Lenis se sincroniza solo
          }, 60);
        }
        riel.addEventListener("focusin", alFoco);
        return function () {
          ST.removeEventListener("refreshInit", medir);
          riel.removeEventListener("focusin", alFoco);
          noche.classList.remove("is-scrub");
          noche.style.removeProperty("--recorrido");
          g.set(riel, { clearProps: "transform" });
        };
      });
    }
  });

  // ---------- 4. El clásico ----------
  HM.luego(function () {
    var clasico = $(".clasico");
    if (clasico) {
      var fotoClasico = $(".clasico__foto img", clasico);
      if (fotoClasico) {
        g.fromTo(fotoClasico, { scale: 1.22 }, { scale: 1, ease: "none", scrollTrigger: { trigger: clasico, start: "top bottom", end: "bottom bottom", scrub: true } });
      }
      // Se atenúa solo el texto grande; el número chico queda siempre a pleno contraste
      $$(".capa", clasico).forEach(function (capa) {
        g.fromTo(
          $(".capa__t", capa) || capa,
          { opacity: 0.6, x: 18 },
          { opacity: 1, x: 0, ease: "none", scrollTrigger: { trigger: capa, start: "top 88%", end: "top 62%", scrub: true } }
        );
      });
      var censura = $(".censura", clasico);
      if (censura && HM.debajoDelPliegue(censura)) {
        g.fromTo(
          censura,
          { scale: 2.4, opacity: 0, rotation: 9 },
          { scale: 1, opacity: 1, rotation: -2, duration: 0.5, delay: 0.45, ease: "back.out(1.6)", scrollTrigger: { trigger: censura, start: "top 88%", once: true } }
        );
      }
      var selloFav = $(".clasico__sello", clasico);
      if (selloFav) {
        g.fromTo(selloFav, { scale: 1.5, opacity: 0, rotation: 6 }, { scale: 1, opacity: 1, rotation: -4, duration: 0.4, ease: "expo.out", scrollTrigger: { trigger: clasico, start: "top 45%", once: true } });
      }
      var precio = $(".clasico__precio", clasico);
      if (precio && HM.debajoDelPliegue(precio)) {
        g.fromTo(
          precio,
          { scale: 1.4, opacity: 0, transformOrigin: "0% 60%" },
          { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(1.6)", scrollTrigger: { trigger: precio, start: "top 88%", once: true } }
        );
      }
    }
  });

  // ---------- 5. Carta: los platos entran en tandas ----------
  HM.luego(function () {
    var platos = $$(".plato").filter(HM.debajoDelPliegue);
    var tandas = [];
    if (platos.length) {
      g.set(platos, { opacity: 0, y: 36 });
      tandas = ST.batch(platos, {
        start: "top 94%",
        once: true,
        onEnter: function (lote) {
          g.to(lote, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, overwrite: true, clearProps: "transform,opacity" });
        }
      });
    }
    // Al filtrar, la carta cambia de alto: se sueltan las tandas y todo queda visible
    document.addEventListener("habibs:filtro", function () {
      tandas.forEach(function (t) {
        t.kill();
      });
      tandas = [];
      g.killTweensOf(platos);
      g.set(platos, { clearProps: "transform,opacity" });
    });
  });

  // ---------- 6. Tira de fotos ----------
  HM.luego(function () {
    var tira = $(".tira");
    var pista = $(".tira__pista", tira);
    if (tira && pista && pista.children.length) {
      tira.classList.add("is-scrub");
      pista.scrollLeft = 0;
      g.fromTo(
        pista,
        { x: function () { return window.innerWidth * 0.12; } },
        {
          x: function () {
            return -Math.max(0, pista.scrollWidth - document.documentElement.clientWidth) - window.innerWidth * 0.04;
          },
          ease: "none",
          scrollTrigger: { trigger: tira, start: "top bottom", end: "bottom top", scrub: 0.4, invalidateOnRefresh: true }
        }
      );
    }
  });

  // ---------- 7. Reseñas: los números cuentan hasta el valor real ----------
  HM.luego(function () {
    $$(".resenas [data-contar]").forEach(function (el) {
      var texto = el.textContent.trim();
      var final = parseFloat(texto.replace(/\./g, "").replace(",", "."));
      if (!isFinite(final) || !HM.debajoDelPliegue(el)) return;
      var decimales = (texto.split(",")[1] || "").length;
      var n = { v: 0 };
      function pintar() {
        var s = n.v.toFixed(decimales).replace(".", ",");
        el.textContent = decimales ? s : s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
      }
      g.to(n, {
        v: final,
        duration: 1.4,
        ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
        onStart: pintar,
        onUpdate: pintar,
        onComplete: function () {
          el.textContent = texto; // el valor exacto de menu-data.js
        }
      });
    });
  });

  // ---------- 8. Footer: el logotipo sube ----------
  HM.luego(function () {
    var marca = $(".pie__marca span");
    if (marca) {
      g.fromTo(marca, { yPercent: 70 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".pie", start: "top bottom", end: "bottom bottom", scrub: true } });
    }
  });

  HM.luego(function () {
    ST.refresh();
  });
})();
