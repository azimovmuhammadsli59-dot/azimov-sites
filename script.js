(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobileViewport = () => window.innerWidth <= 768;

  /* -------------------------------------------------------------------------- */
  /* 1. Navigation, Sticky Header & Mobile Drawer                               */
  /* -------------------------------------------------------------------------- */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');
    const navLinks = Array.from(document.querySelectorAll('.nav-link'));
    const mobileLinks = Array.from(document.querySelectorAll('.mobile-nav-link'));
    const sections = Array.from(document.querySelectorAll('main section[id]'));

    const updateScrollHeader = () => {
      if (!header) return;
      header.classList.toggle('is-scrolled', window.scrollY > 16);
    };

    window.addEventListener('scroll', updateScrollHeader, { passive: true });
    updateScrollHeader();

    const setDrawerState = (open) => {
      if (!hamburgerBtn || !mobileDrawer) return;
      hamburgerBtn.classList.toggle('is-open', open);
      hamburgerBtn.setAttribute('aria-expanded', String(open));
      hamburgerBtn.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
      mobileDrawer.classList.toggle('is-open', open);
      mobileDrawer.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('drawer-open', open);
    };

    if (hamburgerBtn && mobileDrawer) {
      hamburgerBtn.addEventListener('click', () => {
        const isOpen = hamburgerBtn.classList.contains('is-open');
        setDrawerState(!isOpen);
      });

      mobileLinks.forEach((link) => {
        link.addEventListener('click', () => setDrawerState(false));
      });

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
          setDrawerState(false);
          hamburgerBtn.focus();
        }
      });
    }

    if ('IntersectionObserver' in window && sections.length > 0) {
      const setActiveLink = (id) => {
        const targetHref = `#${id}`;
        navLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === targetHref);
        });
        mobileLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === targetHref);
        });
      };

      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveLink(entry.target.id);
            }
          });
        },
        {
          rootMargin: '-35% 0px -55% 0px',
          threshold: 0,
        }
      );

      sections.forEach((section) => observer.observe(section));
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 2. Project Category Filtering                                              */
  /* -------------------------------------------------------------------------- */
  function initProjectFilters() {
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const projectCards = Array.from(document.querySelectorAll('.project-card'));

    if (!filterButtons.length || !projectCards.length) return;

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.dataset.filter || 'all';

        filterButtons.forEach((item) => item.classList.remove('is-active'));
        btn.classList.add('is-active');

        const visibleCards = [];
        projectCards.forEach((card) => {
          const category = card.dataset.category || '';
          const match = selected === 'all' || category === selected;
          card.classList.toggle('is-hidden', !match);
          if (match) visibleCards.push(card);
        });

        if (!prefersReducedMotion && window.gsap && visibleCards.length > 0) {
          window.gsap.fromTo(
            visibleCards,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.32,
              stagger: 0.03,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            }
          );
        }

        if (window.ScrollTrigger) {
          window.ScrollTrigger.refresh();
        }
      });
    });
  }

  /* -------------------------------------------------------------------------- */
  /* 3. Contact Form Validation & Clipboard Utility                             */
  /* -------------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    if (!form) return;

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');
    const statusBox = document.getElementById('form-status');
    const statusText = document.getElementById('form-status-text');
    const copyBtn = document.getElementById('copy-message-btn');

    let latestFormattedMessage = '';

    const fields = [
      {
        input: nameInput,
        errorEl: document.getElementById('name-error'),
        validate: (val) => {
          if (!val) return 'Iltimos, ismingizni kiriting.';
          if (val.length < 2) return 'Ism kamida 2 ta belgidan iborat bo‘lishi kerak.';
          return '';
        },
      },
      {
        input: emailInput,
        errorEl: document.getElementById('email-error'),
        validate: (val) => {
          if (!val) return 'Iltimos, email manzilingizni kiriting.';
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          if (!emailPattern.test(val)) return 'Email manzili formati noto‘g‘ri.';
          return '';
        },
      },
      {
        input: subjectInput,
        errorEl: document.getElementById('subject-error'),
        validate: (val) => {
          if (!val) return 'Iltimos, murojaat mavzusini kiriting.';
          if (val.length < 3) return 'Mavzu kamida 3 ta belgidan iborat bo‘lishi kerak.';
          return '';
        },
      },
      {
        input: messageInput,
        errorEl: document.getElementById('message-error'),
        validate: (val) => {
          if (!val) return 'Iltimos, xabar matnini kiriting.';
          if (val.length < 10) return 'Xabar kamida 10 ta belgidan iborat bo‘lishi kerak.';
          return '';
        },
      },
    ];

    const validateField = (field) => {
      if (!field.input || !field.errorEl) return true;
      const value = field.input.value.trim();
      const errorMessage = field.validate(value);
      field.errorEl.textContent = errorMessage;
      field.input.classList.toggle('is-invalid', Boolean(errorMessage));
      field.input.setAttribute('aria-invalid', String(Boolean(errorMessage)));
      return !errorMessage;
    };

    fields.forEach((field) => {
      if (!field.input) return;
      field.input.addEventListener('input', () => {
        if (field.input.classList.contains('is-invalid')) {
          validateField(field);
        }
      });
      field.input.addEventListener('blur', () => {
        if (field.input.value.trim().length > 0) {
          validateField(field);
        }
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      let allValid = true;
      let firstInvalid = null;

      fields.forEach((field) => {
        const ok = validateField(field);
        if (!ok) {
          allValid = false;
          if (!firstInvalid) firstInvalid = field.input;
        }
      });

      if (!allValid) {
        if (statusBox) statusBox.hidden = true;
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      latestFormattedMessage = [
        `Ism: ${nameInput.value.trim()}`,
        `Email: ${emailInput.value.trim()}`,
        `Mavzu: ${subjectInput.value.trim()}`,
        `Xabar:\n${messageInput.value.trim()}`,
      ].join('\n');

      if (statusText && statusBox) {
        statusText.textContent =
          'Ma’lumotlaringiz tekshiruvdan muvaffaqiyatli o‘tdi. Ushbu portfolio statik rejimda ishlagani sababli serverga xabar yuborilmaydi — tayyor xabar matnini nusxalab olishingiz mumkin.';
        statusBox.hidden = false;
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        if (!latestFormattedMessage) return;
        const originalLabel = 'Xabar matnini nusxalash';
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(latestFormattedMessage);
          } else {
            const tempArea = document.createElement('textarea');
            tempArea.value = latestFormattedMessage;
            tempArea.setAttribute('readonly', '');
            tempArea.style.position = 'absolute';
            tempArea.style.left = '-9999px';
            document.body.appendChild(tempArea);
            tempArea.select();
            document.execCommand('copy');
            document.body.removeChild(tempArea);
          }
          copyBtn.textContent = 'Matn nusxalandi';
          window.setTimeout(() => {
            copyBtn.textContent = originalLabel;
          }, 2200);
        } catch {
          copyBtn.textContent = 'Nusxalab bo‘lmadi';
          window.setTimeout(() => {
            copyBtn.textContent = originalLabel;
          }, 2200);
        }
      });
    }
  }

  /* -------------------------------------------------------------------------- */
  /* 4. GSAP & ScrollTrigger Animations                                         */
  /* -------------------------------------------------------------------------- */
  function initGsapAnimations() {
    if (prefersReducedMotion || !window.gsap) return;

    const gsap = window.gsap;
    if (window.ScrollTrigger) {
      gsap.registerPlugin(window.ScrollTrigger);
    }

    gsap.from('.hero-subtitle, .hero-title, .hero-description, .hero-actions', {
      y: 24,
      opacity: 0,
      duration: 0.65,
      stagger: 0.08,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    gsap.from('.hero-visual', {
      y: 22,
      opacity: 0,
      duration: 0.75,
      delay: 0.15,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    });

    if (!window.ScrollTrigger) return;

    const animateOnScroll = (selector, staggerAmount = 0.06) => {
      const elements = document.querySelectorAll(selector);
      if (!elements.length) return;
      gsap.from(elements, {
        scrollTrigger: {
          trigger: elements[0].closest('section') || elements[0],
          start: 'top 84%',
          once: true,
        },
        y: 24,
        opacity: 0,
        duration: 0.55,
        stagger: staggerAmount,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      });
    };

    animateOnScroll('.about-section .section-header, .about-copy, .stat-card', 0.08);
    animateOnScroll('.skill-card', 0.06);
    animateOnScroll('.project-card', 0.04);
    animateOnScroll('.contact-section .section-header, .contact-intro, .contact-form', 0.08);
  }

  /* -------------------------------------------------------------------------- */
  /* 5. Three.js 3D Metallic Geometry & Particle Background                     */
  /* -------------------------------------------------------------------------- */
  function detectSoftwareWebGL() {
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) return { supported: false, isSoftwareGl: true };
      const debugExt = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = debugExt
        ? String(gl.getParameter(debugExt.UNMASKED_RENDERER_WEBGL))
        : String(gl.getParameter(gl.RENDERER));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
      return { supported: true, isSoftwareGl };
    } catch {
      return { supported: false, isSoftwareGl: true };
    }
  }

  function createStudioEnvironmentMap(THREE, renderer) {
    const pmrem = new THREE.PMREMGenerator(renderer);
    pmrem.compileEquirectangularShader();

    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x050505);

    const panelMatBright = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const panelMatWarm = new THREE.MeshBasicMaterial({ color: 0xffeede, side: THREE.DoubleSide });
    const panelMatCool = new THREE.MeshBasicMaterial({ color: 0xcbd8f0, side: THREE.DoubleSide });
    const panelMatMid = new THREE.MeshBasicMaterial({ color: 0x444444, side: THREE.DoubleSide });

    const topPanel = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), panelMatBright);
    topPanel.position.set(0, 8, 0);
    topPanel.rotation.x = Math.PI / 2;
    envScene.add(topPanel);

    const keyPanel = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), panelMatWarm);
    keyPanel.position.set(8, 3, 6);
    keyPanel.lookAt(0, 0, 0);
    envScene.add(keyPanel);

    const fillPanel = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), panelMatCool);
    fillPanel.position.set(-8, 2, 4);
    fillPanel.lookAt(0, 0, 0);
    envScene.add(fillPanel);

    const rimPanel = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), panelMatBright);
    rimPanel.position.set(0, 4, -9);
    rimPanel.lookAt(0, 0, 0);
    envScene.add(rimPanel);

    const floorPanel = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), panelMatMid);
    floorPanel.position.set(0, -8, 0);
    floorPanel.rotation.x = -Math.PI / 2;
    envScene.add(floorPanel);

    const envTarget = pmrem.fromScene(envScene, 0.04);

    [topPanel, keyPanel, fillPanel, rimPanel, floorPanel].forEach((mesh) => {
      mesh.geometry.dispose();
    });
    [panelMatBright, panelMatWarm, panelMatCool, panelMatMid].forEach((mat) => mat.dispose());
    pmrem.dispose();

    return envTarget;
  }

  function createParticleTexture(THREE) {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
      gradient.addColorStop(0.35, 'rgba(220, 220, 220, 0.65)');
      gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 64, 64);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }

  function afterDrawFence(renderer, cb) {
    const gl = renderer.getContext();
    if (!gl || typeof gl.fenceSync !== 'function') {
      return window.setTimeout(cb, 80);
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        window.setTimeout(cb, 80);
      }
    };
    return window.setTimeout(poll, 5);
  }

  async function initThreeScenes() {
    const probe = detectSoftwareWebGL();
    if (!probe.supported) return;

    let THREE;
    try {
      THREE = await import('https://cdn.jsdelivr.net/npm/three@0.169.0/+esm');
    } catch {
      return;
    }

    const isSoftwareGl = probe.isSoftwareGl;
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    window.addEventListener(
      'pointermove',
      (event) => {
        pointer.targetX = (event.clientX / window.innerWidth) * 2 - 1;
        pointer.targetY = -((event.clientY / window.innerHeight) * 2 - 1);
      },
      { passive: true }
    );

    /* ---- Hero 3D Interactive Metallic Sculpture ---- */
    const heroFrame = document.getElementById('hero-3d-frame');
    const heroCanvas = document.getElementById('hero-canvas');

    if (heroFrame && heroCanvas) {
      const renderer = new THREE.WebGLRenderer({
        canvas: heroCanvas,
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, isMobileViewport() ? 1.5 : 2)
      );

      const scene = new THREE.Scene();
      const envTarget = createStudioEnvironmentMap(THREE, renderer);
      scene.environment = envTarget.texture;

      const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
      camera.position.set(0, 0, 5.4);

      // Three-point studio lighting
      const hemiLight = new THREE.HemisphereLight(0xd8e2f0, 0x0a0a0a, 0.8);
      scene.add(hemiLight);

      const keyLight = new THREE.DirectionalLight(0xfff5e6, 2.2);
      keyLight.position.set(4, 5, 5);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xcfdcff, 1.6);
      rimLight.position.set(-5, 2, -4);
      scene.add(rimLight);

      const accentPoint = new THREE.PointLight(0xffffff, 1.4, 15, 2);
      accentPoint.position.set(2.5, -2.5, 3);
      scene.add(accentPoint);

      // Composite Multi-Part Metallic Geometry (THREE.Group)
      const sculptureGroup = new THREE.Group();
      scene.add(sculptureGroup);

      // Part 1: Brushed Platinum Core
      const coreGeo = new THREE.IcosahedronGeometry(1.06, 2);
      const coreMat = new THREE.MeshPhysicalMaterial({
        color: 0xe6e6e6,
        metalness: 0.94,
        roughness: 0.16,
        clearcoat: 0.75,
        clearcoatRoughness: 0.12,
        anisotropy: 0.7,
        flatShading: true,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      sculptureGroup.add(coreMesh);

      // Part 2: Precision Metallic Geodesic Wireframe Cage
      const cageGeo = new THREE.IcosahedronGeometry(1.36, 1);
      const cageMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.85,
        roughness: 0.28,
        wireframe: true,
      });
      const cageMesh = new THREE.Mesh(cageGeo, cageMat);
      sculptureGroup.add(cageMesh);

      // Part 3: Tilted Primary Chrome Gyro Ring
      const outerRingGeo = new THREE.TorusGeometry(1.78, 0.032, 24, 120);
      const outerRingMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.96,
        roughness: 0.1,
      });
      const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
      outerRing.rotation.set(Math.PI / 3, Math.PI / 6, 0);
      sculptureGroup.add(outerRing);

      // Part 4: Secondary Matte Graphite Counter Ring
      const innerRingGeo = new THREE.TorusGeometry(1.56, 0.024, 20, 96);
      const innerRingMat = new THREE.MeshStandardMaterial({
        color: 0x3b3b3b,
        metalness: 0.72,
        roughness: 0.45,
      });
      const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
      innerRing.rotation.set(-Math.PI / 3.2, Math.PI / 4, 0);
      sculptureGroup.add(innerRing);

      // Part 5: Instanced Orbital Satellite Nodes
      const nodeCount = 18;
      const nodeGeo = new THREE.OctahedronGeometry(0.055, 0);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        metalness: 0.92,
        roughness: 0.18,
      });
      const nodeInstanced = new THREE.InstancedMesh(nodeGeo, nodeMat, nodeCount);
      nodeInstanced.frustumCulled = false;

      const dummy = new THREE.Object3D();
      for (let i = 0; i < nodeCount; i += 1) {
        const angle = (i / nodeCount) * Math.PI * 2;
        const radius = 1.78;
        dummy.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
        dummy.rotation.set(angle, angle * 0.5, 0);
        const s = 0.8 + (i % 3) * 0.2;
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        nodeInstanced.setMatrixAt(i, dummy.matrix);
      }
      nodeInstanced.instanceMatrix.needsUpdate = true;
      nodeInstanced.computeBoundingSphere();
      outerRing.add(nodeInstanced);

      const resizeHero = () => {
        const rect = heroFrame.getBoundingClientRect();
        const width = Math.max(rect.width, 1);
        const height = Math.max(rect.height, 1);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height, false);
      };

      resizeHero();
      window.addEventListener('resize', resizeHero, { passive: true });

      // Drag rotation support on hero 3D frame
      const dragState = { active: false, lastX: 0, lastY: 0, offsetX: 0, offsetY: 0 };
      heroFrame.addEventListener('pointerdown', (event) => {
        dragState.active = true;
        dragState.lastX = event.clientX;
        dragState.lastY = event.clientY;
      });
      window.addEventListener('pointerup', () => {
        dragState.active = false;
      });
      window.addEventListener(
        'pointermove',
        (event) => {
          if (!dragState.active) return;
          const dx = event.clientX - dragState.lastX;
          const dy = event.clientY - dragState.lastY;
          dragState.lastX = event.clientX;
          dragState.lastY = event.clientY;
          dragState.offsetY += dx * 0.008;
          dragState.offsetX += dy * 0.008;
        },
        { passive: true }
      );

      let heroContextLost = false;
      let heroFrameId = 0;
      const clock = new THREE.Clock();

      heroCanvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        heroContextLost = true;
        window.cancelAnimationFrame(heroFrameId);
        window.clearTimeout(heroFrameId);
      });

      heroCanvas.addEventListener('webglcontextrestored', () => {
        heroContextLost = false;
        tickHero();
      });

      const tickHero = () => {
        if (heroContextLost) return;

        const delta = Math.min(clock.getDelta(), 0.05);
        const elapsed = clock.getElapsedTime();

        pointer.x = THREE.MathUtils.damp(pointer.x, pointer.targetX, 5, delta);
        pointer.y = THREE.MathUtils.damp(pointer.y, pointer.targetY, 5, delta);

        if (!prefersReducedMotion) {
          coreMesh.rotation.y += delta * 0.28;
          coreMesh.rotation.x += delta * 0.14;

          cageMesh.rotation.y -= delta * 0.18;
          cageMesh.rotation.z += delta * 0.1;

          outerRing.rotation.z += delta * 0.32;
          innerRing.rotation.z -= delta * 0.24;

          sculptureGroup.position.y = Math.sin(elapsed * 1.1) * 0.08;
        }

        const targetGroupRotY = pointer.x * 0.45 + dragState.offsetY;
        const targetGroupRotX = -pointer.y * 0.32 + dragState.offsetX;
        sculptureGroup.rotation.y = THREE.MathUtils.damp(sculptureGroup.rotation.y, targetGroupRotY, 4.5, delta);
        sculptureGroup.rotation.x = THREE.MathUtils.damp(sculptureGroup.rotation.x, targetGroupRotX, 4.5, delta);

        renderer.render(scene, camera);
        heroFrame.classList.add('has-webgl');

        if (prefersReducedMotion) return;

        if (isSoftwareGl) {
          heroFrameId = afterDrawFence(renderer, tickHero);
        } else {
          heroFrameId = window.requestAnimationFrame(tickHero);
        }
      };

      tickHero();
    }

    /* ---- Subtle Ambient Particle Field Background ---- */
    const bgCanvas = document.getElementById('bg-particles');
    if (bgCanvas && !prefersReducedMotion) {
      const bgRenderer = new THREE.WebGLRenderer({
        canvas: bgCanvas,
        antialias: false,
        alpha: true,
        powerPreference: 'low-power',
      });
      bgRenderer.outputColorSpace = THREE.SRGBColorSpace;
      bgRenderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 1.5));

      const bgScene = new THREE.Scene();
      const bgCamera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 100);
      bgCamera.position.z = 12;

      const particleCount = isMobileViewport() ? 140 : 280;
      const positions = new Float32Array(particleCount * 3);
      for (let i = 0; i < particleCount; i += 1) {
        positions[i * 3] = (Math.random() - 0.5) * 32;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 18;
      }

      const particleGeo = new THREE.BufferGeometry();
      particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

      const particleSprite = createParticleTexture(THREE);
      const particleMat = new THREE.PointsMaterial({
        color: 0xd4d4d4,
        size: 0.13,
        map: particleSprite,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
      });

      const particles = new THREE.Points(particleGeo, particleMat);
      bgScene.add(particles);

      const resizeBg = () => {
        const w = window.innerWidth;
        const h = window.innerHeight;
        bgCamera.aspect = w / h;
        bgCamera.updateProjectionMatrix();
        bgRenderer.setSize(w, h, false);
      };

      resizeBg();
      window.addEventListener('resize', resizeBg, { passive: true });

      let bgLost = false;
      let bgFrameId = 0;
      const bgClock = new THREE.Clock();

      bgCanvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        bgLost = true;
        window.cancelAnimationFrame(bgFrameId);
        window.clearTimeout(bgFrameId);
      });

      bgCanvas.addEventListener('webglcontextrestored', () => {
        bgLost = false;
        tickBg();
      });

      const tickBg = () => {
        if (bgLost) return;
        const delta = Math.min(bgClock.getDelta(), 0.05);

        particles.rotation.y += delta * 0.025;
        particles.rotation.x += delta * 0.012;

        bgCamera.position.x = THREE.MathUtils.damp(bgCamera.position.x, pointer.targetX * 0.65, 2.5, delta);
        bgCamera.position.y = THREE.MathUtils.damp(bgCamera.position.y, pointer.targetY * 0.45, 2.5, delta);

        bgRenderer.render(bgScene, bgCamera);

        if (isSoftwareGl) {
          bgFrameId = afterDrawFence(bgRenderer, tickBg);
        } else {
          bgFrameId = window.requestAnimationFrame(tickBg);
        }
      };

      tickBg();
    }
  }

  /* -------------------------------------------------------------------------- */
  /* Initialize Application                                                     */
  /* -------------------------------------------------------------------------- */
  document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initProjectFilters();
    initContactForm();
    initGsapAnimations();
    initThreeScenes();
  });
})();
