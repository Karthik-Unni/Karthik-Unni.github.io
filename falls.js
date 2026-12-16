// A low-resolution pixel landscape, spanning the viewport.
(() => {
  const canvas = document.createElement("canvas");
  canvas.id = "falls";
  canvas.setAttribute("aria-hidden", "true");
  document.body.prepend(canvas);
  const c = canvas.getContext("2d");
  let H, W, small, seed;
  const random = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const { floor, sin, cos, round, max, min } = Math;
  function rect(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(round(x), round(y), round(w), round(h));
  }
  function poly(color, ...points) {
    c.fillStyle = color;
    c.beginPath();
    for (let i = 0; i < points.length; i += 2)
      c.lineTo(round(points[i]), round(points[i + 1]));
    c.closePath();
    c.fill();
  }
  function glow(x, y, r, rgb, a) {
    let g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(" + rgb + "," + a + ")");
    g.addColorStop(1, "rgba(" + rgb + ",0)");
    rect(x - r, y - r, r * 2, r * 2, g);
  }
  function rock(x, y, r, lit = false) {
    const top = lit ? "#547480" : "#394951";
    poly(
      "#15202a",
      x - r,
      y,
      x - r * 0.45,
      y - r * 0.8,
      x + r * 0.65,
      y - r * 0.61,
      x + r,
      y,
      x + 0.28 * r,
      y + 0.75 * r,
      x - 0.54 * r,
      y + 0.62 * r,
    );
    poly(
      top,
      x - r,
      y,
      x - r * 0.45,
      y - r * 0.8,
      x + r * 0.65,
      y - r * 0.61,
      x + 0.18 * r,
      y - 0.1 * r,
    );
    poly(
      "#263644",
      x - r,
      y,
      x + 0.18 * r,
      y - 0.1 * r,
      x + 0.28 * r,
      y + 0.75 * r,
      x - 0.54 * r,
      y + 0.62 * r,
    );
  }
  function pine(x, y, h) {
    rect(x - 1, y - h, 2, h, "#3a3331");
    for (let i = 0; i < 6; i++) {
      let w = h * (0.055 + i * 0.025),
        t = y - h + i * h * 0.115;
      poly(
        "#193637",
        x,
        t,
        x + w,
        t + h * 0.29,
        x,
        t + h * 0.23,
        x - w,
        t + h * 0.29,
      );
      poly("#31594b", x, t, x - w, t + h * 0.29, x, t + h * 0.21);
      rect(x - w, t + h * 0.28, 2, 1, "#769b62");
    }
  }
  function drop(x, y, X, Y, w, phase, fill) {
    const d = Y - y;
    const pos = (u) => x + (X - x) * Math.sqrt(u);
    seed = round(phase * 83 + x);
    for (let j = 0; j < d; j++) {
      let u = j / d,
        mid = pos(u),
        r = w * (1 - u * 0.23 + 0.055 * sin(j * 0.2 + clock * 2));
      rect(mid - r - 2, y + j, r * 2 + 5, 1, "#123242");
      rect(mid - r, y + j, r * 2, 1, "#21637b");
      rect(mid - r * 0.76, y + j, r * 1.32, 1, "#379cb2");
      rect(mid - r * 0.42, y + j, r * 0.54, 1, "#70cfd2");
    }
    for (let j = 0; j < 48; j++) {
      let lane = random() * 2 - 1;
      let f =
        (random() +
          (clock * 0.41 + travel * 0.0016) *
            (1 + (0.5 - Math.abs(lane)) * 0.35) +
          phase) %
        1;
      let u = 0.15 * f + 0.85 * f * f;
      let len = min((2 + random() * 12) * (0.6 + f), d * (1 - u));
      rect(
        pos(u) + lane * w * (1 - u * 0.23),
        y + d * u,
        1 + random(),
        len,
        j % 5 === 0 ? "#c0f6df" : j % 3 ? "#63d3d9" : "#277b99",
      );
    }
    for (let j = 0; j < 24; j++) {
      let f = (random() + clock * 0.57 + travel * 0.0017) % 1;
      let xx = pos(f * f) + (random() > 0.5 ? 1 : -1) * (w + random() * w * f);
      rect(xx, y + d * f * f, 1, 2, "#56afbf");
    }
    if (fill < 1) return;
    glow(X, Y, w * 2.8, "100,230,224", 0.27);
    for (let j = 0; j < 52; j++) {
      let f = (clock * 1.1 + random() + travel * 0.003) % 1;
      let xx = X + (random() - 0.5) * w * (1.5 + f * 3.6);
      let yy = Y - 4 * f * (1 - f) * (random() * w + 2) * (1 + velocity * 0.4);
      rect(
        xx,
        yy,
        1 + random() * 2,
        1 + random() * 2,
        j % 3 ? "#96ded8" : "#e4fff0",
      );
    }
    rect(X - w * 1.4, Y, w * 2.8, 2, "#77cbcf");
  }
  // One scroll clock supplies both renderers. The flow front is determined by
  // page depth, while current and tumbling stones always travel downstream.
  let depth = 0,
    last = 0,
    travel = 0,
    clock = 0,
    velocity = 0;
  let wet = [],
    pending = false,
    dirty = true;
  function pour(x, y, X, Y, w, index, front) {
    const fill = min(1, max(0, front - index));
    if (!fill) return;
    const d = Y - y;
    const edge = y + d * (0.35 * fill + 0.65 * fill * fill);
    wet.push({ x, y, X, Y, w, edge });
    c.save();
    if (fill < 1) {
      c.beginPath();
      c.rect(0, y - 3, W, edge - y + 3);
      c.clip();
    }
    drop(x, y, X, Y, w, index + 1, fill);
    c.restore();
    if (fill < 1) {
      const u = (edge - y) / d,
        mid = x + (X - x) * Math.sqrt(u);
      for (let j = -3; j <= 3; j++) {
        rect(
          mid + j * w * 0.23,
          edge - 1,
          1.4,
          2 + 2 * sin(j * 5 + clock * 3),
          "#96ded8",
        );
      }
    }
    const f = (travel / (small ? 260 : 365) + index * 0.3) % 1;
    for (let j = 0; j < (small ? 1 : 3); j++) {
      let k = (f + j * 0.34) % 1;
      let u = k * k;
      if (y + d * u > edge + 2) continue;
      let px =
        x +
        (X - x) * k +
        (j % 2 ? -1 : 1) * (w + (small ? 1 : 3 + 6 * sin(k * 3)));
      c.save();
      c.translate(px, y + d * u);
      c.rotate(10 * k);
      rock(0, 0, small ? 1.45 : 2.6 + j * 0.96, true);
      c.restore();
    }
  }
  window.inFalls = (x, y) => {
    const r = canvas.getBoundingClientRect();
    const px = ((x - r.left) * W) / r.width,
      py = ((y - r.top) * H) / r.height;
    return wet.some(
      (s) =>
        py >= s.y &&
        py <= s.edge &&
        Math.abs(
          px - s.x - (s.X - s.x) * Math.sqrt((py - s.y) / (s.Y - s.y)),
        ) <=
          s.w + 7,
    );
  };
  // Paint static terrain once at pixel-art resolution. Streams share this
  // coordinate system with drag hit testing and the site's scroll clock.
  let terrain, mask, paths;
  function resize() {
    small = innerWidth < 860;
    const unit = small ? 1.65 : max(1.75, innerWidth / 620);
    W = canvas.width = round(innerWidth / unit);
    H = canvas.height = round(innerHeight / unit);
    canvas.style.width = "100%";
    canvas.style.left = "0";
    terrain = document.createElement("canvas");
    terrain.width = W;
    terrain.height = H;
    paths = [];
    const scale = min(W / 580, H / 340);
    const base = H * 0.93;
    seed = 1345;
    // A distant ravine spans the space between the two nearer terraces.
    for (let layer = 0; layer < 3; layer++) {
      for (let x = 0; x < W; x += 4) {
        const y =
          H *
          (0.12 +
            0.12 * layer +
            0.18 * sin((Math.PI * x) / W) +
            0.044 * sin(x * 0.047 + layer) +
            0.022 * cos(x * 0.1) +
            0.018 * random());
        rect(x, y, 4, H - y, ["#142128", "#14232b", "#101a20"][layer]);
        if (random() > 0.46) pine(x, y + 3, (5 + random() * 15) * scale);
      }
    }
    for (let x = 0; x < W; x += 6) {
      const y =
        H * (0.26 + 0.13 * sin((Math.PI * x) / W) + 0.04 * sin(x * 0.07));
      rect(x, y, 6, base - y, random() > 0.55 ? "#192c35" : "#1a323c");
      rect(x, y, 1, base - y, "#14252d");
      rect(x, y - 2, 6, 3, "#375443");
      if (random() > 0.6) pine(x, y, scale * (6 + random() * 14));
    }
    for (let j = 0; j < 9; j++) {
      const x = W * (0.188 + j * 0.077 + random() * 0.02);
      const y =
        H * (0.26 + 0.13 * sin((Math.PI * x) / W) + 0.04 * sin(x * 0.07));
      paths.push([
        x,
        y - 1,
        x + W * 0.018 * sin(3 * j + 2),
        base,
        scale * (6 + random() * 10),
        0.22 + j * 0.035,
        1.98,
        0.42,
      ]);
    }
    // Forested ledges have uneven edges and exposed basalt below the moss.
    function cliff(left, right, y, rise, side, lip) {
      const size = small ? 0.68 : min(1.14, scale);
      for (let x = left; x < right; x += 4) {
        const ridge = y + sin(x * 0.19) * 1.4 - random() * 2;
        const h = rise * (0.28 + 0.52 * random() + 0.2 * sin(x * 0.15));
        rect(x, ridge, 5, h, "#121f29");
        rect(x, ridge, 2, h * 0.95, "#2b424b");
        rect(x + 2, ridge, 2, h * 0.85, "#20313a");
        poly(
          "#192730",
          x,
          ridge + h - 1,
          x + 5,
          ridge + h - 1,
          x + 2,
          ridge + h + 5,
        );
        const gap = Math.abs(x - lip);
        if (gap > 12 * size && random() > 0.43) {
          let peak = small ? 20 : 48;
          pine(x, ridge, (0.25 + 0.75 * random()) * peak * size);
        }
        rock(x, ridge, 3 + random() * 3, random() > 0.75);
        rect(x - 2, ridge - 4, 6, 3, "#435f48");
        rect(x - 2, ridge - 5, 6, 1, random() > 0.6 ? "#9bb573" : "#719764");
        if (random() > 0.6) {
          const l = 4 + random() * 15;
          rect(x, ridge, 1, l, "#365940");
          for (let j = 0; j < l; j += 3)
            rect(x + sin(j) * 1.4, ridge + j, 2, 2, "#527649");
        }
      }
    }
    for (const side of [1, -1]) {
      const pos = (u) => W * (side === 1 ? u : 1 - u);
      const rows =
        side === 1
          ? [
              [-0.02, 0.145, 0.174, 0.101],
              [0.031, 0.225, 0.464, 0.155],
              [0.087, 0.303, 0.741, 0.215],
              [0.272, 0.272, 0.93, 0.272],
            ]
          : [
              [-0.02, 0.111, 0.137, 0.047],
              [-0.02, 0.161, 0.532, 0.092],
              [0.058, 0.265, 0.789, 0.166],
              [0.215, 0.215, 0.93, 0.215],
            ];
      rows.slice(0, 3).forEach(([a, b, v, lip], j) => {
        const [, , , next] = rows[j + 1];
        const start = pos(lip),
          end = pos(next) - side * min(7, W * 0.012);
        const y = H * v - 4,
          landing = H * rows[j + 1][2] - (j === 2 ? 0 : 4);
        cliff(
          min(pos(a), pos(b)),
          max(pos(a), pos(b)),
          v * H,
          H * (j === 0 ? 0.18 : 0.12),
          side,
          start,
        );
        const w = max(3, scale * (side === 1 ? [12, 10, 14] : [8, 7, 12])[j]);
        paths.push([start, y, end, landing, w, j, 1, 1]);
        const off = -side * w * 1.75;
        paths.push([
          start + off,
          y,
          end + off,
          landing,
          w * 0.31,
          j + 0.1,
          0.9,
          0.68,
        ]);
      });
    }
    for (let i = 0; i < 130; i++) {
      const x = random() * W;
      if (x < W * 0.18 || x > W * 0.82)
        rock(x, base + 4 + random() * H * 0.08, 2 + random() * 8);
    }
    terrain.getContext("2d").drawImage(canvas, 0, 0);
    mask = c.createLinearGradient(0, 0, W, 0);
    const gutter = max(0.045, 0.5 - 322 / innerWidth);
    const stops = small
      ? [
          [0, 0.65],
          [0.055, 0.24],
          [0.16, 0.14],
          [0.5, 0.1],
          [0.84, 0.14],
          [0.94, 0.24],
          [1, 0.65],
        ]
      : [
          [0, 1],
          [gutter * 0.72, 0.98],
          [gutter, 0.2],
          [gutter + 0.035, 0.115],
          [0.5, 0.082],
          [1 - gutter - 0.035, 0.115],
          [1 - gutter, 0.16],
          [1 - gutter * 0.68, 0.4],
          [1 - gutter * 0.24, 0.81],
          [1, 1],
        ];
    for (const [u, a] of stops) mask.addColorStop(u, "rgba(0,0,0," + a + ")");
    dirty = true;
  }
  // Pixel wildlife is tied to the waterfall's scroll clock, including the
  // submerged part of the tail and the wake behind each swimmer.
  function crocodile(x, y, direction, size, phase) {
    c.save();
    c.translate(round(x), round(y));
    c.scale(direction * size, size);
    const dark = "#102820",
      deep = "#305639",
      green = "#618b45",
      light = "#a6c968";
    const t = clock * 1.8 + phase;
    for (let i = 0; i < 5; i++) {
      const u = (t * 0.17 + i * 0.23) % 1;
      rect(-37 - u * 12, 2 + (i % 3), 4 + u * 8, 1, "#498b90");
    }
    rect(-26, 1, 52, 2, "#0c3034");
    for (let j = 0; j < 14; j++) {
      const lift = sin(j * 0.45 - t) * 1.6;
      const h = 1 + floor(j * 0.38);
      rect(-39 + j * 2, lift - h * 0.6, 3, h, dark);
      rect(-39 + j * 2, lift - h * 0.6, 3, 1, j % 2 ? light : green);
    }
    for (let i = 0; i < 6; i++) {
      let dx = -23 + i * 4;
      rect(dx, -5 - (i % 2), 3, 5, dark);
      rect(dx, -5 - (i % 2), 2, 2, light);
    }
    rect(-24, -3, 25, 5, deep);
    rect(-20, -4, 19, 3, green);
    for (let i = 0; i < 5; i++) rect(-19 + i * 4, -2, 2, 1, deep);
    // Brow, raised eyes, long jaw and nostrils.
    rect(-4, -6, 14, 8, dark);
    rect(-1, -9, 5, 5, dark);
    rect(5, -10, 6, 6, dark);
    rect(-3, -5, 15, 6, green);
    rect(0, -8, 4, 4, green);
    rect(5, -9, 5, 6, green);
    rect(5, -9, 5, 1, light);
    if (cos(t * 0.86) < 0.971) {
      rect(6, -8, 4, 3, "#ffd365");
      rect(8, -8, 1, 3, dark);
      rect(1, -7, 2, 2, "#ffd365");
    } else rect(6, -6, 4, 1, dark);
    rect(9, -4, 17, 6, dark);
    rect(10, -4, 16, 3, green);
    rect(11, -4, 13, 1, light);
    rect(21, -6, 5, 3, green);
    rect(23, -6, 2, 1, dark);
    rect(7, 0, 18, 1, "#c8d686");
    for (const i of [10, 15, 20]) rect(i, -1, 1, 2, "#fff3cb");
    rect(-31, 1, 24, 1, "#498b90");
    rect(2, 2, 18, 1, "#5ba1a4");
    rect(22, 1, 7, 1, "#a0dace");
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.24 + i / 3) % 1;
      rect(27 + u * 8, -u * 5, 1, 1, "#80c3bc");
    }
    c.restore();
  }
  function wildlife(front, pool) {
    if (front <= 2.42) return;
    c.save();
    const compact = innerWidth <= 1020;
    const bank = min(
      W * 0.235,
      max(0, ((innerWidth - 664) * W) / (2 * innerWidth)),
    );
    const size = min(1.21, H / 325, compact ? W / 295 : bank / 97);
    const margin = compact ? W * 0.18 : bank * 0.48;
    // The phone companion occupies the bottom strip of the homepage.
    const bar = document.querySelector("#buddy.compact");
    const bottom = H;
    const line = bottom - (H - pool) * 0.32;
    c.globalAlpha = min(1, (front - 2.42) * 2) * (bar ? 0.88 : compact ? 0.5 : 1);
    for (let side of [1, -1]) {
      const t = clock * (side === 1 ? 0.55 : 0.42) + side;
      const scale = size * (side === 1 ? 1 : 0.81);
      const offset = margin + scale * (7 + sin(t) * 11);
      const x = side === 1 ? offset : W - offset;
      const y = line + scale * (sin(t * 3) * 0.85 + (side === 1 ? 0 : -4));
      crocodile(x, y, side, scale, side);
      c.save();
      c.translate(side === 1 ? 0 : W, line);
      c.scale(side * size, size);
      for (let i = 0; i < 6; i++) {
        let h = 7 + sin(i * 9) * 5;
        rect(i * 2, -h, 1, h + 3, "#618452");
        if (i % 2 === 1) rect(i * 2, -h - 3, 2, 4, "#c5844b");
      }
      let lily = compact ? 78 : margin / size + 51;
      rect(lily - 6, -1, 13, 2, "#527f51");
      rect(lily - 3, -2, 8, 1, "#97bb71");
      rect(lily - 2, -4, 5, 2, "#e69bb2");
      rect(lily, -5, 1, 3, "#ffe2a4");
      c.restore();
    }
    c.restore();
  }

  function paint() {
    const bar = document.querySelector("#buddy.compact");
    const height = bar ? "calc(100dvh - " + bar.offsetHeight + "px)" : "";
    if (canvas.style.height !== height) canvas.style.height = height;
    wet = [];
    c.clearRect(0, 0, W, H);
    c.drawImage(terrain, 0, 0);
    // A short archive or article should reach the final pool by the end.
    const available = max(
      1,
      document.documentElement.scrollHeight - innerHeight,
    );
    const front = min(
      3,
      (3 * depth) / min(available, 980, max(540, innerHeight * 0.95)),
    );
    for (const [x, y, X, Y, w, delay, duration, alpha] of paths) {
      if (front <= delay) continue;
      c.globalAlpha = alpha;
      pour(x, y, X, Y, w, delay, delay + (front - delay) / duration);
    }
    // The pool fills only when the first distant stream reaches the floor.
    c.globalAlpha = min(1, max(0, (front - 2.2) / 0.8));
    const pool = H * 0.93;
    if (front > 2.2) {
      const g = c.createLinearGradient(0, pool, 0, H);
      g.addColorStop(0, "#225862");
      g.addColorStop(1, "#0c151b");
      rect(0, pool, W, H - pool, g);
      seed = 876;
      for (let i = 0; i < 220; i++) {
        const x = random() * W + sin(clock * 2 + i) * 4,
          y = pool + random() * (H - pool);
        rect(x, y, random() * 13 + 1, 1, i % 6 ? "#347786" : "#79bdb7");
      }
    }
    c.globalAlpha = 1;
    c.globalCompositeOperation = "destination-in";
    rect(0, 0, W, H, mask);
    c.globalCompositeOperation = "source-over";
    wildlife(front, pool);
    window.drawNetwork?.(depth, travel, velocity, front / 3);
  }
  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(frame);
    }
  }
  function frame(now) {
    pending = false;
    const dt = min(0.06, (now - last) / 1000);
    last = now;
    const paused =
      document.body.classList.contains("paused") ||
      (!document.querySelector("#buddy") &&
        matchMedia("(prefers-reduced-motion: reduce)").matches);
    if (paused && !dirty) return;
    let target = paused ? depth : max(0, scrollY);
    let old = depth;
    depth += (target - depth) * (1 - Math.exp(-dt * 14));
    if (target === 0 || Math.abs(target - depth) < 0.45) depth = target;
    const delta = Math.abs(depth - old);
    travel = depth ? travel + delta : 0;
    velocity = depth
      ? min(1.5, velocity * Math.exp(-dt * 6) + delta * 0.008)
      : 0;
    clock = travel * 0.004;
    if (delta || dirty || velocity > 0.01) paint();
    dirty = false;
    if (depth !== target || velocity > 0.01) schedule();
  }
  resize();
  schedule();
  addEventListener("resize", () => {
    resize();
    schedule();
  });
  addEventListener("scroll", schedule, { passive: true });
  document.querySelector("#motion")?.addEventListener("click", schedule);
})();
