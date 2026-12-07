/* =========================================================
   it'sVEX · Desarrollo web (desarrollo-web.html)
   vex.js ya se encarga del índice, el folio, las palabras
   que se aclaran ([data-fill]) y el cierre con la X.
   Aquí va lo propio de esta página:
   1. «¿Qué buscas?»: elegir una necesidad arma su paquete
   2. Coreografía de scroll (GSAP + ScrollTrigger)
   ========================================================= */
(function () {
    'use strict';

    var q = function (sel, ctx) { return (ctx || document).querySelector(sel); };
    var qa = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* ---------- 1. ¿Qué buscas? ---------- */
    var PLANS = {
        landing: {
            tag: 'Una sola página', name: 'Landing para darte a conocer',
            was: '$4,999', now: '$4,499',
            inc: ['Información de tu negocio', 'Tus servicios', 'Contacto y botón de WhatsApp']
        },
        corporativo: {
            tag: 'Varias secciones', name: 'Sitio corporativo para PyME',
            was: '$10,000 a $30,000', now: '$9,000 a $27,000',
            inc: ['Inicio y Nosotros', 'Servicios y galería', 'Contacto con formulario y WhatsApp']
        },
        citas: {
            tag: 'Agenda en línea', name: 'Página de citas y reservas',
            was: '$12,000', now: '$10,800',
            inc: ['Calendario y disponibilidad', 'Confirmación por WhatsApp o correo', 'Panel para ver tus citas']
        },
        tienda: {
            tag: 'Vender en línea', name: 'Tienda en línea con plantilla',
            was: '$18,000 a $40,000', now: '$16,200 a $36,000',
            inc: ['Catálogo y carrito', 'Pagos en línea', 'Plataforma tipo Shopify o Tiendanube']
        },
        ecommerce: {
            tag: 'Sistema propio', name: 'E-commerce a la medida',
            was: 'desde $30,000', now: 'Desde $27,000',
            inc: ['Sistema propio y panel', 'Lógica de inventario', 'Proyectos complejos pueden pasar de $100,000']
        }
    };

    function initSeek() {
        var group = q('[data-seek]');
        var result = q('[data-seek-result]');
        if (!group || !result) return;
        var opts = qa('.seek__opt', group);
        var wipe = q('[data-seek-wipe]', result);
        var card = q('[data-seek-card]', result);
        var field = function (k) { return q('[data-r="' + k + '"]', card); };
        var current = 'landing';
        var tl = null;

        function fill(key) {
            var p = PLANS[key];
            field('tag').textContent = p.tag;
            field('name').textContent = p.name;
            field('was').textContent = p.was;
            field('now').textContent = p.now;
            var list = field('inc');
            list.textContent = '';
            p.inc.forEach(function (t) {
                var li = document.createElement('li');
                li.textContent = t;
                list.appendChild(li);
            });
            field('link').setAttribute('href', '#plan-' + key);
        }

        function select(btn, focus) {
            var key = btn.getAttribute('data-plan');
            opts.forEach(function (o) {
                var on = o === btn;
                o.setAttribute('aria-checked', on ? 'true' : 'false');
                o.tabIndex = on ? 0 : -1;
            });
            if (focus) btn.focus();
            if (key === current) return;
            current = key;

            var gsap = window.gsap;
            if (!gsap || reduceMotion.matches) { fill(key); return; }

            // Interrumpible: si ya había un barrido, se toma desde donde va
            if (tl) tl.kill();
            tl = gsap.timeline();
            tl.set(wipe, { transformOrigin: '0% 50%' })
              .to(wipe, { scaleX: 1, duration: 0.24, ease: 'power2.in' })
              .add(function () { fill(key); })
              .set(wipe, { transformOrigin: '100% 50%' })
              .fromTo(card, { y: 14 }, { y: 0, duration: 0.45, ease: 'power3.out' }, '>')
              .to(wipe, { scaleX: 0, duration: 0.38, ease: 'power3.out' }, '<');
        }

        opts.forEach(function (btn, i) {
            btn.addEventListener('click', function () { select(btn, false); });
            btn.addEventListener('keydown', function (e) {
                var next = null;
                if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = opts[(i + 1) % opts.length];
                else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = opts[(i - 1 + opts.length) % opts.length];
                else if (e.key === 'Home') next = opts[0];
                else if (e.key === 'End') next = opts[opts.length - 1];
                if (next) { e.preventDefault(); select(next, true); }
            });
        });
    }

    /* ---------- 2. Coreografía de scroll ---------- */
    function initMotion() {
        if (!window.gsap || !window.ScrollTrigger) return;
        var gsap = window.gsap;
        var ScrollTrigger = window.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        var mm = gsap.matchMedia();
        // Solo escritorio: en celular el scroll no dirige nada (ver initMobile)
        mm.add({
            desk: '(min-width: 900px) and (prefers-reduced-motion: no-preference)'
        }, function (ctx) {
            var desk = ctx.conditions.desk;
            if (!desk) return;

            heroScene(gsap, desk);
            painScene(gsap);
            includeScene(gsap);
            plansScene(gsap, desk);
            demoScene(gsap, desk);
            howScene(gsap, desk);

            // Los pines de esta página se crearon después del cierre (vex.js):
            // se reordenan por posición para que el cálculo sea correcto.
            ScrollTrigger.sort();
            ScrollTrigger.refresh();
        });
        window.addEventListener('load', function () { ScrollTrigger.refresh(); });
    }

    /* Hero · tres planos a distinta velocidad. El navegador se endereza
       hacia ti mientras el titular sube más rápido que la cuadrícula. */
    function heroScene(gsap, desk) {
        var stage = q('[data-dwh]');
        if (!stage) return;
        var browser = q('[data-dwh-browser]', stage);
        var copy = q('[data-dwh-copy]', stage);
        var word = q('[data-dwh-word]', stage);
        var grid = q('[data-dwh-grid]', stage);

        // Entrada: el navegador llega girado y se asienta (resorte críticamente amortiguado)
        gsap.from(q('[data-dwh-shot]', stage), { x: 120, opacity: 0, duration: 1.2, ease: 'expo.out', delay: 0.1 });
        gsap.from(qa('.dwh__copy > *', stage), { y: 28, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07 });

        var st = { trigger: stage, start: 'top top', end: 'bottom top', scrub: 0.4 };
        var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: st });
        tl.to(browser, { rotationY: 0, rotationX: 0, rotationZ: 0, scale: desk ? 1.1 : 1.04, y: desk ? -40 : -20 }, 0)
          .to(copy, { y: desk ? -160 : -60, opacity: desk ? 0.2 : 1 }, 0)
          .to(word, { y: desk ? -60 : -20 }, 0)
          .to(grid, { y: desk ? 40 : 10 }, 0);
    }

    /* ¿Te pasa? · las tres tarjetas suben escalonadas */
    function painScene(gsap) {
        var items = qa('[data-pain]');
        if (!items.length) return;
        gsap.fromTo(items, { y: 70, opacity: 0 }, {
            y: 0, opacity: 1, ease: 'none', stagger: 0.18,
            scrollTrigger: { trigger: items[0].parentNode, start: 'top 88%', end: 'top 45%', scrub: 0.5 }
        });
    }

    /* Qué incluye · cada palomita se marca al pasar */
    function includeScene(gsap) {
        qa('[data-inc]').forEach(function (li) {
            gsap.fromTo(li, { opacity: 0.18, x: -16 }, {
                opacity: 1, x: 0, ease: 'none',
                scrollTrigger: { trigger: li, start: 'top 88%', end: 'top 62%', scrub: 0.4 }
            });
        });
    }

    /* Paquetes · en escritorio se apilan: cuando llega el siguiente,
       el anterior se hace un poco más chico y se oscurece. */
    function plansScene(gsap, desk) {
        var cards = qa('[data-plan-card]');
        if (!cards.length) return;
        if (!desk) {
            cards.forEach(function (li) {
                gsap.fromTo(q('.plan__card', li), { y: 50, opacity: 0.3 }, {
                    y: 0, opacity: 1, ease: 'none',
                    scrollTrigger: { trigger: li, start: 'top 92%', end: 'top 60%', scrub: 0.4 }
                });
            });
            return;
        }
        cards.forEach(function (li, i) {
            var next = cards[i + 1];
            if (!next) return;
            gsap.fromTo(q('.plan__card', li), { scale: 1, filter: 'brightness(1)' }, {
                scale: 0.94, filter: 'brightness(0.9)', ease: 'none',
                scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: 0.3 }
            });
            var shots = q('.plan__shots', li);
            // Los ejemplos del paquete anterior se apagan del todo: si no, se
            // asomarían detrás de los del siguiente cuando las tarjetas se apilan.
            if (shots) gsap.fromTo(shots, { autoAlpha: 1 }, {
                autoAlpha: 0, ease: 'none',
                scrollTrigger: { trigger: next, start: 'top 90%', end: 'top 55%', scrub: 0.3 }
            });
        });
    }

    /* Ejemplo · la página de Between Us se recorre dentro del navegador
       y del teléfono a la vez, y la nota del lado marca qué estás viendo. */
    function demoScene(gsap, desk) {
        var stage = q('[data-demo]');
        if (!stage) return;
        var view = q('[data-demo-view]', stage);
        var img = q('[data-demo-img]', stage);
        var phone = q('[data-demo-phone]', stage);
        var phoneImg = q('[data-demo-phone-img]', stage);
        var notes = qa('[data-demo-notes] li', stage);
        // Dónde empieza cada parte del sitio, como fracción del recorrido
        var marks = [0, 0.12, 0.42, 0.66, 0.84];

        var travel = function (box, pic) {
            return function () { return -Math.max(0, pic.offsetHeight - box.clientHeight); };
        };
        var tl = gsap.timeline({
            defaults: { ease: 'none' },
            scrollTrigger: desk
                ? {
                    trigger: stage, start: 'top top', end: '+=320%', pin: true, scrub: 0.6,
                    anticipatePin: 1, invalidateOnRefresh: true,
                    onUpdate: function (self) {
                        var p = self.progress, on = 0;
                        marks.forEach(function (m, i) { if (p >= m) on = i; });
                        notes.forEach(function (n, i) { n.classList.toggle('is-on', i === on); });
                    }
                }
                : { trigger: stage, start: 'top 70%', end: 'bottom 30%', scrub: 0.6, invalidateOnRefresh: true }
        });
        tl.to({}, { duration: 0.06 })
          .to(img, { y: travel(view, img), duration: 1 })
          .to(phoneImg, { y: travel(phone, phoneImg), duration: 1 }, '<')
          .to({}, { duration: 0.06 });
    }

    /* Cómo trabajamos · en escritorio los pasos corren de lado */
    function howScene(gsap, desk) {
        var stage = q('[data-how]');
        if (!stage) return;
        var track = q('[data-how-track]', stage);
        var steps = qa('.how__step', stage);
        if (!desk) {
            gsap.fromTo(steps, { y: 40, opacity: 0.2 }, {
                y: 0, opacity: 1, ease: 'none', stagger: 0.2,
                scrollTrigger: { trigger: track, start: 'top 85%', end: 'bottom 70%', scrub: 0.4 }
            });
            return;
        }
        var dist = function () {
            var cs = window.getComputedStyle(stage);
            var inner = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
            return -Math.max(0, track.scrollWidth - inner);
        };
        gsap.to(track, {
            x: dist, ease: 'none',
            scrollTrigger: {
                trigger: stage, start: 'top top', end: function () { return '+=' + Math.abs(dist()) * 1.2; },
                pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true
            }
        });
    }

    /* ---------- 3. Celular ----------
       vex.js ya hace entrar cada bloque al aparecer. Aquí, lo propio:
       el ejemplo de Between Us se recorre solo dentro del navegador y del
       teléfono, en bucle lento, mientras está a la vista, y la nota
       del lado acompaña la parte que se está viendo. */
    function initMobile() {
        var M = window.VEXMobile;
        var stage = q('[data-demo]');
        if (!M || !stage || !('IntersectionObserver' in window)) return;
        var mq = window.matchMedia(M.query);
        var pairs = [
            [q('[data-demo-view]', stage), q('[data-demo-img]', stage)],
            [q('[data-demo-phone]', stage), q('[data-demo-phone-img]', stage)]
        ];
        var notes = qa('[data-demo-notes] li', stage);
        var marks = [0, 0.12, 0.42, 0.66, 0.84];
        var CYCLE = 26000; // ms de ida; la vuelta es igual
        var t0 = 0, raf = 0, on = false;

        function distances() {
            return pairs.map(function (p) { return Math.max(0, p[1].offsetHeight - p[0].clientHeight); });
        }
        function frame(now) {
            raf = 0;
            if (!on || !mq.matches) return;
            if (!t0) t0 = now;
            var u = ((now - t0) % (CYCLE * 2)) / CYCLE;       // 0..2
            var p = u <= 1 ? u : 2 - u;                          // ida y vuelta
            // Pausa breve en cada extremo y suavizado tipo «ease-in-out»
            var k = Math.min(1, Math.max(0, (p - 0.04) / 0.92));
            k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            var d = distances();
            pairs.forEach(function (pr, i) { pr[1].style.transform = 'translate3d(0,' + (-d[i] * k).toFixed(1) + 'px,0)'; });
            var at = 0;
            marks.forEach(function (m, i) { if (k >= m) at = i; });
            notes.forEach(function (n, i) { n.classList.toggle('is-now', i === at); });
            raf = window.requestAnimationFrame(frame);
        }
        var io = new IntersectionObserver(function (entries) {
            on = entries[0].isIntersecting && mq.matches;
            if (on && !raf) raf = window.requestAnimationFrame(frame);
        }, { threshold: 0.2 });
        io.observe(q('.demo__screens', stage));

        var reset = function () {
            if (mq.matches) return;
            on = false;
            pairs.forEach(function (pr) { pr[1].style.transform = ''; });
            notes.forEach(function (n) { n.classList.remove('is-now'); });
        };
        if (mq.addEventListener) mq.addEventListener('change', reset); else mq.addListener(reset);
    }

    /* ---------- 4. Dibujos de «Cómo trabajamos» ----------
       Se trazan la primera vez que aparecen (también dentro del recorrido
       lateral fijado). Con movimiento reducido quedan dibujados. */
    function initDrawings() {
        var arts = qa('.how__art');
        if (!arts.length || reduceMotion.matches || !('IntersectionObserver' in window)) return;
        document.documentElement.classList.add('draw-on');
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                if (!e.isIntersecting) return;
                e.target.classList.add('is-drawn');
                io.unobserve(e.target);
            });
        }, { threshold: 0.5 });
        arts.forEach(function (a) { io.observe(a); });
    }

    /* ---------- 5. Ejemplos animados de los paquetes ----------
       Cada video corre en bucle solo mientras se ve; con movimiento
       reducido se queda en su imagen fija (poster). */
    function initPlanVideos() {
        var vids = qa('[data-plan-video]');
        if (!vids.length || reduceMotion.matches || !('IntersectionObserver' in window)) return;
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (e) {
                var v = e.target;
                if (e.isIntersecting) {
                    var p = v.play();
                    if (p && p.catch) p.catch(function () {});
                } else {
                    v.pause();
                }
            });
        }, { threshold: 0.35 });
        vids.forEach(function (v) { io.observe(v); });
    }

    function start() {
        initPlanVideos();
        initDrawings();
        initSeek();
        initMotion();
        initMobile();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
