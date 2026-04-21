/* ==========================================================
   Krishna Vamsi — Portfolio behaviours
   - Loader, custom cursor, 3D particle world, typewriter
   - Reveal on scroll, tilt cards, magnetic buttons,
     nav shrink, timeline progress, animated counters
   ========================================================== */

(() => {
    'use strict';

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;

    // ---------- Helpers ----------
    const $  = (s, ctx = document) => ctx.querySelector(s);
    const $$ = (s, ctx = document) => [...ctx.querySelectorAll(s)];
    const lerp = (a, b, n) => (1 - n) * a + n * b;

    // ---------- Loader ----------
    function initLoader() {
        const loader = $('#loader');
        const done = () => {
            loader.classList.add('is-hidden');
            document.body.classList.add('is-ready');
            setTimeout(() => loader.remove(), 800);
        };
        // Wait a bit so the letter animation feels intentional
        if (document.readyState === 'complete') {
            setTimeout(done, 2200);
        } else {
            window.addEventListener('load', () => setTimeout(done, 1200));
        }
    }

    // ---------- Custom cursor ----------
    function initCursor() {
        if (isTouch) return;
        const dot  = $('#cursor');
        const ring = $('#cursor-ring');
        let mx = innerWidth / 2, my = innerHeight / 2;
        let dx = mx, dy = my, rx = mx, ry = my;

        window.addEventListener('mousemove', e => { mx = e.clientX; my = e.clientY; });

        function loop() {
            dx = lerp(dx, mx, 0.45);
            dy = lerp(dy, my, 0.45);
            rx = lerp(rx, mx, 0.18);
            ry = lerp(ry, my, 0.18);
            dot.style.transform  = `translate(${dx}px, ${dy}px) translate(-50%, -50%)`;
            ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
            requestAnimationFrame(loop);
        }
        loop();

        const hoverables = 'a, button, [data-cursor="hover"], .chip, .cert, .skill-card__tags span, .tl-item__tags span';
        document.addEventListener('mouseover', e => {
            if (e.target.closest(hoverables)) {
                dot.classList.add('is-hover');
                ring.classList.add('is-hover');
            }
        });
        document.addEventListener('mouseout', e => {
            if (e.target.closest(hoverables)) {
                dot.classList.remove('is-hover');
                ring.classList.remove('is-hover');
            }
        });
    }

    // ---------- Nav shrink on scroll ----------
    function initNav() {
        const nav = $('#nav');
        const onScroll = () => nav.classList.toggle('is-scrolled', window.scrollY > 30);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
    }

    // ---------- Typewriter ----------
    function initTypewriter() {
        const target = $('#typed');
        if (!target) return;

        const phrases = [
            'AI Engineer @ Microsoft',
            'Generative AI · Agentic AI',
            'MCP · Multi-Agent Systems',
            'LLM Fine-tuning · RAG',
            'Google Developer Expert (ML)'
        ];
        let pi = 0, ci = 0, deleting = false;

        function tick() {
            const current = phrases[pi];
            if (!deleting) {
                ci++;
                target.textContent = current.slice(0, ci);
                if (ci === current.length) {
                    deleting = true;
                    setTimeout(tick, 1800);
                    return;
                }
                setTimeout(tick, 60);
            } else {
                ci--;
                target.textContent = current.slice(0, ci);
                if (ci === 0) {
                    deleting = false;
                    pi = (pi + 1) % phrases.length;
                    setTimeout(tick, 400);
                    return;
                }
                setTimeout(tick, 30);
            }
        }
        tick();
    }

    // ---------- Reveal on scroll ----------
    function initReveal() {
        const targets = $$('.reveal-up, .reveal-mask');
        if (!('IntersectionObserver' in window)) {
            targets.forEach(el => el.classList.add('is-visible'));
            return;
        }
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    io.unobserve(entry.target);
                }
            });
        }, { rootMargin: '-8% 0px -8% 0px', threshold: 0.05 });

        targets.forEach(el => io.observe(el));
    }

    // ---------- Animated counters ----------
    function initCounters() {
        const stats = $$('.stat__num');
        if (!stats.length) return;
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                io.unobserve(entry.target);

                const el     = entry.target;
                const target = parseFloat(el.dataset.count);
                const suffix = el.querySelector('span');
                const suffixText = suffix ? suffix.outerHTML : '';
                const isFloat = !Number.isInteger(target);
                const duration = 1400;
                const start = performance.now();

                function frame(now) {
                    const p = Math.min((now - start) / duration, 1);
                    const eased = 1 - Math.pow(1 - p, 3);
                    const v = target * eased;
                    el.innerHTML = (isFloat ? v.toFixed(1) : Math.round(v)) + suffixText;
                    if (p < 1) requestAnimationFrame(frame);
                    else el.innerHTML = (isFloat ? target.toFixed(1) : target) + suffixText;
                }
                requestAnimationFrame(frame);
            });
        }, { threshold: 0.3 });
        stats.forEach(s => io.observe(s));
    }

    // ---------- 3D tilt ----------
    function initTilt() {
        if (isTouch || prefersReducedMotion) return;
        const cards = $$('[data-tilt]');
        cards.forEach(card => {
            const glow = card.querySelector('.about__card-glow, .tl-item__card-glow, .skill-card__glow, .impact__card-glow');
            let rect;

            card.addEventListener('mouseenter', () => {
                rect = card.getBoundingClientRect();
                card.style.transition = 'transform .1s linear';
            });
            card.addEventListener('mousemove', e => {
                if (!rect) rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const px = (x / rect.width  - 0.5) * 2;
                const py = (y / rect.height - 0.5) * 2;
                const max = 6;
                card.style.transform =
                    `perspective(900px) rotateY(${px * max}deg) rotateX(${-py * max}deg) translateZ(0)`;
                if (glow) {
                    glow.style.left = x + 'px';
                    glow.style.top  = y + 'px';
                }
            });
            card.addEventListener('mouseleave', () => {
                card.style.transition = 'transform .5s cubic-bezier(.22,1,.36,1)';
                card.style.transform  = 'perspective(900px) rotateY(0) rotateX(0)';
                rect = null;
            });
        });
    }

    // ---------- Magnetic buttons ----------
    function initMagnetic() {
        if (isTouch || prefersReducedMotion) return;
        $$('.magnetic').forEach(el => {
            el.addEventListener('mousemove', e => {
                const r = el.getBoundingClientRect();
                const x = e.clientX - r.left - r.width  / 2;
                const y = e.clientY - r.top  - r.height / 2;
                el.style.transform = `translate(${x * 0.2}px, ${y * 0.3}px)`;
            });
            el.addEventListener('mouseleave', () => {
                el.style.transform = 'translate(0, 0)';
            });
        });
    }

    // ---------- Timeline scroll progress ----------
    function initTimelineProgress() {
        const line = $('#tlProgress');
        const tl   = $('.timeline');
        if (!line || !tl) return;

        function update() {
            const rect = tl.getBoundingClientRect();
            const vh   = innerHeight;
            const start = rect.top  - vh * 0.6;
            const end   = rect.bottom - vh * 0.4;
            const total = end - start;
            const progress = Math.min(Math.max(-start / total, 0), 1);
            line.style.height = (progress * 100) + '%';
        }
        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
    }

    // ---------- Footer year ----------
    function initYear() {
        const y = $('#year');
        if (y) y.textContent = new Date().getFullYear();
    }

    // ---------- Smooth anchor scroll (in case browser ignores scroll-behavior) ----------
    function initAnchors() {
        $$('a[href^="#"]').forEach(a => {
            a.addEventListener('click', e => {
                const href = a.getAttribute('href');
                if (href.length < 2) return;
                const target = document.querySelector(href);
                if (!target) return;
                e.preventDefault();
                const y = target.getBoundingClientRect().top + window.scrollY - 40;
                window.scrollTo({ top: y, behavior: 'smooth' });
            });
        });
    }

    // ==========================================================
    // 3D particle world (Three.js)
    // ==========================================================
    function initWorld() {
        if (typeof THREE === 'undefined') return;
        if (prefersReducedMotion) return;

        const canvas = $('#world-canvas');
        const renderer = new THREE.WebGLRenderer({
            canvas, antialias: true, alpha: true, powerPreference: 'high-performance'
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(innerWidth, innerHeight);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 1000);
        camera.position.set(0, 0, 30);

        const group = new THREE.Group();
        scene.add(group);

        // ---- Star field (background) ----
        const starCount = 1800;
        const starGeo = new THREE.BufferGeometry();
        const starPositions = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            const r = 80 + Math.random() * 80;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(Math.random() * 2 - 1);
            starPositions[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
            starPositions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            starPositions[i * 3 + 2] = r * Math.cos(phi);
        }
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
        const starMat = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.08,
            transparent: true,
            opacity: 0.5,
            depthWrite: false,
            blending: THREE.AdditiveBlending
        });
        const stars = new THREE.Points(starGeo, starMat);
        scene.add(stars);

        // ---- Neural sphere (inner points + connecting lines) ----
        const pointCount = 110;
        const radius = 12;
        const sphereGeo = new THREE.BufferGeometry();
        const positions = new Float32Array(pointCount * 3);
        const velocities = [];

        for (let i = 0; i < pointCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi   = Math.acos(Math.random() * 2 - 1);
            positions[i * 3]     = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);
            velocities.push({
                x: (Math.random() - 0.5) * 0.015,
                y: (Math.random() - 0.5) * 0.015,
                z: (Math.random() - 0.5) * 0.015
            });
        }
        sphereGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        const nodeMat = new THREE.PointsMaterial({
            color: 0x6aa7ff,
            size: 0.28,
            transparent: true,
            opacity: 0.95,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });
        const nodes = new THREE.Points(sphereGeo, nodeMat);
        group.add(nodes);

        // ---- Dynamic connecting lines ----
        const maxLineVertices = pointCount * 20;
        const lineGeo = new THREE.BufferGeometry();
        const linePositions = new Float32Array(maxLineVertices * 3);
        const lineColors    = new Float32Array(maxLineVertices * 3);
        lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
        lineGeo.setAttribute('color',    new THREE.BufferAttribute(lineColors, 3));
        lineGeo.setDrawRange(0, 0);

        const lineMat = new THREE.LineBasicMaterial({
            vertexColors: true,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending
        });
        const lines = new THREE.LineSegments(lineGeo, lineMat);
        group.add(lines);

        // ---- Outer wireframe sphere ----
        const wire = new THREE.Mesh(
            new THREE.IcosahedronGeometry(15, 2),
            new THREE.MeshBasicMaterial({
                color: 0xb26bff,
                wireframe: true,
                transparent: true,
                opacity: 0.12
            })
        );
        group.add(wire);

        const wire2 = new THREE.Mesh(
            new THREE.IcosahedronGeometry(18, 1),
            new THREE.MeshBasicMaterial({
                color: 0x6aa7ff,
                wireframe: true,
                transparent: true,
                opacity: 0.07
            })
        );
        group.add(wire2);

        // ---- Interaction / scroll ----
        const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
        window.addEventListener('mousemove', e => {
            mouse.tx = (e.clientX / innerWidth)  * 2 - 1;
            mouse.ty = (e.clientY / innerHeight) * 2 - 1;
        });

        let scrollY = 0;
        window.addEventListener('scroll', () => { scrollY = window.scrollY; }, { passive: true });

        // ---- Resize ----
        window.addEventListener('resize', () => {
            camera.aspect = innerWidth / innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(innerWidth, innerHeight);
        });

        const pos   = sphereGeo.attributes.position.array;
        const color1 = new THREE.Color(0x6aa7ff);
        const color2 = new THREE.Color(0xb26bff);
        const color3 = new THREE.Color(0x5df0c2);
        const connectDist = 4.2;
        const clock = new THREE.Clock();

        function animate() {
            const dt = clock.getDelta();
            const t  = clock.getElapsedTime();

            // Smooth mouse
            mouse.x = lerp(mouse.x, mouse.tx, 0.06);
            mouse.y = lerp(mouse.y, mouse.ty, 0.06);

            // Move nodes (keep them near the sphere surface)
            for (let i = 0; i < pointCount; i++) {
                const i3 = i * 3;
                pos[i3]     += velocities[i].x;
                pos[i3 + 1] += velocities[i].y;
                pos[i3 + 2] += velocities[i].z;
                // pull back to radius
                const dx = pos[i3], dy = pos[i3 + 1], dz = pos[i3 + 2];
                const d  = Math.sqrt(dx*dx + dy*dy + dz*dz) || 1;
                const f  = (radius - d) * 0.008;
                pos[i3]     += (dx / d) * f;
                pos[i3 + 1] += (dy / d) * f;
                pos[i3 + 2] += (dz / d) * f;
            }
            sphereGeo.attributes.position.needsUpdate = true;

            // Rebuild connecting lines
            let li = 0, ci = 0;
            for (let i = 0; i < pointCount; i++) {
                for (let j = i + 1; j < pointCount; j++) {
                    const dx = pos[i*3]     - pos[j*3];
                    const dy = pos[i*3 + 1] - pos[j*3 + 1];
                    const dz = pos[i*3 + 2] - pos[j*3 + 2];
                    const d  = Math.sqrt(dx*dx + dy*dy + dz*dz);
                    if (d < connectDist && li < maxLineVertices - 2) {
                        linePositions[li*3]     = pos[i*3];
                        linePositions[li*3 + 1] = pos[i*3 + 1];
                        linePositions[li*3 + 2] = pos[i*3 + 2];
                        linePositions[(li+1)*3]     = pos[j*3];
                        linePositions[(li+1)*3 + 1] = pos[j*3 + 1];
                        linePositions[(li+1)*3 + 2] = pos[j*3 + 2];

                        // color by distance — closer = brighter
                        const alpha = 1 - d / connectDist;
                        const mix = (i + j) % 3;
                        const c = mix === 0 ? color1 : mix === 1 ? color2 : color3;
                        lineColors[ci]     = c.r * alpha;
                        lineColors[ci + 1] = c.g * alpha;
                        lineColors[ci + 2] = c.b * alpha;
                        lineColors[ci + 3] = c.r * alpha;
                        lineColors[ci + 4] = c.g * alpha;
                        lineColors[ci + 5] = c.b * alpha;
                        li += 2;
                        ci += 6;
                    }
                }
            }
            lineGeo.setDrawRange(0, li);
            lineGeo.attributes.position.needsUpdate = true;
            lineGeo.attributes.color.needsUpdate    = true;

            // Group rotation driven by mouse + time
            group.rotation.y = t * 0.12 + mouse.x * 0.6;
            group.rotation.x = Math.sin(t * 0.2) * 0.15 + mouse.y * 0.3;

            wire.rotation.x  -= dt * 0.1;
            wire.rotation.y  += dt * 0.15;
            wire2.rotation.x += dt * 0.08;
            wire2.rotation.y -= dt * 0.05;

            stars.rotation.y = t * 0.01;

            // Camera drifts back as you scroll
            const scrollProgress = Math.min(scrollY / innerHeight, 2);
            camera.position.z = 30 + scrollProgress * 10;
            camera.position.y = -scrollProgress * 2;
            camera.lookAt(0, 0, 0);

            renderer.render(scene, camera);
            requestAnimationFrame(animate);
        }
        animate();
    }

    // ---------- Init all ----------
    function init() {
        initLoader();
        initCursor();
        initNav();
        initTypewriter();
        initReveal();
        initCounters();
        initTilt();
        initMagnetic();
        initTimelineProgress();
        initYear();
        initAnchors();
        initWorld();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
