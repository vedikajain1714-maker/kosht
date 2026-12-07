/* Kosht 2.0 — Live & Manage (front-end prototype; data stays in this browser) */
(function () {
  const A = window.KoshtArt;
  const I = A.icon;
  const app = document.getElementById("app");
  const KEY = "kosht.v1";

  /* ================= helpers ================= */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const uid = () => Math.random().toString(36).slice(2, 10);
  const now = () => new Date().toISOString();
  const TZ = "Asia/Kolkata";
  const fmtDate = (iso) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, weekday: "short", day: "numeric", month: "short" }).format(new Date(iso));
  const fmtTime = (iso) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }).format(new Date(iso)).toLowerCase();
  const fmtWhen = (iso) => {
    const d = new Date(iso), diff = (Date.now() - d) / 60000;
    if (diff < 1) return "just now";
    if (diff < 60) return Math.round(diff) + " min ago";
    const day = (x) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(x);
    if (day(d) === day(new Date())) return fmtTime(iso);
    return fmtDate(iso) + " · " + fmtTime(iso);
  };
  const monthKey = (iso) => new Intl.DateTimeFormat("en-IN", { timeZone: TZ, month: "long", year: "numeric" }).format(new Date(iso));
  const todayISO = () => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date());
  const rupees = (p) => {
    const v = Math.abs(p) / 100;
    return "₹" + v.toLocaleString("en-IN", { minimumFractionDigits: p % 100 ? 2 : 0, maximumFractionDigits: 2 });
  };
  const toPaise = (s) => Math.round(parseFloat(String(s).replace(/,/g, "")) * 100);
  const daysAgo = (n, h = 10) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, 0, 0, 0); return d.toISOString(); };

  /* ================= state ================= */
  const fresh = () => ({ v: 1, onboarded: false, step: null, me: { vibe: null, name: "", occupation: "", city: "Bengaluru", upi: "", joined: now() }, household: null, moodDefault: "me" });
  let st = load();
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch { return fresh(); } }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(st)); }
    catch { toast("Couldn't save on this device — storage is full. Try removing a photo."); }
  }
  const H = () => st.household;
  const member = (id) => (H()?.members || []).find((m) => m.id === id) || { id, name: "Former member", vibe: "circle" };
  const nameOf = (id) => (id === "me" ? "You" : member(id).name);
  const others = () => H().members.filter((m) => m.id !== "me");
  function log(type, text) { H().activity.unshift({ id: uid(), type, text, at: now(), read: false }); }

  function seedHousehold(flat, address) {
    const me = { id: "me", name: st.me.name || "You", vibe: st.me.vibe || "circle", role: "admin", joined: now() };
    const spare = ["flower", "sun", "heart", "triangle", "square"].filter((v) => v !== me.vibe);
    // Coming from Kosht 1.0? Bring the group you matched with into the home.
    let mates = [];
    try { if (st.entry === "p1") mates = P1.homeMates(); } catch {}
    const mate = (i, name) => ({ name: mates[i]?.name || name, vibe: mates[i]?.vibe && mates[i].vibe !== me.vibe ? mates[i].vibe : spare[i] });
    return {
      flat, address: address || "", photos: [], invite: "KOSHT-" + flat.replace(/[^A-Z0-9]/gi, "").toUpperCase().slice(0, 6) + "-" + uid().slice(0, 3).toUpperCase(),
      members: [me,
        { id: "p", ...mate(0, "Priya"), role: "member", upi: mate(0, "Priya").name.toLowerCase() + "@okdemo", joined: daysAgo(30), demo: true },
        { id: "a", ...mate(1, "Ananya"), role: "member", upi: "", joined: daysAgo(30), demo: true }],
      sharedMoods: { p: { mood: "good", at: daysAgo(0, 9) }, a: { mood: "ugh", at: daysAgo(0, 11) } },
      tasks: [
        { id: uid(), title: "Refill drinking water can", assignee: null, due: null, priority: "normal", category: "Groceries", room: "kitchen", status: "todo", notes: "", repeat: "none", at: daysAgo(1) },
        { id: uid(), title: "Clean the balcony", assignee: "p", due: daysAgo(-1, 18), priority: "normal", category: "Cleaning", room: "living", status: "todo", notes: "", repeat: "weekly", at: daysAgo(2) },
        { id: uid(), title: "Pay electricity bill", assignee: "me", due: daysAgo(1, 20), priority: "high", category: "Bills", room: null, status: "todo", notes: "BESCOM — due on the 6th", repeat: "monthly", at: daysAgo(3) },
        { id: uid(), title: "Buy dish soap", assignee: "a", due: null, priority: "low", category: "Groceries", room: "kitchen", status: "done", notes: "", repeat: "none", at: daysAgo(4) },
      ],
      expenses: [
        { id: uid(), desc: "Groceries — BigBasket", amount: 186000, date: daysAgo(2), category: "Groceries", paidBy: "me", splits: { me: 62000, p: 62000, a: 62000 }, by: "me" },
        { id: uid(), desc: "Wi-Fi (December)", amount: 89900, date: daysAgo(5), category: "Wi-Fi", paidBy: "p", splits: { me: 29967, p: 29966, a: 29967 }, by: "p" },
        { id: uid(), desc: "Curtains for living room", amount: 240000, date: daysAgo(12), category: "Home", paidBy: "a", splits: { me: 80000, p: 80000, a: 80000 }, by: "a" },
        { id: uid(), desc: "Milk & bread", amount: 42000, date: daysAgo(40), category: "Groceries", paidBy: "me", splits: { me: 14000, p: 14000, a: 14000 }, by: "me" },
      ],
      settlements: [],
      moods: [],
      alerts: [
        { id: uid(), type: "guest", by: "p", at: daysAgo(0, 8), data: { name: "Meera", rel: "Friend", date: todayISO(), time: "19:00", overnight: false, nights: 0, notes: "Dinner and board games" }, reactions: {} },
      ],
      fixes: [
        { id: uid(), title: "Living Room Curtain Rod", category: "Furniture", room: "living", urgency: "low", responsible: "Household", status: "resolved", desc: "Rod came loose on one side.", by: "a", at: daysAgo(6), history: [["submitted", daysAgo(6), "a"], ["in_progress", daysAgo(5), "p"], ["resolved", daysAgo(1), "p"]] },
        { id: uid(), title: "Bathroom Flush", category: "Plumbing", room: "bathroom", urgency: "normal", responsible: "Owner", status: "resolved", desc: "Flush keeps running.", by: "me", at: daysAgo(4), history: [["submitted", daysAgo(4), "me"], ["acknowledged", daysAgo(3), "Owner"], ["resolved", daysAgo(0, 9), "Owner"]] },
        { id: uid(), title: "Kitchen tap leaking", category: "Plumbing", room: "kitchen", urgency: "normal", responsible: "Owner", status: "in_progress", desc: "Slow drip from the base.", by: "p", at: daysAgo(2), history: [["submitted", daysAgo(2), "p"], ["acknowledged", daysAgo(1), "Owner"], ["in_progress", daysAgo(0, 10), "Owner"]] },
      ],
      helpTemplates: ["Household help running late"],
      chats: {
        group: [
          { from: "p", text: "Meera's coming over for dinner tonight, around 7 🙂", at: daysAgo(0, 8) },
          { from: "a", text: "Sounds fun! I'll be back by 8.", at: daysAgo(0, 9) },
        ],
        p: [{ from: "p", text: "Did you get the Wi-Fi bill?", at: daysAgo(1, 19) }],
        a: [],
      },
      reads: { group: 0, p: 0, a: 0 },
      activity: [
        { id: uid(), type: "guest", text: "Priya added a guest alert: Meera, today at 7:00 pm", at: daysAgo(0, 8), read: false },
        { id: uid(), type: "fix", text: "Bathroom Flush marked resolved by Owner — please confirm", at: daysAgo(0, 9), read: false },
        { id: uid(), type: "expense", text: "Priya added Wi-Fi (December) · ₹899", at: daysAgo(5), read: true },
        { id: uid(), type: "task", text: "Ananya completed: Buy dish soap", at: daysAgo(4), read: true },
      ],
      roomIdx: 0, roomView: "illustration",
    };
  }

  /* ================= UI primitives ================= */
  let toastTimer;
  function toast(msg, undo) {
    document.querySelector(".toast-wrap")?.remove();
    clearTimeout(toastTimer);
    const w = document.createElement("div");
    w.className = "toast-wrap";
    w.innerHTML = `<div class="toast" role="status" aria-live="polite"><span>${esc(msg)}</span>${undo ? '<button type="button">Undo</button>' : ""}</div>`;
    document.body.appendChild(w);
    if (undo) w.querySelector("button").onclick = () => { undo(); w.remove(); };
    toastTimer = setTimeout(() => w.remove(), 5000);
  }
  function sheet(html, mount) {
    const sc = document.createElement("div");
    sc.className = "scrim";
    sc.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div>${html}</div>`;
    const close = () => { sc.remove(); document.removeEventListener("keydown", onKey); };
    const onKey = (e) => e.key === "Escape" && close();
    sc.addEventListener("click", (e) => { if (e.target === sc) close(); });
    document.addEventListener("keydown", onKey);
    document.body.appendChild(sc);
    const first = sc.querySelector("input, select, textarea, button");
    first && first.focus();
    mount && mount(sc.querySelector(".sheet"), close);
    return close;
  }
  function confirmDialog(title, body, okLabel, onOk, danger) {
    sheet(`<h3>${esc(title)}</h3><p class="muted small">${esc(body)}</p>
      <div class="row" style="margin-top:16px"><button class="btn btn-outline" data-x>Cancel</button><button class="btn ${danger ? "btn-danger" : "btn-primary"}" data-ok>${esc(okLabel)}</button></div>`,
      (el, close) => { el.querySelector("[data-x]").onclick = close; el.querySelector("[data-ok]").onclick = () => { close(); onOk(); }; });
  }
  const avatar = (id, size = "", withMood = false) => {
    const m = id === "me" ? { vibe: st.me.vibe, name: "You" } : member(id);
    let bubble = "";
    if (withMood) {
      const sm = id === "me" ? myShared() : H().sharedMoods[id];
      if (sm && Date.now() - new Date(sm.at) < 864e5) {
        const md = A.MOODS.find((x) => x.id === sm.mood);
        bubble = `<span class="mood-bubble" title="${esc(m.name)} is feeling: ${md.name}">${md.svg()}<span class="sr-only">${esc(m.name)}: ${md.name}</span></span>`;
      }
    }
    return `<span class="avatar ${size}">${m.vibe ? A.vibeSvg(m.vibe) : `<span class="initials">${esc((m.name || "?")[0])}</span>`}${bubble}</span>`;
  };
  function myShared() {
    const e = H()?.moods.find((x) => x.shareMood);
    return e && Date.now() - new Date(e.at) < 864e5 ? { mood: e.mood, at: e.at } : null;
  }
  const header = () => {
    const unread = H().activity.some((a) => !a.read);
    return `<header class="hdr"><div class="hdr-band">
      <a class="icon-btn" href="#/profile" aria-label="Your profile" style="padding:0">${avatar("me")}</a>
      ${A.logo()}
      <a class="icon-btn ${unread ? "bell-dot" : ""}" href="#/notifications" aria-label="Notifications${unread ? " (unread)" : ""}" style="color:#fff">${I("bell")}</a>
    </div><svg class="hdr-wave" viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V8C330 22 270 22 200 12S70 0 0 14Z" fill="var(--color-teal)"/></svg></header>`;
  };
  const nav = (on) => {
    const unreadChat = Object.keys(H().chats).some((k) => unreadCount(k) > 0);
    const it = (href, ic, label, key) => `<a href="${href}" class="${on === key ? "on" : ""}" ${on === key ? 'aria-current="page"' : ""}><span class="pill">${I(ic)}</span>${label}${key === "chat" && unreadChat ? '<span class="sr-only"> (unread)</span>' : ""}</a>`;
    return `<nav class="nav" aria-label="Main"><svg class="wave" viewBox="0 0 400 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18V10C70 0 130 0 200 8S330 18 400 6V18Z" fill="var(--color-teal)"/></svg>
      <div class="nav-bar">${it("#/alerts", "megaphone", "Alerts", "alerts")}${it("#/home", "home", "Home", "home")}${it("#/chat", "chat", "Chat", "chat")}</div></nav>`;
  };
  const shell = (on, body) => `${header()}<main class="screen" id="main">${body}</main>${nav(on)}`;
  const title = (t, back) => `<div class="page-title">${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${I("left")}</a>` : ""}<h2>${t}</h2></div>`;

  /* image → compressed data URL */
  function readImage(file) {
    return new Promise((res, rej) => {
      if (!/^image\/(jpeg|png|webp|heic|heif|gif)$/.test(file.type) && !/\.(jpe?g|png|webp|heic)$/i.test(file.name)) return rej(new Error("type"));
      if (file.size > 10 * 1024 * 1024) return rej(new Error("size"));
      const r = new FileReader();
      r.onload = () => {
        const img = new Image();
        img.onload = () => {
          const max = 900, k = Math.min(1, max / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL("image/jpeg", 0.72)); // re-encoding drops EXIF (incl. location)
        };
        img.onerror = () => rej(new Error("decode"));
        img.src = r.result;
      };
      r.onerror = () => rej(new Error("read"));
      r.readAsDataURL(file);
    });
  }
  function pickPhoto(multiple, onFiles) {
    sheet(`<h3>Add a photo</h3>
      <button class="sheet-opt" data-cam>${I("camera")} Take a picture</button>
      <button class="sheet-opt" data-lib>${I("image")} Choose from photo library</button>
      <p class="tiny muted">JPG, PNG, HEIC or WebP · up to 10 MB each. Location data is removed.</p>`,
      (el, close) => {
        const go = (cam) => {
          const inp = document.createElement("input");
          inp.type = "file"; inp.accept = "image/*"; if (multiple) inp.multiple = true; if (cam) inp.capture = "environment";
          inp.onchange = async () => {
            close();
            const out = [];
            for (const f of inp.files) {
              try { out.push(await readImage(f)); }
              catch (e) { toast(e.message === "size" ? `${f.name} is over 10 MB` : `${f.name} isn't a supported image`); }
            }
            out.length && onFiles(out);
          };
          inp.click();
        };
        el.querySelector("[data-cam]").onclick = () => go(true);
        el.querySelector("[data-lib]").onclick = () => go(false);
      });
  }

  /* ================= ONBOARDING ================= */
  const ONB = [
    { art: "celebrate", h: `Congratulations!<br><span class="o">You've Found Your Roomie!</span>`, p: "The hardest part is over. Now let's make living together easy." },
    { art: "rocket", h: `The Real Journey <span class="o">Begins!</span>`, p: "Living together isn't just about sharing rent, it's about sharing lives — routines, moods, and memories." },
    { art: null, h: `Welcome To The <span class="o">Next Phase!</span>`, p: "Designed to make your shared home feel balanced, fair, and a little bit magical." },
    { art: "new", h: `What's New?`, p: "" },
    { art: "house", h: `Your Shared Home <span class="o">Awaits</span>`, p: "Set up your space, pick your vibe and invite your flatmates." },
  ];
  function viewWelcome(i) {
    i = Math.max(0, Math.min(ONB.length - 1, i | 0));
    // Direct-entry users (no Part 1 match) get a neutral first screen instead of "You've found your roomie".
    const s = i === 0 && st.entry === "direct" ? { art: "house", h: `Welcome <span class="o">Home!</span>`, p: "Already living together? Kosht 2.0 helps you share chores, costs and good vibes." } : ONB[i];
    const last = i === ONB.length - 1;
    let art;
    if (s.art === null) art = `<div style="margin:28px 0 8px"><div class="logo-20"><span style="font-size:52px;color:var(--color-teal)">${A.logo()}</span></div><div class="big-20" aria-label="2.0">2.0</div></div>`;
    else if (s.art === "new") art = `<div style="margin-top:6px"><span style="font-size:34px;color:var(--color-teal)">${A.logo()}</span> <b class="logo-20"><b style="font-size:34px">2.0</b></b></div>`;
    else art = `<div class="onb-art">${A.ILLUS[s.art]()}</div>`;
    const timeline = s.art === "new" ? `<ul class="timeline">
      <li><h3>Split expenses</h3><p class="muted">Add shared costs, split them fairly and record who has settled up.</p></li>
      <li><h3>Smart List</h3><p class="muted">One shared to-do list for chores, groceries and bills.</p></li>
      <li><h3>Vibe Check</h3><p class="muted">Check in with your mood. Private unless you choose to share.</p></li></ul>` : "";
    app.innerHTML = `<div class="onb">
      <div class="onb-top">${i > 0 ? `<a class="icon-btn" href="#/welcome/${i - 1}" aria-label="Back" style="color:var(--color-teal-strong)">${I("left")}</a>` : "<span></span>"}
        ${!last ? `<a class="btn btn-ghost btn-sm" href="#/vibe">Skip</a>` : ""}</div>
      <div class="onb-body">${art}<h1>${s.h}</h1>${s.p ? `<p>${s.p}</p>` : ""}${timeline}</div>
      <div class="onb-foot">${A.wave()}<div class="dots" aria-label="Step ${i + 1} of ${ONB.length}">${ONB.map((_, k) => `<i class="${k === i ? "on" : ""}"></i>`).join("")}</div>
        <div class="row" style="justify-content:flex-end">
          <a class="btn btn-primary" href="${last ? "#/vibe" : "#/welcome/" + (i + 1)}" style="flex:none">${last ? "Let's go" : "Next"} ${I("arrow").replace("<svg", '<svg width="20" height="20"')}</a>
        </div></div></div>`;
    swipe(app.querySelector(".onb-body"), (d) => { location.hash = d > 0 ? (last ? "#/vibe" : `#/welcome/${i + 1}`) : i > 0 ? `#/welcome/${i - 1}` : location.hash; });
  }

  function viewVibe(changing) {
    let sel = st.me.vibe;
    const draw = () => {
      app.innerHTML = `<div class="onb">
        <div class="onb-top"><a class="icon-btn" href="${changing ? (H() ? "#/profile" : "#/p1/me") : "#/welcome/4"}" aria-label="Back" style="color:var(--color-teal-strong)">${I("left")}</a><span></span></div>
        <div style="padding:0 22px; flex:1">
          <h1 class="teal">Pick your vibe!</h1>
          <p class="muted" style="margin:6px 0 0">Choose a character to be your avatar. You can change it any time in your profile.</p>
          <div class="vibe-grid" role="radiogroup" aria-label="Vibe characters">
            ${A.VIBES.map((v) => `<button class="vibe-tile" role="radio" aria-checked="${sel === v.id}" data-v="${v.id}">${A.vibeSvg(v.id)}<span>${v.name}</span></button>`).join("")}
          </div>
          <button class="btn btn-primary btn-block" id="go" ${sel ? "" : "disabled"}>${changing ? "Save my character" : "Pick my character"} ${I("arrow").replace("<svg", '<svg width="20" height="20"')}</button>
          ${sel ? "" : '<p class="tiny muted" style="text-align:center">Tap a character to continue.</p>'}
        </div>
        <div class="onb-foot" style="height:90px">${A.wave()}</div></div>`;
      app.querySelectorAll(".vibe-tile").forEach((b) => (b.onclick = () => { sel = b.dataset.v; draw(); app.querySelector(`[data-v="${sel}"]`).focus(); app.querySelector(`[data-v="${sel}"]`).classList.add("pop"); }));
      app.querySelector("#go").onclick = () => {
        st.me.vibe = sel;
        if (H()) member("me").vibe = sel;
        save();
        if (changing) { toast("Character updated"); location.hash = H() ? "#/profile" : "#/p1/me"; }
        else location.hash = "#/start";
      };
    };
    draw();
  }

  function viewStart() {
    app.innerHTML = `<div class="onb"><div class="onb-top"><a class="icon-btn" href="#/vibe" aria-label="Back" style="color:var(--color-teal-strong)">${I("left")}</a><span></span></div>
      <div class="onb-body"><div class="onb-art" style="max-width:220px">${A.ILLUS.house()}</div>
        <h1>Let's set up <span class="o">your home</span></h1><p>Start a new shared home, or join the one your flatmate already created.</p>
        <div style="width:100%;max-width:320px;margin-top:22px;display:grid;gap:10px">
          <a class="btn btn-primary btn-block" href="#/space">Create a new home</a>
          <button class="btn btn-outline btn-block" id="join">Join with an invite code</button>
        </div></div><div class="onb-foot" style="height:110px">${A.wave()}</div></div>`;
    app.querySelector("#join").onclick = () => sheet(`<h3>Join a home</h3>
      <label class="field"><span>Your name</span><input class="input" id="jn" autocomplete="given-name" maxlength="40" value="${esc(st.me.name)}"></label>
      <label class="field"><span>Invite code</span><input class="input" id="jc" placeholder="e.g. KOSHT-B208-X7Q" autocapitalize="characters"></label>
      <div class="banner">${I("info")}<span>Demo: there's no server yet, so any code joins a sample home, <b>B-208</b>.</span></div>
      <button class="btn btn-primary btn-block" id="jgo">Join home</button>`, (el, close) => {
      el.querySelector("#jgo").onclick = () => {
        const n = el.querySelector("#jn").value.trim(), c = el.querySelector("#jc").value.trim();
        if (!n || !c) return toast("Add your name and the invite code");
        st.me.name = n; st.household = seedHousehold("B-208", "Koramangala, Bengaluru");
        member("me").role = "member"; st.onboarded = true;
        log("member", `${n} joined the home`); save(); close(); location.hash = "#/home";
      };
    });
  }

  function viewSpace() {
    const draft = st.spaceDraft || (st.spaceDraft = { name: st.me.name, flat: "", address: "", room: null, shared: [] });
    const draw = () => {
      app.innerHTML = `<div class="onb">
        <div class="onb-top"><a class="icon-btn" href="#/start" aria-label="Back" style="color:var(--color-teal-strong)">${I("left")}</a><span></span></div>
        <form id="f" style="padding:0 22px 20px" novalidate>
          <h1 class="teal">Design <span class="orange">Your Space!</span></h1>
          <p class="muted" style="margin:6px 0 18px">Tell us about your home. You can change all of this later.</p>
          <label class="field" id="fn"><span>Your name</span><input class="input" name="name" maxlength="40" autocomplete="given-name" value="${esc(draft.name)}" required><div class="err">Please add your name.</div></label>
          <label class="field" id="ff"><span>Name / Flat No.</span><input class="input" name="flat" maxlength="40" placeholder="e.g. B-208" value="${esc(draft.flat)}" required><div class="err">Please add a name or flat number.</div></label>
          <div class="field"><span>Upload Your Room Photo <em>(optional)</em></span>
            ${draft.room ? `<div class="thumb" style="aspect-ratio:16/10"><img src="${draft.room}" alt="Your room"><button type="button" data-rm-room aria-label="Remove room photo">${I("x")}</button></div>`
              : `<button type="button" class="upload" data-up-room>${I("image")}Add your room photo</button>`}
          </div>
          <div class="field"><span>Upload Shared Spaces Photos <em>(optional, up to 6)</em></span>
            ${draft.shared.length < 6 ? `<button type="button" class="upload" data-up-shared>${I("image")}Add photos of shared spaces</button>` : ""}
            <div class="thumbs">${draft.shared.map((p, k) => `<div><div class="thumb"><img src="${p.src}" alt="${esc(p.room)} photo"><button type="button" data-rm="${k}" aria-label="Remove photo">${I("x")}</button></div>
              <select class="select" data-lbl="${k}" aria-label="Which space is this?" style="min-height:36px;padding:4px 6px;font-size:12px;margin-top:4px">${["Living room", "Kitchen", "Bathroom", "Balcony", "Other"].map((r) => `<option ${p.room === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>`).join("")}</div>
          </div>
          <details class="more"><summary>More details</summary>
            <label class="field"><span>Address / locality <em>(only your household sees this)</em></span><input class="input" name="address" maxlength="120" value="${esc(draft.address)}" placeholder="e.g. Koramangala, Bengaluru"></label>
          </details>
          <button class="btn btn-primary btn-block" style="margin-top:8px">Create your space ${I("arrow").replace("<svg", '<svg width="20" height="20"')}</button>
        </form><div class="onb-foot" style="height:80px">${A.wave()}</div></div>`;
      const f = app.querySelector("#f");
      const sync = () => { draft.name = f.name.value; draft.flat = f.flat.value; draft.address = f.address.value; };
      f.addEventListener("input", sync);
      [["name", "#fn"], ["flat", "#ff"]].forEach(([n, id]) => f[n].addEventListener("blur", () => app.querySelector(id).classList.toggle("invalid", !f[n].value.trim())));
      app.querySelector("[data-up-room]")?.addEventListener("click", () => pickPhoto(false, ([src]) => { sync(); draft.room = src; save(); draw(); }));
      app.querySelector("[data-rm-room]")?.addEventListener("click", () => { sync(); draft.room = null; save(); draw(); });
      app.querySelector("[data-up-shared]")?.addEventListener("click", () => pickPhoto(true, (srcs) => { sync(); srcs.slice(0, 6 - draft.shared.length).forEach((src) => draft.shared.push({ src, room: "Living room" })); save(); draw(); }));
      app.querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { sync(); draft.shared.splice(+b.dataset.rm, 1); save(); draw(); }));
      app.querySelectorAll("[data-lbl]").forEach((s) => (s.onchange = () => { draft.shared[+s.dataset.lbl].room = s.value; save(); }));
      f.onsubmit = (e) => {
        e.preventDefault(); sync();
        let ok = true;
        [["name", "#fn"], ["flat", "#ff"]].forEach(([n, id]) => { const bad = !f[n].value.trim(); app.querySelector(id).classList.toggle("invalid", bad); if (bad && ok) { f[n].focus(); ok = false; } });
        if (!ok) return;
        st.me.name = draft.name.trim();
        st.household = seedHousehold(draft.flat.trim(), draft.address.trim());
        const photos = [];
        if (draft.room) photos.push({ room: "Bedroom", src: draft.room });
        draft.shared.forEach((p) => photos.push({ room: p.room, src: p.src }));
        st.household.photos = photos;
        if (photos.length) st.household.roomView = "photos";
        delete st.spaceDraft;
        st.onboarded = true;
        log("member", `${st.me.name} created ${draft.flat.trim()}`);
        save();
        location.hash = "#/invite?new=1";
      };
    };
    draw();
  }

  function viewInvite(isNew) {
    const code = H().invite, link = `https://kosht.app/join/${code}`;
    app.innerHTML = shell("home", `${title("Invite your flatmates", isNew ? "" : "#/profile")}
      <div class="card" style="text-align:center">
        <p class="muted small" style="margin:0 0 8px">Share this code with the people you live with</p>
        <div style="font-family:var(--font-heading);font-size:28px;font-weight:800;color:var(--color-teal-strong);letter-spacing:.04em">${esc(code)}</div>
        <div class="row" style="margin-top:14px"><button class="btn btn-outline btn-sm" id="cp">${I("copy").replace("<svg", '<svg width="18" height="18"')} Copy link</button><button class="btn btn-teal btn-sm" id="sh">${I("send").replace("<svg", '<svg width="18" height="18"')} Share</button></div>
      </div>
      <div class="card"><div class="card-head"><h3>${I("users")} Already here</h3></div>
        ${H().members.map((m) => `<div class="li">${avatar(m.id)}<div class="grow"><b>${esc(m.id === "me" ? m.name + " (you)" : m.name)}</b><small>${m.role === "admin" ? "Admin" : "Member"}${m.demo ? " · demo flatmate" : ""}</small></div></div>`).join("")}
        <p class="tiny muted" style="margin:8px 0 0">Up to 6 people per home. Invite links expire after 7 days.</p></div>
      ${isNew ? `<a class="btn btn-primary btn-block" href="#/home">Go to my home ${I("arrow").replace("<svg", '<svg width="20" height="20"')}</a><a class="btn btn-ghost btn-block" href="#/home" style="margin-top:6px">Skip for now</a>` : ""}`);
    const copy = async () => { try { await navigator.clipboard.writeText(link); toast("Invite link copied"); } catch { toast(link); } };
    app.querySelector("#cp").onclick = copy;
    app.querySelector("#sh").onclick = async () => {
      if (navigator.share) { try { await navigator.share({ title: "Join our home on Kosht", text: `Join ${H().flat} on Kosht with code ${code}`, url: link }); } catch {} }
      else copy();
    };
  }

  /* ================= HOME ================= */
  const ROOM_IDS = ["living", "bedroom", "kitchen", "bathroom"];
  const ROOM_NAMES = { living: "Living room", bedroom: "Bedroom", kitchen: "Kitchen", bathroom: "Bathroom" };
  function balances() {
    const net = {};
    H().members.forEach((m) => (net[m.id] = 0));
    H().expenses.forEach((e) => { net[e.paidBy] = (net[e.paidBy] || 0) + e.amount; Object.entries(e.splits).forEach(([k, v]) => (net[k] = (net[k] || 0) - v)); });
    H().settlements.forEach((s) => { net[s.from] += s.amount; net[s.to] -= s.amount; });
    return net;
  }
  function simplify(net) {
    const cr = [], db = [], out = [];
    Object.entries(net).forEach(([k, v]) => { if (v > 0) cr.push([k, v]); else if (v < 0) db.push([k, -v]); });
    cr.sort((a, b) => b[1] - a[1]); db.sort((a, b) => b[1] - a[1]);
    let i = 0, j = 0;
    while (i < db.length && j < cr.length) {
      const a = Math.min(db[i][1], cr[j][1]);
      if (a > 0) out.push({ from: db[i][0], to: cr[j][0], amount: a });
      db[i][1] -= a; cr[j][1] -= a;
      if (!db[i][1]) i++; if (!cr[j][1]) j++;
    }
    return out;
  }
  function viewHome() {
    const h = H(), ri = h.roomIdx % ROOM_IDS.length, rid = ROOM_IDS[ri];
    const photosFor = h.photos.filter((p) => ROOM_NAMES[rid] === p.room || (rid === "living" && ["Living room", "Balcony", "Other"].includes(p.room)));
    const usePhoto = h.roomView === "photos" && photosFor.length;
    const open = h.tasks.filter((t) => t.status !== "done");
    const me = balances().me || 0;
    const todayMood = h.moods.find((m) => Date.now() - new Date(m.at) < 864e5);
    const pendingFix = h.fixes.filter((f) => f.status === "resolved").length;
    const guestsToday = h.alerts.filter((a) => a.type === "guest" && a.data.date === todayISO() && !a.cancelled).length;
    const lowShared = others().filter((m) => { const s = h.sharedMoods[m.id]; return s && ["angry", "ugh"].includes(s.mood) && Date.now() - new Date(s.at) < 864e5; });
    const roomTasks = open.filter((t) => t.room === rid).length, roomFix = h.fixes.filter((f) => f.room === rid && !["closed", "cancelled"].includes(f.status)).length;
    app.innerHTML = shell("home", `
      <div class="home-top"><div><span class="flat-badge">${esc(h.flat)}</span>${h.address ? `<div class="small muted" style="margin-top:6px">${esc(h.address)}</div>` : ""}</div>
        <a class="members" href="#/profile" aria-label="Household members">${h.members.map((m) => avatar(m.id, "", true)).join("")}</a></div>
      <div class="room-stage">
        <div class="art" id="art" aria-live="polite">${usePhoto ? `<img src="${photosFor[0].src}" alt="Your ${ROOM_NAMES[rid]} photo">` : A.room(rid)}</div>
        <div class="vdots" role="tablist" aria-label="Rooms">${ROOM_IDS.map((r, k) => `<button role="tab" aria-label="${ROOM_NAMES[r]}" aria-current="${k === ri}" data-room="${k}"></button>`).join("")}</div>
      </div>
      <div class="room-label"><button class="icon-btn" data-prev aria-label="Previous room">${I("left")}</button>${ROOM_NAMES[rid]}
        ${roomTasks ? `<span class="tag">${I("list")} ${roomTasks}</span>` : ""}${roomFix ? `<span class="tag wait">${I("wrench")} ${roomFix}</span>` : ""}
        <button class="icon-btn" data-next aria-label="Next room">${I("right")}</button></div>
      ${h.photos.length ? `<div class="seg" role="tablist" aria-label="Room view" style="max-width:280px;margin:0 auto 14px"><button role="tab" aria-selected="${h.roomView !== "photos"}" data-view="illustration">Illustration</button><button role="tab" aria-selected="${h.roomView === "photos"}" data-view="photos">Our photos</button></div>` : ""}
      ${lowShared.map((m) => `<div class="banner">${I("chat")}<span>Maybe check in with ${esc(m.name)}? <a class="link" href="#/chat/${m.id}" style="padding:0">Say hi</a></span></div>`).join("")}
      <section class="card" aria-labelledby="sl"><div class="card-head"><h3 id="sl">${I("list")} Smart List</h3><a class="link" href="#/list">See all</a></div>
        ${open.length ? open.slice(0, 4).map(taskRow).join("") : `<div class="empty small">All done! Add your first task below.</div>`}
        <form class="quick-add" id="qa"><label class="sr-only" for="qai">New task</label><input class="input" id="qai" placeholder="Add a task…" maxlength="120" autocomplete="off"><button class="icon-btn" aria-label="Add task">${I("plus")}</button></form>
      </section>
      <div class="tiles">
        <a class="tile" href="#/expenses"><span class="ic">${I("wallet")}</span><b>Expenses</b><span>${me > 0 ? `You are owed <b class="pos" style="font-size:inherit;font-family:inherit">${rupees(me)}</b>` : me < 0 ? `You owe <b class="neg" style="font-size:inherit;font-family:inherit">${rupees(me)}</b>` : "All settled up"}</span></a>
        <a class="tile" href="#/vibecheck"><span class="ic">${I("smile")}</span><b>Vibe Check</b><span>${todayMood ? "Today: " + A.MOODS.find((m) => m.id === todayMood.mood).name : "How are you feeling?"}</span></a>
        <a class="tile wide" href="#/alerts"><span class="ic">${I("megaphone")}</span><div style="flex:1"><b>Alerts</b><br><span>${guestsToday ? `${guestsToday} guest${guestsToday > 1 ? "s" : ""} today · ` : ""}${pendingFix ? `${pendingFix} fix${pendingFix > 1 ? "es" : ""} to confirm` : "Nothing needs you"}</span></div>${I("right").replace("<svg", '<svg width="22" height="22" style="color:var(--color-ink-soft)"')}</a>
      </div>`);
    const go = (d) => { h.roomIdx = (ri + d + ROOM_IDS.length) % ROOM_IDS.length; save(); viewHome(); };
    app.querySelector("[data-prev]").onclick = () => go(-1);
    app.querySelector("[data-next]").onclick = () => go(1);
    app.querySelectorAll("[data-room]").forEach((b) => (b.onclick = () => { h.roomIdx = +b.dataset.room; save(); viewHome(); }));
    app.querySelectorAll("[data-view]").forEach((b) => (b.onclick = () => { h.roomView = b.dataset.view; save(); viewHome(); }));
    swipe(app.querySelector("#art"), go);
    bindTasks(app, viewHome);
    app.querySelector("#qa").onsubmit = (e) => {
      e.preventDefault();
      const v = app.querySelector("#qai").value.trim();
      if (!v) return;
      h.tasks.unshift({ id: uid(), title: v, assignee: null, due: null, priority: "normal", category: "Other", room: null, status: "todo", notes: "", repeat: "none", at: now() });
      log("task", `You added: ${v}`); save(); viewHome();
      app.querySelector("#qai").focus();
    };
  }
  function swipe(el, fn) {
    if (!el) return;
    let x0 = null;
    el.addEventListener("pointerdown", (e) => (x0 = e.clientX));
    el.addEventListener("pointerup", (e) => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) fn(dx < 0 ? 1 : -1); });
  }

  /* ================= SMART LIST ================= */
  function taskRow(t) {
    const overdue = t.due && t.status !== "done" && new Date(t.due) < new Date();
    return `<div class="check ${t.status === "done" ? "done" : ""}">
      <input type="checkbox" data-done="${t.id}" ${t.status === "done" ? "checked" : ""} aria-label="Mark “${esc(t.title)}” ${t.status === "done" ? "not done" : "done"}">
      <button class="t" data-open="${t.id}" style="background:none;border:0;text-align:left;padding:6px 0"><b>${esc(t.title)}</b>
        <span class="meta">${t.assignee ? `<span class="tag">${esc(nameOf(t.assignee))}</span>` : ""}${t.due ? `<span class="tag ${overdue ? "overdue" : ""}">${overdue ? I("alert") + " Overdue · " : I("clock")}${fmtDate(t.due)}</span>` : ""}${t.priority === "high" ? `<span class="tag high">High priority</span>` : ""}${t.repeat !== "none" ? `<span class="tag">${I("repeat")}${t.repeat}</span>` : ""}</span></button></div>`;
  }
  function bindTasks(root, rerender) {
    root.querySelectorAll("[data-done]").forEach((c) => (c.onchange = () => {
      const t = H().tasks.find((x) => x.id === c.dataset.done), prev = t.status;
      t.status = c.checked ? "done" : "todo";
      if (c.checked) log("task", `You completed: ${t.title}`);
      save(); rerender();
      if (c.checked) toast(`Done: ${t.title}`, () => { t.status = prev; save(); rerender(); });
    }));
    root.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => taskSheet(H().tasks.find((x) => x.id === b.dataset.open), rerender)));
  }
  function taskSheet(t, rerender) {
    const isNew = !t;
    t = t || { id: uid(), title: "", assignee: null, due: null, priority: "normal", category: "Other", room: null, status: "todo", notes: "", repeat: "none", at: now() };
    const due = t.due ? new Date(t.due) : null;
    const dueDate = due ? new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(due) : "";
    const dueTime = due ? new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" }).format(due) : "";
    sheet(`<h3>${isNew ? "New task" : "Task details"}</h3>
      <label class="field"><span>Title</span><input class="input" id="tt" maxlength="120" value="${esc(t.title)}"></label>
      <label class="field"><span>Assign to</span><select class="select" id="ta"><option value="">Anyone</option>${H().members.map((m) => `<option value="${m.id}" ${t.assignee === m.id ? "selected" : ""}>${esc(m.id === "me" ? "Me" : m.name)}</option>`).join("")}</select></label>
      <div class="row"><label class="field"><span>Due date</span><input class="input" type="date" id="td" value="${dueDate}"></label><label class="field"><span>Time</span><input class="input" type="time" id="tm" value="${dueTime}"></label></div>
      <details class="more" ${isNew ? "" : "open"}><summary>More options</summary>
        <div class="field"><span>Priority</span><div class="chips" role="radiogroup">${["low", "normal", "high"].map((p) => `<button type="button" class="chip" role="radio" aria-checked="${t.priority === p}" data-pr="${p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}</div></div>
        <div class="row"><label class="field"><span>Category</span><select class="select" id="tc">${["Cleaning", "Groceries", "Repairs", "Bills", "Errands", "Other"].map((c) => `<option ${t.category === c ? "selected" : ""}>${c}</option>`).join("")}</select></label>
        <label class="field"><span>Room</span><select class="select" id="tr"><option value="">None</option>${ROOM_IDS.map((r) => `<option value="${r}" ${t.room === r ? "selected" : ""}>${ROOM_NAMES[r]}</option>`).join("")}</select></label></div>
        <label class="field"><span>Repeat</span><select class="select" id="tp">${["none", "daily", "weekly", "monthly"].map((r) => `<option value="${r}" ${t.repeat === r ? "selected" : ""}>${r === "none" ? "Doesn't repeat" : r[0].toUpperCase() + r.slice(1)}</option>`).join("")}</select></label>
        <label class="field"><span>Notes</span><textarea class="textarea" id="tn" maxlength="500">${esc(t.notes)}</textarea></label>
      </details>
      <button class="btn btn-primary btn-block" id="ts">${isNew ? "Add task" : "Save changes"}</button>
      ${isNew ? "" : `<div class="row" style="margin-top:8px">${t.category === "Repairs" ? `<button class="btn btn-outline btn-sm" id="tf">${I("wrench").replace("<svg", '<svg width="18" height="18"')} Report as a fix</button>` : ""}${t.category === "Groceries" ? `<button class="btn btn-outline btn-sm" id="tx">${I("wallet").replace("<svg", '<svg width="18" height="18"')} Add as expense</button>` : ""}<button class="btn btn-danger btn-sm" id="tdel">${I("trash").replace("<svg", '<svg width="18" height="18"')} Delete</button></div>`}`,
      (el, close) => {
        let pr = t.priority;
        el.querySelectorAll("[data-pr]").forEach((b) => (b.onclick = () => { pr = b.dataset.pr; el.querySelectorAll("[data-pr]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
        el.querySelector("#ts").onclick = () => {
          const title = el.querySelector("#tt").value.trim();
          if (!title) { el.querySelector("#tt").focus(); return toast("Give the task a title"); }
          const prevAssignee = t.assignee;
          const d = el.querySelector("#td").value, tm = el.querySelector("#tm").value || "18:00";
          Object.assign(t, { title, assignee: el.querySelector("#ta").value || null, due: d ? new Date(`${d}T${tm}:00+05:30`).toISOString() : null, priority: pr, category: el.querySelector("#tc").value, room: el.querySelector("#tr").value || null, repeat: el.querySelector("#tp").value, notes: el.querySelector("#tn").value.trim() });
          if (isNew) { H().tasks.unshift(t); log("task", `You added: ${title}`); }
          else if (t.assignee && t.assignee !== prevAssignee) log("task", `You assigned “${title}” to ${nameOf(t.assignee)}`);
          save(); close(); rerender(); toast(isNew ? "Task added" : "Task saved");
        };
        el.querySelector("#tdel")?.addEventListener("click", () => {
          const i = H().tasks.indexOf(t); H().tasks.splice(i, 1); save(); close(); rerender();
          toast("Task deleted", () => { H().tasks.splice(i, 0, t); save(); rerender(); });
        });
        el.querySelector("#tf")?.addEventListener("click", () => { close(); st.fixDraft = { title: t.title, room: t.room, desc: t.notes }; save(); location.hash = "#/fix/new"; });
        el.querySelector("#tx")?.addEventListener("click", () => { close(); st.expDraft = { desc: t.title, category: "Groceries" }; save(); location.hash = "#/expense/new"; });
      });
  }
  let listView = "all";
  function viewList() {
    const all = H().tasks;
    const views = { all: all.filter((t) => t.status !== "done"), mine: all.filter((t) => t.assignee === "me" && t.status !== "done"), room: all.filter((t) => t.status !== "done"), done: all.filter((t) => t.status === "done") };
    const items = views[listView];
    let body;
    if (listView === "room") {
      const groups = [...ROOM_IDS, null].map((r) => [r, items.filter((t) => t.room === r)]).filter(([, l]) => l.length);
      body = groups.map(([r, l]) => `<div class="month">${r ? ROOM_NAMES[r] : "No room"}</div><div class="card" style="padding:4px 16px">${l.map(taskRow).join("")}</div>`).join("");
    } else body = items.length ? `<div class="card" style="padding:4px 16px">${items.map(taskRow).join("")}</div>` : `<div class="empty">${I("list")}<p>${listView === "done" ? "Nothing completed yet." : listView === "mine" ? "Nothing assigned to you. Nice!" : "No open tasks. Add your first one."}</p></div>`;
    app.innerHTML = shell("home", `${title("Smart List", "#/home")}
      <div class="seg" role="tablist">${[["all", "All"], ["mine", "Mine"], ["room", "By room"], ["done", "Done"]].map(([k, l]) => `<button role="tab" aria-selected="${listView === k}" data-lv="${k}">${l}</button>`).join("")}</div>
      <form class="quick-add" id="qa" style="margin-bottom:14px"><label class="sr-only" for="qai">New task</label><input class="input" id="qai" placeholder="Quick add a task…" maxlength="120" autocomplete="off"><button class="icon-btn" aria-label="Add task">${I("plus")}</button></form>
      ${body}
      <button class="btn btn-outline btn-block" id="detail">${I("plus").replace("<svg", '<svg width="20" height="20"')} New task with details</button>`);
    app.querySelectorAll("[data-lv]").forEach((b) => (b.onclick = () => { listView = b.dataset.lv; viewList(); }));
    bindTasks(app, viewList);
    app.querySelector("#detail").onclick = () => taskSheet(null, viewList);
    app.querySelector("#qa").onsubmit = (e) => {
      e.preventDefault(); const v = app.querySelector("#qai").value.trim(); if (!v) return;
      H().tasks.unshift({ id: uid(), title: v, assignee: listView === "mine" ? "me" : null, due: null, priority: "normal", category: "Other", room: null, status: "todo", notes: "", repeat: "none", at: now() });
      log("task", `You added: ${v}`); save(); viewList(); app.querySelector("#qai").focus();
    };
  }

  /* ================= EXPENSES ================= */
  const CAT_IC = { Groceries: "cart", "Wi-Fi": "wifi", Electricity: "bolt", Rent: "home", Home: "sofa", "Household help": "help2", Food: "cart", Other: "wallet", Settlement: "rupee" };
  function viewExpenses() {
    const h = H(), net = balances(), me = net.me || 0, plan = simplify(net);
    const sorted = [...h.expenses].sort((a, b) => new Date(b.date) - new Date(a.date));
    const months = {};
    sorted.forEach((e) => (months[monthKey(e.date)] ||= []).push(e));
    const myPart = (e) => {
      const share = e.splits.me || 0;
      if (e.paidBy === "me") return `<span class="pos">you lent ${rupees(e.amount - share)}</span>`;
      return share ? `<span class="neg">you owe ${rupees(share)}</span>` : `<span class="muted">not involved</span>`;
    };
    app.innerHTML = shell("home", `${title("Expenses", "#/home")}
      <div class="summary"><div class="lbl">Roommates</div>
        <div class="amt">${me > 0 ? `You are owed ${rupees(me)}` : me < 0 ? `You owe ${rupees(me)}` : "All settled up"}</div><div class="lbl">overall</div>
        <div class="actions"><a class="btn btn-sm btn-light" href="#/settle">Settle up</a><a class="btn btn-sm btn-line" href="#/expense/new">${I("plus").replace("<svg", '<svg width="18" height="18"')} Add expense</a></div></div>
      <section class="card"><div class="card-head"><h3>${I("users")} Balances</h3></div>
        ${others().map((m) => { const b = plan.filter((p) => (p.from === m.id && p.to === "me") || (p.to === m.id && p.from === "me")).reduce((s, p) => s + (p.to === "me" ? p.amount : -p.amount), 0);
          return `<div class="li">${avatar(m.id)}<div class="grow"><b>${esc(m.name)}</b><small>${b > 0 ? "owes you" : b < 0 ? "you owe" : "settled up with you"}</small></div><div class="end ${b > 0 ? "pos" : b < 0 ? "neg" : ""}">${b ? rupees(b) : "—"}</div></div>`; }).join("")}
        ${plan.filter((p) => p.from !== "me" && p.to !== "me").map((p) => `<p class="tiny muted" style="margin:6px 0 0">${esc(nameOf(p.from))} owes ${esc(nameOf(p.to))} ${rupees(p.amount)}</p>`).join("")}
      </section>
      ${h.settlements.length ? `<section class="card"><div class="card-head"><h3>${I("rupee")} Settlements</h3></div>${h.settlements.slice().reverse().map((s) => `<div class="li"><span class="ic">${I("rupee")}</span><div class="grow"><b>${esc(nameOf(s.from))} paid ${esc(nameOf(s.to))}</b><small>${fmtDate(s.date)} · ${esc(s.method)} · recorded manually</small></div><div class="end">${rupees(s.amount)}<small>${s.confirmed ? '<span class="tag ok">Confirmed</span>' : s.to === "me" ? `<button class="link" data-conf="${s.id}">Confirm receipt</button>` : '<span class="tag wait">Awaiting confirmation</span>'}</small></div></div>`).join("")}</section>` : ""}
      ${Object.entries(months).map(([m, list]) => `<div class="month">${m}</div><div class="card" style="padding:4px 16px">${list.map((e) => `<button class="li" data-exp="${e.id}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--color-sand);text-align:left;color:inherit"><span class="ic">${I(CAT_IC[e.category] || "wallet")}</span><div class="grow"><b>${esc(e.desc)}</b><small>${esc(nameOf(e.paidBy))} paid ${rupees(e.amount)} · ${fmtDate(e.date)}</small></div><div class="end">${myPart(e)}</div></button>`).join("")}</div>`).join("") || `<div class="empty">${I("wallet")}<p>Add your first expense.</p></div>`}
      <button class="btn btn-ghost btn-block" id="csv">${I("download").replace("<svg", '<svg width="20" height="20"')} Export as CSV (Splitwise-compatible)</button>`);
    app.querySelectorAll("[data-conf]").forEach((b) => (b.onclick = () => { const s = h.settlements.find((x) => x.id === b.dataset.conf); s.confirmed = true; log("expense", `You confirmed receiving ${rupees(s.amount)} from ${nameOf(s.from)}`); save(); viewExpenses(); }));
    app.querySelectorAll("[data-exp]").forEach((b) => (b.onclick = () => expenseSheet(h.expenses.find((x) => x.id === b.dataset.exp))));
    app.querySelector("#csv").onclick = exportCSV;
  }
  function expenseSheet(e) {
    const canEdit = e.by === "me" || member("me").role === "admin";
    sheet(`<h3>${esc(e.desc)}</h3>
      <dl class="dl"><dt>Amount</dt><dd>${rupees(e.amount)}</dd><dt>Paid by</dt><dd>${esc(nameOf(e.paidBy))}</dd><dt>Date</dt><dd>${fmtDate(e.date)}</dd><dt>Category</dt><dd>${esc(e.category)}</dd>
      ${Object.entries(e.splits).map(([k, v]) => `<dt>${esc(nameOf(k))}'s share</dt><dd>${rupees(v)}</dd>`).join("")}</dl>
      ${e.notes ? `<p class="small">${esc(e.notes)}</p>` : ""}
      ${canEdit ? `<button class="btn btn-danger btn-block" style="margin-top:16px" id="del">${I("trash").replace("<svg", '<svg width="18" height="18"')} Delete expense</button>` : `<p class="tiny muted" style="margin-top:12px">Only the person who added this, or a household admin, can change it.</p>`}`,
      (el, close) => el.querySelector("#del")?.addEventListener("click", () => {
        close();
        confirmDialog("Delete this expense?", `${e.desc} · ${rupees(e.amount)} will be removed from everyone's balances.`, "Delete", () => {
          const i = H().expenses.indexOf(e); H().expenses.splice(i, 1); log("expense", `You deleted ${e.desc}`); save(); viewExpenses();
          toast("Expense deleted", () => { H().expenses.splice(i, 0, e); save(); viewExpenses(); });
        }, true);
      }));
  }
  function exportCSV() {
    const rows = [["Date", "Description", "Category", "Cost", "Currency", ...H().members.map((m) => (m.id === "me" ? st.me.name || "Me" : m.name))]];
    H().expenses.forEach((e) => rows.push([new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(e.date)), e.desc, e.category, (e.amount / 100).toFixed(2), "INR",
      ...H().members.map((m) => (((e.paidBy === m.id ? e.amount : 0) - (e.splits[m.id] || 0)) / 100).toFixed(2))]));
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = `kosht-${H().flat}-expenses.csv`; a.click();
    toast("CSV downloaded");
  }
  function viewExpenseNew() {
    const d = st.expDraft || {}; delete st.expDraft;
    const ms = H().members;
    let type = "equal", included = new Set(ms.map((m) => m.id));
    app.innerHTML = shell("home", `${title("Add expense", "#/expenses")}
      <form id="f" novalidate>
        <label class="field" id="fd"><span>Description</span><input class="input" name="desc" maxlength="80" value="${esc(d.desc || "")}" placeholder="e.g. Groceries"><div class="err">Add a short description.</div></label>
        <label class="field" id="fa"><span>Amount (₹)</span><input class="input" name="amount" inputmode="decimal" placeholder="0" value="${d.amount ? d.amount / 100 : ""}"><div class="err">Enter an amount between ₹1 and ₹10,00,000.</div></label>
        <div class="row"><label class="field"><span>Date</span><input class="input" type="date" name="date" value="${todayISO()}" max="${todayISO()}"></label>
          <label class="field"><span>Category</span><select class="select" name="cat">${["Groceries", "Rent", "Electricity", "Wi-Fi", "Home", "Food", "Household help", "Other"].map((c) => `<option ${d.category === c ? "selected" : ""}>${c}</option>`).join("")}</select></label></div>
        <label class="field"><span>Paid by</span><select class="select" name="paid">${ms.map((m) => `<option value="${m.id}">${esc(m.id === "me" ? "Me" : m.name)}</option>`).join("")}</select></label>
        <div class="field"><span>Split</span><div class="seg" role="tablist">${[["equal", "Equal"], ["exact", "Exact"], ["pct", "%"], ["shares", "Shares"]].map(([k, l]) => `<button type="button" role="tab" aria-selected="${k === "equal"}" data-st="${k}">${l}</button>`).join("")}</div>
          <div class="card" style="padding:8px 14px" id="splits"></div><div class="remaining" id="rem" aria-live="polite"></div></div>
        <label class="field"><span>Notes <em>(optional)</em></span><textarea class="textarea" name="notes" maxlength="300" style="min-height:70px"></textarea></label>
        <button class="btn btn-primary btn-block">Add expense</button>
      </form>`);
    const f = app.querySelector("#f"), box = app.querySelector("#splits"), rem = app.querySelector("#rem");
    const vals = {};
    const total = () => { const p = toPaise(f.amount.value); return isFinite(p) ? p : 0; };
    function compute() {
      const T = total(), ids = ms.map((m) => m.id).filter((id) => included.has(id)), out = {};
      if (!ids.length || T <= 0) return { out, left: T, ok: false };
      if (type === "equal") {
        const base = Math.floor(T / ids.length); let left = T - base * ids.length;
        ids.forEach((id) => (out[id] = base));
        const payer = ids.includes(f.paid.value) ? f.paid.value : ids[0]; out[payer] += left; // leftover paise go to the payer
        return { out, left: 0, ok: true };
      }
      if (type === "exact") { let s = 0; ids.forEach((id) => { out[id] = toPaise(vals[id] || 0) || 0; s += out[id]; }); return { out, left: T - s, ok: T - s === 0 }; }
      if (type === "pct") { let sp = 0; ids.forEach((id) => (sp += parseFloat(vals[id] || 0) || 0)); let s = 0; ids.forEach((id) => { out[id] = Math.floor((T * (parseFloat(vals[id] || 0) || 0)) / 100); s += out[id]; }); if (Math.abs(sp - 100) < 0.001) { out[ids[0]] += T - s; return { out, left: 0, ok: true, pct: sp }; } return { out, left: null, ok: false, pct: sp }; }
      let sh = 0; ids.forEach((id) => (sh += parseFloat(vals[id] || 0) || 0)); if (sh <= 0) return { out, left: null, ok: false, shares: 0 };
      let s = 0; ids.forEach((id) => { out[id] = Math.floor((T * (parseFloat(vals[id] || 0) || 0)) / sh); s += out[id]; }); out[ids[0]] += T - s; return { out, left: 0, ok: true };
    }
    function drawSplits() {
      box.innerHTML = ms.map((m) => `<div class="split-row"><label><input type="checkbox" data-inc="${m.id}" ${included.has(m.id) ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--color-teal)">${avatar(m.id)}<span>${esc(m.id === "me" ? "Me" : m.name)}</span></label>
        ${type === "equal" ? `<span class="small muted" data-show="${m.id}"></span>` : `<input class="input" inputmode="decimal" data-val="${m.id}" value="${esc(vals[m.id] || "")}" placeholder="${type === "exact" ? "₹0" : type === "pct" ? "0%" : "1"}" ${included.has(m.id) ? "" : "disabled"} aria-label="${esc(m.name)} ${type}">`}</div>`).join("");
      box.querySelectorAll("[data-inc]").forEach((c) => (c.onchange = () => { c.checked ? included.add(c.dataset.inc) : included.delete(c.dataset.inc); drawSplits(); }));
      box.querySelectorAll("[data-val]").forEach((i) => (i.oninput = () => { vals[i.dataset.val] = i.value; status(); }));
      status();
    }
    function status() {
      const r = compute();
      box.querySelectorAll("[data-show]").forEach((s) => (s.textContent = r.out[s.dataset.show] != null ? rupees(r.out[s.dataset.show]) : "—"));
      let msg, cls;
      if (!included.size) { msg = "Pick at least one person to split with"; cls = "bad"; }
      else if (total() <= 0) { msg = "Enter an amount to see the split"; cls = ""; }
      else if (type === "pct") { msg = r.ok ? "Adds up to 100% ✓" : `${(100 - (r.pct || 0)).toFixed(1)}% left to assign`; cls = r.ok ? "good" : "bad"; }
      else if (type === "shares") { msg = r.ok ? "Split by shares ✓" : "Add at least one share"; cls = r.ok ? "good" : "bad"; }
      else if (type === "exact") { msg = r.ok ? "Adds up to the total ✓" : r.left > 0 ? `${rupees(r.left)} left to assign` : `${rupees(r.left)} over the total`; cls = r.ok ? "good" : "bad"; }
      else { msg = `Split equally between ${included.size}`; cls = "good"; }
      rem.textContent = msg; rem.className = "remaining " + cls;
    }
    app.querySelectorAll("[data-st]").forEach((b) => (b.onclick = () => { type = b.dataset.st; app.querySelectorAll("[data-st]").forEach((x) => x.setAttribute("aria-selected", x === b)); Object.keys(vals).forEach((k) => delete vals[k]); drawSplits(); }));
    f.amount.oninput = status; f.paid.onchange = status;
    f.desc.onblur = () => app.querySelector("#fd").classList.toggle("invalid", !f.desc.value.trim());
    f.amount.onblur = () => { const t = total(); app.querySelector("#fa").classList.toggle("invalid", !(t >= 100 && t <= 1e8)); };
    drawSplits();
    f.onsubmit = (ev) => {
      ev.preventDefault();
      const t = total(), descOk = !!f.desc.value.trim(), amtOk = t >= 100 && t <= 1e8;
      app.querySelector("#fd").classList.toggle("invalid", !descOk); app.querySelector("#fa").classList.toggle("invalid", !amtOk);
      if (!descOk) return f.desc.focus(); if (!amtOk) return f.amount.focus();
      const r = compute(); if (!r.ok) { rem.scrollIntoView({ block: "center" }); return toast("The split doesn't add up yet"); }
      const e = { id: uid(), desc: f.desc.value.trim(), amount: t, date: new Date(f.date.value + "T12:00:00+05:30").toISOString(), category: f.cat.value, paidBy: f.paid.value, splits: r.out, by: "me", notes: f.notes.value.trim() };
      H().expenses.push(e); log("expense", `You added ${e.desc} · ${rupees(t)}`); save();
      location.hash = "#/expenses"; toast("Expense added");
    };
  }
  function viewSettle() {
    const plan = simplify(balances()), iOwe = plan.filter((p) => p.from === "me");
    const first = iOwe[0];
    app.innerHTML = shell("home", `${title("Settle up", "#/expenses")}
      <div class="banner">${I("info")}<span>Kosht doesn't process or verify payments. Pay however you like, then record it here.</span></div>
      ${iOwe.length ? `<div class="card">${iOwe.map((p) => `<div class="li">${avatar(p.to)}<div class="grow"><b>You owe ${esc(nameOf(p.to))}</b></div><div class="end neg">${rupees(p.amount)}</div></div>`).join("")}</div>` : `<div class="card empty small">You don't owe anyone right now 🎉</div>`}
      <form id="f">
        <div class="row"><label class="field"><span>From</span><select class="select" name="from">${H().members.map((m) => `<option value="${m.id}">${esc(m.id === "me" ? "Me" : m.name)}</option>`).join("")}</select></label>
          <label class="field"><span>To</span><select class="select" name="to">${H().members.map((m) => `<option value="${m.id}" ${first && first.to === m.id ? "selected" : ""}>${esc(m.id === "me" ? "Me" : m.name)}</option>`).join("")}</select></label></div>
        <label class="field"><span>Amount (₹)</span><input class="input" name="amount" inputmode="decimal" value="${first ? first.amount / 100 : ""}"></label>
        <div class="field"><span>How was it paid?</span><div class="chips" role="radiogroup">${["Cash", "UPI app", "Bank transfer", "Other"].map((m, k) => `<button type="button" class="chip" role="radio" aria-checked="${k === 1}" data-m="${m}">${m}</button>`).join("")}</div></div>
        <label class="field"><span>Note <em>(optional)</em></span><input class="input" name="note" maxlength="100"></label>
        <button type="button" class="btn btn-outline btn-block" id="upi" style="margin-bottom:10px">Pay with a UPI app</button>
        <button class="btn btn-primary btn-block">Record settlement</button>
      </form>`);
    const f = app.querySelector("#f");
    let method = "UPI app";
    app.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { method = b.dataset.m; app.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
    const record = () => {
      const amt = toPaise(f.amount.value);
      if (f.from.value === f.to.value) return toast("Pick two different people");
      if (!(amt > 0)) return toast("Enter an amount");
      H().settlements.push({ id: uid(), from: f.from.value, to: f.to.value, amount: amt, date: now(), method, note: f.note.value.trim(), confirmed: false });
      log("expense", `${nameOf(f.from.value)} recorded paying ${nameOf(f.to.value)} ${rupees(amt)} (${method})`);
      save(); location.hash = "#/expenses"; toast("Settlement recorded — awaiting confirmation");
    };
    f.onsubmit = (e) => { e.preventDefault(); record(); };
    app.querySelector("#upi").onclick = () => {
      const to = member(f.to.value), amt = toPaise(f.amount.value);
      if (f.from.value !== "me") return toast("Only the person paying can open their UPI app");
      if (!to.upi) return toast(`${to.name} hasn't added a UPI ID yet`);
      const url = `upi://pay?pa=${encodeURIComponent(to.upi)}&pn=${encodeURIComponent(to.name)}&am=${(amt / 100).toFixed(2)}&cu=INR&tn=${encodeURIComponent("Kosht " + H().flat)}`;
      sheet(`<h3>Pay ${esc(to.name)} with a UPI app</h3><p class="small muted">This opens your UPI app with the amount filled in. Kosht doesn't process or verify payments.</p>
        <div class="card" style="display:flex;align-items:center;gap:10px"><div style="flex:1"><div class="tiny muted">UPI ID</div><b>${esc(to.upi)}</b></div><button class="btn btn-outline btn-sm" id="cpu">Copy</button></div>
        <a class="btn btn-primary btn-block" href="${url}" id="open">Open UPI app · ${rupees(amt || 0)}</a>
        <button class="btn btn-ghost btn-block" id="done" style="margin-top:8px">I've completed the payment</button>`, (el, close) => {
        el.querySelector("#cpu").onclick = async () => { try { await navigator.clipboard.writeText(to.upi); toast("UPI ID copied"); } catch { toast(to.upi); } };
        el.querySelector("#done").onclick = () => { close(); confirmDialog("Did you complete the payment?", `We'll record that you paid ${to.name} ${rupees(amt || 0)} by UPI app. ${to.name} can then confirm it.`, "Yes, record it", () => { method = "UPI app"; record(); }); };
      });
    };
  }

  /* ================= VIBE CHECK ================= */
  let moodIdx = 0;
  function viewVibeCheck() {
    const m = A.MOODS[moodIdx], h = H();
    const recent = h.moods.slice(0, 3);
    const lowStreak = recent.length === 3 && recent.every((e) => !e.shareMood && ["angry", "ugh", "cloudy"].includes(e.mood));
    app.innerHTML = shell("home", `<div class="page-title"><a class="icon-btn" href="#/home" aria-label="Back">${I("left")}</a><h2 style="flex:1">Vibe Check</h2><a class="icon-btn" href="#/vibes" aria-label="Your vibe history" style="color:var(--color-teal-strong)">${I("history")}</a></div>
      ${lowStreak ? `<div class="banner">${I("sparkle")}<span>Rough few days? Be kind to yourself — a walk, some water or a chat with someone you trust can help. Only you can see this.</span></div>` : ""}
      <div class="mood-stage"><button class="icon-btn" data-d="-1" aria-label="Previous mood">${I("left")}</button>
        <div class="face" id="face" role="img" aria-label="${m.name}">${m.svg()}</div>
        <button class="icon-btn" data-d="1" aria-label="Next mood">${I("right")}</button></div>
      <div class="mood-name" aria-live="polite">${m.name}</div>
      <div class="dots" role="tablist" aria-label="Moods">${A.MOODS.map((x, k) => `<i class="${k === moodIdx ? "on" : ""}" title="${x.name}"></i>`).join("")}</div>
      <div class="note-box"><label class="sr-only" for="note">Note</label><textarea id="note" maxlength="280" placeholder="Want to add a note? (optional)"></textarea><div class="counter" id="cnt">0 / 280</div></div>
      <fieldset style="border:0;padding:0;margin:0 0 10px"><legend class="small" style="font-weight:600;color:var(--color-teal-strong);margin-bottom:6px">Share my vibe with</legend>
        <label class="radio-card"><input type="radio" name="sh" value="me" ${st.moodDefault !== "house" ? "checked" : ""}><span><b>Only me</b><small>Default. Nobody else sees this entry.</small></span></label>
        <label class="radio-card"><input type="radio" name="sh" value="house" ${st.moodDefault === "house" ? "checked" : ""}><span><b>My household</b><small>Flatmates see your mood on your avatar for 24 hours. Not your note.</small></span></label>
        <label class="check" id="noteShare" style="border:0;${st.moodDefault === "house" ? "" : "display:none"}"><input type="checkbox" id="sn"><span class="t small">Also share my note</span></label>
      </fieldset>
      <button class="btn btn-primary btn-block" id="save">${I("check").replace("<svg", '<svg width="20" height="20"')} Save my vibe</button>
      <p class="tiny muted" style="text-align:center">Vibe Check is a personal journal, not a health tool.</p>`);
    const go = (d) => { moodIdx = (moodIdx + d + A.MOODS.length) % A.MOODS.length; const n = app.querySelector("#note").value, sh = app.querySelector("[name=sh]:checked").value; viewVibeCheck(); app.querySelector("#note").value = n; app.querySelector(`[name=sh][value=${sh}]`).checked = true; app.querySelector("#noteShare").style.display = sh === "house" ? "" : "none"; app.querySelector("#cnt").textContent = `${n.length} / 280`; app.querySelector("#face").classList.add("pop"); };
    app.querySelectorAll("[data-d]").forEach((b) => (b.onclick = () => go(+b.dataset.d)));
    swipe(app.querySelector("#face"), go);
    const note = app.querySelector("#note");
    note.oninput = () => (app.querySelector("#cnt").textContent = `${note.value.length} / 280`);
    app.querySelectorAll("[name=sh]").forEach((r) => (r.onchange = () => (app.querySelector("#noteShare").style.display = r.value === "house" && r.checked ? "" : "none")));
    app.querySelector("#save").onclick = () => {
      const share = app.querySelector("[name=sh]:checked").value === "house";
      h.moods.unshift({ id: uid(), mood: m.id, note: note.value.trim(), shareMood: share, shareNote: share && app.querySelector("#sn").checked, at: now() });
      save(); toast(share ? `Saved — shared “${m.name}” with your household` : "Saved — only you can see this");
      location.hash = "#/home";
    };
  }
  function viewVibes() {
    const h = H();
    const days = [...Array(28)].map((_, k) => { const d = new Date(); d.setDate(d.getDate() - (27 - k)); return d; });
    const byDay = (d) => h.moods.find((e) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(e.at)) === new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(d));
    app.innerHTML = shell("home", `${title("Your vibes", "#/vibecheck")}
      <div class="banner">${I("lock")}<span>Only you can see this history. Admins and support can't read your notes.</span></div>
      <section class="card"><div class="card-head"><h3>${I("calendar")} Last 4 weeks</h3></div>
        <div class="cal">${["M", "T", "W", "T", "F", "S", "S"].map((x) => `<div class="h">${x}</div>`).join("")}${[...Array((days[0].getDay() + 6) % 7)].map(() => "<div></div>").join("")}
        ${days.map((d) => { const e = byDay(d); return `<div class="d" title="${fmtDate(d.toISOString())}${e ? " · " + A.MOODS.find((m) => m.id === e.mood).name : ""}">${e ? A.MOODS.find((m) => m.id === e.mood).svg() : `<span class="muted">${d.getDate()}</span>`}</div>`; }).join("")}</div></section>
      <section class="card"><div class="card-head"><h3>${I("history")} Entries</h3>${h.moods.length ? '<button class="link" id="delall">Delete all</button>' : ""}</div>
        ${h.moods.length ? h.moods.map((e) => { const md = A.MOODS.find((m) => m.id === e.mood); return `<div class="li"><span class="ic" style="background:none">${md.svg()}</span><div class="grow"><b>${md.name}</b><small>${fmtWhen(e.at)}${e.note ? " · " + esc(e.note) : ""}</small><br>
          <label class="small" style="display:inline-flex;gap:6px;align-items:center;margin-top:4px"><input type="checkbox" data-share="${e.id}" ${e.shareMood ? "checked" : ""} style="accent-color:var(--color-teal)"> Shared with household</label></div>
          <button class="icon-btn" data-del="${e.id}" aria-label="Delete entry">${I("trash")}</button></div>`; }).join("") : `<div class="empty small">No entries yet. Your check-ins will show up here.</div>`}</section>`);
    app.querySelectorAll("[data-share]").forEach((c) => (c.onchange = () => { const e = h.moods.find((x) => x.id === c.dataset.share); e.shareMood = c.checked; if (!c.checked) e.shareNote = false; save(); toast(c.checked ? "Now shared with your household" : "Now private — removed from your avatar"); }));
    app.querySelectorAll("[data-del]").forEach((b) => (b.onclick = () => { const i = h.moods.findIndex((x) => x.id === b.dataset.del), e = h.moods[i]; h.moods.splice(i, 1); save(); viewVibes(); toast("Entry deleted", () => { h.moods.splice(i, 0, e); save(); viewVibes(); }); }));
    app.querySelector("#delall")?.addEventListener("click", () => confirmDialog("Delete all vibe entries?", "This removes every check-in and note. It can't be undone.", "Delete all", () => { h.moods = []; save(); viewVibes(); }, true));
  }

  /* ================= ALERTS ================= */
  let feedFilter = "all";
  const FEED_IC = { guest: "guest", fix: "wrench", help: "help2", task: "list", expense: "wallet", member: "users", announce: "megaphone" };
  function viewAlerts() {
    const h = H();
    const filt = h.activity.filter((a) => feedFilter === "all" || a.type === feedFilter);
    const toConfirm = h.fixes.filter((f) => f.status === "resolved");
    const guests = h.alerts.filter((a) => a.type === "guest" && !a.cancelled && a.data.date >= todayISO());
    app.innerHTML = shell("alerts", `${title("Alerts & Activity")}
      <a class="btn btn-primary btn-block" href="#/alert/new" style="margin-bottom:14px">${I("plus").replace("<svg", '<svg width="20" height="20"')} Create alert</a>
      ${toConfirm.length ? `<a class="banner warn" href="#/alert/fix" style="text-decoration:none">${I("wrench")}<span><b>${toConfirm.length} fix${toConfirm.length > 1 ? "es" : ""} waiting for your confirmation.</b> Tap to check.</span></a>` : ""}
      ${guests.map((g) => `<section class="card"><div class="card-head"><h3>${I("guest")} Guest: ${esc(g.data.name)}</h3><span class="tag">${esc(g.data.rel)}</span></div>
        <p class="small" style="margin:0">${fmtDate(g.data.date + "T00:00:00+05:30")} · ${fmtTime(g.data.date + "T" + g.data.time + ":00+05:30")}${g.data.overnight ? ` · staying ${g.data.nights} night${g.data.nights > 1 ? "s" : ""}` : ""} · added by ${esc(nameOf(g.by))}</p>
        ${g.data.notes ? `<p class="small muted" style="margin:4px 0 0">${esc(g.data.notes)}</p>` : ""}
        <div class="row" style="margin-top:10px"><button class="btn btn-sm ${g.reactions.me === "ok" ? "btn-teal" : "btn-outline"}" data-ok="${g.id}">👍 OK</button><button class="btn btn-sm btn-outline" data-talk="${g.id}">💬 Let's talk</button>${g.by === "me" ? `<button class="btn btn-sm btn-danger" data-cancel="${g.id}">Cancel</button>` : ""}</div></section>`).join("")}
      <div class="hscroll" role="tablist" aria-label="Filter activity">${[["all", "All"], ["guest", "Guests"], ["fix", "Fix & Flow"], ["help", "Household help"], ["task", "Tasks"], ["expense", "Expenses"]].map(([k, l]) => `<button class="chip" role="tab" aria-pressed="${feedFilter === k}" data-ff="${k}">${l}</button>`).join("")}</div>
      <section class="card" style="padding:4px 16px">${filt.length ? filt.map((a) => `<div class="feed-item ${a.read ? "" : "unread"}"><span class="ic">${I(FEED_IC[a.type] || "bell")}</span><div><b style="font-weight:600;font-size:15px">${esc(a.text)}</b><br><time>${fmtWhen(a.at)}</time></div></div>`).join("") : `<div class="empty small">Nothing here yet.</div>`}</section>
      <a class="btn btn-ghost btn-block" href="#/alert/fix">${I("wrench").replace("<svg", '<svg width="20" height="20"')} Open Fix & Flow</a>`);
    app.querySelectorAll("[data-ff]").forEach((b) => (b.onclick = () => { feedFilter = b.dataset.ff; viewAlerts(); }));
    app.querySelectorAll("[data-ok]").forEach((b) => (b.onclick = () => { const g = h.alerts.find((x) => x.id === b.dataset.ok); g.reactions.me = g.reactions.me === "ok" ? null : "ok"; save(); viewAlerts(); }));
    app.querySelectorAll("[data-talk]").forEach((b) => (b.onclick = () => { const g = h.alerts.find((x) => x.id === b.dataset.talk); st.chatQuote = `Guest alert: ${g.data.name}, ${fmtDate(g.data.date + "T00:00:00+05:30")} at ${fmtTime(g.data.date + "T" + g.data.time + ":00+05:30")}`; save(); location.hash = "#/chat/group"; }));
    app.querySelectorAll("[data-cancel]").forEach((b) => (b.onclick = () => confirmDialog("Cancel this guest alert?", "Your flatmates will be told it's cancelled.", "Cancel alert", () => { const g = h.alerts.find((x) => x.id === b.dataset.cancel); g.cancelled = true; log("guest", `You cancelled the guest alert for ${g.data.name}`); save(); viewAlerts(); }, true)));
    // opening the feed marks it read
    setTimeout(() => { if (h.activity.some((a) => !a.read)) { h.activity.forEach((a) => (a.read = true)); save(); } }, 1500);
  }
  function viewAlertNew() {
    let sel = null;
    const tiles = [["guest", "guest", "Guest Alert"], ["fix", "wrench", "Fix & Flow"], ["help", "help2", "Household Help"]];
    const draw = () => {
      app.innerHTML = shell("alerts", `${title("Create alert", "#/alerts")}<p class="muted" style="margin:0">What would you like to tell your household?</p>
        <div class="alert-tiles" role="radiogroup">${tiles.map(([k, ic, l]) => `<button class="alert-tile" role="radio" aria-checked="${sel === k}" data-t="${k}">${I(ic)}${l}</button>`).join("")}</div>
        <button class="btn btn-primary btn-block" id="go" ${sel ? "" : "disabled"}>Proceed ${I("arrow").replace("<svg", '<svg width="20" height="20"')}</button>`);
      app.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { sel = b.dataset.t; draw(); app.querySelector(`[data-t=${sel}]`).focus(); }));
      app.querySelector("#go").onclick = () => (location.hash = sel === "fix" ? "#/fix/new" : `#/alert/${sel}`);
    };
    draw();
  }
  function viewGuest() {
    const rels = ["Friend", "Family", "Partner", "Colleague", "Other"];
    let rel = "Friend", overnight = false;
    app.innerHTML = shell("alerts", `${title(`${I("guest").replace("<svg", '<svg width="24" height="24"')} Guest Alert`, "#/alert/new")}
      <form id="f" novalidate>
        <label class="field" id="fn"><span>Name</span><input class="input" name="name" maxlength="40" autocomplete="off"><div class="err">Who's coming over?</div></label>
        <div class="field"><span>Relationship</span><div class="chips" role="radiogroup">${rels.map((r) => `<button type="button" class="chip" role="radio" aria-checked="${r === rel}" data-r="${r}">${r}</button>`).join("")}</div></div>
        <div class="row"><label class="field"><span>Date</span><input class="input" type="date" name="date" value="${todayISO()}" min="${todayISO()}"></label><label class="field"><span>Time</span><input class="input" type="time" name="time" value="19:00"></label></div>
        <label class="check" style="border:0"><input type="checkbox" id="ov"><span class="t">Staying overnight?</span></label>
        <label class="field" id="nights" style="display:none"><span>Number of nights</span><input class="input" type="number" name="nights" min="1" max="14" value="1"></label>
        <label class="field"><span>Notes <em>(optional)</em></span><textarea class="textarea" name="notes" maxlength="200" style="min-height:70px"></textarea></label>
        <button class="btn btn-primary btn-block">Create</button></form>`);
    const f = app.querySelector("#f");
    app.querySelectorAll("[data-r]").forEach((b) => (b.onclick = () => { rel = b.dataset.r; app.querySelectorAll("[data-r]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
    app.querySelector("#ov").onchange = (e) => { overnight = e.target.checked; app.querySelector("#nights").style.display = overnight ? "" : "none"; };
    f.name.onblur = () => app.querySelector("#fn").classList.toggle("invalid", !f.name.value.trim());
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!f.name.value.trim()) { app.querySelector("#fn").classList.add("invalid"); return f.name.focus(); }
      const data = { name: f.name.value.trim(), rel, date: f.date.value || todayISO(), time: f.time.value || "19:00", overnight, nights: overnight ? Math.max(1, +f.nights.value || 1) : 0, notes: f.notes.value.trim() };
      H().alerts.unshift({ id: uid(), type: "guest", by: "me", at: now(), data, reactions: {} });
      log("guest", `You added a guest alert: ${data.name}, ${fmtDate(data.date + "T00:00:00+05:30")} at ${fmtTime(data.date + "T" + data.time + ":00+05:30")}`);
      save(); location.hash = "#/alerts"; toast("Guest alert sent to your household");
    };
  }
  const FIX_LABEL = { submitted: "Submitted", acknowledged: "Acknowledged", in_progress: "In progress", resolved: "Resolved — needs your confirmation", closed: "Closed", reopened: "Reopened", cancelled: "Cancelled" };
  function viewFix() {
    const h = H(), pending = h.fixes.filter((f) => f.status === "resolved"), open = h.fixes.filter((f) => !["resolved", "closed", "cancelled"].includes(f.status)), done = h.fixes.filter((f) => f.status === "closed");
    app.innerHTML = shell("alerts", `${title(`${I("wrench").replace("<svg", '<svg width="24" height="24"')} Fix & Flow`, "#/alerts")}
      <p class="small muted" style="margin:-6px 0 14px">Kosht helps you report and track issues. Repairs are carried out by the responsible party.</p>
      <a class="btn btn-primary btn-block" href="#/fix/new" style="margin-bottom:14px">${I("plus").replace("<svg", '<svg width="20" height="20"')} Report an issue</a>
      ${pending.length ? `<section class="card"><div class="card-head"><h3>Select Resolved Issue</h3></div><p class="small muted" style="margin:0 0 6px">These were marked fixed. Tick the ones that really are.</p>
        ${pending.map((f) => `<label class="check"><input type="checkbox" data-pick="${f.id}"><span class="t"><b>${esc(f.title)}</b><span class="meta"><span class="tag">${esc(f.responsible)}</span><span class="tag">${ROOM_NAMES[f.room] || "—"}</span></span></span></label>`).join("")}
        <div class="row" style="margin-top:10px"><button class="btn btn-sm btn-outline" id="still">Still an issue</button><button class="btn btn-sm btn-primary" id="conf">Confirm resolved</button></div></section>` : ""}
      <section class="card"><div class="card-head"><h3>Open requests</h3></div>${open.length ? open.map(fixRow).join("") : `<div class="empty small">No open issues 🎉</div>`}</section>
      ${done.length ? `<section class="card"><div class="card-head"><h3>Closed</h3></div>${done.map(fixRow).join("")}</section>` : ""}`);
    const picked = () => [...app.querySelectorAll("[data-pick]:checked")].map((c) => h.fixes.find((f) => f.id === c.dataset.pick));
    app.querySelector("#conf")?.addEventListener("click", () => { const p = picked(); if (!p.length) return toast("Tick at least one issue"); p.forEach((f) => { f.status = "closed"; f.history.push(["closed", now(), "me"]); log("fix", `You confirmed fixed: ${f.title}`); }); save(); viewFix(); toast(`${p.length} issue${p.length > 1 ? "s" : ""} closed`); });
    app.querySelector("#still")?.addEventListener("click", () => { const p = picked(); if (!p.length) return toast("Tick at least one issue"); p.forEach((f) => { f.status = "reopened"; f.history.push(["reopened", now(), "me"]); log("fix", `You reopened: ${f.title}`); }); save(); viewFix(); toast("Reopened — the responsible party will be told"); });
    app.querySelectorAll("[data-fix]").forEach((b) => (b.onclick = () => fixSheet(h.fixes.find((f) => f.id === b.dataset.fix))));
  }
  const fixRow = (f) => `<button class="li" data-fix="${f.id}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--color-sand);text-align:left;color:inherit"><span class="ic">${I("wrench")}</span><div class="grow"><b>${esc(f.title)}</b><small>${esc(f.category)} · ${ROOM_NAMES[f.room] || "No room"} · ${esc(f.responsible)}</small></div><span class="tag ${f.status === "closed" ? "ok" : f.urgency === "urgent" ? "overdue" : "wait"}">${FIX_LABEL[f.status].split(" —")[0]}</span></button>`;
  function fixSheet(f) {
    const next = { submitted: "acknowledged", reopened: "in_progress", acknowledged: "in_progress", in_progress: "resolved" }[f.status];
    sheet(`<h3>${esc(f.title)}</h3><p class="small" style="margin:0 0 8px">${esc(f.desc || "No description")}</p>
      <dl class="dl"><dt>Status</dt><dd>${FIX_LABEL[f.status]}</dd><dt>Responsible</dt><dd>${esc(f.responsible)}</dd><dt>Urgency</dt><dd>${esc(f.urgency)}</dd><dt>Room</dt><dd>${ROOM_NAMES[f.room] || "—"}</dd></dl>
      <ul class="timeline-s">${f.history.map(([s, at, by]) => `<li><b>${FIX_LABEL[s].split(" —")[0]}</b> · ${fmtWhen(at)} · ${esc(by === "me" ? "You" : H().members.some((m) => m.id === by) ? nameOf(by) : by)}</li>`).join("")}</ul>
      ${next ? `<button class="btn btn-outline btn-block" id="adv" style="margin-top:12px">${f.responsible === "Household" ? "Mark as" : "Demo: simulate update to"} “${FIX_LABEL[next].split(" —")[0]}”</button>` : ""}
      ${!["closed", "cancelled"].includes(f.status) && f.by === "me" ? `<button class="btn btn-danger btn-block" id="cx" style="margin-top:8px">Cancel request</button>` : ""}`,
      (el, close) => {
        el.querySelector("#adv")?.addEventListener("click", () => { f.status = next; f.history.push([next, now(), f.responsible === "Household" ? "me" : f.responsible]); log("fix", `${f.title}: ${FIX_LABEL[next]}`); save(); close(); viewFix(); });
        el.querySelector("#cx")?.addEventListener("click", () => { f.status = "cancelled"; f.history.push(["cancelled", now(), "me"]); save(); close(); viewFix(); });
      });
  }
  function viewFixNew() {
    const d = st.fixDraft || {}; delete st.fixDraft;
    let urgency = "normal";
    app.innerHTML = shell("alerts", `${title("Report an issue", "#/alert/fix")}
      <form id="f" novalidate>
        <label class="field" id="ft"><span>What's wrong?</span><input class="input" name="title" maxlength="80" value="${esc(d.title || "")}" placeholder="e.g. Bathroom flush keeps running"><div class="err">Give the issue a short title.</div></label>
        <div class="row"><label class="field"><span>Category</span><select class="select" name="cat">${["Plumbing", "Electrical", "Appliance", "Furniture", "Internet", "Pest", "Cleaning", "Other"].map((c) => `<option>${c}</option>`).join("")}</select></label>
          <label class="field"><span>Room</span><select class="select" name="room">${ROOM_IDS.map((r) => `<option value="${r}" ${d.room === r ? "selected" : ""}>${ROOM_NAMES[r]}</option>`).join("")}</select></label></div>
        <div class="field"><span>Urgency</span><div class="chips" role="radiogroup">${["low", "normal", "urgent"].map((u) => `<button type="button" class="chip" role="radio" aria-checked="${u === urgency}" data-u="${u}">${u[0].toUpperCase() + u.slice(1)}</button>`).join("")}</div></div>
        <div class="banner danger" id="emerg" style="display:none">${I("alert")}<span>For emergencies like a gas leak or fire, call emergency services first: <a href="tel:112"><b>112</b></a></span></div>
        <label class="field"><span>Who should fix it?</span><select class="select" name="resp">${["Household", "Owner", "Property manager", "Broker", "Authorised partner"].map((r) => `<option>${r}</option>`).join("")}</select></label>
        <p class="tiny muted" style="margin:-8px 0 14px" id="resphint">No property partner is linked yet, so this stays within your household.</p>
        <label class="field"><span>Details <em>(optional)</em></span><textarea class="textarea" name="desc" maxlength="500">${esc(d.desc || "")}</textarea></label>
        <button class="btn btn-primary btn-block">Submit</button></form>`);
    const f = app.querySelector("#f");
    app.querySelectorAll("[data-u]").forEach((b) => (b.onclick = () => { urgency = b.dataset.u; app.querySelectorAll("[data-u]").forEach((x) => x.setAttribute("aria-checked", x === b)); app.querySelector("#emerg").style.display = urgency === "urgent" ? "" : "none"; }));
    f.resp.onchange = () => (app.querySelector("#resphint").textContent = f.resp.value === "Household" ? "You'll fix this yourselves and update the status here." : `Demo: ${f.resp.value} isn't connected to Kosht yet, so you'll update the status for them.`);
    f.onsubmit = (e) => {
      e.preventDefault();
      if (!f.title.value.trim()) { app.querySelector("#ft").classList.add("invalid"); return f.title.focus(); }
      const title = f.title.value.trim();
      const dup = H().fixes.find((x) => !["closed", "cancelled"].includes(x.status) && x.title.toLowerCase() === title.toLowerCase());
      if (dup) return toast(`A similar open request exists: “${dup.title}”`);
      H().fixes.unshift({ id: uid(), title, category: f.cat.value, room: f.room.value, urgency, responsible: f.resp.value, status: "submitted", desc: f.desc.value.trim(), by: "me", at: now(), history: [["submitted", now(), "me"]] });
      log("fix", `You reported: ${title}`); save(); location.hash = "#/alert/fix"; toast("Issue reported to your household");
    };
  }
  function viewHelp() {
    const h = H(), base = ["Household help on leave", "Household salary paid"];
    const picked = new Set();
    const draw = () => {
      app.innerHTML = shell("alerts", `${title(`${I("help2").replace("<svg", '<svg width="24" height="24"')} Household Help`, "#/alert/new")}
        <section class="card"><div class="card-head"><h3>Select alerts</h3></div>
          ${[...base, ...h.helpTemplates].map((t) => `<label class="check"><input type="checkbox" data-h="${esc(t)}" ${picked.has(t) ? "checked" : ""}><span class="t"><b>${esc(t)}</b></span></label>`).join("")}
          <form class="quick-add" id="add"><label class="sr-only" for="ct">Custom alert</label><input class="input" id="ct" maxlength="60" placeholder="Add a custom alert…"><button class="icon-btn" aria-label="Add custom alert">${I("plus")}</button></form></section>
        <div class="row"><label class="field"><span>Date</span><input class="input" type="date" id="hd" value="${todayISO()}"></label></div>
        <label class="field"><span>Note <em>(optional)</em></span><input class="input" id="hn" maxlength="120" placeholder="e.g. Back on Monday"></label>
        <p class="tiny muted">“Household salary paid” is a record only. You can add it as an expense to split it.</p>
        <button class="btn btn-primary btn-block" id="go">Create</button>`);
      app.querySelectorAll("[data-h]").forEach((c) => (c.onchange = () => (c.checked ? picked.add(c.dataset.h) : picked.delete(c.dataset.h))));
      app.querySelector("#add").onsubmit = (e) => { e.preventDefault(); const v = app.querySelector("#ct").value.trim(); if (!v) return; if (!h.helpTemplates.includes(v) && !base.includes(v)) h.helpTemplates.push(v); picked.add(v); save(); draw(); };
      app.querySelector("#go").onclick = () => {
        if (!picked.size) return toast("Pick at least one alert");
        const note = app.querySelector("#hn").value.trim(), date = app.querySelector("#hd").value;
        [...picked].forEach((t) => { h.alerts.unshift({ id: uid(), type: "help", by: "me", at: now(), data: { text: t, date, note }, reactions: {} }); log("help", `${t}${note ? " — " + note : ""}`); });
        save();
        if (picked.has("Household salary paid")) {
          confirmDialog("Add salary as an expense?", "Split the household help's salary with your flatmates.", "Add expense", () => { st.expDraft = { desc: "Household help salary", category: "Household help" }; save(); location.hash = "#/expense/new"; });
          location.hash = "#/alerts";
        } else { location.hash = "#/alerts"; }
        toast("Household help alert sent");
      };
    };
    draw();
  }

  /* ================= CHAT ================= */
  const unreadCount = (k) => (H().chats[k] || []).filter((m, i) => i >= (H().reads[k] || 0) && m.from !== "me").length;
  function viewChat() {
    const h = H();
    const threads = [{ id: "group", name: `${h.flat} household`, group: true }, ...others().map((m) => ({ id: m.id, name: m.name }))];
    const draw = (q = "") => {
      const list = threads.filter((t) => t.name.toLowerCase().includes(q.toLowerCase()));
      app.querySelector("#threads").innerHTML = list.map((t) => { const msgs = h.chats[t.id] || [], last = msgs[msgs.length - 1], u = unreadCount(t.id);
        return `<a class="thread" href="#/chat/${t.id}">${t.group ? `<span class="avatar" style="background:var(--color-teal);color:#fff">${I("users").replace("<svg", '<svg width="22" height="22"')}</span>` : avatar(t.id)}<div class="grow"><b>${esc(t.name)}</b><small>${last ? esc((last.from === "me" ? "You: " : t.group ? nameOf(last.from) + ": " : "") + last.text) : "Say hello 👋"}</small></div><div class="end">${last ? fmtWhen(last.at) : ""}${u ? `<br><span class="badge" aria-label="${u} unread">${u}</span>` : ""}</div></a>`; }).join("") || `<div class="empty small">No chats match “${esc(q)}”.</div>`;
    };
    app.innerHTML = shell("chat", `${title("Chat")}<div class="search">${I("search")}<label class="sr-only" for="q">Search chats</label><input class="input" id="q" placeholder="Search"></div><div id="threads"></div>`);
    draw();
    app.querySelector("#q").oninput = (e) => draw(e.target.value);
  }
  function viewConvo(id) {
    const h = H();
    if (!h.chats[id]) { if (id !== "group" && !h.members.some((m) => m.id === id)) return notFound(); h.chats[id] = []; }
    const isGroup = id === "group";
    const msgs = h.chats[id];
    h.reads[id] = msgs.length; save();
    app.innerHTML = `<div class="convo"><div class="convo-head"><a class="icon-btn" href="#/chat" aria-label="Back to chats" style="color:#fff">${I("left")}</a>
        ${isGroup ? `<span class="avatar" style="background:#fff;color:var(--color-teal)">${I("users").replace("<svg", '<svg width="22" height="22"')}</span>` : avatar(id)}
        <div><b>${esc(isGroup ? `${h.flat} household` : member(id).name)}</b><div class="tiny" style="opacity:.85">${isGroup ? h.members.length + " members" : "Flatmate"}</div></div></div>
      <div class="msgs" id="msgs" aria-live="polite">${msgs.map((m) => `<div class="msg ${m.from === "me" ? "me" : ""} ${m.quote ? "quote" : ""}">${isGroup && m.from !== "me" ? `<span class="who">${esc(nameOf(m.from))}</span>` : ""}${esc(m.text)}<time>${fmtTime(m.at)}</time></div>`).join("") || `<div class="empty small">No messages yet. Say hello 👋</div>`}</div>
      <form class="composer" id="f"><label class="sr-only" for="m">Message</label><input class="input" id="m" placeholder="Message" maxlength="1000" autocomplete="off"><button class="icon-btn" aria-label="Send">${I("send")}</button></form></div>`;
    const m = app.querySelector("#m");
    if (st.chatQuote && isGroup) { m.value = `Re: ${st.chatQuote} — `; delete st.chatQuote; save(); }
    window.scrollTo(0, document.body.scrollHeight);
    m.focus();
    app.querySelector("#f").onsubmit = (e) => {
      e.preventDefault(); const t = m.value.trim(); if (!t) return;
      msgs.push({ from: "me", text: t, at: now() }); h.reads[id] = msgs.length; save(); viewConvo(id);
    };
  }

  /* ================= PROFILE & NOTIFICATIONS ================= */
  function viewProfile() {
    const h = H(), meM = member("me");
    app.innerHTML = shell("home", `<div class="profile-head">${avatar("me", "lg")}<h2>${esc(st.me.name || "You")}</h2><div class="small muted">${meM.role === "admin" ? "Household admin" : "Member"} · ${esc(h.flat)}</div></div>
      <section class="card"><div class="card-head"><h3>${I("users")} Your roommates</h3></div>
        <div style="display:flex;gap:14px;align-items:center;flex-wrap:wrap">${others().map((m) => `<div style="text-align:center">${avatar(m.id, "md", true)}<div class="tiny" style="margin-top:4px">${esc(m.name)}</div></div>`).join("")}
          <a class="avatar md" href="#/invite" aria-label="Invite a flatmate" style="background:var(--color-pale-blue-2);color:var(--color-teal-strong);text-decoration:none">${I("plus").replace("<svg", '<svg width="24" height="24"')}</a></div>
        ${others().some((m) => m.demo) ? `<p class="tiny muted" style="margin:10px 0 0">Priya and Ananya are demo flatmates so you can try every feature.</p>` : ""}</section>
      <section class="card"><div class="card-head"><h3>${I("info")} Details</h3><button class="link" id="edit">Edit</button></div>
        <dl class="dl"><dt>Name</dt><dd>${esc(st.me.name || "—")}</dd><dt>Location</dt><dd>${esc(st.me.city || "—")}</dd><dt>Occupation</dt><dd>${esc(st.me.occupation || "—")}</dd><dt>Joined</dt><dd>${fmtDate(st.me.joined)}</dd><dt>UPI ID</dt><dd>${esc(st.me.upi || "Not added")}</dd></dl></section>
      <section class="card menu">
        <a href="#/vibe?change=1">${I("smile")} Change my vibe character<span class="chev">${I("right")}</span></a>
        <button id="moodDef">${I("eye")} Mood sharing default: ${st.moodDefault === "house" ? "My household" : "Only me"}<span class="chev">${I("right")}</span></button>
        <a href="#/invite">${I("userplus")} Invite flatmates<span class="chev">${I("right")}</span></a>
        <a href="#/vibes">${I("lock")} My private vibe history<span class="chev">${I("right")}</span></a>
        <a href="#/p1">${I("sparkle")} Kosht 1.0: compatibility &amp; homes<span class="chev">${I("right")}</span></a>
        <button id="csv">${I("download")} Export expenses (CSV)<span class="chev">${I("right")}</span></button>
        <a href="tel:112">${I("shield")} Report a safety concern / emergency: 112<span class="chev">${I("right")}</span></a>
        <button id="reset" style="color:var(--color-danger)">${I("logout")} Reset demo &amp; start over</button>
      </section>
      <p class="tiny muted" style="text-align:center">Kosht 2.0 prototype · data is saved only in this browser</p>`);
    app.querySelector("#csv").onclick = exportCSV;
    app.querySelector("#moodDef").onclick = () => { st.moodDefault = st.moodDefault === "house" ? "me" : "house"; save(); viewProfile(); toast(`New check-ins default to: ${st.moodDefault === "house" ? "My household" : "Only me"}`); };
    app.querySelector("#reset").onclick = () => confirmDialog("Reset Kosht on this device?", "This deletes your home, tasks, expenses, vibes and chats from this browser. It can't be undone.", "Reset everything", () => { try { localStorage.removeItem(KEY); } catch {} st = fresh(); location.hash = "#/hello"; }, true);
    app.querySelector("#edit").onclick = () => sheet(`<h3>Edit details</h3>
      <label class="field"><span>Name</span><input class="input" id="pn" maxlength="40" value="${esc(st.me.name)}"></label>
      <label class="field"><span>Location</span><input class="input" id="pl" maxlength="40" value="${esc(st.me.city)}"></label>
      <label class="field"><span>Occupation <em>(optional)</em></span><input class="input" id="po" maxlength="60" value="${esc(st.me.occupation)}"></label>
      <label class="field"><span>UPI ID <em>(optional — used only to fill “Pay with a UPI app”)</em></span><input class="input" id="pu" maxlength="60" value="${esc(st.me.upi)}" placeholder="name@bank" autocapitalize="off"></label>
      <button class="btn btn-primary btn-block" id="ps">Save</button>`, (el, close) => {
      el.querySelector("#ps").onclick = () => {
        const n = el.querySelector("#pn").value.trim(); if (!n) return toast("Name can't be empty");
        Object.assign(st.me, { name: n, city: el.querySelector("#pl").value.trim(), occupation: el.querySelector("#po").value.trim(), upi: el.querySelector("#pu").value.trim() });
        meM.name = n; meM.upi = st.me.upi; save(); close(); viewProfile(); toast("Profile saved");
      };
    });
  }
  function viewNotifications() {
    const h = H();
    app.innerHTML = shell("home", `<div class="page-title"><a class="icon-btn" href="#/home" aria-label="Back">${I("left")}</a><h2 style="flex:1">Notifications</h2>${h.activity.some((a) => !a.read) ? '<button class="link" id="all">Mark all read</button>' : ""}</div>
      <section class="card" style="padding:4px 16px">${h.activity.length ? h.activity.map((a) => `<a class="feed-item ${a.read ? "" : "unread"}" href="${{ guest: "#/alerts", fix: "#/alert/fix", help: "#/alerts", task: "#/list", expense: "#/expenses", member: "#/profile" }[a.type] || "#/alerts"}" style="text-decoration:none;color:inherit"><span class="ic">${I(FEED_IC[a.type] || "bell")}</span><div><b style="font-weight:600;font-size:15px">${esc(a.text)}</b><br><time>${fmtWhen(a.at)}</time></div></a>`).join("") : `<div class="empty small">You're all caught up.</div>`}</section>`);
    app.querySelector("#all")?.addEventListener("click", () => { h.activity.forEach((a) => (a.read = true)); save(); viewNotifications(); });
  }
  function notFound() {
    app.innerHTML = shell("home", `<div class="empty" style="padding-top:60px">${I("help")}<h3 class="teal">This item isn't available</h3><p>It may have been removed.</p><a class="btn btn-primary" href="#/home">Go home</a></div>`);
  }

  /* ================= Part 1 (Kosht 1.0) lives in part1.js ================= */
  const P1 = window.KoshtPart1({
    get st() { return st; }, save, toast, sheet, confirmDialog, esc, uid, now, rupees, toPaise, fmtDate, fmtTime, fmtWhen, todayISO, swipe, I, A, app,
    reset: () => { try { localStorage.removeItem(KEY); } catch {} st = fresh(); location.hash = "#/hello"; },
    hasHome: () => !!(st.onboarded && H()),
  });

  /* ================= router ================= */
  function route() {
    const [path, qs] = location.hash.replace(/^#/, "").split("?");
    const parts = path.split("/").filter(Boolean);
    const q = new URLSearchParams(qs || "");
    document.querySelectorAll(".scrim, .toast-wrap").forEach((n) => n.classList.contains("scrim") && n.remove());
    window.scrollTo(0, 0);
    const pre = { welcome: 1, vibe: 1, start: 1, space: 1, hello: 1, p1: 1 };
    if (!st.onboarded || !H()) {
      if (!pre[parts[0]]) { location.replace("#/hello"); return; }
    } else if (["welcome", "start", "space", "hello"].includes(parts[0])) { location.replace("#/home"); return; }
    const r = parts[0] || "home";
    const views = {
      hello: P1.hello, p1: () => P1.route(parts.slice(1), q),
      welcome: () => viewWelcome(+parts[1] || 0), vibe: () => viewVibe(q.get("change") === "1"), start: viewStart, space: viewSpace,
      invite: () => viewInvite(q.get("new") === "1"), home: viewHome, list: viewList, expenses: viewExpenses,
      expense: () => (parts[1] === "new" ? viewExpenseNew() : notFound()), settle: viewSettle,
      vibecheck: viewVibeCheck, vibes: viewVibes, alerts: viewAlerts,
      alert: () => ({ new: viewAlertNew, guest: viewGuest, fix: viewFix, help: viewHelp }[parts[1]] || notFound)(),
      fix: () => (parts[1] === "new" ? viewFixNew() : notFound()),
      chat: () => (parts[1] ? viewConvo(parts[1]) : viewChat()), profile: viewProfile, notifications: viewNotifications,
    };
    (views[r] || notFound)();
    const h1 = app.querySelector("h1, h2");
    document.title = (h1 ? h1.textContent.trim() + " · " : "") + "Kosht";
  }
  window.addEventListener("hashchange", route);
  route();
})();
