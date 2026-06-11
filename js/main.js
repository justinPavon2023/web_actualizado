/**
 * PYW MOTOREPUESTOS - ENGINE V3.0 (Clean Hub Edition)
 * Este archivo gestiona toda la interactividad del frontend, el carrito de compras, 
 * y las herramientas interactivas flotantes (Brújula, Voz, Calculadora, Eventos y Reseñas).
 */

document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================
       1. DATA BASE Y PRELOADER
    ========================================== */
    // Inventario de productos (Manteniendo la estructura original solicitada)
    const productos = [
        { id: 1, nombre: "Amortiguadores Pro", precio: 1250.00, categoria: "suspension", img: "assets/amoritguadores.png", ventas: 85 },
        { id: 2, nombre: "Carburador Universal", precio: 850.00, categoria: "motor", img: "assets/carburador.png", ventas: 73 },
        { id: 3, nombre: "Discos de Freno", precio: 600.00, categoria: "frenos", img: "assets/discosfrenos.png", ventas: 94 },
        { id: 4, nombre: "Bobina de Encendido", precio: 450.00, categoria: "electrico", img: "assets/bobina.png", ventas: 62 },
        { id: 5, nombre: "Cadena Reforzada", precio: 550.00, categoria: "motor", img: "assets/cadena.png", ventas: 48 },
        { id: 6, nombre: "Bombillos LED", precio: 250.00, categoria: "electrico", img: "assets/bombillos.png", ventas: 128 },
        { id: 7, nombre: "Pastillas de Freno", precio: 180.00, categoria: "frenos", img: "assets/pastillasfrenos.png", ventas: 110 },
        { id: 8, nombre: "Regulador de Voltaje", precio: 320.00, categoria: "electrico", img: "assets/reguladorvoltaje.png", ventas: 57 },
        { id: 9, nombre: "Filtro de Aire", precio: 150.00, categoria: "motor", img: "assets/filtro.png", ventas: 79 },
        { id: 10, nombre: "Kit de Clutch", precio: 980.00, categoria: "motor", img: "assets/clutch.png", ventas: 99 },
        { id: 11, nombre: "Motor de Arranque", precio: 1100.00, categoria: "electrico", img: "assets/motoresarranque.png", ventas: 67 },
        { id: 12, nombre: "CDI Racing", precio: 400.00, categoria: "electrico", img: "assets/CDI.png", ventas: 83 }
    ];

    // Cargar carrito desde almacenamiento local
    let carrito = JSON.parse(localStorage.getItem('pyw_cart_v3')) || [];

    // Helper para accesos seguros al DOM
    const el = (id) => document.getElementById(id);
    const qs = (s) => document.querySelector(s);
    const qsa = (s) => Array.from(document.querySelectorAll(s));

    // Marcar enlace activo en la navegación según la página actual
    (function markActiveNav() {
        const links = qsa('.nav-links a');
        if(links.length === 0) return;
        const current = window.location.pathname.split('/').pop() || 'index.html';
        links.forEach(a => {
            const href = a.getAttribute('href');
            if(!href) return;
            const target = href.split('/').pop();
            if(target === current || (target === 'index.html' && current === '')) a.classList.add('active');
            else a.classList.remove('active');
        });
    })();

    // Preloader Logic (seguro si el elemento existe)
    window.addEventListener('load', () => {
        const preloader = el('preloader');
        if (!preloader) return;
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => preloader.style.display = 'none', 600);
        }, 800);
    });

    /* ==========================================
       2. CURSOR PERSONALIZADO (Estilo Tech)
    ========================================== */
    const cursorDot = qs('.cursor-dot');
    const cursorRing = qs('.cursor-ring');

    // Refrescar qué elementos causan el efecto hover en el cursor
    function refreshHoverTargets() {
        const nodes = qsa('.hover-target, button, a, input, textarea, select');
        if(nodes.length === 0 || !cursorRing) return;
        nodes.forEach(elm => {
            elm.removeEventListener('mouseenter', addHoverEffect);
            elm.removeEventListener('mouseleave', removeHoverEffect);
            elm.addEventListener('mouseenter', addHoverEffect);
            elm.addEventListener('mouseleave', removeHoverEffect);
        });
    }

    function addHoverEffect() { cursorRing.classList.add('hover'); }
    function removeHoverEffect() { cursorRing.classList.remove('hover'); }
    refreshHoverTargets(); // Llamada inicial

    function initFaqToggle() {
        const faqRows = qsa('.faq-question-row');
        if (faqRows.length === 0) return;
        faqRows.forEach(row => {
            row.addEventListener('click', () => {
                const targetId = row.dataset.answer;
                const answerRow = el(targetId);
                if (!answerRow) return;
                const allAnswers = qsa('.faq-answer-row');
                allAnswers.forEach(r => {
                    if (r.id !== targetId) r.classList.add('hidden');
                });
                const icon = row.querySelector('.faq-icon');
                if (answerRow.classList.contains('hidden')) {
                    answerRow.classList.remove('hidden');
                    if (icon) icon.textContent = '−';
                } else {
                    answerRow.classList.add('hidden');
                    if (icon) icon.textContent = '+';
                }
                faqRows.forEach(r => {
                    const iconEl = r.querySelector('.faq-icon');
                    if (iconEl && r.dataset.answer !== targetId) iconEl.textContent = '+';
                });
            });
        });
    }
    function initTeamAccordion() {
        const triggers = qsa('.team-trigger');
        if (triggers.length === 0) return;
        triggers.forEach(trigger => {
            trigger.addEventListener('click', () => {
                const targetId = trigger.dataset.target;
                const detail = el(targetId);
                if (!detail) return;
                const allDetails = qsa('.team-detail');
                allDetails.forEach(d => {
                    if (d.id !== targetId) d.classList.add('hidden');
                });
                const allIcons = qsa('.team-icon');
                allIcons.forEach(icon => icon.textContent = '+');
                const icon = trigger.querySelector('.team-icon');
                if (detail.classList.contains('hidden')) {
                    detail.classList.remove('hidden');
                    if (icon) icon.textContent = '−';
                } else {
                    detail.classList.add('hidden');
                    if (icon) icon.textContent = '+';
                }
            });
        });
    }

    function initRouteLocator() {
        const findRouteBtn = el('findRouteBtn');
        const openMapsRouteBtn = el('openMapsRouteBtn');
        const routeDistance = el('routeDistance');
        const routeEta = el('routeEta');
        const routeStatus = el('routeStatus');
        const routeMapFrame = el('routeMapFrame');
        const destLat = 12.1474692;
        const destLng = -86.2392888;

        if (!findRouteBtn || !routeDistance || !routeEta || !routeStatus || !routeMapFrame) return;

        function toRad(value) {
            return value * Math.PI / 180;
        }

        function getDistanceKm(lat1, lng1, lat2, lng2) {
            const R = 6371;
            const dLat = toRad(lat2 - lat1);
            const dLng = toRad(lng2 - lng1);
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return R * c;
        }

        function formatMinutes(mins) {
            if (mins < 60) return `${mins} min`;
            const hours = Math.floor(mins / 60);
            const minutes = mins % 60;
            return `${hours} h ${minutes} min`;
        }

        function updateRouteFrame(lat, lng) {
            const url = `https://www.google.com/maps/dir/${lat},${lng}/${destLat},${destLng}`;
            if (openMapsRouteBtn) {
                openMapsRouteBtn.classList.remove('hidden');
                openMapsRouteBtn.onclick = () => window.open(url, '_blank');
            }
        }

        findRouteBtn.addEventListener('click', () => {
            if (!navigator.geolocation) {
                routeStatus.textContent = 'Tu navegador no admite geolocalización.';
                return;
            }
            routeStatus.textContent = 'Obteniendo ubicación...';
            navigator.geolocation.getCurrentPosition((position) => {
                const { latitude, longitude } = position.coords;
                const distance = getDistanceKm(latitude, longitude, destLat, destLng);
                const estimatedMinutes = Math.ceil((distance / 30) * 60);
                routeDistance.textContent = `Distancia estimada: ${distance.toFixed(1)} km`;
                routeEta.textContent = `Tiempo aproximado: ${formatMinutes(estimatedMinutes)}`;
                routeStatus.textContent = 'Ruta calculada desde tu ubicación. Usa el botón para abrir Google Maps.';
                updateRouteFrame(latitude, longitude);
            }, (error) => {
                routeStatus.textContent = 'No se pudo obtener tu ubicación. Verifica permisos y vuelve a intentar.';
            }, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            });
        });
    }

    initFaqToggle();
    initTeamAccordion();
    initRouteLocator();

    // Movimiento del cursor (solo si los elementos existen)
    if (cursorDot && cursorRing) {
        window.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            cursorDot.style.opacity = '1';
            cursorRing.style.opacity = '1';
            cursorDot.style.transform = `translate(${clientX}px, ${clientY}px)`;
            cursorRing.animate({ left: `${clientX}px`, top: `${clientY}px` }, { duration: 150, fill: "forwards" });
        });
    }

    /* ==========================================
       3. EFECTOS UI: TYPEWRITER, SCROLL Y TEMA
    ========================================== */
    // Subtítulo Animado en el Hero
    const textArray = ["Tu Rendimiento.", "Tu Seguridad.", "Tu Estilo Biker."];
    let textIdx = 0, charIdx = 0, isDeleting = false;
    const typeEl = document.getElementById('typewriter-text');
    
    function typeWriter() {
        if(!typeEl) return;
        const current = textArray[textIdx];
        if (isDeleting) { 
            typeEl.textContent = current.substring(0, charIdx - 1); 
            charIdx--; 
        } else { 
            typeEl.textContent = current.substring(0, charIdx + 1); 
            charIdx++; 
        }
        
        let speed = isDeleting ? 40 : 100;
        
        if (!isDeleting && charIdx === current.length) { 
            speed = 2500; // Pausa al completar la frase
            isDeleting = true; 
        } else if (isDeleting && charIdx === 0) { 
            isDeleting = false; 
            textIdx = (textIdx + 1) % textArray.length; 
            speed = 500; // Pausa antes de nueva frase
        }
        setTimeout(typeWriter, speed);
    }
    setTimeout(typeWriter, 1000);

    // Intersection Observer para revelar secciones al hacer scroll (si existen)
    if (document.querySelector('.section-scroll')) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => { if (entry.isIntersecting) entry.target.classList.add('visible'); });
        }, { threshold: 0.15 });
        document.querySelectorAll('.section-scroll').forEach(sec => observer.observe(sec));
    }

    // Eventos de ventana (Scroll)
    const navbarEl = el('navbar');
    const scrollProg = el('scroll-progress');
    window.addEventListener('scroll', () => {
        if(navbarEl) navbarEl.classList.toggle('scrolled', window.scrollY > 50);
        if(scrollProg) {
            const winScroll = document.documentElement.scrollTop;
            const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
            scrollProg.style.width = (winScroll / height) * 100 + "%";
        }
    });

    // Dark/Light Mode 
    const themeToggle = el('theme-toggle');
    if(themeToggle) themeToggle.addEventListener('click', () => {
        const isDark = document.body.getAttribute('data-theme') === 'dark';
        document.body.setAttribute('data-theme', isDark ? 'light' : 'dark');
        themeToggle.innerHTML = isDark ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    });

    // Mobile Menu Toggle
    const mobileMenu = el('mobile-menu');
    if(mobileMenu) mobileMenu.addEventListener('click', function() {
        const nav = document.querySelector('.nav-links');
        if(!nav) return;
        nav.classList.toggle('active');
        const icon = this.querySelector('i');
        if(icon) icon.className = nav.classList.contains('active') ? 'fas fa-times' : 'fas fa-bars';
    });

    // Lógica Tarjetas 3D y Pestañas
    document.querySelectorAll('.pyw-card-3d, .pyw-mvv-card').forEach(card => {
        card.addEventListener('mousemove', function (e) {
            const rect = this.getBoundingClientRect();
            const angleY = ((e.clientX - rect.left) - (rect.width/2)) / 25;
            const angleX = ((rect.height/2) - (e.clientY - rect.top)) / 25;
            this.style.transform = `perspective(1000px) rotateX(${angleX}deg) rotateY(${angleY}deg) translateY(-5px)`;
        });
        card.addEventListener('mouseleave', function () { 
            this.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateY(0)'; 
        });
    });

    const tabBtns = qsa('.pyw-tab-btn');
    if(tabBtns.length > 0) tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            tabBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            document.querySelectorAll('.pyw-tab-content').forEach(c => c.classList.remove('active'));
            const tgt = document.getElementById(this.getAttribute('data-target'));
            if(tgt) tgt.classList.add('active');
        });
    });

    /* ==========================================
       4. LÓGICA DEL CARRITO Y CATÁLOGO
    ========================================== */
    const gridProds = el('gridProductos');
    const badge = el('cart-count');
    const totalUI = el('total-precio');
    const listaCarrito = el('lista-carrito');
    const searchInput = el('searchInput');
    const btnFiltros = qsa('.btn-filtro');

    // Renderizar Productos
    function renderProductos(filtroStr = 'todos', searchStr = '') {
        if(!gridProds) return; // nothing to render here on other pages
        const cardsCurrent = document.querySelectorAll('.card-producto');
        cardsCurrent.forEach(card => card.classList.add('hiding'));

        setTimeout(() => {
            gridProds.innerHTML = '';
            const filtrados = productos.filter(p => {
                const matchCat = filtroStr === 'todos' || p.categoria === filtroStr;
                const matchSearch = p.nombre.toLowerCase().includes(searchStr.toLowerCase());
                return matchCat && matchSearch;
            });

            if(filtrados.length === 0) {
                gridProds.innerHTML = `<p class="w-100 text-center text-muted" style="grid-column: 1/-1;">No se encontraron repuestos.</p>`;
                return;
            }

            filtrados.forEach((prod, index) => {
                const card = document.createElement('div');
                card.className = 'card-producto hover-target';
                card.style.transitionDelay = `${index * 0.05}s`;
                card.innerHTML = `
                    <div class="card-img-wrap">
                        <img src="${prod.img}" alt="${prod.nombre}" loading="lazy">
                    </div>
                    <h4>${prod.nombre}</h4>
                    <h3 class="text-primary mt-2">C$ ${prod.precio.toFixed(2)}</h3>
                    <button class="btn-primary w-100 mt-4 hover-target btn-agregar-cat" data-id="${prod.id}">
                        <i class="fas fa-cart-plus"></i> Agregar
                    </button>
                `;
                gridProds.appendChild(card);
            });
            
            // Re-bindear eventos de los nuevos botones
            document.querySelectorAll('.btn-agregar-cat').forEach(btn => {
                btn.onclick = () => window.agregarAlCarrito(parseInt(btn.getAttribute('data-id')), 1);
            });
            refreshHoverTargets();
        }, 300);
    }

    function renderBestSellers() {
        const bestList = el('bestSellersList');
        if(!bestList) return;
        const top = productos
            .slice()
            .sort((a, b) => b.ventas - a.ventas)
            .slice(0, 4);

        bestList.innerHTML = '';
        top.forEach((prod, index) => {
            const card = document.createElement('div');
            card.className = 'card-producto hover-target';
            card.style.transitionDelay = `${index * 0.05}s`;
            card.innerHTML = `
                <div class="card-img-wrap">
                    <img src="${prod.img}" alt="${prod.nombre}" loading="lazy">
                </div>
                <h4>${prod.nombre}</h4>
                <span class="best-seller-badge">${prod.ventas} vendidos</span>
                <h3 class="text-primary mt-2">C$ ${prod.precio.toFixed(2)}</h3>
                <button class="btn-primary w-100 mt-4 hover-target btn-agregar-cat" data-id="${prod.id}">
                    <i class="fas fa-cart-plus"></i> Agregar
                </button>
            `;
            bestList.appendChild(card);
        });

        document.querySelectorAll('.btn-agregar-cat').forEach(btn => {
            btn.onclick = () => window.agregarAlCarrito(parseInt(btn.getAttribute('data-id')), 1);
        });
        refreshHoverTargets();
    }

    // Carga inicial solo si existe el contenedor del catálogo
    if(gridProds) renderProductos();
    renderBestSellers();

    // Filtros (si existen en la página)
    if(btnFiltros.length > 0) btnFiltros.forEach(btn => {
        btn.addEventListener('click', (e) => {
            btnFiltros.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderProductos(e.target.dataset.filtro, searchInput ? searchInput.value : '');
        });
    });
    if(searchInput) searchInput.addEventListener('input', (e) => {
        const activeEl = document.querySelector('.btn-filtro.active');
        const activeCat = activeEl ? activeEl.dataset.filtro : 'todos';
        renderProductos(activeCat, e.target.value);
    });

    // Operaciones del Carrito
    window.agregarAlCarrito = (id, cantidad = 1) => {
        const prod = productos.find(p => p.id === id);
        if(!prod) return;
        
        const item = carrito.find(i => i.id === id);
        if (item) item.cantidad += cantidad;
        else carrito.push({ ...prod, cantidad });

        actualizarCarritoUI();
        mostrarToast(`¡${prod.nombre} añadido al carrito!`);
        
        badge.classList.remove('pop-anim');
        void badge.offsetWidth; // force reflow
        badge.classList.add('pop-anim');
        if (navigator.vibrate) navigator.vibrate(50);
    };

    window.cambiarCantidad = (id, delta) => {
        const item = carrito.find(i => i.id === id);
        if(!item) return;
        item.cantidad += delta;
        if(item.cantidad <= 0) window.eliminarDelCarrito(id);
        else actualizarCarritoUI();
    };

    window.eliminarDelCarrito = (id) => {
        const el = document.getElementById(`cart-item-${id}`);
        if(el) {
            el.classList.add('removing');
            setTimeout(() => {
                carrito = carrito.filter(i => i.id !== id);
                actualizarCarritoUI();
            }, 300);
        }
    };

    function actualizarCarritoUI() {
        let total = 0, cantTotal = 0;
        
        if (carrito.length === 0) {
            listaCarrito.innerHTML = `
                <div class="carrito-vacio text-center" style="margin-top: 50px; color: var(--text-muted);">
                    <i class="fas fa-motorcycle floating-anim" style="font-size: 3rem; color: var(--primary); margin-bottom:15px;"></i>
                    <p>Tu moto necesita piezas.</p>
                </div>`;
        } else {
            listaCarrito.innerHTML = '';
            carrito.forEach(item => {
                total += item.precio * item.cantidad;
                cantTotal += item.cantidad;
                listaCarrito.innerHTML += `
                    <div class="item-carrito" id="cart-item-${item.id}">
                        <img src="${item.img}" alt="${item.nombre}">
                        <div class="item-info">
                            <h5>${item.nombre}</h5>
                            <span class="item-price">C$ ${item.precio.toFixed(2)}</span>
                            <div class="qty-controls">
                                <button class="qty-btn hover-target" onclick="cambiarCantidad(${item.id}, -1)"><i class="fas fa-minus"></i></button>
                                <span>${item.cantidad}</span>
                                <button class="qty-btn hover-target" onclick="cambiarCantidad(${item.id}, 1)"><i class="fas fa-plus"></i></button>
                            </div>
                        </div>
                        <button class="btn-eliminar hover-target" onclick="eliminarDelCarrito(${item.id})"><i class="fas fa-trash-alt"></i></button>
                    </div>
                `;
            });
            refreshHoverTargets();
        }
        badge.innerText = cantTotal;
        totalUI.innerText = `C$ ${total.toFixed(2)}`;
        localStorage.setItem('pyw_cart_v3', JSON.stringify(carrito));
    }

    function mostrarToast(msg) {
        const container = el('toast-container');
        if(!container) return;
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<i class="fas fa-check-circle"></i> <span>${msg}</span>`;
        container.appendChild(toast);
        setTimeout(() => {
            toast.classList.add('hide');
            setTimeout(() => toast.remove(), 300);
        }, 2500);
    }

    // Toggle Vista Carrito
    const overlayCarrito = el('overlay-carrito');
    const sidebarCarrito = el('sidebarCarrito');
    
    function toggleCarrito(forceClose = false) {
        if(!sidebarCarrito || !overlayCarrito) return;
        if(forceClose || sidebarCarrito.classList.contains('open')) {
            sidebarCarrito.classList.remove('open');
            overlayCarrito.classList.remove('open');
        } else {
            sidebarCarrito.classList.add('open');
            overlayCarrito.classList.add('open');
        }
    }

    if(el('btnAbrirCarrito')) el('btnAbrirCarrito').onclick = () => toggleCarrito();
    if(el('btnCerrarCarrito')) el('btnCerrarCarrito').onclick = () => toggleCarrito(true);
    if(overlayCarrito) overlayCarrito.onclick = () => toggleCarrito(true);

    // Proceso de Checkout (WhatsApp + Confetti)
    if(el('btnComprar')) el('btnComprar').addEventListener('click', function() {
        if(carrito.length === 0) { alert("Tu carrito está vacío."); return; }
        
        // Confetti!
        let end = Date.now() + (2 * 1000);
        let colors = ['#009688', '#ffffff'];
        (function frame() {
            confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, colors: colors });
            confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, colors: colors });
            if (Date.now() < end) requestAnimationFrame(frame);
        }());

        let mensaje = "Hola *PyW Motorepuestos*, mi pedido es:%0A%0A";
        let total = 0;
        carrito.forEach(i => {
            mensaje += `▪ ${i.cantidad}x ${i.nombre} (C$ ${i.precio})%0A`;
            total += i.precio * i.cantidad;
        });
        mensaje += `%0A*Total Estimado: C$ ${total.toFixed(2)}*%0A%0AQuiero coordinar el pago/entrega.`;

        setTimeout(() => {
            window.open(`https://wa.me/50582030935?text=${mensaje}`, '_blank');
            carrito = []; actualizarCarritoUI(); toggleCarrito(true);
        }, 1500);
    });

    function sendSuggestionToWhatsapp() {
        const input = el('suggestionText');
        if (!input) return;
        const content = input.value.trim() || 'Hola PyW, tengo una sugerencia para mejorar el sitio.';
        const mensaje = encodeURIComponent(`Hola PyW, tengo una sugerencia:\n\n${content}`);
        window.open(`https://wa.me/50582033782?text=${mensaje}`, '_blank');
    }

    const whatsSuggestionBtn = el('whatsappSuggestionBtn');
    if (whatsSuggestionBtn) whatsSuggestionBtn.addEventListener('click', sendSuggestionToWhatsapp);

    /* ==========================================
       5. GESTIÓN DEL HUB DE HERRAMIENTAS FLOTANTES
    ========================================== */
    const mainToolBtn = el('mainToolBtn');
    const toolHub = el('toolHub');
    const modalTool = el('modalTool');
    const modalBody = el('modalBody');
    const modalTitle = el('modalTitle');
    const closeModalBtn = el('closeModalBtn');

    if(mainToolBtn && toolHub) mainToolBtn.onclick = () => toolHub.classList.toggle('active');
    if(closeModalBtn && modalTool) closeModalBtn.onclick = () => {
        modalTool.classList.remove('open');
        if(window.currentOrientationHandler) window.removeEventListener('deviceorientation', window.currentOrientationHandler);
        if(window.currentSpeechRecog && window.isRecordingVoice) window.currentSpeechRecog.stop();
    };

    // Al hacer clic en un icono de herramienta (si existen botones)
    const toolBtns = qsa('.tool-btn');
    if(toolBtns.length > 0 && modalTool && toolHub) toolBtns.forEach(btn => {
        btn.onclick = () => {
            const tool = btn.getAttribute('data-tool');
            toolHub.classList.remove('active');
            abrirModalHerramienta(tool);
        };
    });

    // Función Router para Inyectar Contenido en el Modal
    function abrirModalHerramienta(toolName) {
        modalTool.classList.add('open');
        modalBody.innerHTML = ''; // Limpiar previo

        switch(toolName) {
            case 'calc':
                modalTitle.innerHTML = '<i class="fas fa-calculator"></i> Calculadora PyW';
                modalBody.innerHTML = `
                    <input type="text" class="calc-display" id="calcDisp" value="0" readonly>
                    <div class="calc-grid">
                        <button class="calc-btn hover-target" onclick="pywCalc('7')">7</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('8')">8</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('9')">9</button>
                        <button class="calc-btn op hover-target" onclick="pywCalc('/')">÷</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('4')">4</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('5')">5</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('6')">6</button>
                        <button class="calc-btn op hover-target" onclick="pywCalc('*')">×</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('1')">1</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('2')">2</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('3')">3</button>
                        <button class="calc-btn op hover-target" onclick="pywCalc('-')">-</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('C')">C</button>
                        <button class="calc-btn hover-target" onclick="pywCalc('0')">0</button>
                        <button class="calc-btn eq hover-target" onclick="pywCalc('=')">=</button>
                        <button class="calc-btn op hover-target" onclick="pywCalc('+')">+</button>
                    </div>
                `;
                break;

            case 'compass':
                modalTitle.innerHTML = '<i class="fas fa-compass"></i> Brújula Biker';
                modalBody.innerHTML = `
                    <div class="text-center">
                        <div class="compass-container">
                            <div class="compass-dial" id="compassDial">
                                <i class="fas fa-location-arrow compass-needle"></i>
                            </div>
                        </div>
                        <h4 id="compassText" class="mt-4 text-primary" style="font-size: 1.5rem;">0° N</h4>
                        <p class="text-muted mt-2" style="font-size: 0.9rem;">Oriéntate hacia tu próxima aventura o hacia PyW Motorepuestos.</p>
                        <button id="btnCompassReq" class="btn-primary btn-sm mt-3 hover-target">Calibrar Sensores</button>
                    </div>
                `;
                initCompassTool();
                break;

            case 'voice':
                modalTitle.innerHTML = '<i class="fas fa-microphone"></i> Comando de Voz';
                modalBody.innerHTML = `
                    <div class="text-center py-4">
                        <button id="btnVoice" class="btn-voice hover-target mb-3"><i class="fas fa-microphone-alt"></i></button>
                        <h4 id="voiceStatus" class="text-primary">Haz clic para hablar</h4>
                        <p class="text-muted mt-2" style="font-size: 0.85rem;">Prueba decir: <b>"Ver catálogo"</b> o <b>"Abrir carrito"</b></p>
                        <textarea id="voiceOutput" class="tool-input mt-4" rows="2" placeholder="Tu transcripción aparecerá aquí..." readonly></textarea>
                    </div>
                `;
                initVoiceTool();
                break;

            case 'calendar':
                modalTitle.innerHTML = '<i class="fas fa-calendar-alt"></i> Calendario de Rutas';
                modalBody.innerHTML = `
                    <div class="calendar-header">
                        <button id="prevMonth" class="hover-target"><i class="fas fa-chevron-left"></i></button>
                        <h4 id="monthYear">Mayo 2026</h4>
                        <button id="nextMonth" class="hover-target"><i class="fas fa-chevron-right"></i></button>
                    </div>
                    <div class="calendar-grid">
                        <div>Do</div><div>Lu</div><div>Ma</div><div>Mi</div><div>Ju</div><div>Vi</div><div>Sa</div>
                    </div>
                    <div class="calendar-days" id="calendarDays"></div>
                    <p class="text-muted text-center mt-3" style="font-size: 0.8rem;">Haz clic en un día para programar un cambio de aceite o ruta.</p>
                `;
                initCalendarTool();
                break;

            case 'reviews':
                modalTitle.innerHTML = '<i class="fas fa-star"></i> Testimonios en Vivo';
                modalBody.innerHTML = `
                    <div style="background: rgba(0,0,0,0.1); padding: 15px; border-radius: 10px; margin-bottom: 20px;">
                        <form id="formReview">
                            <input type="text" id="revName" class="tool-input mb-2 hover-target" placeholder="Tu Nombre o Apodo" required>
                            <div class="star-rating mb-2" id="starRating">
                                <i class="fas fa-star active" data-val="1"></i><i class="fas fa-star active" data-val="2"></i>
                                <i class="fas fa-star active" data-val="3"></i><i class="fas fa-star active" data-val="4"></i>
                                <i class="fas fa-star active" data-val="5"></i>
                            </div>
                            <input type="hidden" id="revStars" value="5">
                            <textarea id="revText" class="tool-input mb-2 hover-target" rows="2" placeholder="¿Qué te parecieron los repuestos?" required></textarea>
                            <button type="submit" class="btn-primary btn-sm w-100 hover-target">Publicar Reseña</button>
                        </form>
                    </div>
                    <div id="reviewsList" style="max-height: 250px; overflow-y: auto; padding-right: 5px;"></div>
                `;
                initReviewsTool();
                break;
        }
        refreshHoverTargets();
    }


    /* ==========================================
       6. FUNCIONALIDADES ESPECÍFICAS DE HERRAMIENTAS
    ========================================== */
    
    // --- 6.1 CALCULADORA ---
    window.pywCalc = (val) => {
        const disp = document.getElementById('calcDisp');
        if(!disp) return;
        
        if (val === 'C') { disp.value = '0'; return; }
        if (val === '=') {
            try { 
                // Eval simple y seguro para calculadora básica
                let res = new Function('return ' + disp.value)();
                // Redondear a 4 decimales si es necesario
                disp.value = Math.round(res * 10000) / 10000;
            } catch(e) { disp.value = "Error"; }
            return;
        }
        
        if(disp.value === '0' || disp.value === 'Error') disp.value = val;
        else disp.value += val;
    };

    // --- 6.2 BRÚJULA ---
    function initCompassTool() {
        const compassDial = document.getElementById('compassDial');
        const compassText = document.getElementById('compassText');
        const btnCompassReq = document.getElementById('btnCompassReq');

        window.currentOrientationHandler = function(e) {
            let deg = 0;
            if (e.webkitCompassHeading) deg = e.webkitCompassHeading; // iOS
            else if (e.alpha !== null) deg = 360 - e.alpha; // Android

            compassDial.style.transform = `rotate(${-deg}deg)`;
            
            const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO", "N"];
            let dirStr = dirs[Math.round((deg % 360) / 45)];
            compassText.innerText = `${Math.round(deg)}° ${dirStr}`;
        };

        btnCompassReq.addEventListener('click', () => {
            if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
                DeviceOrientationEvent.requestPermission()
                    .then(state => { if (state === 'granted') window.addEventListener('deviceorientation', window.currentOrientationHandler); })
                    .catch(e => alert("Error de permisos: " + e));
            } else {
                window.addEventListener('deviceorientation', window.currentOrientationHandler);
                btnCompassReq.innerText = "¡Calibrando!";
                btnCompassReq.classList.add('btn-outline');
            }
        });
    }

    // --- 6.3 COMANDO DE VOZ ---
    function initVoiceTool() {
        const btnVoice = document.getElementById('btnVoice');
        const voiceStatus = document.getElementById('voiceStatus');
        const voiceOutput = document.getElementById('voiceOutput');
        
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRec) {
            voiceStatus.innerText = "No soportado en este navegador.";
            btnVoice.style.opacity = '0.5';
            return;
        }

        window.currentSpeechRecog = new SpeechRec();
        window.currentSpeechRecog.lang = 'es-ES';
        window.currentSpeechRecog.continuous = false;
        window.isRecordingVoice = false;

        btnVoice.addEventListener('click', () => {
            if(window.isRecordingVoice) { window.currentSpeechRecog.stop(); return; }
            window.currentSpeechRecog.start();
            window.isRecordingVoice = true;
            btnVoice.classList.add('recording');
            voiceStatus.innerText = "Escuchando... ¡Habla ahora!";
            voiceOutput.value = "";
        });

        window.currentSpeechRecog.onresult = (e) => {
            const result = e.results[0][0].transcript;
            voiceOutput.value = result;
            
            // Acciones Mágicas
            const lower = result.toLowerCase();
            if(lower.includes("catálogo") || lower.includes("repuesto")) {
                document.querySelector('.close-modal').click();
                window.location.hash = "#catalogo";
                mostrarToast("Llevándote al catálogo...");
            } 
            else if(lower.includes("carrito")) {
                document.querySelector('.close-modal').click();
                document.getElementById('btnAbrirCarrito').click();
            }
            else {
                voiceStatus.innerHTML = `Oí: <b>"${result}"</b>`;
            }
        };

        window.currentSpeechRecog.onend = () => { 
            window.isRecordingVoice = false;
            btnVoice.classList.remove('recording'); 
            if(voiceStatus.innerText.includes("Escuchando")) voiceStatus.innerText = "Haz clic para hablar"; 
        };
    }

    // --- 6.4 CALENDARIO DE EVENTOS ---
    function initCalendarTool() {
        const calDays = document.getElementById('calendarDays');
        const monthYear = document.getElementById('monthYear');
        let currDate = new Date();
        // Guardar eventos en localStorage
        let eventsData = JSON.parse(localStorage.getItem('pyw_events')) || {};

        function buildCalendar() {
            if(!calDays) return;
            calDays.innerHTML = '';
            const y = currDate.getFullYear();
            const m = currDate.getMonth();
            const firstDay = new Date(y, m, 1).getDay();
            const daysInMonth = new Date(y, m + 1, 0).getDate();
            
            const monthNames = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
            monthYear.innerText = `${monthNames[m]} ${y}`;

            // Padding inicial
            for(let i=0; i<firstDay; i++) { calDays.innerHTML += `<div class="cal-cell empty"></div>`; }
            
            // Días reales
            for(let d=1; d<=daysInMonth; d++) {
                const dateKey = `${y}-${m+1}-${d}`;
                const hasEvent = eventsData[dateKey] ? 'has-event' : '';
                const cell = document.createElement('div');
                cell.className = `cal-cell hover-target ${hasEvent}`;
                cell.innerText = d;
                
                cell.onclick = () => {
                    const existing = eventsData[dateKey];
                    const msg = existing ? `Evento guardado: ${existing}\n\nIngresa un nuevo texto para sobrescribir (o déjalo en blanco para borrar):` : `Añade un evento o recordatorio para el ${d}/${m+1}/${y}:`;
                    const input = prompt(msg);
                    
                    if(input !== null) {
                        if(input.trim() === '') delete eventsData[dateKey];
                        else eventsData[dateKey] = input;
                        
                        localStorage.setItem('pyw_events', JSON.stringify(eventsData));
                        buildCalendar();
                    }
                };
                calDays.appendChild(cell);
            }
            refreshHoverTargets();
        }
        buildCalendar();
        
        document.getElementById('prevMonth').onclick = () => { currDate.setMonth(currDate.getMonth() - 1); buildCalendar(); };
        document.getElementById('nextMonth').onclick = () => { currDate.setMonth(currDate.getMonth() + 1); buildCalendar(); };
    }

    // --- 6.5 SISTEMA DE RESEÑAS EN VIVO ---
    function initReviewsTool() {
        const revList = document.getElementById('reviewsList');
        const formRev = document.getElementById('formReview');
        
        // Base inicial
        let storedReviews = JSON.parse(localStorage.getItem('pyw_reviews_db')) || [
            { name: "Carlos", stars: 5, text: "Excelente calidad. El CDI racing funcionó perfecto en mi moto." },
            { name: "Ana P.", stars: 4, text: "Buen precio, aunque el envío tardó un poco hasta León." }
        ];

        function drawReviews() {
            if(!revList) return;
            revList.innerHTML = '';
            // Mostrar inverso cronológico
            storedReviews.slice().reverse().forEach(r => {
                let sHTML = '';
                for(let i=0; i<5; i++) sHTML += `<i class="fas fa-star ${i<r.stars ? 'active' : ''}"></i>`;
                revList.innerHTML += `
                    <div class="review-card">
                        <div class="review-header">
                            <span class="review-name">${r.name}</span>
                            <span class="review-stars">${sHTML}</span>
                        </div>
                        <div class="review-text">"${r.text}"</div>
                    </div>
                `;
            });
        }
        drawReviews();

        // Lógica de calificación con estrellas
        const starsUI = document.querySelectorAll('#starRating i');
        const starsInp = document.getElementById('revStars');
        starsUI.forEach(s => {
            s.addEventListener('click', function() {
                let val = parseInt(this.getAttribute('data-val'));
                starsInp.value = val;
                starsUI.forEach(icon => {
                    if(parseInt(icon.getAttribute('data-val')) <= val) icon.classList.add('active');
                    else icon.classList.remove('active');
                });
            });
        });

        // Enviar nueva reseña
        formRev.addEventListener('submit', (e) => {
            e.preventDefault();
            storedReviews.push({
                name: document.getElementById('revName').value,
                stars: parseInt(document.getElementById('revStars').value),
                text: document.getElementById('revText').value
            });
            localStorage.setItem('pyw_reviews_db', JSON.stringify(storedReviews));
            drawReviews();
            e.target.reset();
            starsUI.forEach(icon => icon.classList.add('active')); // Reset
            mostrarToast("¡Gracias por tu reseña!");
        });

        // Simulación de Fake "Real Time" Updates (Solo si el modal está abierto)
        const fakeN = ["Roberto G.", "Luis J.", "Marta V.", "Biker_Nica"];
        const fakeT = ["Me salvó la vida encontrar esta bujía.", "100% recomendado para talleres.", "Llantas de excelente agarre."];
        
        window.reviewInterval = setInterval(() => {
            if(document.getElementById('modalTool').classList.contains('open') && document.getElementById('reviewsList')) {
                // 30% probabilidad de generar una review cada X segundos
                if(Math.random() > 0.7) { 
                    storedReviews.push({ 
                        name: fakeN[Math.floor(Math.random()*fakeN.length)], 
                        stars: 5, 
                        text: fakeT[Math.floor(Math.random()*fakeT.length)] 
                    });
                    localStorage.setItem('pyw_reviews_db', JSON.stringify(storedReviews));
                    drawReviews();
                }
            }
        }, 15000); 
    }

    if(badge && listaCarrito && totalUI) actualizarCarritoUI();
});