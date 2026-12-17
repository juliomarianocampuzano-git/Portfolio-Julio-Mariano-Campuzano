/* =====================================================================
   HABIB'S · LÓGICA DE LA WEB (index.html) · v4
   - Todo el contenido variable sale de menu-data.js: menú, precios, fotos,
     teléfono, horarios, locales y reseñas. Nada se escribe a mano en el HTML.
   - Pedido (carrito) persistente y envío por WhatsApp (misma lógica que v3).
   - Barra superior, menú del celular, categorías de la carta.
   - Badge "Abierto ahora / Cerrado" con el horario real (America/Asuncion).
   - Avisa a la capa de animación con eventos "habibs:*" (sin depender de ella).
   ===================================================================== */
(function () {
  "use strict";

  var H = window.HABIBS;
  var U = window.HUI;
  var CLAVE = "habibs-web-pedido-v1";

  document.documentElement.classList.add("js");

  // ---------- Estado ----------
  var estado = U.leer(CLAVE, null) || {};
  estado.lineas = Array.isArray(estado.lineas) ? estado.lineas : []; // [{id, cant}]
  estado.lineas = estado.lineas.filter(function (l) {
    return l && H.producto(l.id) && l.cant > 0; // descarta productos que ya no están en el menú
  });
  estado.modalidad = estado.modalidad || "delivery";
  var categoriaActiva = "todo";
  var sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");

  function guardarEstado() {
    U.guardar(CLAVE, { lineas: estado.lineas, modalidad: estado.modalidad });
  }

  function $(sel, ctx) {
    return (ctx || document).querySelector(sel);
  }

  function $$(sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  }

  function dos(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function miles(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }

  function linkProducto(p) {
    return U.esc(H.linkWhatsApp("Hola Habib’s, quiero pedir " + p.nombre + "."));
  }

  // ---------- Datos de marca en el HTML (teléfono, horario, precios sueltos) ----------
  function renderDatos() {
    var m = H.marca;
    var wa = "https://wa.me/" + m.whatsapp;
    var ig = "https://www.instagram.com/" + m.instagram + "/";
    $$("[data-wa-link]").forEach(function (a) { a.href = wa; });
    $$("[data-wa]").forEach(function (a) { a.href = H.linkWhatsApp(a.getAttribute("data-wa")); });
    $$("[data-tel]").forEach(function (a) {
      a.href = m.whatsapp ? "tel:+" + m.whatsapp : "#contacto";
      a.textContent = m.telefono;
    });
    $$("[data-ig]").forEach(function (a) { a.href = ig; });
    $$("[data-ig-usuario]").forEach(function (el) { el.textContent = "@" + m.instagram; });
    $$("[data-horario]").forEach(function (el) {
      var v = m.horario[el.getAttribute("data-horario")];
      if (v) el.textContent = v;
    });
    $$("[data-slogan]").forEach(function (el) { el.textContent = m.slogan; });
    $$("[data-locales-n]").forEach(function (el) { el.textContent = m.locales.length; });
    $$("[data-precio],[data-precio-corto]").forEach(function (el) {
      var p = H.producto(el.getAttribute("data-precio") || el.getAttribute("data-precio-corto"));
      if (p) el.textContent = H.gs(p.precio);
    });
    $$("[data-nombre]").forEach(function (el) {
      var p = H.producto(el.getAttribute("data-nombre"));
      if (p) el.textContent = p.nombre;
    });
    $$("[data-sello]").forEach(function (el) {
      if (!H.producto(el.getAttribute("data-agregar"))) el.hidden = true;
    });
    m.locales.forEach(function (l) {
      $$('[data-local-direccion="' + l.id + '"]').forEach(function (el) { el.textContent = l.direccion; });
      $$('[data-local-mapa="' + l.id + '"]').forEach(function (a) { a.href = l.mapa; });
    });
    $$("[data-anio]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
  }

  // ---------- Reseñas (prueba social) desde menu-data.js ----------
  function renderResenas() {
    var r = H.marca.resenas;
    if (!r) return;
    var nota = String(r.nota).replace(".", ",");
    $$('[data-resena="nota"]').forEach(function (el) { el.textContent = nota; });
    $$('[data-resena="cantidad"]').forEach(function (el) { el.textContent = miles(r.cantidad); });
    $$(".resenas__estrellas").forEach(function (est) {
      est.style.setProperty("--nota", (r.nota / 5) * 100 + "%");
      est.setAttribute("aria-label", nota + " de 5 estrellas");
    });

    // Testimonios individuales: solo si el local los cargó en menu-data.js (marca.testimonios)
    var cont = $("#testimonios-cinta");
    var lista = H.marca.testimonios || [];
    if (!cont || !lista.length) return;
    cont.innerHTML = lista
      .map(function (t) {
        return '<figure class="cita revelar"><blockquote>' + U.esc(t.texto) + "</blockquote><figcaption>" + U.esc(t.autor) + "</figcaption></figure>";
      })
      .join("");
    cont.hidden = false;
  }

  // ---------- Lo más pedido: paneles del riel ----------
  function panel(p) {
    var encuadre = p.encuadre ? ' style="object-position:' + p.encuadre + '"' : "";
    return (
      '<article class="panel" data-producto="' + p.id + '">' +
      '<div class="panel__foto">' +
      U.foto(p.foto, p.nombre, { sizes: "(min-width: 900px) 520px, 82vw", atributos: 'width="960" height="720" loading="lazy" decoding="async"' + encuadre }) +
      "</div>" +
      '<div class="panel__info">' +
      '<h3 class="display panel__nombre">' + U.esc(p.nombre) + "</h3>" +
      '<p class="panel__desc">' + U.esc(p.corta || p.descripcion) + "</p>" +
      '<div class="panel__pie">' +
      '<span class="precio">' + H.gs(p.precio) + "</span>" +
      '<button class="btn btn--rojo btn-agregar" type="button" data-agregar="' + p.id + '" aria-label="Agregar ' + U.esc(p.nombre) + ' al pedido">' +
      U.icono("i-plus") + "<span>Agregar</span></button>" +
      "</div></div></article>"
    );
  }

  function renderFavoritos() {
    var cont = $("#grilla-favoritos");
    if (!cont) return;
    cont.innerHTML = H.masPedidos().map(panel).join("");
  }

  // ---------- La carta: una fila por plato, agrupadas por categoría ----------
  function plato(p) {
    var encuadre = p.encuadre ? ' style="object-position:' + p.encuadre + '"' : "";
    return (
      '<article class="plato" data-producto="' + p.id + '">' +
      '<div class="plato__foto">' +
      U.foto(p.foto, p.nombre, { sizes: "(min-width: 900px) 220px, 34vw", atributos: 'width="960" height="720" loading="lazy" decoding="async"' + encuadre }) +
      "</div>" +
      '<div class="plato__cuerpo">' +
      (p.masPedido ? '<span class="plato__marca">' + U.icono("i-estrella") + "Más pedido</span>" : "") +
      '<h4 class="display plato__nombre">' + U.esc(p.nombre) + "</h4>" +
      '<p class="plato__desc">' + U.esc(p.descripcion) + "</p>" +
      '<div class="plato__pie">' +
      '<span class="precio">' + H.gs(p.precio) + "</span>" +
      '<button class="btn btn--rojo btn-agregar" type="button" data-agregar="' + p.id + '" aria-label="Agregar ' + U.esc(p.nombre) + ' al pedido">' +
      U.icono("i-plus") + "<span>Agregar</span></button>" +
      "</div>" +
      '<a class="plato__wa" href="' + linkProducto(p) + '" target="_blank" rel="noopener" aria-label="Pedir solo ' + U.esc(p.nombre) + ' por WhatsApp">Pedir solo esto por WhatsApp</a>' +
      "</div></article>"
    );
  }

  function renderMenu() {
    var cont = $("#grilla-menu");
    if (!cont) return;
    cont.innerHTML = H.categorias
      .map(function (c) {
        var items = H.porCategoria(c.id);
        if (!items.length) return "";
        return (
          '<section class="grupo" data-grupo="' + c.id + '" aria-labelledby="grupo-' + c.id + '">' +
          '<h3 class="display grupo__titulo" id="grupo-' + c.id + '">' + U.esc(c.nombre) +
          '<span class="grupo__n">' + items.length + " opciones</span></h3>" +
          '<div class="grupo__platos">' + items.map(plato).join("") + "</div>" +
          "</section>"
        );
      })
      .join("");
    aplicarFiltro();
  }

  function renderChips() {
    var cont = $("#chips-menu");
    if (!cont) return;
    var chips = [{ id: "todo", nombre: "Todo" }].concat(H.categorias);
    cont.innerHTML =
      chips
        .map(function (c) {
          var activo = c.id === categoriaActiva;
          return (
            '<button class="tab' + (activo ? " is-activo" : "") + '" type="button" role="tab" id="chip-' + c.id +
            '" aria-controls="grilla-menu" aria-selected="' + activo + '" tabindex="' + (activo ? "0" : "-1") + '" data-cat="' + c.id + '">' +
            U.esc(c.nombre) + "</button>"
          );
        })
        .join("") + '<span class="tabs__indicador" aria-hidden="true"></span>';

    // El indicador mide 100 px y se mueve y estira solo con transform (sin tocar el layout)
    function posicionarIndicador() {
      var tab = $(".is-activo", cont);
      var indicador = $(".tabs__indicador", cont);
      if (!tab || !indicador) return;
      indicador.style.transform = "translateX(" + tab.offsetLeft + "px) scaleX(" + tab.offsetWidth / 100 + ")";
    }
    cont.addEventListener("habibs:tab", posicionarIndicador);
    if ("ResizeObserver" in window) new ResizeObserver(posicionarIndicador).observe(cont);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(posicionarIndicador);
    posicionarIndicador();
  }

  function aplicarFiltro() {
    $$("#grilla-menu .grupo").forEach(function (g) {
      g.hidden = categoriaActiva !== "todo" && g.getAttribute("data-grupo") !== categoriaActiva;
    });
    var panelMenu = $("#grilla-menu");
    if (panelMenu) panelMenu.setAttribute("aria-labelledby", "chip-" + categoriaActiva);
  }

  function filtrar(cat) {
    if (cat === categoriaActiva) return;
    categoriaActiva = cat;
    var cont = $("#chips-menu");
    $$(".tab", cont).forEach(function (tab) {
      var activo = tab.getAttribute("data-cat") === cat;
      tab.classList.toggle("is-activo", activo);
      tab.setAttribute("aria-selected", String(activo));
      tab.tabIndex = activo ? 0 : -1;
      if (activo && tab.scrollIntoView) tab.scrollIntoView({ block: "nearest", inline: "center", behavior: sinMovimiento.matches ? "auto" : "smooth" });
    });
    cont.dispatchEvent(new Event("habibs:tab"));
    aplicarFiltro();
    var c = H.categorias.filter(function (x) { return x.id === cat; })[0];
    anunciar(c ? c.nombre + ": " + H.porCategoria(cat).length + " productos" : "Todo el menú: " + H.productos.length + " productos");
    var panelMenu = $("#grilla-menu");
    if (!sinMovimiento.matches && panelMenu.animate) {
      panelMenu.getAnimations().forEach(function (a) { a.cancel(); });
      panelMenu.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
    }
    avisar("habibs:filtro", { categoria: cat });
  }

  // ---------- El clásico: capas desde menu-data.js ----------
  function renderClasico() {
    $$("[data-capas]").forEach(function (lista) {
      var p = H.producto(lista.getAttribute("data-capas"));
      if (!p || !p.capas) return;
      lista.innerHTML = p.capas
        .map(function (c, i) {
          return '<li class="capa"><span class="capa__n" aria-hidden="true">' + dos(i + 1) + "</span><span class=\"capa__t\">" + U.esc(c) + "</span></li>";
        })
        .join("");
    });
  }

  // ---------- Cinta de productos (decorativa, contenido real del menú) ----------
  function renderCinta() {
    var pista = $("#cinta-productos");
    if (!pista) return;
    pista.innerHTML = H.productos
      .map(function (p) {
        return "<span>" + U.esc(p.nombre) + " <b>" + H.gs(p.precio) + '</b></span><i class="estrella8" aria-hidden="true"></i>';
      })
      .join("");
  }

  // ---------- Galería: una foto por producto (sin repetir archivos) ----------
  function renderGaleria() {
    var cont = $("#galeria-fotos");
    if (!cont) return;
    var vistas = {};
    cont.innerHTML = H.productos
      .filter(function (p) {
        if (!p.foto || vistas[p.foto]) return false;
        vistas[p.foto] = true;
        return true;
      })
      .map(function (p) {
        return (
          '<figure class="tira__foto">' +
          U.foto(p.foto, p.nombre, { sizes: "(min-width: 900px) 420px, 70vw", atributos: 'width="960" height="720" loading="lazy" decoding="async"' }) +
          "<figcaption>" + U.esc(p.categoria === "bebidas" ? "Bebidas" : p.nombre) + "</figcaption></figure>"
        );
      })
      .join("");
  }

  // ---------- Locales ----------
  function renderLocales() {
    var cont = $("#locales-grilla");
    if (!cont) return;
    var h = H.marca.horario;
    cont.innerHTML = H.marca.locales
      .map(function (l) {
        return (
          '<article class="local revelar">' +
          '<h3 class="display local__nombre">' + U.esc(l.nombre) + "</h3>" +
          '<p class="local__direccion">' + U.esc(l.direccion) + "</p>" +
          '<p class="local__zona">' + U.esc(l.zona) + "</p>" +
          '<p class="local__extra">' + U.esc(l.extra) + "</p>" +
          '<p class="local__horario">' + U.esc(h.general) + "<br>" + U.esc(h.finde) + "</p>" +
          '<div class="local__acciones">' +
          '<a class="btn btn--oro" href="' + U.esc(l.mapa) + '" target="_blank" rel="noopener" aria-label="Cómo llegar a ' + U.esc(l.nombre) + '">' + U.icono("i-pin") + "Cómo llegar</a>" +
          '<details class="local__mapa" data-mapa="' + U.esc(l.mapa) + '">' +
          "<summary>Ver mapa de " + U.esc(l.nombre) + "</summary></details>" +
          "</div></article>"
        );
      })
      .join("");
    $$(".local__mapa", cont).forEach(function (mapa) {
      mapa.addEventListener("toggle", function () {
        if (!mapa.open || $("iframe", mapa)) return;
        var consulta = new URL(mapa.dataset.mapa).searchParams.get("query");
        var marco = document.createElement("iframe");
        marco.title = $("summary", mapa).textContent;
        marco.loading = "lazy";
        marco.src = "https://maps.google.com/maps?output=embed&q=" + encodeURIComponent(consulta);
        mapa.appendChild(marco);
        avisar("habibs:layout", {});
      });
    });
    var pie = $("[data-pie-locales]");
    if (pie) {
      pie.innerHTML = "<h3>Locales</h3>" + H.marca.locales.map(function (l) {
        return "<p>" + U.esc(l.nombre) + " · " + U.esc(l.direccion) + "</p>";
      }).join("");
    }
  }

  // ---------- Pedido ----------
  function cantidadTotal() {
    return estado.lineas.reduce(function (s, l) {
      return s + l.cant;
    }, 0);
  }

  function montoTotal() {
    return estado.lineas.reduce(function (s, l) {
      var p = H.producto(l.id);
      return s + (p ? p.precio * l.cant : 0);
    }, 0);
  }

  function agregar(id, boton) {
    var p = H.producto(id);
    if (!p) return;
    var linea = estado.lineas.filter(function (l) {
      return l.id === id;
    })[0];
    if (linea) linea.cant = Math.min(linea.cant + 1, 20);
    else estado.lineas.push({ id: id, cant: 1 });
    guardarEstado();
    actualizarResumen(true);
    cabecera.classList.remove("is-oculta"); // el contador del pedido queda a la vista
    var cuerpo = boton && boton.closest(".hoja__cuerpo");
    var antes = cuerpo && boton.getBoundingClientRect().top;
    renderLineas();
    if (cuerpo) cuerpo.scrollTop += boton.getBoundingClientRect().top - antes;
    U.toast(p.nombre + " agregado");
    anunciar(p.nombre + " agregado. Total " + H.gs(montoTotal()));

    // Feedback en el propio botón
    if (boton && boton.classList.contains("btn-agregar")) {
      var span = boton.querySelector("span");
      boton.classList.add("is-listo");
      if (span) span.textContent = "Listo";
      clearTimeout(boton._t);
      boton._t = setTimeout(function () {
        boton.classList.remove("is-listo");
        if (span) span.textContent = "Agregar";
      }, 1200);
    }
  }

  function cambiarCantidad(id, delta) {
    estado.lineas = estado.lineas
      .map(function (l) {
        return l.id === id ? { id: l.id, cant: Math.max(0, Math.min(20, l.cant + delta)) } : l;
      })
      .filter(function (l) {
        return l.cant > 0;
      });
    guardarEstado();
    actualizarResumen(false);
    renderLineas();
    var p = H.producto(id);
    anunciar((p ? p.nombre + ": " : "") + "cantidad actualizada. Total " + H.gs(montoTotal()));
    // Mantener el foco dentro de la hoja tras re-renderizar
    var mismo = $("[data-" + (delta > 0 ? "mas" : "menos") + '="' + id + '"]') || $("#hoja-pedido [data-cerrar-pedido]");
    if (mismo) mismo.focus({ preventScroll: true });
  }

  function actualizarResumen(rebotar) {
    var n = cantidadTotal();
    var total = H.gs(montoTotal());
    // Cada etiqueta empieza con el texto visible del botón (lo exige WCAG 2.5.3)
    var detalle = n
      ? "ver tu pedido, " + n + (n === 1 ? " producto" : " productos") + ", total " + total
      : "ver tu pedido, está vacío";
    var cab = $(".cabecera__pedir");
    var barra = $(".fab-pedido");
    if (cab) cab.setAttribute("aria-label", "Pedir: " + detalle);
    if (barra) barra.setAttribute("aria-label", "Pedir " + total + ": " + detalle);
    $$("[data-contador]").forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
    $$("[data-total]").forEach(function (el) {
      el.textContent = total;
    });
    if (barra) {
      barra.classList.toggle("is-visible", n > 0);
      if (rebotar) U.animar(barra.querySelector(".fab-pedido__icono"), "anim-rebote");
    }
    if (rebotar) U.animar($(".cabecera__pedir .contador"), "anim-rebote");
  }

  // Mensaje para lectores de pantalla (región aria-live)
  function anunciar(texto) {
    var el = $("#anuncio-carrito");
    if (!el) return;
    el.textContent = "";
    setTimeout(function () {
      el.textContent = texto;
    }, 50);
  }

  function renderLineas() {
    var cont = $("#lineas-pedido");
    if (!cont) return;
    if (!estado.lineas.length) {
      cont.innerHTML =
        '<div class="vacio">' +
        '<p class="display vacio__titulo">Tu pedido está vacío</p>' +
        '<p class="vacio__texto">Elegí lo que quieras del menú.</p>' +
        "</div>";
      pintarCantidadesHoja();
      return;
    }
    cont.innerHTML = estado.lineas
      .map(function (l) {
        var p = H.producto(l.id);
        if (!p) return "";
        return (
          '<div class="linea">' +
          '<img src="' + p.foto.replace(/\.webp$/, "-sm.webp") + '" alt="" width="64" height="64" decoding="async">' +
          '<div><div class="linea__nombre">' + U.esc(p.nombre) + "</div>" +
          '<div class="linea__precio">' + H.gs(p.precio * l.cant) + "</div></div>" +
          '<div class="stepper">' +
          '<button class="btn-redondo" type="button" data-menos="' + p.id + '" aria-label="Quitar un ' + U.esc(p.nombre) + '">' +
          U.icono(l.cant === 1 ? "i-basura" : "i-minus") + "</button>" +
          '<span class="stepper__n" aria-live="polite">' + l.cant + "</span>" +
          '<button class="btn-redondo" type="button" data-mas="' + p.id + '" aria-label="Sumar un ' + U.esc(p.nombre) + '">' + U.icono("i-plus") + "</button>" +
          "</div></div>"
        );
      })
      .join("");
    pintarCantidadesHoja();
  }

  // ---------- Menú completo dentro de la hoja ----------
  // Se arma una sola vez: las fotos (lazy) se descargan recién al abrir la hoja.
  function renderMenuHoja() {
    var cont = $("#hoja-menu-lista");
    if (!cont) return;
    cont.innerHTML = H.categorias
      .map(function (c) {
        return (
          '<h4 class="hoja-menu__categoria">' + U.esc(c.nombre) + "</h4>" +
          '<div class="sugerencias">' +
          H.porCategoria(c.id)
            .map(function (p) {
              var encuadre = p.encuadre ? ' style="object-position:' + p.encuadre + '"' : "";
              return (
                '<div class="sugerencia">' +
                U.foto(p.foto, "", { sizes: "56px", atributos: 'width="56" height="56" loading="lazy" decoding="async"' + encuadre }) +
                '<div><div class="linea__nombre">' + U.esc(p.nombre) + "</div>" +
                '<div class="sugerencia__desc">' + U.esc(p.corta) + "</div>" +
                '<div class="linea__precio">' + H.gs(p.precio) + "</div></div>" +
                '<div class="sugerencia__accion">' +
                '<span class="sugerencia__cant" data-cant-hoja="' + p.id + '" aria-hidden="true" hidden></span>' +
                '<button class="btn-redondo btn-mas" type="button" data-agregar="' + p.id + '" aria-label="Agregar ' + U.esc(p.nombre) + '">' +
                U.icono("i-plus") + "</button></div></div>"
              );
            })
            .join("") +
          "</div>"
        );
      })
      .join("");
  }

  // Muestra en cada fila del menú cuántos hay en el pedido
  function pintarCantidadesHoja() {
    H.productos.forEach(function (p) {
      var el = $('[data-cant-hoja="' + p.id + '"]');
      if (!el) return;
      var linea = estado.lineas.filter(function (l) {
        return l.id === p.id;
      })[0];
      el.hidden = !linea;
      el.textContent = linea ? "×" + linea.cant : "";
      el.nextElementSibling.setAttribute("aria-label", "Agregar " + p.nombre + (linea ? ", " + linea.cant + " en tu pedido" : ""));
    });
  }

  function renderModalidad() {
    $$("#seg-modalidad [data-modalidad]").forEach(function (b) {
      var activo = b.getAttribute("data-modalidad") === estado.modalidad;
      b.classList.toggle("is-activo", activo);
      b.setAttribute("aria-checked", String(activo));
      b.tabIndex = activo ? 0 : -1;
    });
    var dir = $("#campo-direccion");
    if (dir) dir.hidden = estado.modalidad !== "delivery";
  }

  // Evento para la capa de animación (Lenis, confetti). Si nadie escucha, no pasa nada.
  function avisar(nombre, detalle) {
    var ev;
    try {
      ev = new CustomEvent(nombre, { detail: detalle });
    } catch (e) {
      ev = document.createEvent("CustomEvent");
      ev.initCustomEvent(nombre, false, false, detalle);
    }
    document.dispatchEvent(ev);
  }

  // ---------- Hoja (drawer) con manejo de foco ----------
  var ultimoFoco = null;
  var cierreHoja = null;

  function abrirHoja() {
    var hoja = $("#hoja-pedido");
    var velo = $("#velo");
    if (!hoja.hidden && hoja.classList.contains("is-abierta")) return;
    clearTimeout(cierreHoja);
    abrirNav(false);
    ultimoFoco = document.activeElement;
    renderLineas();
    renderModalidad();
    ocultarError();
    hoja.hidden = false;
    velo.hidden = false;
    $(".hoja__cuerpo", hoja).scrollTop = 0;
    document.body.style.overflow = "hidden";
    // El botón "atrás" del celular cierra la hoja en vez de salir de la página
    try {
      if (!(history.state && history.state.hoja)) history.pushState({ hoja: true }, "");
    } catch (e) { /* sin historial (file://, iframes): la hoja funciona igual */ }
    avisar("habibs:hoja", { abierta: true });
    requestAnimationFrame(function () {
      hoja.classList.add("is-abierta");
      velo.classList.add("is-abierto");
      var cerrar = hoja.querySelector("[data-cerrar-pedido]");
      if (cerrar) cerrar.focus({ preventScroll: true });
    });
  }

  function cerrarHoja(desdeHistorial) {
    var hoja = $("#hoja-pedido");
    var velo = $("#velo");
    if (hoja.hidden || !hoja.classList.contains("is-abierta")) return;
    // Si la hoja dejó una entrada en el historial, se cierra volviendo atrás (popstate llama de nuevo)
    if (desdeHistorial !== true && history.state && history.state.hoja) {
      history.back();
      return;
    }
    hoja.classList.remove("is-abierta");
    velo.classList.remove("is-abierto");
    document.body.style.overflow = "";
    avisar("habibs:hoja", { abierta: false });
    clearTimeout(cierreHoja);
    cierreHoja = setTimeout(function () {
      hoja.hidden = true;
      velo.hidden = true;
    }, 460);
    if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus({ preventScroll: true });
  }

  function mostrarError(msg, campo) {
    var el = $("#hoja-error");
    el.textContent = msg;
    el.hidden = false;
    U.animar(el, "sacudir");
    if (campo) campo.focus();
  }

  function ocultarError() {
    var el = $("#hoja-error");
    if (el) el.hidden = true;
  }

  function enviarPedido() {
    if (!estado.lineas.length) {
      mostrarError("Sumá al menos un producto a tu pedido.");
      return;
    }
    var nombre = $("#f-nombre").value.trim();
    var direccion = $("#f-direccion").value.trim();
    var notas = $("#f-notas").value.trim();
    if (!nombre) {
      mostrarError("Contanos tu nombre para el pedido.", $("#f-nombre"));
      return;
    }
    if (estado.modalidad === "delivery" && !direccion) {
      mostrarError("Necesitamos la dirección para el delivery.", $("#f-direccion"));
      return;
    }
    ocultarError();

    var modalidades = {
      delivery: "Delivery",
      retiro: "Retiro en Casa Central (Av. Irrazábal)",
      auto: "Desde el auto · Costanera"
    };
    var renglones = estado.lineas.map(function (l) {
      var p = H.producto(l.id);
      return "• " + l.cant + "× " + p.nombre + " — " + H.gs(p.precio * l.cant);
    });
    var texto =
      "¡Hola Habib's! Quiero hacer un pedido:\n\n" +
      renglones.join("\n") +
      "\n\nTotal estimado: " + H.gs(montoTotal()) +
      "\nModalidad: " + modalidades[estado.modalidad] +
      "\nNombre: " + nombre +
      (estado.modalidad === "delivery" ? "\nDirección: " + direccion : "") +
      (notas ? "\nNotas: " + notas : "");

    window.open(H.linkWhatsApp(texto), "_blank", "noopener");
    U.toast("Listo. Terminá de enviarlo en WhatsApp");
    anunciar("Pedido listo. Se abrió WhatsApp para enviarlo.");
    avisar("habibs:pedido-enviado", { total: montoTotal() });
  }

  // ---------- Eventos (delegación) ----------
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-agregar],[data-abrir-pedido],[data-cerrar-pedido],.tab[data-cat],[data-mas],[data-menos],[data-modalidad]");
    if (!t) return;
    if (t.hasAttribute("data-agregar")) {
      agregar(t.getAttribute("data-agregar"), t);
    } else if (t.hasAttribute("data-abrir-pedido")) {
      abrirHoja();
    } else if (t.hasAttribute("data-cerrar-pedido")) {
      cerrarHoja();
    } else if (t.hasAttribute("data-cat")) {
      filtrar(t.getAttribute("data-cat"));
    } else if (t.hasAttribute("data-mas")) {
      cambiarCantidad(t.getAttribute("data-mas"), 1);
    } else if (t.hasAttribute("data-menos")) {
      cambiarCantidad(t.getAttribute("data-menos"), -1);
    } else if (t.hasAttribute("data-modalidad")) {
      estado.modalidad = t.getAttribute("data-modalidad");
      guardarEstado();
      renderModalidad();
    }
  });

  $("#velo").addEventListener("click", function () { cerrarHoja(); });
  window.addEventListener("popstate", function () { cerrarHoja(true); });
  // Una recarga con la hoja abierta deja la marca en el historial: se limpia
  try {
    if (history.state && history.state.hoja) history.replaceState(null, "");
  } catch (e) { /* sin historial */ }
  $("#enviar-pedido").addEventListener("click", enviarPedido);
  $("#form-pedido").addEventListener("submit", function (e) {
    e.preventDefault(); // Enter en un campo no recarga la página
    enviarPedido();
  });
  $("#form-pedido").addEventListener("input", ocultarError);

  // Teclado en las categorías (patrón tablist): flechas, Inicio y Fin
  var chipsCont = $("#chips-menu");
  if (chipsCont) {
    chipsCont.addEventListener("keydown", function (e) {
      var teclas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: "ini", End: "fin" };
      if (!(e.key in teclas)) return;
      e.preventDefault();
      var chips = $$("[data-cat]", chipsCont);
      var i = chips.indexOf(document.activeElement);
      var paso = teclas[e.key];
      var sig = paso === "ini" ? 0 : paso === "fin" ? chips.length - 1 : (i + paso + chips.length) % chips.length;
      chips[sig].focus();
      filtrar(chips[sig].getAttribute("data-cat"));
    });
  }

  // Teclado en la modalidad (patrón radiogroup)
  var seg = $("#seg-modalidad");
  if (seg) {
    seg.addEventListener("keydown", function (e) {
      var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!d) return;
      e.preventDefault();
      var ops = $$("[data-modalidad]", seg);
      var i = ops.indexOf(document.activeElement);
      var sig = ops[(i + d + ops.length) % ops.length];
      estado.modalidad = sig.getAttribute("data-modalidad");
      guardarEstado();
      renderModalidad();
      sig.focus();
    });
  }

  document.addEventListener("keydown", function (e) {
    var hoja = $("#hoja-pedido");
    if (hoja.hidden) return;
    if (e.key === "Escape") cerrarHoja();
    // Trampa de foco simple dentro de la hoja
    if (e.key === "Tab") {
      var focables = $$("button, a[href], input, textarea, summary", hoja).filter(function (el) {
        return !el.disabled && el.tabIndex !== -1 && el.offsetParent !== null;
      });
      if (!focables.length) return;
      var primero = focables[0];
      var ultimo = focables[focables.length - 1];
      if (e.shiftKey && document.activeElement === primero) {
        e.preventDefault();
        ultimo.focus();
      } else if (!e.shiftKey && document.activeElement === ultimo) {
        e.preventDefault();
        primero.focus();
      }
    }
  });

  // ---------- Abierto ahora / Cerrado (hora de Paraguay) ----------
  function pintarEstado() {
    var e = U.estadoLocal();
    $$("[data-estado]").forEach(function (el) {
      el.classList.remove("estado--pendiente");
      el.classList.toggle("estado--abierto", e.abierto);
      el.classList.toggle("estado--cerrado", !e.abierto);
      el.innerHTML =
        '<span class="estado__punto" aria-hidden="true"></span>' +
        (e.abierto ? "Abierto ahora · hasta las " + e.cierra : "Cerrado · abrimos a las " + e.abre);
    });
  }

  // ---------- Barra superior: sólida al bajar, se esconde bajando y vuelve subiendo ----------
  var cabecera = $("#cabecera");
  var ultimoY = window.scrollY;
  var enCola = false;
  function alScroll() {
    enCola = false;
    var y = window.scrollY;
    cabecera.classList.toggle("is-scrolled", y > 24);
    if (!cabecera.classList.contains("is-menu-open")) {
      if (y > 320 && y > ultimoY + 4) cabecera.classList.add("is-oculta");
      else if (y < ultimoY - 4 || y <= 320) cabecera.classList.remove("is-oculta");
    }
    ultimoY = y;
  }
  window.addEventListener("scroll", function () {
    if (enCola) return;
    enCola = true;
    requestAnimationFrame(alScroll);
  }, { passive: true });
  alScroll();
  // Con teclado la barra nunca queda escondida
  cabecera.addEventListener("focusin", function () { cabecera.classList.remove("is-oculta"); });

  // ---------- Menú del celular (pantalla completa) ----------
  var navMovil = $("#nav-movil");
  var navToggle = $(".nav-toggle");
  function abrirNav(abierta) {
    if (!navMovil || navMovil.inert === !abierta) return;
    navToggle.setAttribute("aria-expanded", String(abierta));
    navMovil.inert = !abierta;
    cabecera.classList.toggle("is-menu-open", abierta);
    cabecera.classList.remove("is-oculta");
    if ($("#hoja-pedido").hidden) document.body.style.overflow = abierta ? "hidden" : "";
    avisar("habibs:nav", { abierta: abierta });
  }
  navToggle.addEventListener("click", function () { abrirNav(navMovil.inert); });
  navMovil.addEventListener("click", function (e) {
    if (e.target.closest("a")) abrirNav(false);
  });
  cabecera.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !navMovil.inert) {
      abrirNav(false);
      navToggle.focus();
    }
  });
  window.matchMedia("(min-width: 900px)").addEventListener("change", function () { abrirNav(false); });

  // ---------- Nav activa ----------
  function observarNav() {
    if (!("IntersectionObserver" in window)) return;
    var links = $$(".nav a");
    var io = new IntersectionObserver(
      function (entradas) {
        entradas.forEach(function (en) {
          if (!en.isIntersecting) return;
          links.forEach(function (a) {
            var activo = a.getAttribute("href") === "#" + en.target.id;
            a.classList.toggle("is-activo", activo);
            if (activo) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    links.forEach(function (a) {
      var s = document.getElementById(a.getAttribute("href").slice(1));
      if (s) io.observe(s);
    });
  }

  // ---------- Modo offline (service worker compartido con el totem) ----------
  // ?sw=0 lo desactiva (útil mientras se edita el diseño)
  if (!/[?&]sw=0\b/.test(location.search) && "serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }

  // ---------- Inicio ----------
  renderDatos();
  pintarEstado();
  setInterval(pintarEstado, 60000);
  renderFavoritos();
  renderCinta();
  renderClasico();
  renderResenas();
  renderGaleria();
  renderChips();
  renderMenu();
  renderLocales();
  renderMenuHoja();
  renderModalidad();
  actualizarResumen(false);
  observarNav();
})();
