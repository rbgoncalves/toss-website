// A small, self-contained version of the app's "Keep or toss" deck. The files are made up.
(() => {
  const demo = document.getElementById("demo");
  if (!demo) return;

  const art = {
    photo: '<rect width="320" height="200" fill="#a8d5da"/><circle cx="205" cy="62" r="24" fill="#f6f1de"/><path d="M0 128q45-35 90-4t80-8 70 6 80-14v92H0z" fill="#d9c3a5"/>',
    shot: '<rect x="40" y="30" width="240" height="140" rx="10" fill="#3f3f46"/><path d="M56 48h60M56 76h190M56 96h160M56 116h180M56 136h110" stroke="#a1a1aa" stroke-width="7" stroke-linecap="round"/>',
    installer: '<path d="M160 36 228 70v62l-68 34-68-34V70z" fill="#c9a27a"/><path d="m92 70 68 34 68-34M160 104v62" stroke="#8a6a4a" stroke-width="4" fill="none"/>',
    video: '<rect width="320" height="200" fill="#27272a"/><circle cx="160" cy="100" r="34" fill="#fafafa" opacity=".9"/><path d="m150 83 28 17-28 17z" fill="#27272a"/>',
    pdf: '<rect x="100" y="18" width="120" height="164" rx="8" fill="#f4f4f5"/><path d="M118 46h50M118 72h84M118 90h84M118 108h62M118 144h84" stroke="#a1a1aa" stroke-width="6" stroke-linecap="round"/>',
  };

  // Sizes are in MB.
  const files = [
    { name: "IMG_2042.jpg", why: "Saved over a month ago and left here.", mb: 0.627, art: "photo" },
    { name: "Screenshot 2025-03-14.png", why: "A screenshot older than a month.", mb: 2.4, art: "shot" },
    { name: "Figma-126.dmg", why: "You already have this app.", mb: 273.3, art: "installer" },
    { name: "Screen Recording.mov", why: "A screen recording older than a week.", mb: 486.1, art: "video" },
    { name: "Invoice (1).pdf", why: "Same as Invoice.pdf in Documents.", mb: 1.2, art: "pdf" },
  ];

  const stage = demo.querySelector(".stage");
  const count = demo.querySelector(".count");
  const total = demo.querySelector(".to-toss");
  const status = demo.querySelector(".status");
  const buttons = [...demo.querySelectorAll("[data-act]")];
  let choices = [];
  let busy = false;

  const size = (mb) => {
    const [value, unit] = mb >= 1000 ? [mb / 1000, "GB"] : mb >= 1 || mb === 0 ? [mb, "MB"] : [mb * 1000, "kB"];
    const digits = unit === "kB" || value === 0 ? 0 : 1;
    return value.toFixed(digits).replace(".", ",") + " " + unit;
  };

  const card = (file, under) => {
    const el = document.createElement("div");
    el.className = under ? "card under" : "card";
    if (under) el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<svg class="art" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${art[file.art]}</svg>
      <strong>${file.name}</strong><small>${file.why}</small><span class="size">${size(file.mb)}</span>`;
    return el;
  };

  const render = (message = "") => {
    const i = choices.length;
    const tossed = files.filter((_, n) => choices[n] === "toss");
    const sum = tossed.reduce((mb, file) => mb + file.mb, 0);
    stage.replaceChildren();
    count.textContent = `${Math.min(i + 1, files.length)} / ${files.length}`;
    total.textContent = `${size(sum)} to toss`;
    status.textContent = message;
    buttons.forEach((b) => {
      const act = b.dataset.act;
      b.disabled = act === "undo" ? i === 0 : i === files.length;
    });

    if (i === files.length) {
      const done = document.createElement("div");
      done.className = "done";
      done.innerHTML = `<b>${size(sum)}</b><p>${tossed.length} of ${files.length} files would go to the Trash, once you confirm.</p>
        <button type="button" class="button small">Deal again</button>`;
      done.querySelector("button").onclick = () => { choices = []; render(); demo.querySelector('[data-act="keep"]').focus(); };
      stage.append(done);
      status.textContent = "This is a demo. Nothing on your Mac was touched.";
      return;
    }
    if (files[i + 1]) stage.append(card(files[i + 1], true));
    const top = card(files[i], false);
    stage.append(top);
    drag(top);
  };

  const fly = { toss: ["-130%", "0", "-14deg"], keep: ["130%", "0", "14deg"], skip: ["0", "60%", "0deg"] };
  const said = { toss: "Tossed", keep: "Kept", skip: "Skipped" };

  const act = (what) => {
    if (busy) return;
    if (what === "undo") {
      if (choices.pop()) render("Undone.");
      return;
    }
    const file = files[choices.length];
    const top = stage.querySelector(".card:not(.under)");
    if (!file || !top) return;
    busy = true;
    const [x, y, turn] = fly[what];
    if (what !== "skip") top.dataset.lean = what;
    top.style.translate = `${x} ${y}`;
    top.style.rotate = turn;
    top.style.opacity = "0";
    setTimeout(() => {
      busy = false;
      choices.push(what);
      render(`${said[what]} ${file.name}.`);
    }, 220);
  };

  const drag = (el) => {
    let start = null;
    el.onpointerdown = (e) => {
      start = e.clientX;
      el.setPointerCapture(e.pointerId);
      el.classList.add("dragging");
    };
    el.onpointermove = (e) => {
      if (start === null) return;
      const dx = e.clientX - start;
      el.style.translate = `${dx}px 0`;
      el.style.rotate = `${dx / 24}deg`;
      el.dataset.lean = Math.abs(dx) > 90 ? (dx < 0 ? "toss" : "keep") : "";
    };
    const end = (e) => {
      if (start === null) return;
      const dx = e.type === "pointerup" ? e.clientX - start : 0;
      start = null;
      el.classList.remove("dragging");
      el.dataset.lean = "";
      if (Math.abs(dx) > 90) act(dx < 0 ? "toss" : "keep");
      else el.style.translate = el.style.rotate = "";
    };
    el.onpointerup = end;
    el.onpointercancel = end;
  };

  buttons.forEach((b) => (b.onclick = () => act(b.dataset.act)));

  // Keys work only while focus is inside the demo, so the page still scrolls normally elsewhere.
  demo.tabIndex = 0;
  demo.addEventListener("keydown", (e) => {
    const what = { ArrowLeft: "toss", ArrowRight: "keep", ArrowDown: "skip", Backspace: "undo" }[e.key];
    if (!what || e.metaKey || e.ctrlKey || e.altKey) return;
    e.preventDefault();
    act(what);
    if (!demo.contains(document.activeElement)) demo.focus({ preventScroll: true });
  });
  demo.addEventListener("pointerdown", (e) => {
    if (!e.target.closest("button")) demo.focus({ preventScroll: true });
  });

  demo.hidden = false;
  render();
})();
