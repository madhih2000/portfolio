/* ================================================================
   hero-scene.js — Three.js Agentic AI Neural Graph
   Premium: PhongMaterial + emissive, additive glow layers,
   star field, colored lights, smooth camera, data flow pulses
   ================================================================ */

export function initHeroScene() {
  const canvas = document.getElementById('hero-3d-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.outputEncoding  = THREE.sRGBEncoding;
  renderer.toneMapping     = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 28;

  /* ── Lights ───────────────────────────────────────────────── */
  scene.add(new THREE.AmbientLight(0x0d0d2a, 4.0));

  const pointLights = [
    { color: 0x4f7dff, x: -9,  y:  7, z:  8, intensity: 3.5, dist: 45 },
    { color: 0x915eff, x:  9,  y: -5, z:  6, intensity: 3.0, dist: 40 },
    { color: 0x22d3ee, x:  0,  y: 11, z:  4, intensity: 2.5, dist: 35 },
    { color: 0xec4899, x: -5,  y: -9, z:  5, intensity: 2.0, dist: 32 },
  ];
  pointLights.forEach(l => {
    const pl = new THREE.PointLight(l.color, l.intensity, l.dist);
    pl.position.set(l.x, l.y, l.z);
    scene.add(pl);
  });

  /* ── Neural Network Layers ────────────────────────────────── */
  const nodes = [];
  const connections = [];

  const layers = [
    { count:  8, radius: 6,   z: -6, color: 0x4f7dff },
    { count: 12, radius: 5,   z: -2, color: 0x6b5bff },
    { count: 16, radius: 4.5, z:  2, color: 0x915eff },
    { count: 12, radius: 5,   z:  6, color: 0xb94fff },
    { count:  8, radius: 6,   z: 10, color: 0xec4899 },
  ];

  const nodeGeo  = new THREE.SphereGeometry(0.20, 16, 16);
  const glowGeoA = new THREE.SphereGeometry(0.52, 12, 12);
  const glowGeoB = new THREE.SphereGeometry(1.10,  8,  8);

  layers.forEach(layer => {
    for (let i = 0; i < layer.count; i++) {
      const angle = (i / layer.count) * Math.PI * 2;
      const rVar  = layer.radius * (0.7 + Math.random() * 0.6);
      const x     = Math.cos(angle) * rVar + (Math.random() - 0.5) * 2;
      const y     = Math.sin(angle) * rVar + (Math.random() - 0.5) * 2;
      const z     = layer.z + (Math.random() - 0.5) * 3;
      const col   = new THREE.Color(layer.color);

      const mesh = new THREE.Mesh(nodeGeo, new THREE.MeshPhongMaterial({
        color: col, emissive: col, emissiveIntensity: 0.55,
        shininess: 140, transparent: true, opacity: 0.92,
      }));
      mesh.position.set(x, y, z);
      scene.add(mesh);

      // Inner glow — additive, tight
      const glowA = new THREE.Mesh(glowGeoA, new THREE.MeshBasicMaterial({
        color: layer.color, transparent: true, opacity: 0.18,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      glowA.position.set(x, y, z);
      scene.add(glowA);

      // Outer halo — additive, diffuse
      const glowB = new THREE.Mesh(glowGeoB, new THREE.MeshBasicMaterial({
        color: layer.color, transparent: true, opacity: 0.06,
        blending: THREE.AdditiveBlending, depthWrite: false,
      }));
      glowB.position.set(x, y, z);
      scene.add(glowB);

      nodes.push({ mesh, glowA, glowB, basePos: { x, y, z }, phase: Math.random() * Math.PI * 2 });
    }
  });

  /* ── Agent Icosahedrons ───────────────────────────────────── */
  const agentDefs = [
    { x:  0,   y:  8, z: 2, color: 0x22d3ee },
    { x: -10,  y: -3, z: 0, color: 0x4f7dff },
    { x:  10,  y: -3, z: 0, color: 0xec4899 },
    { x:  0,   y: -8, z: 2, color: 0x915eff },
  ];

  const agentMeshes = [];
  const agentRings  = [];
  const agentGeo    = new THREE.IcosahedronGeometry(0.85, 1);

  agentDefs.forEach(ap => {
    const col  = new THREE.Color(ap.color);
    const mesh = new THREE.Mesh(agentGeo, new THREE.MeshPhongMaterial({
      color: col, emissive: col, emissiveIntensity: 0.85,
      shininess: 220, transparent: true, opacity: 0.95,
    }));
    mesh.position.set(ap.x, ap.y, ap.z);
    scene.add(mesh);
    agentMeshes.push(mesh);

    // Layered glows (3 radii, additive)
    [2.0, 3.4, 5.2].forEach((r, li) => {
      const g = new THREE.Mesh(
        new THREE.SphereGeometry(r, 16, 16),
        new THREE.MeshBasicMaterial({
          color: ap.color, transparent: true,
          opacity: [0.16, 0.08, 0.035][li],
          blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      g.position.set(ap.x, ap.y, ap.z);
      scene.add(g);
    });

    // Two orbiting rings at offset angles
    [-0.55, 0.95].forEach((rx, ri) => {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.025, 8, 64),
        new THREE.MeshBasicMaterial({
          color: ap.color, transparent: true, opacity: 0.55,
          blending: THREE.AdditiveBlending, depthWrite: false,
        })
      );
      ring.position.set(ap.x, ap.y, ap.z);
      ring.rotation.x = rx;
      ring.rotation.y = Math.random() * Math.PI;
      scene.add(ring);
      agentRings.push({ mesh: ring, speed: 0.38 + Math.random() * 0.45, axis: ri === 0 ? 'z' : 'y' });
    });
  });

  /* ── Connections ─────────────────────────────────────────── */
  const connMat = new THREE.LineBasicMaterial({
    color: 0x915eff, transparent: true, opacity: 0.22,
    blending: THREE.AdditiveBlending,
  });
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].mesh.position.distanceTo(nodes[j].mesh.position) < 6 && Math.random() > 0.5) {
        scene.add(new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([nodes[i].mesh.position, nodes[j].mesh.position]),
          connMat.clone()
        ));
        connections.push({ i, j });
      }
    }
  }

  // Agent-to-brain connections
  const aConnMat = new THREE.LineBasicMaterial({
    color: 0x22d3ee, transparent: true, opacity: 0.20,
    blending: THREE.AdditiveBlending,
  });
  agentDefs.forEach(ap => {
    const v = new THREE.Vector3(ap.x, ap.y, ap.z);
    nodes.forEach(n => {
      if (v.distanceTo(n.mesh.position) < 12 && Math.random() > 0.7) {
        scene.add(new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([v, n.mesh.position]),
          aConnMat.clone()
        ));
      }
    });
  });

  /* ── Star Field ──────────────────────────────────────────── */
  const STAR_COUNT = 2200;
  const starPos    = new Float32Array(STAR_COUNT * 3);
  for (let i = 0; i < STAR_COUNT; i++) {
    starPos[i * 3]     = (Math.random() - 0.5) * 130;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 130;
    starPos[i * 3 + 2] = (Math.random() - 0.5) * 90 - 25;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({
    color: 0xaac0ff, size: 0.11, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false,
  })));

  /* ── Data Flow Particles ─────────────────────────────────── */
  const flowParticles = [];
  const flowGeo    = new THREE.SphereGeometry(0.10, 8, 8);
  const flowColors = [0x4f7dff, 0x915eff, 0x22d3ee, 0xec4899];
  for (let i = 0; i < 65; i++) {
    const ci = Math.floor(Math.random() * connections.length);
    if (!connections[ci]) continue;
    const col = flowColors[Math.floor(Math.random() * flowColors.length)];
    const p   = new THREE.Mesh(flowGeo, new THREE.MeshBasicMaterial({
      color: col, transparent: true, opacity: 0.88,
      blending: THREE.AdditiveBlending, depthWrite: false,
    }));
    scene.add(p);
    flowParticles.push({ mesh: p, ci, t: Math.random(), speed: 0.004 + Math.random() * 0.009, dir: Math.random() > 0.5 ? 1 : -1 });
  }

  /* ── Mouse ───────────────────────────────────────────────── */
  let mouseX = 0, mouseY = 0;
  document.addEventListener('mousemove', e => {
    mouseX = (e.clientX / window.innerWidth  - 0.5) * 2;
    mouseY = -(e.clientY / window.innerHeight - 0.5) * 2;
  });

  /* ── Animate ─────────────────────────────────────────────── */
  const clock = new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth parallax camera
    camera.position.x += (mouseX * 4.5 - camera.position.x) * 0.018;
    camera.position.y += (mouseY * 3.5 - camera.position.y) * 0.018;
    camera.position.z  = 28 + Math.sin(t * 0.11) * 1.8;
    camera.lookAt(0, 0, 2);

    // Node float + glow follow + emissive pulse
    nodes.forEach((n, i) => {
      n.mesh.position.x = n.basePos.x + Math.sin(t * 0.4 + i * 0.3) * 0.3;
      n.mesh.position.y = n.basePos.y + Math.cos(t * 0.3 + i * 0.3) * 0.3;
      n.glowA.position.copy(n.mesh.position);
      n.glowB.position.copy(n.mesh.position);
      n.mesh.material.emissiveIntensity = 0.35 + Math.sin(t * 1.9 + n.phase) * 0.28;
    });

    // Agent rings + pulse
    agentRings.forEach(r => r.mesh.rotation[r.axis] += r.speed * 0.012);
    agentMeshes.forEach((m, i) => {
      m.scale.setScalar(1 + Math.sin(t * 2.1 + i) * 0.11);
      m.material.emissiveIntensity = 0.65 + Math.sin(t * 2.1 + i) * 0.28;
    });

    // Flow particles
    flowParticles.forEach(fp => {
      const c = connections[fp.ci]; if (!c) return;
      fp.t += fp.speed * fp.dir;
      if (fp.t > 1 || fp.t < 0) { fp.dir *= -1; fp.t = Math.max(0, Math.min(1, fp.t)); }
      fp.mesh.position.lerpVectors(nodes[c.i].mesh.position, nodes[c.j].mesh.position, fp.t);
    });

    scene.rotation.y = Math.sin(t * 0.1) * 0.14;
    renderer.render(scene, camera);
  }
  animate();

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });
}
