(() => {
  function fallback() {
    const button = document.querySelector(".scene");
    button.title = "Drag to move";
    button.parentElement.classList.add("static");
    button.setAttribute(
      "aria-label",
      "Drag or use arrow keys to move the robot",
    );
  }
  if (!window.THREE) return fallback();
  const T = THREE,
    root = document.querySelector(".scene"),
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 100);
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  } catch {
    return fallback();
  }
  camera.position.set(0, 2.4, 24);
  camera.lookAt(0, 0, 0);
  function group(p, x = 0, y = 0, z = 0) {
    let g = new T.Group();
    p.add(g);
    g.position.set(x, y, z);
    return g;
  }
  const body = group(scene),
    head = group(body, 0, 1.23),
    white = 0xabb6be,
    gray = 0x667079,
    dark = 0x242935,
    black = 0x090e16,
    lime = 0x9ada76;
  function mesh(p, geo, c, x, y, z) {
    let m = new T.Mesh(
      geo,
      c === lime
        ? new T.MeshBasicMaterial({ color: c })
        : new T.MeshStandardMaterial({
            color: c,
            roughness: 0.39,
            metalness: 0.17,
          }),
    );
    p.add(m);
    m.position.set(x, y, z);
    return m;
  }
  function box(p, c, x, y, z, w, h, d, r = 0.04) {
    r = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
    let geo = new T.BoxGeometry(
        w,
        h,
        d,
        r > 0.07 ? 12 : 2,
        r > 0.07 ? 12 : 2,
        r > 0.07 ? 12 : 2,
      ),
      a = geo.attributes.position,
      n = geo.attributes.normal,
      v = new T.Vector3(),
      q = v.clone(),
      limit = new T.Vector3(w / 2 - r, h / 2 - r, d / 2 - r);
    for (let i = 0; i < a.count; i++) {
      v.fromBufferAttribute(a, i);
      q.copy(v).clamp(limit.clone().negate(), limit);
      v.sub(q).normalize();
      n.setXYZ(i, v.x, v.y, v.z);
      v.multiplyScalar(r).add(q);
      a.setXYZ(i, v.x, v.y, v.z);
    }
    return mesh(p, geo, c, x, y, z);
  }
  function ball(p, c, x, y, z, r) {
    return mesh(p, new T.SphereGeometry(r, 32, 20), c, x, y, z);
  }
  function disc(p, c, x, y, z, r, d) {
    let m = mesh(p, new T.CylinderGeometry(r, r, d, 48), c, x, y, z);
    m.rotation.z = Math.PI / 2;
    return m;
  }
  // Brushed metal helmet, dark swept quiff and aviators
  const hair = 0x1b1920,
    frame = 0xe5b965;
  box(head, white, 0, -0.12, 0, 3.36, 2.68, 2.24, 0.76);
  box(head, 0x202731, 0, -0.36, 0.7, 3.08, 2.05, 1.18, 0.56);

  for (let side of [-1, 1]) {
    disc(head, dark, side * 1.69, -0.15, 0, 0.64, 0.32);
    disc(head, lime, side * 1.87, -0.15, 0, 0.52, 0.09);
    disc(head, gray, side * 1.96, -0.15, 0, 0.43, 0.16);
    disc(head, black, side * 2.05, -0.15, 0, 0.28, 0.06);
    let lens = group(head, side * 0.86, 0.04, 1.36);
    lens.rotation.z = side * 0.06;
    box(lens, frame, 0, 0, 0, 1.61, 1.04, 0.38, 0.19);
    box(lens, 0x060910, 0, 0, 0.05, 1.49, 0.93, 0.4, 0.19);
    for (let j = 0; j < 2; j++)
      box(
        lens,
        0x526075,
        -0.29 + j * 0.24,
        0.11,
        0.253,
        0.105,
        0.62,
        0.016,
      ).rotation.z = -0.54;
    box(head, frame, side * 1.69, 0.26, 0.84, 0.12, 0.12, 1.25);
    box(head, hair, side * 1.46, 0.76, 0, 0.6, 0.93, 2.09, 0.26);
  }
  box(head, frame, 0, 0.21, 1.42, 0.39, 0.12, 0.12);
  box(head, lime, 0.02, -0.83, 1.31, 0.64, 0.085, 0.06);
  box(head, lime, 0.44, -0.74, 1.31, 0.29, 0.091, 0.06).rotation.z = 0.57;
  box(head, hair, 0, 1.11, -0.09, 3.55, 1.1, 2.34, 0.51);
  for (let i = 0; i < 6; i++) {
    let lock = group(
      head,
      -1.48 + i * 0.56,
      1.27 + 0.28 * Math.sin(i * 0.73),
      0.32,
    );
    lock.rotation.set(-0.25, -0.14, -0.48);
    box(lock, i % 2 ? 0x25232a : hair, 0, 0, 0, 0.93, 1.33, 2.19, 0.45);
    box(lock, 0x38343a, -0.03, 0.44, 0.86, 0.46, 0.14, 0.29, 0.06);
  }
  box(head, hair, 1.51, 1.47, 0.03, 0.88, 1.5, 1.8, 0.4).rotation.z = -0.86;
  box(body, dark, 0, -0.39, 0, 1.3, 0.47, 1.23, 0.22);
  box(body, gray, 0, -1, -0.79, 2.47, 1.94, 1, 0.29);
  box(body, dark, 0, -1.29, 0, 2.08, 1.89, 1.46, 0.45);
  for (let side of [-1, 1]) {
    box(body, white, side * 0.65, -0.94, 0, 1.36, 1.13, 1.68, 0.39).rotation.z =
      side * 0.12;
    for (let j = 0; j < 2; j++)
      box(
        body,
        gray,
        side * 0.42,
        -1.65 - j * 0.36,
        0.61,
        0.8,
        0.31,
        0.4,
        0.13,
      );
  }
  box(body, dark, 0, -1.14, 0.76, 1.32, 0.82, 0.24, 0.12);
  for (let s of [-1, 1]) {
    box(
      body,
      lime,
      -0.24,
      -1.14 + s * 0.102,
      0.9,
      0.34,
      0.084,
      0.03,
    ).rotation.z = -s * 0.67;
  }
  box(body, lime, 0.24, -1.27, 0.9, 0.32, 0.08, 0.03);
  for (let i = 0; i < 3; i++)
    box(body, gray, (i - 1) * 0.17, -1.89, 0.806, 0.08, 0.25, 0.03);
  const limbs = [];
  for (let s of [-1, 1]) {
    let arm = group(body, s * 1.47, -0.78, 0);
    arm.rotation.z = s * (s === 1 ? 0.64 : 1.04);
    ball(arm, gray, 0, 0, 0, 0.64);
    box(arm, white, 0, -0.42, 0, 1.12, 1.02, 1.14, 0.48);
    box(arm, dark, 0, -0.86, 0, 0.69, 0.37, 0.73, 0.15);
    let hand = group(arm, 0, -0.95, 0);
    if (s === 1) {
      hand.rotation.z = 1.64;
    } else hand.rotation.x = -0.53;
    box(hand, white, 0, -0.41, 0, 1.02, 1, 1.05, 0.36);
    box(hand, lime, 0, -0.71, 0, 0.89, 0.18, 0.96, 0.084);
    box(hand, dark, 0, -1.02, 0, 0.68, 0.58, 0.75, 0.17);
    for (let j = -1; j <= 1; j++)
      box(
        hand,
        gray,
        j * 0.23,
        -1.34,
        0,
        0.197,
        j === 0 ? 0.51 : 0.42,
        0.53,
        0.095,
      );
    box(hand, gray, s * 0.37, -1.13, 0.23, 0.27, 0.49, 0.34, 0.12).rotation.z =
      s * 0.57;
    let leg = group(body, s * 0.59, -2, 0);
    leg.rotation.z = s * 0.29;
    leg.rotation.x = s === 1 ? 0.35 : -0.67;
    box(leg, dark, 0, -0.23, 0, 0.78, 0.72, 0.82, 0.21);
    const knee = group(leg, 0, -0.54, 0);
    limbs.push({ s, arm, hand, leg, knee });
    box(knee, white, 0, -0.34, 0.14, 1.04, 1, 1.34, 0.32);
    box(knee, black, 0, -0.76, 0.17, 1.08, 0.33, 1.41, 0.14);
    box(knee, lime, 0, -0.63, 0.19, 1.09, 0.11, 1.4, 0.05);
    for (let j = -1; j <= 1; j++)
      box(knee, gray, 0, -0.92, 0.2 + j * 0.28, 0.67, 0.05, 0.12);
  }
  function light(c, x, y, z, k) {
    let l = new T.DirectionalLight(c, k);
    l.position.set(x, y, z);
    scene.add(l);
  }
  scene.add(new T.HemisphereLight(0xe3edff, 0x8392ad, 1.5));
  light(0xfffdf7, -4, 7, 4, 2.24);
  light(0x98c379, 4, 2, -4, 3.7);
  light(0x61afef, -3, -4, -2, 2);
  const extras = [];
  for (let [x, y, r, c] of [
    [-3.57, 2.76, 0.46, lime],
    [3.42, -2.37, 0.58, gray],
    [-3.42, -1.91, 0.31, white],
    [3.9, 2.25, 0.24, lime],
  ]) {
    let m = box(scene, c, x, y, 0, r, r, r);
    if (c === lime)
      m.material = new T.MeshStandardMaterial({
        color: lime,
        emissive: 0x254b02,
      });
    m.userData.base = y;
    extras.push(m);
  }
  let t = 0,
    last = 0,
    mx = 0,
    my = 0,
    visible = true;
  // All poses use the same shoulder, elbow, hip and knee pivots.
  let move = -1,
    start = -10,
    prevY = scrollY,
    distance = 0,
    manualUntil = 0;
  const names = ["disco", "shuffle", "wave", "spin"];
  function dance(manual) {
    move = (move + 1) % names.length;
    start = t;
    distance = 0;
    if (manual) manualUntil = t + 3.2;
    root.dataset.move = names[move];
  }
  root.addEventListener("dance", () => dance(true));
  const { sin, cos, PI, max, min } = Math;
  const ease = (x) => {
    x = max(0, min(1, x));
    return x * x * (3 - 2 * x);
  };
  const laptop = group(body, 0, -1.86, 1.95);
  box(laptop, gray, 0, 0, -0.55, 2.58, 0.12, 1.55);
  box(laptop, 0x283643, 0, 0.72, 0.21, 2.6, 1.58, 0.15).rotation.x = 0.16;
  for (let i = 0; i < 3; i++)
    box(laptop, lime, -0.65 + i * 0.18, 0.7, 0.36, 0.12, 0.32, 0.045);
  box(laptop, lime, 0.25, 0.62, 0.36, 0.55, 0.08, 0.04);
  const prize = group(body, 2.76, 1.04, 1);
  const gold = 0xffba32;
  box(prize, dark, 0, -0.78, 0, 1, 0.23, 0.8);
  mesh(prize, new T.CylinderGeometry(0.14, 0.21, 0.62, 18), gold, 0, -0.41, 0);
  mesh(prize, new T.CylinderGeometry(0.67, 0.24, 0.91, 32), gold, 0, 0.23, 0);
  for (let side of [-1, 1])
    mesh(
      prize,
      new T.TorusGeometry(0.31, 0.07, 8, 24),
      gold,
      side * 0.58,
      0.35,
      0,
    );
  const spray = Array.from({ length: 18 }, () =>
    ball(scene, 0x74e1ff, 0, 0, 0, 0.071),
  );
  const sleep = group(scene, 1.84, 2.26, 0);
  for (let j = 0; j < 3; j++) {
    let z = group(sleep, j * 0.65, j * 0.62, 0);
    for (let side of [-1, 1])
      box(z, lime, 0, side * 0.22, 0, 0.43, 0.065, 0.065);
    box(z, lime, 0, 0, 0, 0.06, 0.6, 0.06).rotation.z = -0.76;
  }
  let lastActive = t,
    wet = -10,
    annoy = -10,
    taps = [],
    hour = 12;
  root.addEventListener("soak", () => {
    wet = t;
  });
  const wake = () => (lastActive = t);
  for (const event of ["pointermove", "pointerdown", "scroll", "keydown"])
    window.addEventListener(event, wake, { passive: true });
  root.addEventListener("dance", () => {
    taps = taps.filter((time) => t - time < 1.35);
    taps.push(t);
    wake();
    if (taps.length >= 4) {
      annoy = t;
      taps = [];
    }
  });
  function act(age, held, blend) {
    const world = document.body.dataset.world;
    hour = Number(document.body.dataset.hour || 12);
    const sleepy = t - lastActive > (hour < 5 || hour >= 23 ? 14 : 40);
    const r = root.getBoundingClientRect();
    if (
      held &&
      window.inFalls?.(r.left + r.width * 0.5, r.top + r.height * 0.5)
    )
      wet = t;
    const soaked = t - wet < 1.65;
    const mad = t - annoy < 1.45;
    const resting = !held && !soaked && !mad && !sleepy && blend < 0.05;
    laptop.visible = resting && world === "projects";
    prize.visible = resting && world === "awards";
    sleep.visible = sleepy && !held;
    const landing = t < 1.14 && !held && move < 0;
    root.dataset.pose = held
      ? "held"
      : landing
        ? "landing"
        : soaked
          ? "splash"
          : mad
            ? "annoyed"
            : sleepy
              ? "sleep"
              : laptop.visible
                ? "coding"
                : prize.visible
                  ? "trophy"
                  : blend
                    ? "dance"
                    : "wave";
    if (landing) {
      let f = min(1, t / 0.55);
      body.position.y += 8 * (1 - f * f);
      const bend = max(0, 1 - Math.abs(t - 0.55) / 0.55);
      body.position.y -= bend * 0.78;
      body.rotation.x += bend * 0.58;
      for (const { s, leg, arm, knee } of limbs) {
        leg.rotation.x -= bend * (s === 1 ? 1.44 : 0.12);
        knee.rotation.x = bend * 1.5;
        arm.rotation.z *= 1 - bend * 0.88;
      }
    }
    if (laptop.visible) {
      head.rotation.x = 0.33 + 0.04 * sin(8 * t);
      for (const { s, hand, arm } of limbs) {
        arm.rotation.set(-0.82, 0, s * 0.04);
        hand.rotation.set(-0.84 + s * 0.11 * sin(16 * t), 0, -s * 0.41);
      }
    }
    if (prize.visible) {
      const cheer = sin(t * 6);
      body.position.y += 0.2 * Math.abs(cheer);
      prize.position.y = 1.04 + 0.16 * cheer;
      for (const { s, hand, arm } of limbs) {
        arm.rotation.set(0, 0, s * (1.5 + 0.16 * cheer));
        hand.rotation.set(-0.5, 0, s * 1.45);
      }
    }
    if (sleepy && !held) {
      head.rotation.set(0.5 + 0.07 * sin(t * 1.8), -0.1, -0.22);
      sleep.position.y = 2.26 + 0.24 * sin(t * 2);
      for (const { s, arm, hand } of limbs) {
        arm.rotation.z = s * 0.24;
        hand.rotation.z = 0;
      }
    }
    if (mad && !held) {
      head.rotation.y = 0.45 * sin(t * 15);
      head.rotation.x = 0.22;
      for (const { s, arm, hand } of limbs) {
        arm.rotation.set(-1, 0, s * 0.06);
        hand.rotation.set(-0.3, 0, -s * 1.3);
      }
    }
    if (soaked && !held) {
      const strength = 1 - (t - wet) / 1.65;
      body.rotation.y += strength * 0.67 * sin(31 * t);
      head.rotation.z += 0.38 * strength * sin(32 * t);
    }
    spray.forEach((m, i) => {
      m.visible = soaked;
      if (!soaked) return;
      const k = ((t - wet) * 1.28 + i * 0.177) % 1;
      m.position.set(
        (i % 2 ? 1 : -1) * (1 + 3.2 * k),
        1.6 + sin(i * 4) + 3 * k - 7 * k * k,
        2,
      );
      m.scale.set(0.8, 1.8, 0.8);
    });
  }

  function draw() {
    const dy = Math.abs(scrollY - prevY);
    prevY = scrollY;
    if (!document.body.classList.contains("paused")) {
      distance += dy;
      if (
        distance > 95 &&
        t - start > 2.1 &&
        t > manualUntil &&
        !root.closest(".held")
      )
        dance(false);
    }
    const age =
        (t - start) *
        (["projects", "awards"].includes(document.body.dataset.world) &&
        t > manualUntil
          ? 2.2
          : 1),
      holding = root.closest(".held");
    const blend = holding ? 0 : ease(age * 4) * ease((3.2 - age) * 3);
    const mix = (a, b) => a + (b - a) * blend;
    const beat = age * PI * 2.5,
      bounce = sin(beat),
      step = cos(beat);
    let tilt = 0.18 * bounce,
      turn = 0.34 * step,
      hop = 0.17 * Math.abs(step),
      x = 0.32 * bounce;
    let roll = 0;
    if (move === 1) {
      hop = 0.32 * Math.abs(step);
      tilt = -0.13 * step;
      turn = -0.36 * bounce;
    }
    if (move === 2) {
      tilt = 0.25 * step;
      turn = 0.17 * bounce;
      x = 0.17 * step;
    }
    if (move === 3) {
      const f = (age % 1.6) / 1.6;
      roll = 2 * PI * ease((f - 0.2) / 0.58);
      hop = 0.66 * sin(PI * f) ** 2 - 0.12;
      tilt = 0.14 * step;
    }
    // Keep full rotations independent of the crossfade at either end.
    body.position.set(mix(0, x), mix(0.17 * sin(t * 1.9) - 0.1, hop - 0.21), 0);
    body.rotation.set(
      mix(0.045, 0.08 + 0.1 * step),
      mix(-0.34 + mx * 0.17 + 0.25 * sin(scrollY / 320), turn) +
        (blend > 0 ? roll : 0),
      mix(0.11 + sin(t) * 0.045 + 0.15 * sin(scrollY / 250), tilt),
    );
    head.rotation.set(
      mix(my * 0.18, 0.16 * sin(beat * 2)),
      mix(-0.06 + mx * 0.19, -turn * 0.7),
      mix(-0.07, -tilt * 0.8),
    );
    for (const { s, arm, hand, leg, knee } of limbs) {
      const pulse = s * bounce,
        lift = max(0, pulse);
      let shoulder = 0.9,
        reach = 0,
        bend = 0.5,
        swing = 0,
        hip = 0.28,
        legX = -0.1,
        fold = 0.12;
      if (move === 0) {
        // Alternating disco points with a shoulder dip.
        shoulder = 1.29 + 0.84 * pulse;
        bend = 0.48 - 0.34 * pulse;
        reach = -0.35;
        swing = -0.18;
        hip = 0.35 + 0.22 * lift;
        legX = -0.55 * lift;
        fold = 0.37 * lift;
      } else if (move === 1) {
        shoulder = 0.46 + 0.19 * step;
        reach = 0.98 * pulse;
        swing = -1.05;
        hip = 0.21;
        legX = -0.94 * pulse;
        fold = 0.96 * max(0, s * step);
      } else if (move === 2) {
        shoulder = 1.33 + 0.51 * sin(beat + s * 0.94);
        bend = 0.85 * sin(beat + s * 1.9);
        swing = -0.4;
        hip = 0.29 + 0.15 * pulse;
        legX = -0.44 * lift;
        fold = 0.24 * lift;
      } else {
        shoulder = 1.23 + 0.34 * step;
        reach = -0.32;
        bend = 0.21;
        legX = s === 1 ? -1.03 : 0.28;
        hip = 0.37;
        fold = s === 1 ? 0.45 : 0.8;
      }
      arm.rotation.set(
        mix(0, reach),
        0,
        s * mix(s === 1 ? 0.64 : 1.04, shoulder),
      );
      hand.rotation.set(
        mix(s === 1 ? 0 : -0.53, swing),
        0,
        mix(s === 1 ? 1.77 + 0.29 * sin(t * 3.8) : 0, s * bend),
      );
      leg.rotation.set(
        mix(s === 1 ? 0.35 : -0.67, legX),
        0,
        s * mix(0.29, hip),
      );
      knee.rotation.x = fold * blend;
    }

    extras.forEach((m, i) => {
      m.rotation.set(0.4 + i + t * 0.24, 0.56 + t * 0.39, 0.35 + i);
      m.position.y = m.userData.base + 0.12 * Math.sin(t * 1.6 + i);
    });
    act(age, holding, blend);
    renderer.render(scene, camera);
  }
  function resize() {
    let w = root.clientWidth;
    if (!w) return;
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    renderer.setSize(w, w);
    draw();
  }
  resize();
  root.append(renderer.domElement);
  renderer.domElement.addEventListener("webglcontextlost", () => {
    renderer.domElement.remove();
    fallback();
  });
  new ResizeObserver(resize).observe(root);
  new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(root);
  window.addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / innerHeight) * 2 - 1;
  });
  function animate(now) {
    requestAnimationFrame(animate);
    if (
      !visible ||
      root.parentElement.classList.contains("static") ||
      document.body.classList.contains("paused") ||
      now - last < 24
    )
      return;
    let dt = Math.min((now - last) / 1000, 0.06);
    last = now;
    t += dt;

    draw();
  }
  requestAnimationFrame(animate);
})();
