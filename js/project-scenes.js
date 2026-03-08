/* ================================================================
   project-scenes.js — Per-Card Mini Three.js Scenes
   Each project card gets a unique 3D visualization:
   1. GraphRAG: Knowledge graph node-edge network
   2. Agents: Orbiting bot swarm with data streams
   3. Maritime: Wireframe ship with ocean grid
   4. Banking: Rotating vault/shield with encrypted nodes
   5. Forecasting: Time-series wave with attention beams
   6. EV Routing: Route path on terrain grid
   Uses IntersectionObserver to only render visible scenes.
   ================================================================ */

export function initProjectScenes() {
  const cards = document.querySelectorAll('.proj-card[data-scene]');
  const scenes = [];

  cards.forEach(card => {
    const type = card.dataset.scene;
    const container = card.querySelector('.proj-visual');
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    container.prepend(canvas);

    const w = container.offsetWidth || 380;
    const h = container.offsetHeight || 200;

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(w, h);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, w / h, 0.1, 100);
    camera.position.z = 8;

    let animateFn = () => {};

    // ---- SCENE BUILDERS ----
    switch (type) {
      case 'knowledge-graph':
        animateFn = buildKnowledgeGraph(scene, camera);
        break;
      case 'agent-swarm':
        animateFn = buildAgentSwarm(scene, camera);
        break;
      case 'maritime':
        animateFn = buildMaritime(scene, camera);
        break;
      case 'banking':
        animateFn = buildBanking(scene, camera);
        break;
      case 'forecasting':
        animateFn = buildForecasting(scene, camera);
        break;
      case 'ev-routing':
        animateFn = buildEVRouting(scene, camera);
        break;
    }

    scenes.push({ renderer, scene, camera, animateFn, active: false, container });
  });

  // IntersectionObserver: only animate visible cards
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      const idx = scenes.findIndex(s => s.container === entry.target);
      if (idx !== -1) scenes[idx].active = entry.isIntersecting;
    });
  }, { threshold: 0.1 });

  scenes.forEach(s => observer.observe(s.container));

  // Shared animation loop
  const clock = new THREE.Clock();
  function loop() {
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    scenes.forEach(s => {
      if (s.active) {
        s.animateFn(t);
        s.renderer.render(s.scene, s.camera);
      }
    });
  }
  loop();

  // Resize
  window.addEventListener('resize', () => {
    scenes.forEach(s => {
      const w = s.container.offsetWidth, h = s.container.offsetHeight;
      s.camera.aspect = w / h;
      s.camera.updateProjectionMatrix();
      s.renderer.setSize(w, h);
    });
  });
}


// ================================================================
// 1. KNOWLEDGE GRAPH — Floating 3D node-edge network
// ================================================================
function buildKnowledgeGraph(scene, camera) {
  camera.position.set(0, 0, 10);
  const nodes = [];
  const colors = [0x915eff, 0x4f7dff, 0x22d3ee, 0xec4899];

  for (let i = 0; i < 20; i++) {
    const size = 0.12 + Math.random() * 0.15;
    const color = colors[Math.floor(Math.random() * colors.length)];
    const geo = new THREE.SphereGeometry(size, 10, 10);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }));
    mesh.position.set((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 5, (Math.random() - 0.5) * 4);
    scene.add(mesh);

    // Glow
    const gl = new THREE.Mesh(
      new THREE.SphereGeometry(size * 3, 8, 8),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.04 })
    );
    gl.position.copy(mesh.position);
    scene.add(gl);

    nodes.push({ mesh, offset: Math.random() * 10 });
  }

  // Edges
  const lMat = new THREE.LineBasicMaterial({ color: 0x915eff, transparent: true, opacity: 0.1 });
  nodes.forEach((a, i) => {
    nodes.forEach((b, j) => {
      if (j > i && a.mesh.position.distanceTo(b.mesh.position) < 4.5 && Math.random() > 0.4) {
        scene.add(new THREE.Line(
          new THREE.BufferGeometry().setFromPoints([a.mesh.position, b.mesh.position]),
          lMat
        ));
      }
    });
  });

  return (t) => {
    nodes.forEach(n => {
      n.mesh.position.y += Math.sin(t * 0.5 + n.offset) * 0.002;
      n.mesh.position.x += Math.cos(t * 0.3 + n.offset) * 0.001;
    });
    scene.rotation.y = t * 0.08;
  };
}


