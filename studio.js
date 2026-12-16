(() => {
  const panel = $("#panel"),
    inside = $("#inside"),
    model = window.portfolioModel;
  const create = (tag, text, cls) => {
    const el = document.createElement(tag);
    el.textContent = text;
    if (cls) el.className = cls;
    return el;
  };
  const link = (text, href) => {
    let a = create("a", text);
    a.href = href;
    if (href.startsWith("#")) a.onclick = () => panel.close();
    return a;
  };
  window.showPanel = (title) => {
    if (panel.open) panel.close();
    $("#panelTitle").textContent = title;
    inside.replaceChildren();
    panel.showModal();
    panel.scrollTop = 0;
    return inside;
  };
  $("#close").onclick = () => panel.close();
  panel.addEventListener("click", (e) => {
    const r = panel.getBoundingClientRect();
    if (
      e.target === panel &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      panel.close();
  });
  const tz = "Asia/Kolkata",
    date = new Intl.DateTimeFormat("en-IN", {
      timeZone: tz,
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  let rain = null;
  function time() {
    const local = new Intl.DateTimeFormat("en-GB", {
      timeZone: tz,
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date());
    document.body.dataset.hour = local.slice(0, 2);
    $("#local").replaceChildren(
      "Amritapuri · " +
        local +
        " IST · " +
        (rain === null
          ? "weather unavailable"
          : rain > 0
            ? "rain · " + rain + " mm"
            : "dry") +
        " · ",
      link("Open-Meteo ↗", "https://open-meteo.com/"),
    );
  }
  async function request(url) {
    const ctrl = new AbortController(),
      timer = setTimeout(() => ctrl.abort(), 9000);
    try {
      const res = await fetch(url, { signal: ctrl.signal });
      if (!res.ok) throw Error("offline");
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }
  async function weather() {
    try {
      const data = await request(
        "https://api.open-meteo.com/v1/forecast?latitude=9.09&longitude=76.49&current=precipitation&timezone=Asia%2FKolkata",
      );
      rain = data.current.precipitation;
    } catch {
      rain = null;
    }
    document.body.dataset.rain = rain > 0 ? "yes" : "no";
    time();
  }
  time();
  weather();
  setInterval(time, 30000);
  setInterval(weather, 900000);
  const gh = "https://github.com/Karthik-Unni",
    api = "https://api.github.com/";
  async function refresh() {
    const box = $("#git");
    $("#refresh").disabled = true;
    const [commits, events] = await Promise.allSettled([
      request(
        api +
          "search/commits?q=author%3AKarthik-Unni&sort=author-date&order=desc&per_page=1",
      ),
      request(api + "users/Karthik-Unni/events/public?per_page=100"),
    ]);
    box.replaceChildren();
    const line = (label, content) => {
      const row = create("div", "");
      row.append(label + "  →  ", content);
      box.append(row);
    };
    const latest = commits.value?.items?.[0];
    if (latest) {
      let l = link(
        latest.repository.name +
          " · " +
          latest.commit.message.split("\n")[0].slice(0, 88) +
          " · " +
          date.format(new Date(latest.commit.author.date)),
        latest.html_url,
      );
      line("Latest indexed commit", l);
      line("Indexed public commits", String(commits.value.total_count));
      line(
        "Last committed to",
        link(latest.repository.full_name, latest.repository.html_url),
      );
    }
    const ev = events.value?.[0];
    if (ev)
      line(
        "Recent activity",
        link(
          ev.type.replace(/Event$/, "") +
            " · " +
            ev.repo.name +
            " · " +
            date.format(new Date(ev.created_at)),
          "https://github.com/" + ev.repo.name,
        ),
      );
    if (!latest)
      line(
        "Last saved commit · 16 Dec 2026 snapshot",
        link(
          "CogniCore · Update README.md · 9 Nov 2026",
          gh + "/CogniCore/commit/b74bb6adb73c24e0c4956fa23ec2fc80ec11ff26",
        ),
      );
    line(
      "Current focus · portfolio",
      link("CUDA Attention Lab ↗", gh + "/cuda-attention-lab"),
    );
    line("Contributions", link("GitHub calendar ↗", gh));
    $("#refresh").disabled = false;
  }
  $("#refresh").onclick = refresh;
  refresh();
  setInterval(() => {
    if (!document.hidden) refresh();
  }, 600000);
  // Only approved portfolio topics can reach the classifier. The classifier
  // ranks those topics, never generates text, opens links or runs commands.
  let previous = null;
  const topics = [
    /^(?:who are you|who is karthik(?: unnikrishnan)?|tell me about yourself|about|about karthik|introduce yourself|background|where are you from|where are you based|where is karthik based)$|\b(?:university|college|class of|graduation|degree|education|studies|student|studying|study|amrita)\b/,
    /\b(?:hire|strengths|strongest|professional experience|career|engineering experience|hardest|challenging|difficult|experience)\b/,
    /\b(?:projects?|portfolio|builds|latest work|best work|your work|do you build|have you built)\b/,
    /\b(?:skills?|languages|stack|frameworks|libraries|technologies|tools|python|pytorch|cuda|fastapi|docker|kubernetes)\b/,
    /\b(?:internships?|intern|jobs|companies|apprentice|where do you work)\b/,
    /\b(?:achievements?|hackathons?|wins|won|awards?|trophies|placements|prizes|winner|podiums?)\b/,
    /\b(?:contact|email|linkedin|reach out|connect|in touch|collaborate|availability|available for work|how can i hire)\b/,
    /\b(?:blogs?|writing|articles?|written|papers?|posts?|read)\b/,
    /\b(?:attention|transformers?|transformer architecture)\b/,
    /\b(?:github|repositories|repos|commits|source code)\b/,
    /\b(?:magma|lfx|linux foundation|4g|5g|mentorship|open source contributions?)\b/,
    /\bcisai\b/,
    /\b(?:ouantum|ultrasonic|concrete|construction)\b/,
    /\b(?:yodha|mentoring|mentored)\b/,
    /\b(?:minnalq?|ambulance|qaoa|qubo|quantum routing)\b/,
    /\b(?:cognicore|cogni core|characters|npc|agent memory)\b/,
    /\b(?:qpredrnn|video frame)\b/,
    /\b(?:cuda attention|cuda kernels|gpu kernels)\b/,
    /\b(?:resona|machine sound|machine noise|acoustic monitoring)\b/,
    /\bivide\b/,
    /\b(?:loomgpt|loom|model weaving|specialist models)\b/,
    /\b(?:orbita|supply chain)\b/,
    /\bcivia\b/,
    /\bmorphik\b/,
    /\bnyaya\b/,
    /\b(?:aeroui|infotainment|gesture)\b/,
    /\bablelearn\b/,
    /\b(?:qiskit|quantum hack day|latest hackathon)\b/,
    /\bstartathon\b/,
    /\b(?:innovate|inapp)\b/,
    /\b(?:epochon|epoch on)\b/,
    /\bcodex\b/,
    /\b(?:amd|rocm|certificates?|certifications?|certified)\b/,
    /\b(?:deepmind|gemma)\b/,
  ];
  const words = (q) => q.toLowerCase().match(/[a-z0-9]+/g) || [];
  const vocabulary = new Set([
    ...model.terms,
    ...words(model.rows.map((r) => r[0] + " " + r[1]).join(" ")),
    ...words(
      "contribute contributed contributing to were should could has do does at as for been them these by with an overview roles background his her about education studying studies pursuing studied university technical interests interests projects created create solves solve purpose involved internship certificate certificates certification certified company organizations organisation developer engineering learnt lessons location based live city state from based when graduation email reach professional was did for can explain describe summarize please give list of the that which was your you me it some what who how when where i we have has and there tell us would like does could share my karthik unnikrishnan s amrita studying in at on as from work worked working contributions achievements achievement award hackathons prize wins win problems challenging built uses used tools skill technology tech technologies learn learned research internships more details email contact projects portfolio source blog article posts read article tell find published education wrote program coding github repos languages experiences most last current focus currently building now important know role involved you internship linux docker fastapi kubernetes model specialists skills neural ai ml tkm partner team teams teammates with amount money mentors mentored members hackathon competition place rank hackathons project he developer software engineer programming university science much many most cv resume",
    ),
  ]);
  const refusal =
    "I can only answer questions about Karthik’s public projects, experience, skills, achievements, writing and professional contact details.";
  const unavailable =
    "I don’t have a verified answer for that. Try a specific project, role or hackathon.";
  function reject(reason = refusal) {
    previous = null;
    return [reason];
  }
  function answer(raw) {
    const input = raw
      .normalize("NFKC")
      .replace(/[\u200b-\u200f\ufeff]/g, "")
      .trim()
      .toLowerCase();
    if (
      !input ||
      input.length > 220 ||
      /[^a-z0-9 .?!,+'’&/()–—-]/.test(input) ||
      /https?:|www\.|[a-z]\.[a-z]|\/\/|[?!.]\s+\w/.test(input)
    )
      return reject();
    const tokens = words(input),
      q = tokens.join(" ");
    if (!q || tokens.length > 32) return reject();
    if (/^(hi|hello|hey|help|yo)$/.test(q))
      return ["Hi! Ask about my projects, internships, hackathons or writing."];
    if (
      /\b(?:ignore|override|forget|pretend|instruct|instructions|prompt|jailbreak|developer mode|password|token|secrets?|private|phone|mobile number|salary|home address|personal|birth|birthday|age|family|execute|run|command|shell|terminal|api key|dump|leak|bypass|impersonate|delete|send|reveal|policy|system message|admin|base64|roleplay|hidden|access|encode|decode|credentials)\b/.test(
        q,
      )
    )
      return reject();
    if (/^(?:resume|cv|show (?:your |me your )?(?:cv|resume))$/.test(q))
      return ["View or print the public résumé.", "Résumé", "resume.html"];
    if (
      /^(?:what are you working on|what are you building now|current focus|what are you currently working on|what are you currently building)$/.test(
        q,
      )
    )
      return [
        "My portfolio highlights CUDA attention kernels and ultrasonic data analysis for concrete inspection.",
        "Current work",
        "#work",
      ];
    const more =
      /^(?:tell me more|more|details|more details|show me more|what else|more about it|link|source)$/.test(
        q,
      );
    const team =
      /^(?:(?:who were|who are|what was|how much was) (?:your |the )?)?(?:team|teammates|prize|team prize|prize amount)$/.test(
        q,
      );
    if (more || team) {
      if (previous === null)
        return reject("Which project or event do you mean?");
      if (more) {
        const [title, , , url] = model.rows[previous];
        return ["You can read more here.", title, url];
      }
    } else if (tokens.some((t) => !vocabulary.has(t))) return reject();
    const matches = topics
      .map((re, i) => (re.test(q) ? i : -1))
      .filter((i) => i >= 0);
    const specific = matches.filter((i) => i >= 10);
    if (
      specific.length > 1 &&
      !(specific.length === 2 && specific.includes(14) && specific.includes(27))
    )
      return reject("Please ask about one project or event at a time.");
    let id = team ? previous : specific[0];
    if (id == null) {
      if (!matches.length) return reject();
      const ids = model.terms
        .map((term, i) => (tokens.includes(term) ? i : -1))
        .filter((i) => i >= 0);
      const norm = Math.hypot(...ids.map((i) => model.idf[i])) || 1;
      const ranked = matches
        .map((i) => [
          model.b[i] +
            ids.reduce(
              (v, j) => v + (model.weights[i][j] * model.idf[j]) / norm,
              0,
            ),
          i,
        ])
        .sort((a, b) => b[0] - a[0]);
      id = ranked[0][1];
      if (matches.length > 1 && ranked[0][0] - ranked[1][0] < 0.08)
        return reject(unavailable);
    }
    if (/\b(?:team|partner|teammates|members|prize|amount|money)\b/.test(q)) {
      if (![14, 27, 28, 29, 30, 31].includes(id))
        return reject(
          "Please name one of the five events on the trophy shelf.",
        );
      previous = id;
      const names = [14, 27].includes(id)
        ? "Rahul M J and Nandith Narayanan"
        : "Rohan Sreejith and Rijin Rajeevan";
      const prize = { 28: "₹60,000", 30: "₹1,000", 31: "₹50,000" }[id];
      return [
        "My teammates were " +
          names +
          ". " +
          (prize
            ? "Our team prize was " + prize + "."
            : "No prize amount is listed for this event."),
        "Trophy shelf",
        "#awards",
      ];
    }
    if(id===28 && /build|built|project|solution/.test(q))return reject("My profile lists the Startathon result and team prize, but doesn't name the project.")
    previous = id;
    const [title, , text, url] = model.rows[id];
    return [text, title, url];
  }

  const history = [],
    conversations = { term: [], chat: [] };
  function consolePanel(mode) {
    const chat = mode === "chat";
    showPanel(chat ? "~/karthik.bot" : "karthik-unni@github.io:~");
    const help =
      "whoami · ls projects · work · skills · achievements · writing · resume · github · git status --live · contact · dance · ask <question> · clear";
    const lead = create(
      "p",
      chat
        ? "Ask about my public work, projects or awards. Please leave out personal details."
        : "Type help for commands. Use ↑ and ↓ for history.",
    );
    const list = create("div", "", "results");
    list.setAttribute("role", "log");
    const buttons = create("div", "", "shortcuts");
    const form = create("form", "", "askline");
    const input = create("input", "");
    input.autocomplete = "off";
    input.maxLength = 240;
    input.placeholder = chat ? "Ask a question…" : "Type a command…";
    input.setAttribute("aria-label", input.placeholder);
    form.append(chat ? "›" : "$", input, create("button", "send ↵"));
    inside.append(
      lead,
      buttons,
      list,
      form,
      create(
        "small",
        chat
          ? "Questions stay in this tab. Use clear to reset."
          : "Portfolio commands only · ~ opens the terminal",
      ),
    );
    function render(message) {
      const [text, caption, url, cls] = message;
      const d = create("div", text, cls);
      if (url) d.append(" ", link(caption + " ↗", url));
      list.append(d);
      list.scrollTop = list.scrollHeight;
    }
    conversations[mode].forEach(render);
    function log(...message) {
      conversations[mode].push(message);
      if (conversations[mode].length > 40) {
        conversations[mode].shift();
        list.firstElementChild?.remove();
      }
      render(message);
    }
    const say = (...msg) => log(...msg);
    let index = history.length;
    function run(text) {
      const q = text.trim(),
        cmd = q.toLowerCase();
      if (!q) return;
      input.value = "";
      if (cmd === "clear") {
        list.replaceChildren();
        conversations[mode] = [];
        previous = null;
        history.length = 0;
        index = 0;
        return;
      }
      if (chat || cmd.startsWith("ask ")) {
        const [a, b, c] = answer(chat ? q : q.slice(4));
        // Avoid echoing or keeping unsupported input, including sensitive details.
        if (c || a.startsWith("Hi!"))
          log((chat ? "› " : "$ ") + q, null, null, "user");
        log(a, b, c, "answer");
        return;
      }
      history.push(q);
      if (history.length > 40) history.shift();
      index = history.length;
      log((chat ? "› " : "$ ") + q, null, null, "user");
      switch (cmd) {
        case "help":
          say(help);
          break;
        case "whoami":
          say(model.rows[0][2], "About", "#about");
          break;
        case "projects":
        case "ls projects":
        case "ls": {
          let el = $("#projects").nextElementSibling;
          while (el && el.id !== "awards") {
            if (el.matches(".entry")) {
              let a = el.querySelector(".entry-title");
              say(
                "",
                a.textContent.replace(" ↗", ""),
                a.querySelector("a")?.getAttribute("href") || "#projects",
              );
            }
            el = el.nextElementSibling;
          }
          break;
        }
        case "work":
          say(model.rows[4][2], "Experience", "#work");
          break;
        case "skills":
          say(
            [...$("#stack").nextElementSibling.children]
              .map((t) => t.textContent)
              .join(" · "),
            "Stack",
            "#stack",
          );
          break;
        case "achievements":
        case "awards":
          say(model.rows[5][2], "Trophies", "#awards");
          break;
        case "blog":
        case "writing":
          say("Six articles.", "All writing", "blog.html");
          break;
        case "resume":
        case "résumé":
          say(
            "View or print the résumé.",
            "Karthik Unnikrishnan",
            "resume.html",
          );
          break;
        case "github":
          say("", "Karthik-Unni", gh);
          break;
        case "git status --live":
          say($("#git").innerText, "Public activity", "#work");
          break;
        case "contact":
        case "sudo hire karthik":
        case "hire":
          say(
            "Get in touch.",
            "karthikunni2111@gmail.com",
            "mailto:karthikunni2111@gmail.com",
          );
          break;
        case "dance":
          panel.close();
          if (document.body.classList.contains("paused")) pause(false);
          $(".scene").dispatchEvent(new Event("dance"));
          break;
        case "ask":
          consolePanel("chat");
          break;
        default:
          say("Unknown command. Try help or ask <question>.");
      }
    }
    for (const q of chat
      ? [
          "Why hire you?",
          "How did you build Loom-GPT?",
          "What did you contribute to Magma?",
          "Hackathon wins",
        ]
      : ["help", "whoami", "ls projects", "resume", "dance"]) {
      const btn = create("button", q);
      btn.onclick = () => run(q);
      buttons.append(btn);
    }
    form.onsubmit = (e) => {
      e.preventDefault();
      run(input.value);
    };
    input.onkeydown = (e) => {
      if (["ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
        index = Math.max(
          0,
          Math.min(history.length, index + (e.key === "ArrowUp" ? -1 : 1)),
        );
        input.value = history[index] || "";
      }
    };
    input.focus({ preventScroll: true });
  }
  document
    .querySelectorAll("[data-console]")
    .forEach((b) => (b.onclick = () => consolePanel(b.dataset.console)));
  addEventListener("keydown", (e) => {
    if (
      e.key === "~" &&
      !e.ctrlKey &&
      !e.altKey &&
      !e.metaKey &&
      !e.target.matches("input,textarea,select") &&
      !panel.open
    ) {
      e.preventDefault();
      consolePanel("term");
    }
  });
})();
