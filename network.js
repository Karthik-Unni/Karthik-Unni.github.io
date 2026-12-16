
(function () {
  const C = document.getElementById('bg') || document.getElementById('bg-fx');
  const W = () => window.innerWidth;
  const H = () => window.innerHeight;

  if (!window.THREE || !(C.getContext("webgl2",{alpha:true,antialias:true}) || C.getContext("webgl",{alpha:true,antialias:true}))) return;
  const renderer = new THREE.WebGLRenderer({ canvas: C, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(W(), H());

  const scene = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(55, W()/H(), 0.1, 300);
  cam.position.set(0, 0, 60);

  /* ── palette ── */
  const GREEN = new THREE.Color('#98c379');
  const AMBER = new THREE.Color('#e5c07b');
  const BLUE  = new THREE.Color('#61afef');
  const DIM   = new THREE.Color('#2a2a2a');

  /* ── NODE SETUP ──────────────────────────────────────
     3 types:
     • HUB   (4)  — bigger sphere, green, slow pulse
     • MID   (14) — small sphere, amber
     • LEAF  (30) — tiny sphere, dim blue/grey
  ───────────────────────────────────────────────────── */
  const N_HUB = 4, N_MID = 14, N_LEAF = 30;
  const N = N_HUB + N_MID + N_LEAF;
  const SX = 46, SY = 34, SZ = 18;

  const nodes = [];      /* {mesh, pos, vel, type, phase} */

  function mkNode(r, color, type) {
    const geo = new THREE.SphereGeometry(r, 10, 10);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: type === 'hub' ? 0.9 : type === 'mid' ? 0.6 : 0.35 });
    const mesh = new THREE.Mesh(geo, mat);
    return { mesh, mat, type };
  }

  /* hubs */
  for (let i = 0; i < N_HUB; i++) {
    const n = mkNode(0.55, GREEN, 'hub');
    n.phase = Math.random() * Math.PI * 2;
    n.pos = new THREE.Vector3((Math.random()-.5)*SX*1.4, (Math.random()-.5)*SY*1.4, (Math.random()-.5)*SZ);
    n.vel = new THREE.Vector3((Math.random()-.5)*0.012, (Math.random()-.5)*0.009, (Math.random()-.5)*0.003);
    n.mesh.position.copy(n.pos);
    nodes.push(n);
    scene.add(n.mesh);
  }
  /* mid */
  for (let i = 0; i < N_MID; i++) {
    const n = mkNode(0.28, AMBER, 'mid');
    n.phase = Math.random() * Math.PI * 2;
    n.pos = new THREE.Vector3((Math.random()-.5)*SX*1.6, (Math.random()-.5)*SY*1.6, (Math.random()-.5)*SZ);
    n.vel = new THREE.Vector3((Math.random()-.5)*0.009, (Math.random()-.5)*0.007, (Math.random()-.5)*0.002);
    n.mesh.position.copy(n.pos);
    nodes.push(n);
    scene.add(n.mesh);
  }
  /* leaf */
  for (let i = 0; i < N_LEAF; i++) {
    const n = mkNode(0.13, BLUE, 'leaf');
    n.phase = Math.random() * Math.PI * 2;
    n.pos = new THREE.Vector3((Math.random()-.5)*SX*1.8, (Math.random()-.5)*SY*1.8, (Math.random()-.5)*SZ);
    n.vel = new THREE.Vector3((Math.random()-.5)*0.006, (Math.random()-.5)*0.005, 0);
    n.mesh.position.copy(n.pos);
    nodes.push(n);
    scene.add(n.mesh);
  }

  /* ── EDGES ─────────────────────────────────────────── */
  const LINK_DIST = { hub: 30, mid: 18, leaf: 10 };
  const MAX_E = N * N;
  const eVerts = new Float32Array(MAX_E * 6);
  const eGeo = new THREE.BufferGeometry();
  eGeo.setAttribute('position', new THREE.BufferAttribute(eVerts, 3));
  /* 3 edge materials, one per colour combo — use mid opacity */
  const eMat = new THREE.LineBasicMaterial({ color: GREEN, transparent: true, opacity: 0.10 });
  const eLines = new THREE.LineSegments(eGeo, eMat);
  scene.add(eLines);

  /* ── RING around hub nodes ──────────────────────────── */
  nodes.slice(0, N_HUB).forEach(n => {
    const rGeo = new THREE.RingGeometry(0.75, 0.82, 32);
    const rMat = new THREE.MeshBasicMaterial({ color: GREEN, transparent: true, opacity: 0.18, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.x = Math.PI / 2;
    n.mesh.add(ring);
    n.ring = ring;
  });

  /* ── RESIZE ──────────────────────────────────────── */
  window.addEventListener('resize', () => {
    renderer.setSize(W(), H());
    cam.aspect = W()/H();
    cam.updateProjectionMatrix();
  });

  // Scroll depth drives the network and the cascade in the same frame.
  const tmp = new THREE.Vector3();
  nodes.forEach(n => n.origin = n.pos.clone());
  const turquoise = new THREE.Color('#64c6c2');
  window.drawNetwork = (depth, travel, speed, fill) => {
    const t = travel * 0.004;
    eMat.color.copy(GREEN).lerp(turquoise, fill);
    eMat.opacity = 0.075 + fill * 0.025 + speed * 0.025;
    nodes.forEach(n => {
      n.pos.copy(n.origin).addScaledVector(n.vel, Math.sin(t*.22)*110);
      n.pos.y = ((n.pos.y - travel*.005 + 42) % 84 + 84) % 84 - 42;
      if (n.type === 'hub') n.mat.color.copy(GREEN).lerp(turquoise, fill);
      n.mesh.position.copy(n.pos);

      /* hub: size pulse + ring rotation */
      if (n.type === 'hub') {
        const s = 1 + 0.18 * Math.sin(t * 1.2 + n.phase);
        n.mesh.scale.setScalar(s);
        if (n.ring) n.ring.rotation.z = t * .5;
      }
      /* mid: gentle float */
      if (n.type === 'mid') {
        n.mesh.position.y += 0.04 * Math.sin(t * 0.7 + n.phase);
      }
    });

    /* rebuild edges */
    let ei = 0;
    for (let i = 0; i < N; i++) {
      for (let j = i+1; j < N; j++) {
        const ni = nodes[i], nj = nodes[j];
        const dist = LINK_DIST[ni.type === 'hub' || nj.type === 'hub' ? 'hub' :
                               ni.type === 'mid' || nj.type === 'mid' ? 'mid' : 'leaf'];
        tmp.subVectors(ni.pos, nj.pos);
        if (tmp.length() < dist) {
          eVerts[ei++]=ni.pos.x; eVerts[ei++]=ni.pos.y; eVerts[ei++]=ni.pos.z;
          eVerts[ei++]=nj.pos.x; eVerts[ei++]=nj.pos.y; eVerts[ei++]=nj.pos.z;
        }
      }
    }
    for (let k=ei; k<eVerts.length; k++) eVerts[k]=0;
    eGeo.attributes.position.needsUpdate = true;
    eGeo.setDrawRange(0, ei/3);

    renderer.render(scene, cam);
  }
  window.drawNetwork(0,0,0,0);
})();