// ================================================================
// 2. AGENT SWARM — Orbiting bots with data streams
// ================================================================
function buildAgentSwarm(scene, camera) {
  camera.position.set(0, 0, 10);

  // Central core
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.5, 2),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.6, wireframe: true })
  );
  scene.add(core);

  const coreGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.2, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.06 })
  );
  scene.add(coreGlow);

  // Orbiting agents
  const agents = [];
  const agentColors = [0x4f7dff, 0x915eff, 0xec4899, 0x22d3ee, 0x6b5bff];
  for (let i = 0; i < 8; i++) {
    const mesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.18, 0),
      new THREE.MeshBasicMaterial({ color: agentColors[i % agentColors.length], transparent: true, opacity: 0.85 })
    );
    const radius = 2.5 + Math.random() * 2;
    const speed = 0.3 + Math.random() * 0.4;
    const phase = (i / 8) * Math.PI * 2;
    const tilt = (Math.random() - 0.5) * 1.5;
    scene.add(mesh);
    agents.push({ mesh, radius, speed, phase, tilt });
  }

  // Data streams (lines from agents to core)
  const streamMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.08 });
  const streamGeos = agents.map(a => {
    const geo = new THREE.BufferGeometry().setFromPoints([a.mesh.position, new THREE.Vector3(0, 0, 0)]);
    const line = new THREE.Line(geo, streamMat);
    scene.add(line);
    return geo;
  });

  return (t) => {
    core.rotation.x = t * 0.3;
    core.rotation.y = t * 0.5;
    agents.forEach((a, i) => {
      a.mesh.position.x = Math.cos(t * a.speed + a.phase) * a.radius;
      a.mesh.position.y = Math.sin(t * a.speed + a.phase) * a.radius * 0.6 + a.tilt;
      a.mesh.position.z = Math.sin(t * a.speed * 0.7 + a.phase) * 1.5;
      a.mesh.rotation.y += 0.02;

      // Update stream line
      const positions = streamGeos[i].attributes.position.array;
      positions[0] = a.mesh.position.x; positions[1] = a.mesh.position.y; positions[2] = a.mesh.position.z;
      streamGeos[i].attributes.position.needsUpdate = true;
    });
  };
}


// ================================================================
// 3. MARITIME — Wireframe ship on ocean grid with route
// ================================================================
function buildMaritime(scene, camera) {
  camera.position.set(0, 4, 10);
  camera.lookAt(0, 0, 0);

  // Ocean grid
  const gridGeo = new THREE.PlaneGeometry(16, 10, 32, 20);
  const gridMat = new THREE.MeshBasicMaterial({ color: 0x4f7dff, transparent: true, opacity: 0.08, wireframe: true });
  const grid = new THREE.Mesh(gridGeo, gridMat);
  grid.rotation.x = -Math.PI / 2;
  grid.position.y = -1;
  scene.add(grid);

  // Ship hull (simplified wireframe)
  const hullShape = new THREE.Shape();
  hullShape.moveTo(0, 0);
  hullShape.lineTo(1.5, 0);
  hullShape.lineTo(1.8, 0.6);
  hullShape.lineTo(0.9, 1.2);
  hullShape.lineTo(0, 1.2);
  hullShape.lineTo(-0.3, 0.6);
  hullShape.lineTo(0, 0);

  const shipGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 0.4, bevelEnabled: false });
  const shipMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.5, wireframe: true });
  const ship = new THREE.Mesh(shipGeo, shipMat);
  ship.rotation.x = -Math.PI / 2;
  ship.rotation.z = Math.PI / 2;
  ship.position.set(0, 0, 0);
  ship.scale.set(0.8, 0.8, 0.8);
  scene.add(ship);

  // Ship glow
  const shipGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.5, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.04 })
  );
  scene.add(shipGlow);

  // Route path (dotted curve)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-6, 0.1, 3),
    new THREE.Vector3(-3, 0.1, 1),
    new THREE.Vector3(0, 0.1, 0),
    new THREE.Vector3(3, 0.1, -1),
    new THREE.Vector3(6, 0.1, -2),
  ]);
  const routePoints = curve.getPoints(60);
  const routeGeo = new THREE.BufferGeometry().setFromPoints(routePoints);
  const routeLine = new THREE.Line(routeGeo, new THREE.LineBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.3 }));
  scene.add(routeLine);

  // Port markers
  [routePoints[0], routePoints[60]].forEach(p => {
    const marker = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.8 })
    );
    marker.position.copy(p);
    scene.add(marker);
  });

  return (t) => {
    // Animate ocean waves
    const pos = gridGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), y = pos.getY(i);
      pos.setZ(i, Math.sin(x * 0.5 + t) * 0.15 + Math.cos(y * 0.4 + t * 0.7) * 0.1);
    }
    pos.needsUpdate = true;

    // Ship bobs and moves along route
    const shipT = ((Math.sin(t * 0.2) + 1) / 2);
    const shipPos = curve.getPoint(shipT);
    ship.position.x = shipPos.x;
    ship.position.z = shipPos.z;
    ship.position.y = Math.sin(t * 1.5) * 0.1 + 0.2;
    shipGlow.position.copy(ship.position);

    scene.rotation.y = Math.sin(t * 0.05) * 0.1;
  };
}


