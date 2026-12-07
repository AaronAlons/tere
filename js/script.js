/* =========================================================
   TCM · Script principal
   - Menú activo (data-page / hash / scroll)
   - Tarjetas clicables
   - Transiciones de página (entrada / salida)
   ========================================================= */

document.addEventListener("DOMContentLoaded", function () {

  /* ---------------------------------------------------
     1. MENÚ ACTIVO (lógica original conservada)
     --------------------------------------------------- */
  const links = document.querySelectorAll("nav .nav-link, nav a");

  function marcarActivo(enlace) {
    if (!enlace) return;
    links.forEach(function (item) {
      item.classList.remove("active");
      item.removeAttribute("aria-current");
    });
    enlace.classList.add("active");
    enlace.setAttribute("aria-current", "page");
  }

  if (links.length) {
    const usaHash = Array.from(links).some(l =>
      l.getAttribute("href")?.startsWith("#")
    );

    links.forEach(function (enlace) {
      enlace.addEventListener("click", function () {
        marcarActivo(enlace);
      });
    });

    const currentPage = document.body.dataset.page;
    let inicialMarcado = false;

    if (currentPage) {
      const porDataPage = document.querySelector(
        'nav .nav-link[data-page="' + currentPage + '"], nav a[data-page="' + currentPage + '"]'
      );
      if (porDataPage) {
        marcarActivo(porDataPage);
        inicialMarcado = true;
      }
    }

    const hashActual = window.location.hash;
    if (!inicialMarcado && hashActual && hashActual !== "#") {
      const porHash = document.querySelector(
        'nav .nav-link[href="' + hashActual + '"], nav a[href="' + hashActual + '"]'
      );
      if (porHash) {
        marcarActivo(porHash);
        inicialMarcado = true;
      }
    }

    if (!inicialMarcado) marcarActivo(links[0]);

    if (usaHash) {
      const secciones = Array.from(links)
        .map(l => {
          const href = l.getAttribute("href");
          if (!href || !href.startsWith("#") || href === "#") return null;
          const el = document.querySelector(href);
          return el ? { enlace: l, seccion: el } : null;
        })
        .filter(Boolean);

      if (secciones.length) {
        const visibles = new Map();

        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach(entry => {
              const id = entry.target.id;
              if (entry.isIntersecting) {
                visibles.set(id, entry.intersectionRatio);
              } else {
                visibles.delete(id);
              }
            });

            if (visibles.size) {
              let mejorId = null;
              let mejorRatio = -1;
              visibles.forEach((ratio, id) => {
                if (ratio > mejorRatio) {
                  mejorRatio = ratio;
                  mejorId = id;
                }
              });
              const elegido = secciones.find(s => s.seccion.id === mejorId);
              if (elegido) marcarActivo(elegido.enlace);
            }
          },
          {
            rootMargin: "-90px 0px -55% 0px",
            threshold: [0, 0.15, 0.35, 0.55, 0.75, 1]
          }
        );

        secciones.forEach(s => observer.observe(s.seccion));

        window.addEventListener("scroll", function () {
          const alFinal =
            window.innerHeight + window.scrollY >=
            document.documentElement.scrollHeight - 5;

          if (alFinal && secciones.length) {
            marcarActivo(secciones[secciones.length - 1].enlace);
          }
        }, { passive: true });
      }
    }
  }

  /* ---------------------------------------------------
     2. TARJETAS CLICABLES (original)
     --------------------------------------------------- */
  document.querySelectorAll('.service-card, .writing-card, .project').forEach(card => {
    const link = card.querySelector('.project-link');
    if (!link) return;
    card.style.cursor = 'pointer';
    card.addEventListener('click', (e) => {
      if (e.target.closest('.project-link')) return;
      if (link.target === '_blank') window.open(link.href, '_blank');
      else window.location.href = link.href;
    });
  });

  /* ---------------------------------------------------
     3. TRANSICIONES DE PÁGINA
     --------------------------------------------------- */

  // Fade out antes de navegar a otra página interna
  function esNavegacionInterna(href, link) {
    if (!href) return false;
    if (href.startsWith("#")) return false;
    if (href.startsWith("mailto:")) return false;
    if (href.startsWith("tel:")) return false;
    if (href.startsWith("javascript:")) return false;
    if (href.startsWith("http")) return false;
    if (link.target === "_blank") return false;
    if (link.hasAttribute("download")) return false;
    return true;
  }

  document.querySelectorAll('a[href]').forEach(link => {
    const href = link.getAttribute("href");
    if (!esNavegacionInterna(href, link)) return;

    link.addEventListener("click", function (e) {
      // Permitir ctrl/cmd/shift para abrir en nueva pestaña
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      e.preventDefault();

      // Si el navegador soporta View Transitions API, la usamos
      if (document.startViewTransition) {
        document.startViewTransition(() => {
          window.location.href = href;
        });
      } else {
        // Fallback: fade out manual
        document.body.classList.add("page-exit");
        setTimeout(() => {
          window.location.href = href;
        }, 280);
      }
    });
  });

});