const $ = (s) => document.querySelector(s);
const buddy = $("#buddy"),
  motion = $("#motion"),
  sections = ["about", "work", "projects", "awards", "stack", "blog"].map(
    (id) => $("#" + id),
  );
// Start next to the name. Move only the robot, leaving its controls usable.
const avatar = buddy.querySelector(".carrier");
let intro = null;
function dockByName() {
  const wide = matchMedia("(min-width:1021px)").matches;
  const atName = wide && scrollY < 12 && !avatar.classList.contains("pinned");
  if (atName === intro) return;
  const before = avatar.getBoundingClientRect();
  avatar.getAnimations().forEach(a=>a.cancel());
  buddy.classList.toggle("intro", atName);
  if (intro !== null && wide && !avatar.classList.contains("pinned") &&
      !document.body.classList.contains("paused") && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const after = avatar.getBoundingClientRect();
    const fromX = before.left - after.left;
    const fromY = before.top - after.top;
    avatar.animate([
      {transform:"translate("+fromX+"px,"+fromY+"px) scale("+before.width/after.width+")"},
      {transform:"none"}
    ], {duration:480, easing:"cubic-bezier(.2,.8,.23,1)"});
  }
  intro=atName;
}
function scrollBuddy() {
  dockByName();
  const ratio =
    scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  $("#progress").style.transform = "scaleX(" + ratio + ")";
  const current =
    sections
      .filter((s) => s.getBoundingClientRect().top <= innerHeight * 0.38)
      .pop() || sections[0];
  const label = current.id === "blog" ? "writing" : current.id;
  const atEnd =
    scrollY > 10 &&
    scrollY + innerHeight >= document.documentElement.scrollHeight - 65;
  const reading = $("#blog").getBoundingClientRect().top < innerHeight * 0.55;
  const world = atEnd
    ? "space"
    : reading
      ? "writing"
      : label === "stack"
        ? "projects"
        : label;
  document.body.dataset.world = world;
  const pos =
    (world === "space" ? "end" : reading ? "writing" : label) +
    " · " +
    Math.round(ratio * 100) +
    "%";
  if ($("#position").textContent !== pos) $("#position").textContent = pos;
  buddy.style.setProperty(
    "--level",
    document.body.classList.contains("paused")
      ? "36vh"
      : 31 + ratio * 33 + "vh",
  );
  buddy.classList.toggle(
    "compact",
    innerWidth <= 1020 &&
      $("#about").getBoundingClientRect().top <
        -Math.max(320, innerWidth * 0.4),
  );
}
function pause(on) {
  document.body.classList.toggle("paused", on);
  document.body.classList.toggle("play", !on);
  motion.textContent = on ? "[ play ]" : "[ pause ]";

  scrollBuddy();
}
motion.onclick = () => pause(!document.body.classList.contains("paused"));
pause(document.body.classList.contains("paused"));
addEventListener("scroll", scrollBuddy, { passive: true });
addEventListener("resize", scrollBuddy);

fetch("https://api.github.com/users/Karthik-Unni/repos?sort=pushed&per_page=30")
  .then((r) => r.json())
  .then((data) => {
    if (!Array.isArray(data)) return;
    const links = data
      .filter(
        (r) =>
          !r.archived &&
          !r.fork &&
          !["Karthik-Unni.github.io", "Karthik-Unni"].includes(r.name),
      )
      .slice(0, 4)
      .map((r) => {
        const a = document.createElement("a");
        a.href =
          "https://github.com/Karthik-Unni/" + encodeURIComponent(r.name);
        a.textContent = r.name + " ↗";
        return a;
      });
    if (links.length) $("#recent").replaceChildren(...links);
  })
  .catch(() => {});

// Pointer capture keeps a drag active even outside the robot's canvas.
const carrier = $(".carrier"),
  bot = $(".scene"),
  follow = $("#follow");
let drag = null,
  skipClick = false;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
function place(x, y) {
  const w = carrier.offsetWidth,
    h = carrier.offsetHeight;
  carrier.style.left = clamp(x, 0, innerWidth - w) + "px";
  carrier.style.top = clamp(y, 0, innerHeight - h) + "px";
}
function pin(x, y) {
  if (!carrier.classList.contains("pinned")) {
    carrier.getAnimations().forEach(a=>a.cancel());
    carrier.classList.add("pinned");
    buddy.classList.remove("intro");
    intro=false;
    buddy.classList.add("detached");
    follow.hidden = false;
  }
  place(x, y);
}
function release() {
  carrier.classList.remove("pinned", "held");
  buddy.classList.remove("detached");
  follow.hidden = true;
  carrier.style.left = carrier.style.top = "";
  drag = null;
  scrollBuddy();
}
bot.addEventListener("pointerdown", (e) => {
  if (!e.isPrimary || e.button !== 0) return;
  skipClick = false;
  const r = bot.getBoundingClientRect();
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    fx: (e.clientX - r.left) / r.width,
    fy: (e.clientY - r.top) / r.height,
  };
  bot.setPointerCapture(e.pointerId);
});
bot.addEventListener("pointermove", (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  if (!skipClick && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 5)
    return;
  skipClick = true;
  carrier.classList.add("held");
  pin(e.clientX, e.clientY);
  place(
    e.clientX - bot.offsetWidth * drag.fx,
    e.clientY - bot.offsetHeight * drag.fy,
  );
});
function finish(e) {
  if (drag?.id !== e.pointerId) return;
  if (skipClick && window.inFalls?.(e.clientX, e.clientY))
    bot.dispatchEvent(new Event("soak"));
  carrier.classList.remove("held");
  drag = null;
}
bot.addEventListener("pointerup", finish);
bot.addEventListener("lostpointercapture", finish);
bot.addEventListener("pointercancel", finish);
bot.addEventListener("click", (e) => {
  if (skipClick && e.detail) {
    skipClick = false;
    return;
  }
  if (document.body.classList.contains("paused")) pause(false);
  bot.dispatchEvent(new Event("dance"));
});
follow.onclick = release;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !follow.hidden) release();
});
bot.addEventListener("keydown", (e) => {
  let delta = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowUp: [0, -1],
    ArrowDown: [0, 1],
  }[e.key];
  if (!delta) return;
  e.preventDefault();
  let r = bot.getBoundingClientRect();
  pin(r.left + delta[0] * 24, r.top + delta[1] * 24);
});
addEventListener("resize", () => {
  if (!follow.hidden) place(carrier.offsetLeft, carrier.offsetTop);
});