// ================================================================
// 4. BANKING — Rotating vault/shield with encrypted nodes
// ================================================================
function buildBanking(scene, camera) {
  camera.position.set(0, 0, 10);

  // Central shield (dodecahedron)
  const shield = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.5, 0),
    new THREE.MeshBasicMaterial({ color: 0x915eff, transparent: true, opacity: 0.25, wireframe: true })
  );
  scene.add(shield);

  // Inner core
  const innerCore = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.6, 0),
    new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.6 })
  );
  scene.add(innerCore);

  // Shield glow
  const shieldGlow = new THREE.Mesh(
    new THREE.SphereGeometry(2.5, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0x915eff, transparent: true, opacity: 0.04 })
  );
  scene.add(shieldGlow);

  // Orbiting encrypted data nodes
  const encNodes = [];
  for (let i = 0; i < 12; i++) {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.12, 0.12),
      new THREE.MeshBasicMaterial({ color: 0x4f7dff, transparent: true, opacity: 0.7 })
    );
    scene.add(mesh);
    encNodes.push({
      mesh,
      radius: 3 + Math.random() * 1.5,
      speed: 0.2 + Math.random() * 0.3,
      phase: (i / 12) * Math.PI * 2,
      yOff: (Math.random() - 0.5) * 3
    });
  }

  // Protection rings
  [2.8, 3.5, 4.2].forEach((r, i) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.015, 8, 60),
      new THREE.MeshBasicMaterial({ color: [0x4f7dff, 0x915eff, 0xec4899][i], transparent: true, opacity: 0.15 })
    );
    ring.rotation.x = Math.PI / 2 + (i - 1) * 0.3;
    scene.add(ring);
  });

  // Connection lines to core
  const connMat = new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.06 });
  const connGeos = encNodes.map(n => {
    const geo = new THREE.BufferGeometry().setFromPoints([n.mesh.position, new THREE.Vector3()]);
    scene.add(new THREE.Line(geo, connMat));
    return geo;
  });

  return (t) => {
    shield.rotation.x = t * 0.15;
    shield.rotation.y = t * 0.25;
    innerCore.rotation.y = t * 0.5;
    innerCore.rotation.z = t * 0.3;
    innerCore.scale.setScalar(1 + Math.sin(t * 2) * 0.1);

    encNodes.forEach((n, i) => {
      n.mesh.position.x = Math.cos(t * n.speed + n.phase) * n.radius;
      n.mesh.position.y = n.yOff + Math.sin(t * 0.5 + n.phase) * 0.5;
      n.mesh.position.z = Math.sin(t * n.speed + n.phase) * n.radius * 0.5;
      n.mesh.rotation.x += 0.03;
      n.mesh.rotation.y += 0.02;

      const p = connGeos[i].attributes.position.array;
      p[0] = n.mesh.position.x; p[1] = n.mesh.position.y; p[2] = n.mesh.position.z;
      connGeos[i].attributes.position.needsUpdate = true;
    });
  };
}


