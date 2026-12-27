/* =====================================================================
   CLUB EMI GÉNIE CIVIL — INTERACTIONS & EXPÉRIENCE
   ===================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. BARRE DE PROGRESSION DE LECTURE
    const progressBar = document.createElement('div');
    progressBar.className = 'scroll-progress';
    document.body.appendChild(progressBar);

    // 2. NAVBAR AU DÉFILEMENT + PROGRESSION
    const navbar = document.getElementById('navbar');
    const onScroll = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        if (navbar) {
            navbar.classList.toggle('scrolled', scrollTop > 40);
        }
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    // 3. MENU BURGER MOBILE (généré automatiquement si absent)
    if (navbar) {
        const navLinks = navbar.querySelector('.nav-links');
        if (navLinks && !navbar.querySelector('.nav-toggle')) {
            const toggle = document.createElement('button');
            toggle.className = 'nav-toggle';
            toggle.type = 'button';
            toggle.setAttribute('aria-label', 'Ouvrir le menu');
            toggle.setAttribute('aria-expanded', 'false');
            toggle.innerHTML = '<span></span><span></span><span></span>';
            navbar.appendChild(toggle);

            const closeMenu = () => {
                toggle.classList.remove('open');
                navLinks.classList.remove('open');
                navbar.classList.remove('menu-open');
                toggle.setAttribute('aria-expanded', 'false');
                document.body.style.overflow = '';
            };

            toggle.addEventListener('click', () => {
                const isOpen = navLinks.classList.toggle('open');
                toggle.classList.toggle('open', isOpen);
                navbar.classList.toggle('menu-open', isOpen);
                toggle.setAttribute('aria-expanded', String(isOpen));
                document.body.style.overflow = isOpen ? 'hidden' : '';
            });

            navLinks.querySelectorAll('a').forEach(link => {
                link.addEventListener('click', closeMenu);
            });

            document.addEventListener('keydown', e => {
                if (e.key === 'Escape' && navLinks.classList.contains('open')) {
                    closeMenu();
                }
            });
        }
    }

    // 4. ANIMATIONS D'APPARITION AU DÉFILEMENT
    const revealTargets = document.querySelectorAll(
        '.card-royal, .highlight-box, .archive-box, .glass-panel, .db-file-row, .metric-item, .recrutement-box'
    );

    if (!prefersReducedMotion && 'IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        revealTargets.forEach((el, i) => {
            el.classList.add('reveal');
            el.style.transitionDelay = `${Math.min((i % 3) * 0.08, 0.24)}s`;
            revealObserver.observe(el);
        });
    }

    // 5. APPARITION FLUIDE DE LA VIDÉO HERO (sans flash d'image fixe)
    const heroVideo = document.getElementById('heroVideo');
    if (heroVideo) {
        const showHeroVideo = () => heroVideo.classList.add('is-ready');
        if (heroVideo.readyState >= 2) {
            showHeroVideo();
        } else {
            heroVideo.addEventListener('loadeddata', showHeroVideo, { once: true });
            heroVideo.addEventListener('canplay', showHeroVideo, { once: true });
        }
    }

    // 5b. LECTURE INTELLIGENTE DES VIDÉOS DE FOND (performance mobile)
    const bgVideos = document.querySelectorAll('video.bg-video-element, video.bg-video');
    if (bgVideos.length > 0 && 'IntersectionObserver' in window) {
        if (prefersReducedMotion) {
            bgVideos.forEach(v => v.pause());
        } else {
            const videoObserver = new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    const video = entry.target;
                    if (entry.isIntersecting) {
                        video.play().catch(() => {});
                    } else {
                        video.pause();
                    }
                });
            }, { threshold: 0.05 });

            bgVideos.forEach(v => videoObserver.observe(v));
        }
    }

    // 6. DÉFILEMENT FLUIDE POUR LES ANCRES INTERNES
    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (targetEl) {
                e.preventDefault();
                const offset = navbar ? navbar.offsetHeight : 0;
                const y = targetEl.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top: y, behavior: 'smooth' });
            }
        });
    });

    // 7. LIGHTBOX PLEIN ÉCRAN POUR LES IMAGES DES CARROUSELS
    let lightbox = null;
    let lightboxImg = null;

    const ensureLightbox = () => {
        if (lightbox) return;
        lightbox = document.createElement('div');
        lightbox.className = 'lightbox-overlay';
        lightbox.setAttribute('role', 'dialog');
        lightbox.setAttribute('aria-modal', 'true');
        lightbox.innerHTML = '<button type="button" class="lightbox-close" aria-label="Fermer">&times;</button><img src="" alt="">';
        document.body.appendChild(lightbox);
        lightboxImg = lightbox.querySelector('img');

        const close = () => {
            lightbox.classList.remove('active');
            document.body.style.overflow = '';
        };

        lightbox.addEventListener('click', e => {
            if (e.target === lightbox || e.target.classList.contains('lightbox-close')) {
                close();
            }
        });

        document.addEventListener('keydown', e => {
            if (e.key === 'Escape' && lightbox.classList.contains('active')) {
                close();
            }
        });
    };

    const openLightbox = (src, alt) => {
        ensureLightbox();
        lightboxImg.src = src;
        lightboxImg.alt = alt || '';
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    // 8. CARROUSELS AMÉLIORÉS (compteur, clavier, swipe tactile, lightbox)
    document.querySelectorAll('.carousel-container').forEach(carousel => {
        const slides = Array.from(carousel.querySelectorAll('.carousel-slide'));
        const prevBtn = carousel.querySelector('.prev');
        const nextBtn = carousel.querySelector('.next');
        if (slides.length === 0) return;

        let currentIndex = slides.findIndex(s => s.classList.contains('active'));
        if (currentIndex < 0) currentIndex = 0;

        // Compteur 01 / 04
        const counter = document.createElement('span');
        counter.className = 'carousel-counter';
        const pad = n => String(n).padStart(2, '0');
        carousel.appendChild(counter);

        const updateCounter = () => {
            counter.textContent = `${pad(currentIndex + 1)} / ${pad(slides.length)}`;
        };

        const showSlide = index => {
            if (index >= slides.length) currentIndex = 0;
            else if (index < 0) currentIndex = slides.length - 1;
            else currentIndex = index;

            slides.forEach((s, i) => s.classList.toggle('active', i === currentIndex));
            updateCounter();
        };

        showSlide(currentIndex);

        if (nextBtn) {
            nextBtn.setAttribute('aria-label', 'Image suivante');
            nextBtn.addEventListener('click', () => showSlide(currentIndex + 1));
        }

        if (prevBtn) {
            prevBtn.setAttribute('aria-label', 'Image précédente');
            prevBtn.addEventListener('click', () => showSlide(currentIndex - 1));
        }

        // Swipe tactile mobile
        let touchStartX = 0;
        carousel.addEventListener('touchstart', e => {
            touchStartX = e.changedTouches[0].screenX;
        }, { passive: true });

        carousel.addEventListener('touchend', e => {
            const deltaX = e.changedTouches[0].screenX - touchStartX;
            if (Math.abs(deltaX) > 45) {
                showSlide(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
            }
        }, { passive: true });

        // Lightbox au clic sur les photos
        slides.forEach(slide => {
            const img = slide.querySelector('img');
            if (img) {
                img.addEventListener('click', () => openLightbox(img.src, img.alt));
            }
        });
    });
});
