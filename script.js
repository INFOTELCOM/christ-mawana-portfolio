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
                const groupDelay = Math.min(siblingIndex, 4) * 45;

                if (el.classList.contains('skill-card')) {
                    el.style.transitionDelay = `${(index % 3) * 50}ms`;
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
        // Duplication des photos pour une boucle continue et sans coupure.
        [...track.querySelectorAll('.gallery-card')].forEach((card) => {
            const clone = card.cloneNode(true);
            clone.setAttribute('aria-hidden', 'true');
            clone.querySelectorAll('img').forEach((img) => {
                img.setAttribute('tabindex', '-1');
            });
            track.appendChild(clone);
        });

        const cards = [
            ...track.querySelectorAll('.gallery-card')
        ];

        // Vitesse constante (environ 130 px par seconde) quelle que soit la largeur.
        const setSpeed = () => {
            const half = track.offsetWidth / 2;
            const seconds = Math.max(18, half / 130);
            track.style.setProperty('--gallery-duration', `${seconds}s`);
        };

        setSpeed();
        window.addEventListener('resize', setSpeed);
        window.addEventListener('load', setSpeed);
        track.classList.add('is-looping');

        // Pause au toucher et pendant l'affichage grand format.
        const carousel = gallery.closest('.gallery-carousel') || gallery;
        const lightboxDialog = document.getElementById('imageLightbox');
        let resumeTimer = null;

        carousel.addEventListener('touchstart', () => {
            window.clearTimeout(resumeTimer);
            track.classList.add('is-paused');
        }, { passive: true });

        carousel.addEventListener('touchend', () => {
            window.clearTimeout(resumeTimer);
            resumeTimer = window.setTimeout(() => {
                if (!lightboxDialog?.open) {
                    track.classList.remove('is-paused');
                }
            }, 1500);
        }, { passive: true });

        cards.forEach((card) => {
            card.querySelector('img')?.addEventListener('click', () => {
                track.classList.add('is-paused');
            });
        });

        lightboxDialog?.addEventListener('close', () => {
            track.classList.remove('is-paused');
        });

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


    // Synchronisation du studio : chaque rubrique rejoint sa section dédiée.
    const portfolioApi = 'https://christ-mawana-admin.vercel.app/api/content';
    const safeCmsLink = (value) => {
        if (typeof value !== 'string') return '';
        try { const u = new URL(value.trim(), window.location.href); return ['https:','http:'].includes(u.protocol) ? u.href : ''; }
        catch { return ''; }
    };
    const makeNode = (tag, cls, value) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (value != null) node.textContent = String(value);
        return node;
    };
    const parseEntry = (entry) => {
        try {
            const value = JSON.parse(entry.content || '{}');
            return value && typeof value === 'object' && !Array.isArray(value) ? value : { description: String(entry.content || '') };
        } catch { return { description: String(entry.content || '') }; }
    };
    const addCmsCard = (container, entry, category, index) => {
        const data = parseEntry(entry);
        const card = makeNode('article', category === 'expertises' ? 'skill-card reveal cms-skill-card' : 'cms-content-card reveal');
        if (category === 'expertises') {
            card.append(makeNode('div','card-top',String(index + 1).padStart(2,'0') + ' / ' + (data.kicker || 'EXPERTISE')));
            const visual = makeNode('div','skill-visual ai-art');
            visual.append(makeNode('div','ai-core',data.icon || '✳'));
            card.append(visual);
            card.append(makeNode('h3','',entry.title));
            card.append(makeNode('p','',data.description || data.text || ''));
            const chips = makeNode('div','chips');
            (Array.isArray(data.skills) ? data.skills : []).forEach(x => chips.append(makeNode('span','',x)));
            if (chips.childElementCount) card.append(chips);
        } else {
            const imageUrl = safeCmsLink(data.image || data.imageUrl);
            if (imageUrl) {
                const img = makeNode('img','cms-content-image');
                img.src = imageUrl; img.alt = entry.title || 'Illustration'; img.loading = 'lazy'; img.decoding = 'async';
                card.append(img);
            }
            card.append(makeNode('span','cms-card-category',category.toUpperCase()));
            if (category === 'citations') {
                card.append(makeNode('blockquote','cms-quote',data.quote || data.description || entry.title));
                if (data.author) card.append(makeNode('p','cms-author','— ' + data.author));
            } else {
                card.append(makeNode('h3','',entry.title || 'Publication'));
                const description = data.description || data.text || data.content;
                if (description) card.append(makeNode('p','cms-description',description));
            }
            const href = safeCmsLink(data.url || data.link);
            if (href) {
                const link = makeNode('a','cms-card-link','Découvrir ↗');
                link.href = href; if (/^https?:/.test(href)) { link.target='_blank'; link.rel='noopener noreferrer'; }
                card.append(link);
            }
        }
        container.append(card);
    };
    const ensureSection = (id, label, title, before) => {
        let section = document.getElementById(id);
        if (section) return section;
        section = makeNode('section','section-wrap cms-dynamic-section');
        section.id = id;
        section.append(makeNode('div','section-label reveal',label));
        const heading = makeNode('div','section-heading reveal');
        heading.append(makeNode('h2','',title));
        section.append(heading);
        const grid = makeNode('div','cms-dynamic-grid');
        section.append(grid);
        (before || document.querySelector('footer') || document.body).before(section);
        return section;
    };
    const loadPortfolioContent = async () => {
        try {
            const response = await fetch(portfolioApi, { headers: { Accept: 'application/json' } });
            if (!response.ok) throw new Error('API indisponible');
            const payload = await response.json();
            const entries = Array.isArray(payload.data) ? payload.data : [];
            const galleryTrack = document.getElementById('galleryTrack');
            const galleryEntries = entries.filter(e => String(e.slug || '').startsWith('galerie:'));
            if (galleryTrack) {
                galleryTrack.querySelectorAll('.cms-gallery-card').forEach(n => n.remove());
                galleryEntries.forEach((entry, index) => {
                    const data = parseEntry(entry);
                    const imageUrl = safeCmsLink(data.image || data.imageUrl || String(entry.content || '').match(/https?:\/\/[^\s"']+/)?.[0]);
                    if (!imageUrl) return;
                    const card = makeNode('article','gallery-card cms-gallery-card');
                    const photo = makeNode('div','gallery-photo');
                    const image = makeNode('img','');
                    image.src=imageUrl; image.alt=entry.title || 'Photographie publiée'; image.loading='lazy'; image.decoding='async'; image.tabIndex=0;
                    photo.append(image,makeNode('span','art-label',String(index+11).padStart(2,'0')+' / GALERIE'));
                    const caption=makeNode('div','gallery-caption');
                    caption.append(makeNode('span','','PUBLICATION DU PORTFOLIO'),makeNode('h3','',entry.title || 'Nouvelle photographie'));
                    if(data.description || data.text) caption.append(makeNode('p','',data.description || data.text));
                    card.append(photo,caption);
                    const firstClone=galleryTrack.querySelector('.gallery-card[aria-hidden="true"]');
                    galleryTrack.insertBefore(card,firstClone || null);
                    const clone=card.cloneNode(true); clone.setAttribute('aria-hidden','true'); clone.querySelectorAll('img').forEach(img=>img.tabIndex=-1); galleryTrack.append(clone);
                    const open=()=>{const dialog=document.getElementById('imageLightbox'),large=document.getElementById('lightboxImage'),cap=document.getElementById('lightboxCaption');if(!dialog||!large||typeof dialog.showModal!=='function')return;large.src=imageUrl;large.alt=image.alt;if(cap)cap.textContent=entry.title||image.alt;if(!dialog.open)dialog.showModal();};
                    image.addEventListener('click',open); image.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open();}});
                });
                window.dispatchEvent(new Event('resize'));
            }
            const nav=document.getElementById('navLinks');
            entries.filter(e=>String(e.slug||'').startsWith('menu:')).forEach(e=>{
                const href=safeCmsLink(e.content); if(!href||!nav||[...nav.querySelectorAll('a')].some(a=>a.textContent.trim()===e.title))return;
                const a=makeNode('a','',e.title);a.href=href;if(/^https?:/.test(href)){a.target='_blank';a.rel='noopener noreferrer';}nav.insertBefore(a,nav.querySelector('.nav-cta'));
            });
            const byCategory={};
            entries.forEach(e=>{if(e.status && e.status!=='published')return;const cat=String(e.slug||'').split(':')[0];if(!byCategory[cat])byCategory[cat]=[];byCategory[cat].push(e);});
            // Compétences : directement dans la grille des expertises.
            const skills=document.querySelector('.expertise-grid');
            if(skills){skills.querySelectorAll('.cms-skill-card').forEach(n=>n.remove());(byCategory.expertises||[]).forEach((e,i)=>addCmsCard(skills,e,'expertises',i));}
            // Profil : dans la section À propos.
            const about=document.getElementById('apropos');
            if(about&&(byCategory.profil||[]).length){let grid=about.querySelector('.cms-inline-grid');if(!grid){grid=makeNode('div','cms-inline-grid');about.append(grid);}grid.replaceChildren();byCategory.profil.forEach((e,i)=>addCmsCard(grid,e,'profil',i));}
            // Parcours et formations : dans la chronologie existante.
            const timeline=document.querySelector('#parcours .timeline');
            if(timeline){timeline.querySelectorAll('.cms-timeline-item').forEach(n=>n.remove());(byCategory.parcours||[]).forEach((e,i)=>{const d=parseEntry(e),item=makeNode('article','timeline-item reveal cms-timeline-item');item.append(makeNode('span','timeline-icon','✦'),makeNode('div','timeline-date',d.date||d.period||'PARCOURS'),makeNode('h3','',e.title),makeNode('p','',d.description||d.text||''));timeline.append(item);});}
            // Rubriques sans emplacement préexistant : chacune reçoit sa propre section.
            const gallerySection=document.getElementById('galerie');
            [['projets','projets','06 — PROJETS','Projets & réalisations'],['citations','citations','— CITATIONS','Pensées & citations'],['temoignages','temoignages','— TÉMOIGNAGES','Ils témoignent'],['contact','contact-cms','— CONTACT','Contact & informations']].forEach(([cat,id,label,title])=>{
                const items=byCategory[cat]||[];
                let section=document.getElementById(id);
                if(!items.length){if(section?.classList.contains('cms-dynamic-section'))section.remove();return;}
                section=ensureSection(id,label,title,gallerySection);
                let grid=section.querySelector('.cms-dynamic-grid');if(!grid){grid=makeNode('div','cms-dynamic-grid');section.append(grid);}grid.replaceChildren();
                items.forEach((e,i)=>addCmsCard(grid,e,cat,i));
            });
            const settings=byCategory.parametres||[];
            settings.forEach(e=>{const d=parseEntry(e);if(d.siteTitle)document.title=d.siteTitle;});
        } catch(error) { console.warn('Contenus du studio momentanément indisponibles.',error); }
    };
    loadPortfolioContent();

})();