// ================================================================
// 5. FORECASTING — Time-series wave with attention beams
// ================================================================
function buildForecasting(scene, camera) {
  camera.position.set(0, 2, 8);
  camera.lookAt(0, 0, 0);

  // Time-series wave
  const wavePoints = 80;
  const waveGeo = new THREE.BufferGeometry();
  const positions = new Float32Array(wavePoints * 3);
  for (let i = 0; i < wavePoints; i++) {
    positions[i * 3] = (i / wavePoints - 0.5) * 12;
    positions[i * 3 + 1] = 0;
    positions[i * 3 + 2] = 0;
  }
  waveGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const waveLine = new THREE.Line(waveGeo, new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.6 }));
  scene.add(waveLine);

  // Prediction wave (dashed feel)
  const predGeo = new THREE.BufferGeometry();
  const predPositions = new Float32Array(30 * 3);
  predGeo.setAttribute('position', new THREE.BufferAttribute(predPositions, 3));
  const predLine = new THREE.Line(predGeo, new THREE.LineBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.4 }));
  scene.add(predLine);

  // Attention beam nodes
  const attentionNodes = [];
  for (let i = 0; i < 6; i++) {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0x915eff, transparent: true, opacity: 0.7 })
    );
    scene.add(mesh);
    attentionNodes.push(mesh);

    // Vertical attention beam
    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 2, 6),
      new THREE.MeshBasicMaterial({ color: 0x915eff, transparent: true, opacity: 0.1 })
    );
    beam.position.y = 1;
    mesh.add(beam);
  }

  // Grid floor
  const floorGrid = new THREE.GridHelper(12, 24, 0x1a1a3a, 0x0a0a2a);
  floorGrid.position.y = -2;
  scene.add(floorGrid);

  return (t) => {
    // Animate main wave
    const pos = waveGeo.attributes.position.array;
    for (let i = 0; i < wavePoints; i++) {
      const x = pos[i * 3];
      pos[i * 3 + 1] = Math.sin(x * 0.8 + t * 1.5) * 0.8 + Math.sin(x * 1.5 + t * 0.8) * 0.3;
    }
    waveGeo.attributes.position.needsUpdate = true;

    // Prediction wave
    const pp = predGeo.attributes.position.array;
    for (let i = 0; i < 30; i++) {
      const x = (i / 30) * 4 + 2;
      pp[i * 3] = x;
      pp[i * 3 + 1] = Math.sin(x * 0.8 + t * 1.5) * 0.8 + Math.sin(x * 1.5 + t * 0.8) * 0.3;
      pp[i * 3 + 2] = 0;
    }
    predGeo.attributes.position.needsUpdate = true;

    // Attention nodes ride the wave
    attentionNodes.forEach((n, i) => {
      const x = (i - 2.5) * 1.5;
      n.position.x = x;
      n.position.y = Math.sin(x * 0.8 + t * 1.5) * 0.8 + Math.sin(x * 1.5 + t * 0.8) * 0.3;
    });

    scene.rotation.y = Math.sin(t * 0.05) * 0.08;
  };
}


// ================================================================
// 6. EV ROUTING — Route path on terrain grid
// ================================================================
function buildEVRouting(scene, camera) {
  camera.position.set(0, 5, 8);
  camera.lookAt(0, 0, 0);

  // Terrain grid
  const terrainGeo = new THREE.PlaneGeometry(12, 8, 24, 16);
  const terrainMat = new THREE.MeshBasicMaterial({ color: 0x915eff, transparent: true, opacity: 0.06, wireframe: true });
  const terrain = new THREE.Mesh(terrainGeo, terrainMat);
  terrain.rotation.x = -Math.PI / 2;
  terrain.position.y = -1;
  scene.add(terrain);

  // Mild terrain bumps
  const tPos = terrainGeo.attributes.position;
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i), y = tPos.getY(i);
    tPos.setZ(i, (Math.sin(x * 0.5) * Math.cos(y * 0.5)) * 0.3);
  }
  tPos.needsUpdate = true;

  // Route curve
  const route = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5, 0, 2),
    new THREE.Vector3(-2, 0.3, 1),
    new THREE.Vector3(0, 0.5, -1),
    new THREE.Vector3(2, 0.2, -2),
    new THREE.Vector3(4, 0, 0),
    new THREE.Vector3(5.5, 0.1, 2),
  ]);
  const routePts = route.getPoints(50);
  scene.add(new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(routePts),
    new THREE.LineBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.5 })
  ));

  // Waypoint markers
  const waypointPositions = [routePts[0], routePts[15], routePts[30], routePts[50]];
  const wpMeshes = waypointPositions.map(p => {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(0.12, 8, 8),
      new THREE.MeshBasicMaterial({ color: 0xec4899, transparent: true, opacity: 0.8 })
    );
    m.position.copy(p);
    scene.add(m);
    return m;
  });

  // Moving EV dot
  const evDot = new THREE.Mesh(
    new THREE.SphereGeometry(0.15, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee })
  );
  scene.add(evDot);

  // EV glow
  const evGlow = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.08 })
  );
  scene.add(evGlow);

  // Charging station icons (small cylinders)
  [routePts[15], routePts[35]].forEach(p => {
    const station = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.4, 6),
      new THREE.MeshBasicMaterial({ color: 0x4f7dff, transparent: true, opacity: 0.6 })
    );
    station.position.set(p.x, p.y + 0.2, p.z);
    scene.add(station);
  });

  return (t) => {
    const progress = ((t * 0.15) % 1);
    const evPos = route.getPoint(progress);
    evDot.position.copy(evPos);
    evGlow.position.copy(evPos);

    wpMeshes.forEach((m, i) => {
      m.scale.setScalar(1 + Math.sin(t * 2 + i) * 0.2);
    });

    scene.rotation.y = Math.sin(t * 0.04) * 0.1;
  };
}
