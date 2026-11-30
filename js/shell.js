(function () {
  "use strict";

  var body = document.body;
  var isHome = body.hasAttribute("data-home");
  var base = /\/proyecto\//.test(location.pathname) ? "../" : "";

  function leftNavHTML() {
    if (body.classList.contains("bio")) {
      return '<span class="nav__link nav__link--current">Bio</span>';
    }
    if (body.classList.contains("contacto")) {
      return '<span class="nav__link nav__link--current">cONTACTO</span>';
    }
    if (
      body.classList.contains("proyectos") ||
      body.classList.contains("proyecto-detalle") ||
      body.classList.contains("proyecto-submenu")
    ) {
      return '<a class="nav__link" href="' + base + 'index.html">hOME</a>';
    }

    var label = isHome ? "proyectos" : "HOME";
    var href = base + (isHome ? "proyectos.html" : "index.html");
    return '<a class="nav__link" href="' + href + '">' + label + "</a>";
  }

  var headerHTML =
    '<header class="top">' +
      '<div class="banner" aria-hidden="true">' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
        '<span class="banner__word">Rigby</span>' +
      "</div>" +
      '<nav class="nav" aria-label="Navegación principal">' +
        leftNavHTML() +
        '<button class="nav__link nav__link--menu" type="button" id="menuBtn" ' +
          'aria-expanded="false" aria-controls="menu">Menú</button>' +
      "</nav>" +
    "</header>";

  var footerHTML =
    '<footer class="footer">' +
      '<div class="footer__bar"><p class="footer__brand">Rigby</p></div>' +
      '<div class="footer__legal">' +
        '<p class="footer__copy">Todos los derechos reservados ® 2026 RIGBY</p>' +
        '<div class="footer__social" aria-label="Redes sociales">' +
          '<a href="https://www.instagram.com/soy.rigby/" aria-label="Instagram"><img src="' + base + 'img/icon-instagram.svg" alt="" /></a>' +
          '<a href="https://www.facebook.com/sergio.barrios.54" aria-label="Facebook"><img src="' + base + 'img/icon-facebook.svg" alt="" /></a>' +
          '<a href="https://x.com/" aria-label="X"><img src="' + base + 'img/icon-x.png" alt="" /></a>' +
        "</div>" +
      "</div>" +
    "</footer>";

  var menuHTML =
    '<div class="menu" id="menu" role="dialog" aria-modal="true" aria-label="Menú">' +
      '<button class="menu__close" type="button" id="menuClose" aria-label="Cerrar menú">&times;</button>' +
      '<nav class="menu__nav">' +
        '<a href="' + base + 'proyectos.html">PROYECTOS</a>' +
        '<a href="' + base + 'bio.html">BIO</a>' +
        '<a href="' + base + 'contacto.html">CONTACTO</a>' +
        '<a href="' + base + 'comisiones.html">COMISIONES</a>' +
      "</nav>" +
    "</div>";

  body.insertAdjacentHTML("afterbegin", headerHTML);
  body.insertAdjacentHTML("beforeend", footerHTML + menuHTML);

  var btn = document.getElementById("menuBtn");
  var menu = document.getElementById("menu");
  var closeBtn = document.getElementById("menuClose");

  function openMenu() {
    menu.classList.add("is-open");
    body.classList.add("menu-open");
    btn.setAttribute("aria-expanded", "true");
  }

  function closeMenu() {
    menu.classList.remove("is-open");
    body.classList.remove("menu-open");
    btn.setAttribute("aria-expanded", "false");
  }

  if (btn) btn.addEventListener("click", openMenu);
  if (closeBtn) closeBtn.addEventListener("click", closeMenu);
  if (menu) {
    menu.addEventListener("click", function (e) {
      if (e.target === menu) closeMenu();
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });

})();
