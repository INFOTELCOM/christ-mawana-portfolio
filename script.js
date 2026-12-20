(() => {
    'use strict';

    const progress = document.getElementById('progress');
    const nav = document.getElementById('navLinks');
    const menu = document.getElementById('menuToggle');
    const header = document.querySelector('.nav');

    const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    // ==========================================
    // 0. THE INFINITE GATE — INTRODUCTION
    // ==========================================

    const loader = document.getElementById('introLoader');
    const skipIntro = document.getElementById('introSkip');
    const introProgress = document.getElementById('introProgress');
    const introPercent = document.getElementById('introPercent');
    const introStatus = document.getElementById('introStatus');
    const introCanvas = document.getElementById('introCanvas');

    if (loader) {
        document.body.classList.add('intro-active');

        let introFinished = false;
        let resourcesFinished = false;
        let particlesFrame = null;
        let progressTimer = null;
        let resizeHandler = null;

        const startedAt = performance.now();
        const minimumDuration = reduced ? 250 : 3400;
        const maximumWait = reduced ? 700 : 5200;

        let resourceProgress = 5;

        const setIntroProgress = (value) => {
            const percentage = Math.max(
                0,
                Math.min(100, Math.round(value))
            );

            if (introProgress) {
                introProgress.style.width = `${percentage}%`;
            }

            if (introPercent) {
                introPercent.textContent =
                    `${String(percentage).padStart(2, '0')}%`;
            }

            if (introStatus) {
                if (percentage < 20) {
                    introStatus.textContent =
                        'INITIALISATION DE L’EXPÉRIENCE';
                } else if (percentage < 45) {
                    introStatus.textContent =
                        'ÉVEIL DE L’UNIVERS';
                } else if (percentage < 70) {
                    introStatus.textContent =
                        'CONSTRUCTION DU PORTAIL';
                } else if (percentage < 95) {
                    introStatus.textContent =
                        'PRÉPARATION DE VOTRE EXPÉRIENCE';
                } else {
                    introStatus.textContent =
                        'OUVERTURE DE L’EXPÉRIENCE';
                }
            }
        };

        // Suivi des ressources réelles de la page.
        const waitForResources = async () => {
            const imageElements = [
                ...document.querySelectorAll('img:not([loading="lazy"])')
            ];

            const imageTasks = imageElements.map((img) => {
                if (img.complete) {
                    return img.decode
                        ? img.decode().catch(() => {})
                        : Promise.resolve();
                }

                return new Promise((resolve) => {
                    img.addEventListener('load', resolve, { once: true });
                    img.addEventListener('error', resolve, { once: true });
                }).then(() => {
                    if (img.decode) {
                        return img.decode().catch(() => {});
                    }
                });
            });

            const fontTask = document.fonts
                ? document.fonts.ready.catch(() => {})
                : Promise.resolve();

            const pageTask = document.readyState === 'complete'
                ? Promise.resolve()
                : new Promise((resolve) => {
                    window.addEventListener('load', resolve, {
                        once: true
                    });
                });

            const tasks = [
                ...imageTasks,
                fontTask,
                pageTask
            ];

            const total = Math.max(tasks.length, 1);
            let completed = 0;

            const trackedTasks = tasks.map((task) => {
                return Promise.resolve(task).finally(() => {
                    completed++;

                    resourceProgress = Math.min(
                        95,
                        5 + (completed / total) * 90
                    );
                });
            });

            await Promise.race([
                Promise.allSettled(trackedTasks),
                new Promise((resolve) => {
                    window.setTimeout(resolve, maximumWait);
                })
            ]);

            resourcesFinished = true;
            resourceProgress = 100;
        };

        // Animation des particules dorées.
        if (
            introCanvas &&
            !reduced &&
            typeof introCanvas.getContext === 'function'
        ) {
            const ctx = introCanvas.getContext('2d');

            if (ctx) {
                let particles = [];
                let width = 0;
                let height = 0;
                let dpr = 1;

                const resizeCanvas = () => {
                    dpr = Math.min(
                        window.devicePixelRatio || 1,
                        2
                    );

                    width = window.innerWidth;
                    height = window.innerHeight;

                    introCanvas.width = width * dpr;
                    introCanvas.height = height * dpr;

                    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                    const amount = Math.min(
                        150,
                        Math.max(45, Math.floor(width / 8))
                    );

                    particles = Array.from(
                        { length: amount },
                        () => ({
                            x: Math.random() * width,
                            y: Math.random() * height,
                            size: Math.random() * 1.6 + 0.35,
                            speed: Math.random() * 0.35 + 0.08,
                            alpha: Math.random() * 0.6 + 0.2,
                            phase: Math.random() * Math.PI * 2,
                            drift: (Math.random() - 0.5) * 0.15
                        })
                    );
                };

                const drawParticles = (time) => {
                    if (introFinished) return;

                    ctx.clearRect(0, 0, width, height);

                    particles.forEach((particle) => {
                        particle.y -= particle.speed;
                        particle.x += particle.drift;

                        if (particle.y < -5) {
                            particle.y = height + 5;
                            particle.x = Math.random() * width;
                        }

                        if (particle.x < -5) {
                            particle.x = width + 5;
                        }

                        if (particle.x > width + 5) {
                            particle.x = -5;
                        }

                        const pulse = 0.65 +
                            Math.sin(
                                time * 0.001 + particle.phase
                            ) * 0.35;

                        ctx.beginPath();

                        ctx.arc(
                            particle.x,
                            particle.y,
                            particle.size,
                            0,
                            Math.PI * 2
                        );

                        ctx.fillStyle =
                            `rgba(255, 205, 91, ${
                                particle.alpha * pulse
                            })`;

                        ctx.shadowBlur = 12;
                        ctx.shadowColor = '#ffc629';
                        ctx.fill();
                    });

                    ctx.shadowBlur = 0;

                    particlesFrame =
                        requestAnimationFrame(drawParticles);
                };

                resizeCanvas();

                particlesFrame =
                    requestAnimationFrame(drawParticles);

                resizeHandler = resizeCanvas;
                window.addEventListener('resize', resizeHandler);
            }
        }

        // Fermeture et révélation du portfolio.
        const finishIntro = () => {
            if (introFinished) return;

            introFinished = true;

            if (progressTimer !== null) {
                window.clearInterval(progressTimer);
            }

            if (particlesFrame !== null) {
                cancelAnimationFrame(particlesFrame);
            }

            if (resizeHandler) {
                window.removeEventListener('resize', resizeHandler);
            }

            setIntroProgress(100);

            loader.classList.add('is-opening');

            window.setTimeout(() => {
                loader.classList.add('is-hidden');
                document.body.classList.remove('intro-active');

                window.setTimeout(() => {
                    loader.remove();
                }, reduced ? 50 : 550);
            }, reduced ? 50 : 550);
        };

        // Bouton « Passer l'introduction ».
        skipIntro?.addEventListener('click', finishIntro);

        // Touche Échap pour passer l'introduction.
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && !introFinished) {
                finishIntro();
            }
        });

        // Déroulement de l'expérience.
        const runIntro = async () => {
            setIntroProgress(5);

            const resourcesPromise = waitForResources();

            const animationPromise = new Promise((resolve) => {
                const checkMinimumDuration = () => {
                    const elapsed = performance.now() - startedAt;
                    const remaining = minimumDuration - elapsed;

                    if (remaining <= 0) {
                        resolve();
                        return;
                    }

                    window.setTimeout(
                        checkMinimumDuration,
                        Math.min(remaining, 250)
                    );
                };

                checkMinimumDuration();
            });

            progressTimer = window.setInterval(() => {
                if (introFinished) {
                    window.clearInterval(progressTimer);
                    return;
                }

                setIntroProgress(resourceProgress);
            }, 120);

            await Promise.all([
                resourcesPromise,
                animationPromise
            ]);

            if (!introFinished) {
                finishIntro();
            }
        };

        runIntro().catch(() => {
            // En cas d'erreur, le bouton de passage reste disponible.
            setIntroProgress(100);
        });
    }

    // ==========================================
    // 1. BARRE DE PROGRESSION GÉNÉRALE
    // ==========================================

    const update = () => {
        const root = document.documentElement;
        const max = root.scrollHeight - root.clientHeight;

        if (progress) {
            const percentage = max > 0
                ? (root.scrollTop / max) * 100
                : 0;

            progress.style.width = `${percentage}%`;
        }

        header?.classList.toggle(
            'scrolled',
            root.scrollTop > 12
        );
    };

    window.addEventListener('scroll', update, {
        passive: true
    });

    update();

    // ==========================================
    // 2. MENU DE NAVIGATION MOBILE
    // ==========================================

    if (menu && nav) {
        const closeMenu = () => {
            nav.classList.remove('open');

            menu.textContent = '☰';
            menu.setAttribute('aria-expanded', 'false');
        };

        menu.addEventListener('click', () => {
            const isOpen = nav.classList.toggle('open');

            menu.textContent = isOpen ? '×' : '☰';

            menu.setAttribute(
                'aria-expanded',
                String(isOpen)
            );
        });

        nav.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape') {
                closeMenu();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth > 760) {
                closeMenu();
            }
        });
    }

    // ==========================================
    // 3. ANIMATIONS AU DÉFILEMENT
    // ==========================================

    if ('IntersectionObserver' in window) {
        const reveal = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            },
            {
                threshold: 0.12,
                rootMargin: '0px 0px -35px 0px'
            }
        );

        const revealGroups = new Map();

        document.querySelectorAll('.reveal').forEach((el, index) => {
            if (!reduced) {
                const parent = el.parentElement;
                const siblings = parent
                    ? [...parent.children].filter((child) => child.classList.contains('reveal'))
                    : [];
                const siblingIndex = Math.max(0, siblings.indexOf(el));
                const groupDelay = Math.min(siblingIndex, 4) * 105;

                if (el.classList.contains('skill-card')) {
                    el.style.transitionDelay = `${(index % 3) * 110}ms`;
                } else if (siblings.length > 1) {
                    el.style.transitionDelay = `${groupDelay}ms`;
                }
            }

            reveal.observe(el);
        });

        // ==========================================
        // 4. COMPTEURS ANIMÉS
        // ==========================================

        const counters = new IntersectionObserver(
            (entries, observer) => {
                entries.forEach((entry) => {
                    if (!entry.isIntersecting) return;

                    const el = entry.target;
                    const target = Number(el.dataset.count);

                    if (!Number.isFinite(target)) {
                        observer.unobserve(el);
                        return;
                    }

                    const start = performance.now();
                    const duration = reduced ? 0 : 950;

                    const tick = (now) => {
                        const t = duration === 0
                            ? 1
                            : Math.min(
                                1,
                                (now - start) / duration
                            );

                        const eased =
                            1 - Math.pow(1 - t, 4);

                        el.textContent = String(
                            Math.round(target * eased)
                        );

                        if (t < 1) {
                            requestAnimationFrame(tick);
                        }
                    };

                    requestAnimationFrame(tick);
                    observer.unobserve(el);
                });
            },
            {
                threshold: 0.7
            }
        );

        document.querySelectorAll('[data-count]').forEach((el) => {
            counters.observe(el);
        });

    } else {
        document.querySelectorAll('.reveal').forEach((el) => {
            el.classList.add('visible');
        });

        document.querySelectorAll('[data-count]').forEach((el) => {
            el.textContent = el.dataset.count || '0';
        });
    }

    // ==========================================
    // 5. EFFETS 3D SUR LES CARTES EXPERTISES
    // ==========================================

    if (
        !reduced &&
        window.matchMedia('(pointer: fine)').matches
    ) {
        document.querySelectorAll('.skill-card').forEach((card) => {
            card.addEventListener('pointermove', (event) => {
                const rect = card.getBoundingClientRect();

                const x =
                    (event.clientX - rect.left) / rect.width - 0.5;

                const y =
                    (event.clientY - rect.top) / rect.height - 0.5;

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
    // 6. GALERIE PHOTO — CARROUSEL
    // ==========================================

    const gallery = document.getElementById('galleryViewport');
    const track = document.getElementById('galleryTrack');

    if (gallery && track) {
        const cards = [
            ...track.querySelectorAll('.gallery-card')
        ];

        const current =
            document.getElementById('galleryCurrent');

        const bar =
            document.getElementById('galleryProgress');

        const prev =
            document.getElementById('galleryPrev');

        const next =
            document.getElementById('galleryNext');

        let activeIndex = 0;
        let scrollTimer = null;

        // Synchronisation du compteur et de la progression.
        const updateGallery = () => {
            if (!cards.length) {
                if (current) current.textContent = '00';
                if (bar) bar.style.width = '0%';

                if (prev) prev.disabled = true;
                if (next) next.disabled = true;

                return;
            }

            const viewportRect = gallery.getBoundingClientRect();
            const viewportCenter =
                viewportRect.left + viewportRect.width / 2;

            let closestIndex = 0;
            let closestDistance = Infinity;

            cards.forEach((card, index) => {
                const rect = card.getBoundingClientRect();

                const cardCenter =
                    rect.left + rect.width / 2;

                const distance = Math.abs(
                    viewportCenter - cardCenter
                );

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
                next.disabled =
                    activeIndex === cards.length - 1;
            }
        };

        // Aller à une photo précise.
        const goToCard = (index) => {
            if (!cards.length) return;

            const target = Math.max(
                0,
                Math.min(cards.length - 1, index)
            );

            const card = cards[target];

            const galleryRect = gallery.getBoundingClientRect();
            const cardRect = card.getBoundingClientRect();

            const currentScroll = gallery.scrollLeft;

            const cardOffset =
                cardRect.left - galleryRect.left;

            const centeredPosition =
                currentScroll +
                cardOffset -
                (gallery.clientWidth - card.clientWidth) / 2;

            gallery.scrollTo({
                left: Math.max(0, centeredPosition),
                behavior: reduced ? 'auto' : 'smooth'
            });

            activeIndex = target;
            updateGallery();
        };

        // Bouton précédent.
        prev?.addEventListener('click', () => {
            goToCard(activeIndex - 1);
        });

        // Bouton suivant.
        next?.addEventListener('click', () => {
            goToCard(activeIndex + 1);
        });

        // Défilement manuel.
        gallery.addEventListener('scroll', () => {
            if (scrollTimer !== null) {
                window.clearTimeout(scrollTimer);
            }

            scrollTimer = window.setTimeout(() => {
                updateGallery();
            }, 70);
        }, {
            passive: true
        });

        // Adaptation aux changements de taille.
        window.addEventListener('resize', updateGallery);

        // Recalcul après chargement des images.
        cards.forEach((card) => {
            const img = card.querySelector('img');

            img?.addEventListener('load', updateGallery, {
                once: true
            });
        });

        updateGallery();

        // Défilement automatique : une photo toutes les 3 secondes.
        const AUTO_DELAY = 3000;
        let autoTimer = null;
        let inView = true;
        let paused = false;

        const stopAuto = () => {
            if (autoTimer !== null) {
                window.clearInterval(autoTimer);
                autoTimer = null;
            }
        };

        const startAuto = () => {
            stopAuto();
            if (paused || !inView || document.hidden || cards.length < 2) return;

            autoTimer = window.setInterval(() => {
                goToCard(
                    activeIndex >= cards.length - 1 ? 0 : activeIndex + 1
                );
            }, AUTO_DELAY);
        };

        const carousel = gallery.closest('.gallery-carousel') || gallery;

        // Pause au survol / au toucher, reprise ensuite.
        carousel.addEventListener('mouseenter', () => { paused = true; stopAuto(); });
        carousel.addEventListener('mouseleave', () => { paused = false; startAuto(); });
        carousel.addEventListener('touchstart', () => { paused = true; stopAuto(); }, { passive: true });
        carousel.addEventListener('touchend', () => { paused = false; startAuto(); }, { passive: true });

        // Les boutons relancent le minuteur de 3 secondes.
        prev?.addEventListener('click', startAuto);
        next?.addEventListener('click', startAuto);

        // Pas de défilement si l'onglet est masqué ou la galerie hors écran.
        document.addEventListener('visibilitychange', startAuto);

        if ('IntersectionObserver' in window) {
            new IntersectionObserver((entries) => {
                inView = entries[0].isIntersecting;
                startAuto();
            }, { threshold: 0.2 }).observe(gallery);
        }

        // Pause pendant l'affichage grand format.
        const lightboxEl = document.getElementById('imageLightbox');
        lightboxEl?.addEventListener('close', () => { paused = false; startAuto(); });
        cards.forEach((card) => {
            card.querySelector('img')?.addEventListener('click', () => {
                paused = true;
                stopAuto();
            });
        });

        startAuto();

        // ==========================================
        // 7. LIGHTBOX — AFFICHAGE GRAND FORMAT
        // ==========================================

        const dialog =
            document.getElementById('imageLightbox');

        const large =
            document.getElementById('lightboxImage');

        const caption =
            document.getElementById('lightboxCaption');

        const closeButton =
            document.getElementById('lightboxClose');

        cards.forEach((card) => {
            const img = card.querySelector('img');

            if (!img) return;

            img.addEventListener('click', () => {
                if (
                    !dialog ||
                    !large ||
                    typeof dialog.showModal !== 'function'
                ) {
                    return;
                }

                large.src = img.currentSrc || img.src;

                large.alt =
                    img.alt || 'Photographie de la galerie';

                const title =
                    card.querySelector('h3')
                        ?.textContent
                        ?.trim() || '';

                const description =
                    card.querySelector('.gallery-caption p')
                        ?.textContent
                        ?.trim() || '';

                if (caption) {
                    caption.textContent = description
                        ? `${title} — ${description}`
                        : title || img.alt;
                }

                if (!dialog.open) {
                    dialog.showModal();
                }
            });

            // Accessibilité : ouverture au clavier.
            if (!img.hasAttribute('tabindex')) {
                img.setAttribute('tabindex', '0');
            }

            img.addEventListener('keydown', (event) => {
                if (
                    event.key === 'Enter' ||
                    event.key === ' '
                ) {
                    event.preventDefault();
                    img.click();
                }
            });
        });

        // Fermeture avec le bouton.
        closeButton?.addEventListener('click', () => {
            if (dialog?.open) {
                dialog.close();
            }
        });

        // Fermeture en cliquant sur le fond.
        dialog?.addEventListener('click', (event) => {
            if (event.target === dialog) {
                dialog.close();
            }
        });

        // Nettoyage de la source à la fermeture.
        dialog?.addEventListener('close', () => {
            if (large) {
                large.removeAttribute('src');
            }
        });
    }

    // ==========================================
    // 8. FORMULAIRE DE CONTACT
    // ==========================================

    const form = document.querySelector('.contact-form');

    form?.addEventListener('submit', async (event) => {
        event.preventDefault();

        const button = form.querySelector('button[type="submit"]');
        const status = document.getElementById('form-status');

        if (!button || !form.reportValidity()) return;

        const originalText = button.textContent;
        button.disabled = true;
        button.textContent = 'Envoi en cours…';

        try {
            const response = await fetch(form.action, {
                method: 'POST',
                headers: { 'Accept': 'application/json' },
                body: new FormData(form)
            });
            const data = await response.json();

            if (response.ok && data.success) {
                form.reset();
                button.textContent = 'Message envoyé ✓';
                if (status) status.textContent =
                    'Merci ! Votre message a bien été envoyé.';
            } else {
                throw new Error(data.message || 'Erreur');
            }
        } catch (error) {
            button.disabled = false;
            button.textContent = originalText;
            if (status) status.textContent =
                "L'envoi a échoué. Réessayez ou écrivez à mawanac6@gmail.com.";
        }
    });

    // ==========================================
    // 9. MISE À JOUR INITIALE
    // ==========================================

    window.addEventListener('load', () => {
        update();
    });

})();
