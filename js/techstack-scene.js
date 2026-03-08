/* ================================================================
   techstack-scene.js — 3D Macro-Pad Keyboard with Real Brand Logos
   Three.js r128 + GSAP 3  |  Drop-in entrance · hover-press · breathe
   Icons: Simple Icons CDN (https://simpleicons.org)
   ================================================================ */

export function initTechStackScene() {
  const canvas = document.getElementById('techstack-3d-canvas');
  if (!canvas) return;

  const container = canvas.parentElement;
  let W = container.offsetWidth;
  let H = container.offsetHeight;
  if (!W || !H) return;

  /* ── Renderer ───────────────────────────────────────────────── */
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(W, H);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;

  /* ── Scene & Camera ─────────────────────────────────────────── */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
  camera.position.set(0, 13, 9);
  camera.lookAt(0, 0, 0);

  /* ── Lights ─────────────────────────────────────────────────── */
  scene.add(new THREE.AmbientLight(0x8890cc, 0.55));

  const sun = new THREE.DirectionalLight(0xffffff, 1.6);
  sun.position.set(8, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near   = 0.5;
  sun.shadow.camera.far    = 60;
  sun.shadow.camera.left   = -13;
  sun.shadow.camera.right  = 13;
  sun.shadow.camera.top    = 13;
  sun.shadow.camera.bottom = -13;
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0x4070ff, 0.45);
  fillLight.position.set(-6, 3, -5);
  scene.add(fillLight);

  const rimLight = new THREE.PointLight(0x915eff, 1.3, 35);
  rimLight.position.set(-4, 6, -3);
  scene.add(rimLight);

  const accentLight = new THREE.PointLight(0x22d3ee, 0.7, 22);
  accentLight.position.set(5, 2, 4);
  scene.add(accentLight);

  /* ── Utilities ──────────────────────────────────────────────── */
  function hexParts(hex) {
    const n = parseInt(hex.replace('#', ''), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function lightenNum(hex, amt) {
    const [r, g, b] = hexParts(hex);
    return (Math.min(255, r + amt) << 16) | (Math.min(255, g + amt) << 8) | Math.min(255, b + amt);
  }
  function lightenStr(hex, amt) {
    const [r, g, b] = hexParts(hex);
    return `rgb(${Math.min(255, r + amt)},${Math.min(255, g + amt)},${Math.min(255, b + amt)})`;
  }
  function rrPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function loadImg(src) {
    return new Promise((res, rej) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => res(img);
      img.onerror = rej;
      img.src = src;
    });
  }

  /* ── Hologram Scanline Texture (shared) ─────────────────────── */
  const scanTex = (() => {
    const S = 128;
    const cvs = document.createElement('canvas');
    cvs.width = S; cvs.height = S;
    const ctx = cvs.getContext('2d');
    for (let y = 0; y < S; y += 6) {
      const a = 0.20 + Math.sin(y / S * Math.PI * 5) * 0.08;
      ctx.fillStyle = `rgba(34, 211, 238, ${a.toFixed(2)})`;
      ctx.fillRect(0, y, S, 2);
    }
    const tex = new THREE.CanvasTexture(cvs);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  })();

  /* ── Tech Stack Data (5 × 5) ────────────────────────────────── */
  const TECHS = [
    // Row 0 — Languages
    { name: 'Python',     slug: 'python',       bg: '#1e4f78', row: 0, col: 0 },
    { name: 'R',          slug: 'r',            bg: '#1a4e8a', row: 0, col: 1 },
    { name: 'Java',       slug: 'openjdk',      bg: '#b06400', row: 0, col: 2 },
    { name: 'Scala',      slug: 'scala',        bg: '#991818', row: 0, col: 3 },
    { name: 'Bash',       slug: 'gnubash',      bg: '#2d7018', row: 0, col: 4 },
    // Row 1 — ML / AI
    { name: 'TensorFlow', slug: 'tensorflow',   bg: '#b84e00', row: 1, col: 0 },
    { name: 'Scikit',     slug: 'scikitlearn',  bg: '#a06010', row: 1, col: 1 },
    { name: 'LangChain',  slug: 'langchain',    bg: '#143030', row: 1, col: 2 },
    { name: 'LangGraph',  slug: 'langgraph',    bg: '#0a6a80', row: 1, col: 3 },
    { name: 'OpenCV',     slug: 'opencv',       bg: '#3e28b0', row: 1, col: 4 },
    // Row 2 — Infrastructure
    { name: 'Spark',      slug: 'apachespark',  bg: '#a03810', row: 2, col: 0 },
    { name: 'AWS',        slug: 'amazonaws',    bg: '#1a2430', row: 2, col: 1, iconUrl: 'https://img.icons8.com/androidL/512/FFFFFF/amazon-web-services.png' },
    { name: 'Kubernetes', slug: 'kubernetes',   bg: '#1e48b0', row: 2, col: 2 },
    { name: 'Docker',     slug: 'docker',       bg: '#1468b0', row: 2, col: 3 },
    { name: 'Terraform',  slug: 'terraform',    bg: '#502890', row: 2, col: 4 },
    // Row 3 — Web & DB
    { name: 'React',      slug: 'react',        bg: '#141c24', row: 3, col: 0 },
    { name: 'Flask',      slug: 'flask',        bg: '#222222', row: 3, col: 1 },
    { name: 'Neo4j',      slug: 'neo4j',        bg: '#005070', row: 3, col: 2 },
    { name: 'PostgreSQL', slug: 'postgresql',   bg: '#1e4060', row: 3, col: 3 },
    { name: 'Redis',      slug: 'redis',        bg: '#991818', row: 3, col: 4 },
    // Row 4 — Tools
    { name: 'Git',        slug: 'git',          bg: '#a82e10', row: 4, col: 0 },
    { name: 'ArgoCD',     slug: 'argo',         bg: '#b04818', row: 4, col: 1 },
    { name: 'Streamlit',  slug: 'streamlit',    bg: '#9e1e1e', row: 4, col: 2 },
    { name: 'Groq',       slug: 'groq',         bg: '#141428', row: 4, col: 3, iconUrl: 'https://raw.githubusercontent.com/lobehub/lobe-icons/refs/heads/master/packages/static-png/dark/groq-text.png' },
    { name: 'Tableau',    slug: 'tableau',      bg: '#a04808', row: 4, col: 4, iconUrl: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQz38S_PwhSiJRv6NzuxiVskXK3aEEZ_GEgug&s' },
  ];

  /* ── Canvas Texture Builder ─────────────────────────────────── */
  async function buildTexture(tech) {
    const S = 256;
    const cvs = document.createElement('canvas');
    cvs.width = cvs.height = S;
    const ctx = cvs.getContext('2d');

    // Gradient fill
    const mainGrad = ctx.createLinearGradient(S * 0.1, 0, S * 0.9, S);
    mainGrad.addColorStop(0, lightenStr(tech.bg, 65));
    mainGrad.addColorStop(0.42, lightenStr(tech.bg, 28));
    mainGrad.addColorStop(1,   tech.bg);

    rrPath(ctx, 10, 10, S - 20, S - 20, 34);
    ctx.fillStyle = mainGrad;
    ctx.fill();

    // Top-shine overlay (same path still active)
    const shineGrad = ctx.createLinearGradient(0, 10, 0, 95);
    shineGrad.addColorStop(0, 'rgba(255,255,255,0.24)');
    shineGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = shineGrad;
    ctx.fill();

    // Subtle bottom shadow
    const shadowGrad = ctx.createLinearGradient(0, S - 65, 0, S - 10);
    shadowGrad.addColorStop(0, 'rgba(0,0,0,0)');
    shadowGrad.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = shadowGrad;
    ctx.fill();

    // Border highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 1.5;
    rrPath(ctx, 11, 11, S - 22, S - 22, 33);
    ctx.stroke();

    // Load & draw brand icon
    let iconOk = false;
    const iconSrc = tech.iconUrl || (tech.slug ? `https://cdn.simpleicons.org/${tech.slug}/ffffff` : null);
    if (iconSrc) {
      try {
        const img = await loadImg(iconSrc);
        const iS = 126;
        const ix = (S - iS) / 2;
        const iy = (S - iS) / 2 - 15;
        ctx.shadowColor = 'rgba(0,0,0,0.4)';
        ctx.shadowBlur = 12;
        ctx.drawImage(img, ix, iy, iS, iS);
        ctx.shadowBlur = 0;
        iconOk = true;
      } catch (_) { /* fallback below */ }
    }

    if (!iconOk) {
      // Abbreviated text fallback
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = 'rgba(255,255,255,0.93)';
      ctx.font = 'bold 58px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(tech.name.slice(0, 2).toUpperCase(), S / 2, S / 2 - 14);
      ctx.shadowBlur = 0;
    }

    // Name label at bottom
    ctx.fillStyle = 'rgba(255,255,255,0.50)';
    ctx.font = '500 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tech.name, S / 2, S - 28);

    const tex = new THREE.CanvasTexture(cvs);
    tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  /* ── Hologram Popup Texture Builder ─────────────────────────── */
  async function buildHoloTexture(tech) {
    // Virtual drawing space: 320×200. Physical canvas: 2× for crisp text.
    const W = 320, H = 200, SCALE = 2;
    const cvs = document.createElement('canvas');
    cvs.width = W * SCALE; cvs.height = H * SCALE;
    const ctx = cvs.getContext('2d');
    ctx.scale(SCALE, SCALE); // all coords below are in virtual 320×200 space

    // Dark background
    rrPath(ctx, 0, 0, W, H, 18);
    ctx.fillStyle = 'rgba(0, 14, 24, 0.92)';
    ctx.fill();

    // Cyan border glow
    ctx.shadowColor = 'rgba(34, 211, 238, 0.95)';
    ctx.shadowBlur  = 12;
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.90)';
    ctx.lineWidth   = 1.5;
    rrPath(ctx, 1, 1, W - 2, H - 2, 17);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Corner accent marks
    const mk = (x1, y1, x2, y2, x3, y3) => {
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.stroke();
    };
    ctx.strokeStyle = 'rgba(34, 211, 238, 0.98)'; ctx.lineWidth = 1.8;
    mk(2, 22, 2, 2, 22, 2);   mk(W-22, 2, W-2, 2, W-2, 22);
    mk(2, H-22, 2, H-2, 22, H-2); mk(W-22, H-2, W-2, H-2, W-2, H-22);

    // Horizontal scanlines (background texture)
    for (let y = 0; y < H; y += 7) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.04)';
      ctx.fillRect(0, y, W, 2);
    }

    // Brand icon — large and centered upper area
    let iconOk = false;
    const holoIconSrc = tech.iconUrl || (tech.slug ? `https://cdn.simpleicons.org/${tech.slug}/22d3ee` : null);
    if (holoIconSrc) {
      try {
        const img = await loadImg(holoIconSrc);
        const iS = 116;
        ctx.shadowColor = 'rgba(34, 211, 238, 0.65)';
        ctx.shadowBlur  = 22;
        ctx.drawImage(img, (W - iS) / 2, 14, iS, iS);
        ctx.shadowBlur = 0;
        iconOk = true;
      } catch (_) { /* fallback */ }
    }
    if (!iconOk) {
      ctx.fillStyle = 'rgba(34, 211, 238, 0.95)';
      ctx.font = 'bold 62px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(tech.name.slice(0, 2).toUpperCase(), W / 2, 68);
    }

    // Name — large, bold, readable
    ctx.shadowColor = 'rgba(34, 211, 238, 0.8)';
    ctx.shadowBlur  = 10;
    ctx.fillStyle   = 'rgba(255, 255, 255, 0.98)';
    ctx.font        = 'bold 32px system-ui, sans-serif';
    ctx.textAlign   = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(tech.name, W / 2, H - 26);
    ctx.shadowBlur = 0;

    const t = new THREE.CanvasTexture(cvs);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }

  /* ── Keyboard Group ─────────────────────────────────────────── */
  const KBD = new THREE.Group();
  scene.add(KBD);
  KBD.rotation.x = -0.18;
  KBD.rotation.y = -0.1; // will lerp towards tgtRotY

  // Main body
  const bodyMesh = new THREE.Mesh(
    new THREE.BoxGeometry(9.4, 0.55, 7.85),
    new THREE.MeshStandardMaterial({ color: 0x18141e, roughness: 0.75, metalness: 0.18 })
  );
  bodyMesh.position.y = -0.38;
  bodyMesh.receiveShadow = true;
  KBD.add(bodyMesh);

  // Bottom ledge
  const ledgeMesh = new THREE.Mesh(
    new THREE.BoxGeometry(9.85, 0.2, 8.25),
    new THREE.MeshStandardMaterial({ color: 0x100d16, roughness: 0.85, metalness: 0.25 })
  );
  ledgeMesh.position.y = -0.72;
  KBD.add(ledgeMesh);

  // Inner top surface (inset panel)
  const panelMesh = new THREE.Mesh(
    new THREE.BoxGeometry(9.05, 0.06, 7.45),
    new THREE.MeshStandardMaterial({ color: 0x1c1826, roughness: 0.6, metalness: 0.1 })
  );
  panelMesh.position.y = -0.09;
  KBD.add(panelMesh);

  // Front bevel strip
  const bevelMesh = new THREE.Mesh(
    new THREE.BoxGeometry(9.4, 0.08, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x28204a, roughness: 0.5, metalness: 0.3, transparent: true, opacity: 0.7 })
  );
  bevelMesh.position.set(0, -0.09, 3.94);
  KBD.add(bevelMesh);

  /* ── Keycap Construction ────────────────────────────────────── */
  const KEY_S   = 1.28;
  const KEY_GAP = 0.20;
  const KEY_H   = 0.52;
  const COLS = 5, ROWS = 5;
  const ox = -((COLS - 1) * (KEY_S + KEY_GAP)) / 2;
  const oz = -((ROWS - 1) * (KEY_S + KEY_GAP)) / 2;

  const keycaps   = [];
  const hitMeshes = []; // raycaster targets

  TECHS.forEach((tech) => {
    const x     = ox + tech.col * (KEY_S + KEY_GAP);
    const z     = oz + tech.row * (KEY_S + KEY_GAP);
    const baseY = KEY_H / 2 + 0.02;

    const grp = new THREE.Group();
    grp.position.set(x, baseY + 20, z);
    grp.visible = false;
    KBD.add(grp);

    // Keycap body
    const kMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(tech.bg),
      roughness: 0.38,
      metalness: 0.08,
    });
    const kBody = new THREE.Mesh(
      new THREE.BoxGeometry(KEY_S - 0.08, KEY_H, KEY_S - 0.08),
      kMat
    );
    kBody.castShadow = true;
    kBody.receiveShadow = true;
    grp.add(kBody);
    hitMeshes.push(kBody);

    // Top logo plane (texture loaded async)
    const tMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false });
    const tPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(KEY_S - 0.13, KEY_S - 0.13),
      tMat
    );
    tPlane.rotation.x = -Math.PI / 2;
    tPlane.position.y = KEY_H / 2 + 0.002;
    grp.add(tPlane);

    // Top edge rim highlight
    const rimMat = new THREE.MeshStandardMaterial({
      color: lightenNum(tech.bg, 68),
      roughness: 0.22,
      metalness: 0.15,
      transparent: true,
      opacity: 0.55,
    });
    const rimMesh = new THREE.Mesh(
      new THREE.BoxGeometry(KEY_S - 0.06, 0.04, KEY_S - 0.06),
      rimMat
    );
    rimMesh.position.y = KEY_H / 2 - 0.022;
    grp.add(rimMesh);

    // Bottom shadow strip
    const bottomMat = new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.42 });
    const bottomStrip = new THREE.Mesh(
      new THREE.BoxGeometry(KEY_S - 0.06, 0.035, KEY_S - 0.06),
      bottomMat
    );
    bottomStrip.position.y = -KEY_H / 2 + 0.018;
    grp.add(bottomStrip);

    // Hover glow plane — hologram cyan, additive
    const gMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const gPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(KEY_S + 0.5, KEY_S + 0.5),
      gMat
    );
    gPlane.rotation.x = -Math.PI / 2;
    gPlane.position.y = -KEY_H / 2 - 0.01;
    grp.add(gPlane);

    // Hologram wireframe edges (hidden until hover)
    const wireMesh = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(KEY_S - 0.06, KEY_H + 0.02, KEY_S - 0.06)),
      new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    grp.add(wireMesh);

    // Hologram scanline plane (hidden until hover)
    const scanMat = new THREE.MeshBasicMaterial({
      map: scanTex, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const scanPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(KEY_S - 0.12, KEY_S - 0.12),
      scanMat
    );
    scanPlane.rotation.x = -Math.PI / 2;
    scanPlane.position.y = KEY_H / 2 + 0.005;
    grp.add(scanPlane);

    // Hologram popup panel (floats above key on hover)
    const HOLO_W = 3.2, HOLO_H = HOLO_W * (200 / 320); // 320:200 canvas ratio
    const holoMat = new THREE.MeshBasicMaterial({
      transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
    });
    const holoPanel = new THREE.Mesh(new THREE.PlaneGeometry(HOLO_W, HOLO_H), holoMat);
    holoPanel.rotation.x = -0.30; // tilt toward viewer
    holoPanel.position.y  = KEY_H / 2 + 0.3; // start: just above key top
    grp.add(holoPanel);

    // Vertical light beam connecting key to panel
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0x22d3ee, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const beamMesh = new THREE.Mesh(new THREE.BoxGeometry(0.022, 2.4, 0.022), beamMat);
    beamMesh.position.y = KEY_H / 2 + 1.2;
    grp.add(beamMesh);

    keycaps.push({ grp, body: kBody, tMat, gMat, wireMesh, scanMat, holoPanel, holoMat, beamMesh, beamMat, baseY, tech, breathTween: null });

    // Load key texture — fire and forget
    buildTexture(tech).then(tex => {
      tMat.map     = tex;
      tMat.opacity = 0.97;
      tMat.needsUpdate = true;
    });
    // Load hologram popup texture — fire and forget
    buildHoloTexture(tech).then(tex => {
      holoMat.map = tex;
      holoMat.needsUpdate = true;
    });
  });

  /* ── Breathing Helpers ──────────────────────────────────────── */
  function startBreath(kc, idx) {
    if (kc.breathTween) kc.breathTween.kill();
    kc.breathTween = gsap.to(kc.grp.position, {
      y:        kc.baseY + 0.022,
      duration: 1.35 + (idx % 5) * 0.22,
      ease:     'sine.inOut',
      yoyo:     true,
      repeat:   -1,
    });
  }
  function stopBreath(kc) {
    if (kc.breathTween) { kc.breathTween.kill(); kc.breathTween = null; }
  }

  /* ── Entrance Animation (IntersectionObserver) ──────────────── */
  let entered = false;

  function playEntrance() {
    if (entered) return;
    entered = true;

    // Keyboard swoops in from a rotated angle
    KBD.rotation.y = dragRotY - 0.75;

    keycaps.forEach((kc, i) => {
      const delay = kc.tech.row * 0.1 + kc.tech.col * 0.062 + 0.12;

      gsap.fromTo(kc.grp.position,
        { y: kc.baseY + 15 },
        {
          y:        kc.baseY,
          duration: 1.65,
          delay,
          ease:     'elastic.out(1, 0.48)',
          onStart()    { kc.grp.visible = true; },
          onComplete() { startBreath(kc, i); },
        }
      );
    });
  }

  const observer = new IntersectionObserver(
    ([entry]) => { if (entry.isIntersecting) { playEntrance(); observer.disconnect(); } },
    { threshold: 0.15 }
  );
  observer.observe(container);

  /* ── Mouse / Hover / Drag ───────────────────────────────────── */
  const raycaster = new THREE.Raycaster();
  const pointer   = new THREE.Vector2(-5, -5);

  // Rotation state: dragRot = cumulative from dragging, hoverOff = subtle lean
  let dragRotY  =  0.15;
  let dragRotX  = -0.22;
  let hoverOffX =  0;
  let hoverOffY =  0;

  let isDragging = false;
  let dragPrevX  = 0;
  let dragPrevY  = 0;
  let hovered    = null; // currently pressed mesh
  const _camWorldPos = new THREE.Vector3(); // reused for billboard calc

  container.style.cursor = 'grab';

  container.addEventListener('mousedown', e => {
    isDragging = true;
    dragPrevX  = e.clientX;
    dragPrevY  = e.clientY;
    container.style.cursor = 'grabbing';
  });

  window.addEventListener('mouseup', () => {
    isDragging = false;
    container.style.cursor = 'grab';
  });

  window.addEventListener('mousemove', e => {
    if (isDragging) {
      dragRotY += (e.clientX - dragPrevX) * 0.009;
      dragRotX -= (e.clientY - dragPrevY) * 0.006;
      dragRotX  = Math.max(-0.82, Math.min(0.28, dragRotX));
      dragPrevX = e.clientX;
      dragPrevY = e.clientY;
    }

    const r = container.getBoundingClientRect();
    if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
      const px = (e.clientX - r.left) / r.width  *  2 - 1;
      const py = (e.clientY - r.top)  / r.height * -2 + 1;
      pointer.x = px;
      pointer.y = py;
      hoverOffX = px * 0.14;
      hoverOffY = py * 0.05;
    }
  });

  container.addEventListener('mouseleave', () => {
    pointer.set(-5, -5);
    hoverOffX = 0;
    hoverOffY = 0;
  });

  /* ── Render Loop ────────────────────────────────────────────── */
  function tick() {
    requestAnimationFrame(tick);

    // Auto-rotate slowly when not interacting
    if (!isDragging) dragRotY += 0.003;

    // Smooth keyboard tilt toward target
    const tgtRotY = dragRotY + hoverOffX;
    const tgtRotX = dragRotX + hoverOffY;
    KBD.rotation.y += (tgtRotY - KBD.rotation.y) * 0.065;
    KBD.rotation.x += (tgtRotX - KBD.rotation.x) * 0.065;

    // Hover raycasting (only once entrance is done)
    if (entered) {
      raycaster.setFromCamera(pointer, camera);
      const hits    = raycaster.intersectObjects(hitMeshes);
      const hitBody = hits.length > 0 ? hits[0].object : null;

      if (hitBody !== hovered) {
        // Restore previous key — fade out hologram
        if (hovered) {
          const kc = keycaps.find(k => k.body === hovered);
          if (kc) {
            gsap.to(kc.grp.position,      { y: kc.baseY, duration: 0.28, ease: 'back.out(2.2)', overwrite: true });
            gsap.to(kc.gMat,              { opacity: 0, duration: 0.28, overwrite: true });
            gsap.to(kc.wireMesh.material, { opacity: 0, duration: 0.24, overwrite: true });
            gsap.to(kc.scanMat,           { opacity: 0, duration: 0.24, overwrite: true });
            gsap.to(kc.holoPanel.position,{ y: KEY_H / 2 + 0.3, duration: 0.22, ease: 'power2.in', overwrite: true });
            gsap.to(kc.holoMat,           { opacity: 0, duration: 0.20, overwrite: true });
            gsap.to(kc.beamMat,           { opacity: 0, duration: 0.18, overwrite: true });
            const idx = keycaps.indexOf(kc);
            setTimeout(() => startBreath(kc, idx), 260);
          }
        }
        // Illuminate new key — hologram activate
        if (hitBody) {
          const kc = keycaps.find(k => k.body === hitBody);
          if (kc) {
            stopBreath(kc);
            gsap.to(kc.grp.position,      { y: kc.baseY + 0.22, duration: 0.18, ease: 'power3.out', overwrite: true });
            gsap.to(kc.gMat,              { opacity: 0.70, duration: 0.16, overwrite: true });
            gsap.to(kc.wireMesh.material, { opacity: 0.88, duration: 0.18, overwrite: true });
            gsap.to(kc.scanMat,           { opacity: 0.52, duration: 0.20, overwrite: true });
            gsap.to(kc.holoPanel.position,{ y: KEY_H / 2 + 3.6, duration: 0.38, ease: 'power3.out', overwrite: true });
            gsap.to(kc.holoMat,           { opacity: 0.92, duration: 0.32, overwrite: true });
            gsap.to(kc.beamMat,           { opacity: 0.58, duration: 0.22, overwrite: true });
          }
        }
        hovered = hitBody;
      }
    }

    // Rim light slow orbit
    const t = performance.now() * 0.00038;
    rimLight.position.x = Math.cos(t) * 5.8 - 1.8;
    rimLight.position.z = Math.sin(t) * 5.8 - 1.8;

    // Scroll scanlines on hovered key
    if (hovered) scanTex.offset.y = (scanTex.offset.y - 0.007) % 1;

    // Billboard: keep every visible hologram panel facing the camera
    // so it's readable from any drag angle (including top-down view)
    camera.getWorldPosition(_camWorldPos);
    keycaps.forEach(kc => {
      if (kc.holoMat.opacity > 0.01) kc.holoPanel.lookAt(_camWorldPos);
    });

    renderer.render(scene, camera);
  }

  tick();

  /* ── Resize ─────────────────────────────────────────────────── */
  new ResizeObserver(() => {
    W = container.offsetWidth;
    H = container.offsetHeight;
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
    renderer.setSize(W, H);
  }).observe(container);
}
