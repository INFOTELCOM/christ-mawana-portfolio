
(() => {
    const progress = document.getElementById('progress');
    const nav = document.getElementById('navLinks');
    const menu = document.getElementById('menuToggle');
    const header = document.querySelector('.nav');
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ==========================================
    // 1. BARRE DE PROGRESSION GÉNÉRALE
    // ==========================================

    const update = () => {
        const root = document.documentElement;
        const max = root.scrollHeight - root.clientHeight;

        if (progress) {
            progress.style.width =
                `${max > 0 ? root.scrollTop / max * 100 : 0}%`;
        }

        header?.classList.toggle('scrolled', root.scrollTop > 12);
    };

    addEventListener('scroll', update, { passive: true });
    update();

    // ==========================================
    // 2. MENU DE NAVIGATION MOBILE
    // ==========================================

    if (menu && nav) {
        const close = () => {
            nav.classList.remove('open');
            menu.textContent = '☰';
            menu.setAttribute('aria-expanded', 'false');
        };

        menu.addEventListener('click', () => {
            const open = nav.classList.toggle('open');

            menu.textContent = open ? '×' : '☰';
            menu.setAttribute('aria-expanded', String(open));
        });

        nav.querySelectorAll('a').forEach((a) => {
            a.addEventListener('click', close);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') close();
        });
    }

    // ==========================================
    // 3. ANIMATIONS AU DÉFILEMENT
    // ==========================================

    if ('IntersectionObserver' in window) {
        const reveal = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        reveal.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -35px 0px'
            }
        );

        document.querySelectorAll('.reveal').forEach((el, i) => {
            if (!reduced && el.classList.contains('skill-card')) {
                el.style.transitionDelay = `${i % 3 * 90}ms`;
            }

            reveal.observe(el);
        });

        // ==========================================
        // 4. COMPTEURS ANIMÉS
        // ==========================================

        const counters = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const el = entry.target;
                    const target = Number(el.dataset.count);
                    const start = performance.now();
                    const duration = reduced ? 0 : 950;

                    const tick = (now) => {
                        const t = Math.min(
                            1,
                            (now - start) / Math.max(1, duration)
                        );

                        el.textContent = String(
                            Math.round(
                                target * (1 - Math.pow(1 - t, 4))
                            )
                        );

                        if (t < 1) {
                            requestAnimationFrame(tick);
                        }
                    };

                    requestAnimationFrame(tick);
                    counters.unobserve(el);
                });
            },
            { threshold: 0.7 }
        );

        document.querySelectorAll('[data-count]').forEach((el) => {
            counters.observe(el);
        });

    } else {
        document.querySelectorAll('.reveal').forEach((el) => {
            el.classList.add('visible');
        });
    }

    // ==========================================
    // 5. EFFETS 3D SUR LES CARTES EXPERTISES
    // ==========================================

    if (!reduced && matchMedia('(pointer:fine)').matches) {
        document.querySelectorAll('.skill-card').forEach((card) => {

            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();

                const x = (event.clientX - rect.left) / rect.width - 0.5;
                const y = (event.clientY - rect.top) / rect.height - 0.5;

                card.style.transform = `
                    perspective(900px)
                    rotateY(${x * 3.2}deg)
                    rotateX(${-y * 3.2}deg)
                    translateY(-5px)
                `;
            });

            card.addEventListener('pointerleave', () => {
                card.style.transform = '';
            });
        });
    }

    // ==========================================
    // 6. GALERIE PHOTO - CARROUSEL
    // ==========================================

    const gallery = document.getElementById('galleryViewport');
    const track = document.getElementById('galleryTrack');

    if (gallery && track) {
        const cards = [...track.querySelectorAll('.gallery-card')];

        const current = document.getElementById('galleryCurrent');
        const bar = document.getElementById('galleryProgress');

        const prev = document.getElementById('galleryPrev');
        const next = document.getElementById('galleryNext');

        let activeIndex = 0;
        let scrollTimer;

        // Synchronisation du compteur et de la progression
        const updateGallery = () => {
            if (!cards.length) {
                if (current) current.textContent = '00';
                if (bar) bar.style.width = '0%';
                return;
            }

            const viewportCenter =
                gallery.getBoundingClientRect().left +
                gallery.clientWidth / 2;

            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.left + rect.width / 2;
                const distance = Math.abs(viewportCenter - cardCenter);

                if (distance < closestDistance) {
                    closestDistance = distance;
                    closestIndex = index;
                }
            });

            activeIndex = closestIndex;

            if (current) {
                current.textContent =
                    String(activeIndex + 1).padStart(2, '0');
            }

            if (bar) {
                bar.style.width =
                    `${((activeIndex + 1) / cards.length) * 100}%`;
            }

            if (prev) {
                prev.disabled = activeIndex === 0;
            }

            if (next) {
                next.disabled = activeIndex === cards.length - 1;
            }
        };

        // Aller à une photo précise
        const goToCard = (index) => {
            if (!cards.length) return;

            const target = Math.max(
                0,
                Math.min(cards.length - 1, index)
            );

            cards[target].scrollIntoView({
                behavior: reduced ? 'auto' : 'smooth',
                block: 'nearest',
                inline: 'center'
            });

            activeIndex = target;
        };

        // Bouton précédent
        prev?.addEventListener('click', () => {
            goToCard(activeIndex - 1);
        });

        // Bouton suivant
        next?.addEventListener('click', () => {
            goToCard(activeIndex + 1);
        });

        // Synchronisation lors du défilement manuel
        gallery.addEventListener('scroll', () => {
            clearTimeout(scrollTimer);

            scrollTimer = setTimeout(() => {
                updateGallery();
            }, 70);
        }, { passive: true });

        // Adaptation aux changements de taille d'écran
        addEventListener('resize', updateGallery);

        // Initialisation
        updateGallery();

        // ==========================================
        // 7. LIGHTBOX - AFFICHAGE GRAND FORMAT
        // ==========================================

        const dialog = document.getElementById('imageLightbox');
        const large = document.getElementById('lightboxImage');
        const caption = document.getElementById('lightboxCaption');
        const closeButton = document.getElementById('lightboxClose');

        cards.forEach((card) => {
            const img = card.querySelector('img');

            img?.addEventListener('click', () => {
                if (
                    !dialog ||
                    !large ||
                    typeof dialog.showModal !== 'function'
                ) {
                    return;
                }

                // Image sélectionnée
                large.src = img.currentSrc || img.src;
                large.alt = img.alt || 'Photographie de la galerie';

                // Titre et description
                const title =
                    card.querySelector('h3')?.textContent?.trim() || '';

                const description =
                    card.querySelector('.gallery-caption p')
                        ?.textContent?.trim() || '';

                if (caption) {
                    caption.textContent = description
                        ? `${title} — ${description}`
                        : title || img.alt;
                }

                dialog.showModal();
            });
        });

        // Fermeture avec le bouton
        closeButton?.addEventListener('click', () => {
            if (dialog?.open) {
                dialog.close();
            }
        });

        // Fermeture en cliquant sur le fond
        dialog?.addEventListener('click', (event) => {
            if (event.target === dialog) {
                dialog.close();
            }
        });
    }

    // ==========================================
    // 8. FORMULAIRE DE CONTACT
    // ==========================================

    const form = document.querySelector('.contact-form');

    form?.addEventListener('submit', () => {
        const button = form.querySelector('button[type="submit"]');

        if (!button || !form.reportValidity()) return;

        button.disabled = true;
        button.textContent = 'Envoi en cours…';
    });

})();
