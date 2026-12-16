(() => {
  const synapz = "Karthik Unnikrishnan, Rohan Sreejith and Rijin Rajeevan";
  const items = [
    [
      "Qiskit",
      "Qiskit Fall Fest · Kochi",
      "2nd",
      "Karthik Unnikrishnan, Rahul M J and Nandith Narayanan",
      "Minnal-Q",
      "I met my teammates at TinkerSpace on November 1, 2026. We had one day to learn Qiskit and figure out how to assign ambulances to emergency calls. I left to catch a train before the prize photo.",
      null,
      null,
      "quantum",
    ],
    [
      "Startathon",
      "Startathon 2026",
      "2nd",
      synapz,
      "30-hour build at SCTCE",
      "Over 145 teams entered. We made the final 20 and spent 30 hours building, debugging and preparing the pitch in Thiruvananthapuram.",
      "₹60,000",
    ],
    [
      "Innovate",
      "Innovate 2.0",
      "1st",
      synapz,
      "CIVIA",
      "Around hour 30 we were wondering if we had taken on too much. Mentor feedback helped us bring the civic services kiosk to the final five. When the judges called third and second we thought we’d missed out.",
      null,
      1,
      "Hackthon-Diary",
    ],
    [
      "EpochOn",
      "EpochOn 2.0",
      "2nd",
      synapz,
      "Nyaya Setu",
      "On our home campus we had 12 hours to get legal intake, case retrieval and drafting agents working together. We presented last, after more than fifty teams, and the kiosk demo ran live.",
      "₹1,000",
      2,
      "Hackthon-Diary",
    ],
    [
      "CODEX",
      "CODEX 2026",
      "1st",
      synapz,
      "Supply chain kiosk",
      "At TKM Institute of Technology we gave agents the job of coordinating stock between stores and warehouses. Our second hackathon became our first win.",
      "₹50,000",
      0,
      "Hackthon-Diary",
    ],
  ];
  const canvas = $("#shelf canvas"),
    buttons = $("#cups");
  let chosen = -1;
  items.forEach(
    ([name, event, rank, team, project, story, amount, img, post], i) => {
      let b = document.createElement("button");
      b.innerHTML = name + "<small>" + rank + " place</small>";
      b.onmouseenter = b.onfocus = () => (chosen = i);
      b.onmouseleave = b.onblur = () => (chosen = -1);
      b.onclick = () => {
        let d = showPanel(event + " · " + rank + " place");
        d.innerHTML =
          "<h2>" +
          project +
          "</h2><p>" +
          story +
          '</p><p><span class="hi">Team</span> · ' +
          team +
          "</p>" +
          (amount ? "<p>Team prize · " + amount + "</p>" : "") +
          (img != null
            ? '<img src="assets/event' +
              img +
              '.webp" alt="Team Synapz at ' +
              event +
              '">'
            : "") +
          (post
            ? '<a href="posts/' + post + '.html">Read my story →</a>'
            : '<a href="https://www.linkedin.com/in/karthik-unnikrishnan-b40739334/">LinkedIn ↗</a>');
      };
      buttons.append(b);
    },
  );
  function fallback() {
    buttons.parentElement.classList.add("flat");
    canvas.hidden = true;
    canvas.style.display = "none";
    for (const [i, b] of [...buttons.children].entries())
      b.prepend(i === 2 || i === 4 ? "🏆 " : "🥈 ");
  }
  if (!window.THREE) return fallback();
  const T = THREE,
    scene = new T.Scene(),
    camera = new T.OrthographicCamera(-5, 5, 0.99, -0.99, 0.1, 30);
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  } catch {
    return fallback();
  }
  renderer.setSize(1300, 257, false);
  camera.position.z = 10;
  scene.add(new T.HemisphereLight(0xffffff, 0x65564b, 1.8));
  for (let [x, y, z] of [
    [4, 6, 4],
    [-3, 4, 1],
    [-2, 1, -4],
  ]) {
    let l = new T.DirectionalLight(0xfff4dc, 2.7);
    l.position.set(x, y, z);
    scene.add(l);
  }
  const cups = items.map((row, i) => {
    const g = new T.Group();
    scene.add(g);
    g.position.x = i * 2 - 4;
    const metal = new T.MeshStandardMaterial({
      color: row[2] === "1st" ? 0xffb634 : 0xaac6dc,
      metalness: 0.46,
      roughness: 0.26,
      side: T.DoubleSide,
    });
    function part(geo, x, y, z, mat = metal) {
      const m = new T.Mesh(geo, mat);
      m.position.set(x, y, z);
      g.add(m);
      return m;
    }
    const cup = new T.LatheGeometry(
      [
        [0.06, 0],
        [0.2, 0.07],
        [0.31, 0.18],
        [0.4, 0.36],
        [0.43, 0.65],
        [0.46, 0.7],
        [0.41, 0.7],
        [0.38, 0.42],
        [0.27, 0.21],
        [0.02, 0.14],
      ].map((p) => new T.Vector2(...p)),
      48,
    );
    part(cup, 0, -0.14, 0);
    for (let s of [-1, 1])
      part(
        new T.TorusGeometry(0.235, 0.035, 8, 32),
        s * 0.39,
        0.24,
        0,
      ).scale.y = 1.15;
    part(new T.CylinderGeometry(0.09, 0.11, 0.37, 24), 0, -0.29, 0);
    part(new T.CylinderGeometry(0.11, 0.34, 0.16, 24), 0, -0.52, 0);
    part(
      new T.BoxGeometry(0.77, 0.18, 0.62),
      0,
      -0.67,
      0,
      new T.MeshStandardMaterial({ color: 0x262e33 }),
    );
    part(new T.BoxGeometry(0.48, 0.1, 0.02), 0, -0.67, 0.32);
    part(new T.TorusGeometry(0.445, 0.026, 10, 40), 0, 0.56, 0).rotation.x =
      Math.PI / 2;
    return g;
  });
  let visible = false,
    last = 0;
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  }).observe(canvas);
  function draw(t) {
    requestAnimationFrame(draw);
    if (!visible || t - last < 42) return;
    if (document.body.classList.contains("paused") && last) return;
    last = t;
    cups.forEach((g, i) => {
      g.rotation.y = Math.sin(0.001 * t + i) * 0.4;
      g.rotation.x = 0.17;
      g.position.y = chosen === i ? 0.12 : 0.035 * Math.sin(t * 0.002 + i);
      g.scale.setScalar(chosen === i ? 1.12 : 1);
    });
    renderer.render(scene, camera);
  }
  requestAnimationFrame(draw);
})();
