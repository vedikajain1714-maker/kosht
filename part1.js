/* Kosht 1.0 — Discover & Decide (Part 1). Loaded before app.js, which passes in shared helpers. */
window.KoshtPart1 = function (api) {
  const { esc, uid, now, rupees, fmtDate, fmtTime, fmtWhen, toast, sheet, confirmDialog, I, A, app } = api;
  const save = () => api.save();
  const arrowIc = I("arrow").replace("<svg", '<svg width="20" height="20"');
  const sm = (n, px = 18) => I(n).replace("<svg", `<svg width="${px}" height="${px}"`);

  /* ================= content (kept here so copy can be reviewed in one place) ================= */
  const SECTIONS = ["Daily rhythm", "Home behaviour", "Noise & focus", "Social life", "Money", "Boundaries & privacy", "Household expectations"];
  // opts are ordered along one scale so distance between answers means something. p / a = demo flatmates' answers.
  const DNA = [
    { id: "wake", s: 0, q: "When do you usually wake up on weekdays?", opts: ["Before 6 am", "6–7:30 am", "7:30–9 am", "After 9 am"], prompt: "If one of you is up early and one sleeps late, how will mornings work in the kitchen and bathroom?", p: 1, a: 2 },
    { id: "sleep", s: 0, q: "When do you usually go to sleep?", opts: ["Before 10 pm", "10 pm–midnight", "Midnight–2 am", "After 2 am"], prompt: "What time should lights and noise go down on weeknights?", p: 1, a: 2 },
    { id: "wfh", s: 0, q: "How many days a week do you work or study from home?", opts: ["None", "1–2 days", "3–4 days", "Every day"], prompt: "Who needs the shared spaces quiet during the day, and when?", p: 3, a: 0 },
    { id: "bath", s: 0, q: "How long is your morning bathroom routine?", opts: ["Under 15 min", "15–30 min", "30–45 min", "Over 45 min"], prompt: "Do you need a morning bathroom schedule?", p: 1, a: 2 },
    { id: "tidy", s: 1, q: "How tidy do you like shared spaces?", type: "scale", ends: ["Lived-in is fine", "Spotless always"], prompt: "What does 'clean enough' look like for the living room and kitchen?", p: 4, a: 1, pImp: 2 },
    { id: "cleanfreq", s: 1, q: "How often should shared spaces be cleaned?", opts: ["When it's needed", "Weekly", "Twice a week", "Daily"], prompt: "How often will shared spaces be cleaned, and by whom?", p: 3, a: 1 },
    { id: "cook", s: 1, q: "How often do you cook at home?", opts: ["Rarely", "A few times a week", "Once a day", "Most meals"], prompt: "How will you share the kitchen at busy times?", p: 3, a: 1 },
    { id: "dishes", s: 1, q: "When should dishes be washed?", opts: ["By the end of the week", "Same day", "Within a few hours", "Right after eating"], prompt: "What's the house rule for dishes in the sink?", p: 3, a: 0 },
    { id: "noise", s: 2, q: "How much noise at home is okay for you?", type: "scale", ends: ["I like it quiet", "Noise doesn't bother me"], prompt: "What counts as 'too loud' — and how will you tell each other?", p: 0, a: 3, aImp: 1 },
    { id: "calls", s: 2, q: "Do you take calls or meetings out loud at home?", opts: ["Never", "Sometimes", "Often", "Most of the day"], prompt: "Where can people take calls without disturbing others?", p: 2, a: 1 },
    { id: "music", s: 2, q: "Music or TV in shared spaces?", opts: ["Headphones only", "Low volume is fine", "Any volume in the day", "Anytime, any volume"], prompt: "When is music or TV in shared spaces okay?", p: 0, a: 2 },
    { id: "quiet", s: 2, q: "When should quiet hours start?", opts: ["9 pm", "10 pm", "11 pm", "Midnight or later"], prompt: "What time do quiet hours start on weeknights and weekends?", p: 1, a: 3 },
    { id: "guests", s: 3, q: "How often do you have guests over?", opts: ["Rarely", "Once or twice a month", "Weekly", "Several times a week"], prompt: "How much notice should you give before having guests?", p: 1, a: 2 },
    { id: "overnight", s: 3, q: "Overnight guests are okay…", opts: ["Never", "Rarely, with a heads-up", "Up to 2 nights a week", "Anytime"], prompt: "How many nights a week is an overnight guest okay for everyone?", p: 1, a: 3, aImp: 1 },
    { id: "parties", s: 3, q: "House parties?", opts: ["No parties", "Small get-togethers only", "Occasional parties", "Love hosting"], prompt: "How big and how late can a get-together be?", p: 1, a: 2 },
    { id: "partner", s: 3, q: "Partners visiting often?", opts: ["Prefer not", "Day visits only", "Occasional stays", "Fine anytime"], prompt: "How often can partners stay, and should they chip in for bills?", p: 2, a: 1 },
    { id: "budget", s: 4, q: "Monthly rent budget (your share)?", opts: ["Under ₹8,000", "₹8,000–12,000", "₹12,000–16,000", "Over ₹16,000"], prompt: "What's the most each of you can pay in rent?", p: 2, a: 1 },
    { id: "split", s: 4, q: "How should shared costs be split?", opts: ["Only what I use", "Mostly by use", "Equal for basics", "Equal for everything"], prompt: "Which costs are split equally, and which by use?", p: 2, a: 2 },
    { id: "ontime", s: 4, q: "When should shared bills be paid?", opts: ["Whenever is fine", "Within a week", "Within 2–3 days", "Same day"], prompt: "By when should everyone pay their share of a bill?", p: 3, a: 1 },
    { id: "groceries", s: 4, q: "Groceries: shared or separate?", opts: ["Fully separate", "Separate, share staples", "Mostly shared", "Fully shared"], prompt: "Which groceries are shared, and how will you track them?", p: 1, a: 2 },
    { id: "space", s: 5, q: "How much personal space do you need?", type: "scale", ends: ["I love company", "I need lots of alone time"], prompt: "How will you signal 'I need some time to myself'?", p: 3, a: 1 },
    { id: "borrow", s: 5, q: "Borrowing each other's things?", opts: ["Always ask first", "Ask for big things", "Small things are fine", "What's mine is yours"], prompt: "What can be borrowed without asking?", p: 0, a: 2 },
    { id: "door", s: 5, q: "A closed door means…", opts: ["Please don't knock", "Knock only if urgent", "Knock anytime", "Doors are usually open"], prompt: "What does a closed door mean in your home?", p: 1, a: 2 },
    { id: "conflict", s: 5, q: "When something bothers you, you…", opts: ["Wait for it to pass", "Drop a hint", "Bring it up later", "Talk about it right away"], prompt: "How do you want to raise problems with each other?", p: 3, a: 1 },
    { id: "chores", s: 6, q: "How should chores be divided?", opts: ["Whoever has time", "Loosely shared", "Rotating schedule", "Fixed, written rota"], prompt: "Will you use a chore rota? Who sets it up?", p: 3, a: 1 },
    { id: "pets", s: 6, q: "Pets at home?", opts: ["No pets please", "Small pets only", "Okay with pets", "I have / want a pet"], prompt: "Is anyone bringing a pet — and is everyone okay with it?", p: 0, a: 3, pImp: 2 },
    { id: "smoke", s: 6, q: "Smoking or drinking at home?", opts: ["Neither please", "Drinking only, occasionally", "Drinking is fine", "Both are fine"], prompt: "What's okay at home: smoking, drinking, neither?", p: 1, a: 2 },
    { id: "diet", s: 6, q: "Food in the shared kitchen?", opts: ["Vegetarian only", "Eggs are fine", "Non-veg okay, separate utensils", "Anything goes"], prompt: "What can be cooked in the shared kitchen, and with which utensils?", p: 0, a: 2, pImp: 1 },
  ];
  const TRIAL = [
    { id: "t_guest", q: "Your flatmate's friend wants to stay over for 3 nights next week. What feels right?", opts: ["Sure, no need to ask", "Fine if they tell us a day ahead", "Okay, but let's agree on a limit", "I'd rather they didn't stay over"], prompt: "How many nights a week is an overnight guest okay for everyone?", p: 2, a: 0, pImp: 1, aImp: 1 },
    { id: "t_rota", q: "The cleaning rota has slipped for two weeks. You…", opts: ["Let it go — it'll sort itself out", "Quietly clean it myself", "Mention it in the group chat", "Call a house meeting to fix the rota"], prompt: "What happens when someone misses their turn on the rota?", p: 3, a: 1 },
    { id: "t_late", q: "A flatmate is a week late paying their share of the Wi-Fi bill.", opts: ["No big deal", "Send a friendly reminder", "Remind them and set a due date", "Agree on a rule for late payments"], prompt: "What's the plan if someone pays late?", p: 2, a: 1 },
    { id: "t_noise", q: "It's 1 am on a weeknight and there's loud music from the living room.", opts: ["Doesn't bother me", "Put my earphones in", "Message them to turn it down", "Knock and ask them to stop"], prompt: "How should you ask someone to turn it down late at night?", p: 3, a: 0, pImp: 1 },
    { id: "t_food", q: "Someone ate the food you'd saved for dinner.", opts: ["It's fine, food is for sharing", "Joke about it, move on", "Ask them to replace it", "Suggest labelled shelves"], prompt: "Whose food is whose — do you need labelled shelves?", p: 2, a: 1 },
    { id: "t_borrow", q: "Your flatmate borrowed your hair dryer without asking.", opts: ["Totally fine", "Fine, but tell me after", "Ask me first next time", "Please don't use my things"], prompt: "Which of your things are okay to borrow?", p: 2, a: 1 },
    { id: "t_partner", q: "A flatmate's partner has stayed over four nights this week.", opts: ["No problem", "Fine if they chip in for bills", "Let's talk about how often", "That's too often for me"], prompt: "How often can partners stay, and when should they chip in?", p: 2, a: 0, aImp: 2 },
    { id: "t_sick", q: "Your flatmate has a fever for a few days.", opts: ["They'll ask if they need help", "Check in once a day", "Cook and run errands for them", "Help, and agree on hygiene rules in the kitchen"], prompt: "How do you want to look after each other when someone's unwell?", p: 2, a: 2 },
    { id: "t_bill", q: "The electricity bill is much higher than usual, and one person uses the AC a lot.", opts: ["Split it equally anyway", "Split equally, mention it", "Agree they pay a bit more", "Split by usage from now on"], prompt: "How will you split bills when usage is uneven?", p: 2, a: 1 },
    { id: "t_party", q: "A flatmate wants to host a party of 15 people on Saturday.", opts: ["Sounds fun, I'm in", "Okay with a heads-up", "Okay if it ends by midnight", "I'd rather we didn't host parties"], prompt: "How big and how late can parties at home be?", p: 2, a: 0 },
  ];
  const IMP = ["Nice to have", "Important", "Deal-breaker"];
  const CATS = {
    high: { name: "High priority", icon: "flag", cls: "cat-high" },
    friction: { name: "Potential friction", icon: "alert", cls: "cat-friction" },
    discuss: { name: "Discuss", icon: "chat", cls: "cat-discuss" },
    aligned: { name: "Aligned", icon: "check", cls: "cat-aligned" },
  };
  const DEMO = { p: { name: "Priya", vibe: "sun" }, a: { name: "Ananya", vibe: "heart" } };
  const DECIDE = { live: "We'll live together", notnow: "Not right now", deciding: "Still deciding" };

  const HOMES = [
    { id: "h1", title: "2BHK near Sony Signal", area: "Koramangala", rent: 1450000, total: 2900000, deposit: 5800000, maint: 200000, type: "Private room", rooms: 2, furnish: "Furnished", women: true, from: 10, partner: "Owner", amen: ["Wi-Fi", "Power backup", "Lift", "Security", "Kitchen", "Washing machine"], rules: ["No smoking indoors", "Guests until 10 pm on weeknights"], pets: false, color: "#E8774A", ver: ["c", "c", "c", "c", "p"] },
    { id: "h2", title: "3BHK off 27th Main", area: "HSR Layout", rent: 1100000, total: 3300000, deposit: 6600000, maint: 150000, type: "Private room", rooms: 3, furnish: "Semi-furnished", women: false, from: 20, partner: "Broker", amen: ["Wi-Fi", "Parking", "Kitchen", "Washing machine"], rules: ["Vegetarian kitchen preferred"], pets: true, color: "#6E9BEA", ver: ["c", "c", "n", "c", "n"] },
    { id: "h3", title: "Shared room, 100 Feet Road", area: "Indiranagar", rent: 950000, total: 1900000, deposit: 3000000, maint: 100000, type: "Shared room", rooms: 2, furnish: "Furnished", women: true, from: 5, partner: "Property manager", amen: ["Wi-Fi", "Power backup", "Security", "AC", "Kitchen"], rules: ["Quiet hours after 11 pm"], pets: false, color: "#5DBB7A", ver: ["c", "c", "c", "c", "c"] },
    { id: "h4", title: "Co-living studio pod", area: "Whitefield", rent: 1200000, total: 1200000, deposit: 2400000, maint: 0, type: "Private room", rooms: 1, furnish: "Furnished", women: true, from: 3, partner: "Co-living operator", amen: ["Wi-Fi", "Power backup", "Lift", "Security", "AC", "Washing machine"], rules: ["Visitors in common areas only"], pets: false, color: "#9B7FE0", ver: ["c", "p", "n", "c", "n"] },
    { id: "h5", title: "3BHK with balcony", area: "Bellandur", rent: 1050000, total: 3150000, deposit: 6300000, maint: 180000, type: "Private room", rooms: 3, furnish: "Unfurnished", women: false, from: 30, partner: "Owner", amen: ["Parking", "Lift", "Security", "Kitchen"], rules: ["Pets allowed"], pets: true, color: "#F5C142", ver: ["c", "c", "c", "p", "c"] },
  ];
  const CHECKS = [
    ["Listing authority", "Owner or authorised agent confirmed they can list this home"],
    ["Property address", "Address matches the listing"],
    ["Documentation", "Ownership or authorisation papers reviewed"],
    ["Availability", "Available from the listed date"],
    ["Photos match on site", "Photos match the home on a site visit"],
  ];
  const VER_DETAIL = {
    c: (i, h) => ({ label: "Checked", icon: "check", cls: "ok", detail: `Checked ${fmtDate(daysAgo(4 + i * 3))} by ${i === 0 && h.partner !== "Owner" ? "partner self-declared" : "Kosht team"} (${["phone call + ID", "site visit", "document review", "phone call", "site visit"][i]})` }),
    n: () => ({ label: "Not checked", icon: "x", cls: "overdue", detail: "Not checked yet" }),
    p: () => ({ label: "Pending", icon: "clock", cls: "wait", detail: "Check booked, not done yet" }),
  };
  function daysAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString(); }
  function daysAhead(n, h = 11) { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, 0, 0, 0); return d.toISOString(); }

  /* ================= state ================= */
  const st = () => api.st;
  function P() {
    const s = st();
    if (!s.p1) s.p1 = { profile: false, dna: { a: {}, done: false, at: null }, consent: { dna: false, trial: false }, group: null, pass: null, trial: { a: {}, done: false, at: null }, mapAt: null, prompts: {}, decision: null, favs: [], visits: [], reports: [] };
    return s.p1;
  }
  const dnaCount = () => DNA.filter((q) => P().dna.a[q.id]).length;
  const trialCount = () => TRIAL.filter((q) => P().trial.a[q.id]).length;
  const groupMembers = () => (P().group ? P().group.members.filter((m) => m.status === "accepted") : []);
  const myName = () => st().me.name || "You";

  /* ================= chrome ================= */
  const av = (id, size = "") => {
    const vibe = id === "me" ? st().me.vibe : DEMO[id]?.vibe;
    const name = id === "me" ? myName() : DEMO[id]?.name || "?";
    return `<span class="avatar ${size}">${vibe ? A.vibeSvg(vibe) : `<span class="initials">${esc(name[0] || "?")}</span>`}</span>`;
  };
  const header = () => `<header class="hdr"><div class="hdr-band">
      <a class="icon-btn" href="#/p1/me" aria-label="Your profile" style="padding:0">${av("me")}</a>${A.logo()}
      <a class="icon-btn" href="${api.hasHome() ? "#/home" : "#/p1/help"}" aria-label="${api.hasHome() ? "Go to your home (Kosht 2.0)" : "How Kosht works"}" style="color:#fff">${I(api.hasHome() ? "home" : "help")}</a>
    </div><svg class="hdr-wave" viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V8C330 22 270 22 200 12S70 0 0 14Z" fill="var(--color-teal)"/></svg></header>`;
  const nav = (on) => {
    const it = (href, ic, label, key) => `<a href="${href}" class="${on === key ? "on" : ""}" ${on === key ? 'aria-current="page"' : ""}><span class="pill">${I(ic)}</span>${label}</a>`;
    return `<nav class="nav nav5" aria-label="Main"><svg class="wave" viewBox="0 0 400 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18V10C70 0 130 0 200 8S330 18 400 6V18Z" fill="var(--color-teal)"/></svg>
      <div class="nav-bar">${it("#/p1", "home", "Home", "home")}${it("#/p1/match", "users", "Compatibility", "match")}${it("#/p1/homes", "building", "Homes", "homes")}${it("#/p1/visits", "calendar", "Visits", "visits")}${it("#/p1/me", "user", "Profile", "me")}</div></nav>`;
  };
  const shell = (on, body) => { app.innerHTML = `${header()}<main class="screen" id="main">${body}</main>${nav(on)}`; };
  const title = (t, back) => `<div class="page-title">${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${I("left")}</a>` : ""}<h2>${t}</h2></div>`;
  const progress = (n, total, label) => `<div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}" aria-label="${esc(label)}"><i style="width:${Math.round((n / total) * 100)}%"></i></div>`;

  /* ================= landing + profile setup ================= */
  function hello() {
    app.innerHTML = `<div class="onb"><div class="onb-top"><span></span></div>
      <div class="onb-body" style="padding-top:10px">
        <div style="font-size:64px;color:var(--color-teal)">${A.logo()}</div>
        <p style="margin-top:0;font-family:var(--font-heading);font-size:20px;color:var(--color-teal-strong)">Your safe Shell-ter</p>
        <div class="onb-art" style="max-width:240px">${A.ILLUS.house()}</div>
        <h1>Find people you can <span class="o">live with</span></h1>
        <p>Compare living styles, talk through the tricky stuff, and find a home you can trust.</p>
        <div style="width:100%;max-width:320px;margin-top:20px;display:grid;gap:10px">
          <a class="btn btn-primary btn-block" href="#/p1" id="p1go">Find my flatmates ${arrowIc}</a>
          <button class="btn btn-outline btn-block" id="direct">Already living together? Set up your home</button>
        </div></div><div class="onb-foot" style="height:100px">${A.wave()}</div></div>`;
    app.querySelector("#direct").onclick = () => { st().entry = "direct"; save(); location.hash = "#/welcome/0"; };
  }
  function viewSetup() {
    const me = st().me;
    shell("home", `${title("Set up your profile")}
      <p class="muted" style="margin-top:-6px">Just the basics. You choose who sees what.</p>
      <form id="f" novalidate>
        <label class="field" id="fn"><span>Display name</span><input class="input" name="name" maxlength="40" autocomplete="given-name" value="${esc(me.name)}"><div class="err">Please add your name.</div><div class="tiny muted">Visible to: your group &amp; household</div></label>
        <label class="field" id="fd"><span>Date of birth</span><input class="input" type="date" name="dob" value="${esc(me.dob || "")}" max="${api.todayISO()}"><div class="err" id="dobErr">Please add your date of birth.</div><div class="tiny muted">Only used to confirm you're 18+. Others see an age range, never the date.</div></label>
        <label class="field"><span>City</span><input class="input" name="city" maxlength="40" value="${esc(me.city || "Bengaluru")}"></label>
        <label class="field"><span>Work or study <em>(optional)</em></span><input class="input" name="occ" maxlength="60" value="${esc(me.occupation || "")}" placeholder="e.g. Product designer"></label>
        <button class="btn btn-primary btn-block">Continue ${arrowIc}</button></form>`);
    const f = app.querySelector("#f");
    f.onsubmit = (e) => {
      e.preventDefault();
      const name = f.name.value.trim(), dob = f.dob.value;
      app.querySelector("#fn").classList.toggle("invalid", !name);
      let dobBad = !dob, msg = "Please add your date of birth.";
      if (dob) { const d = new Date(dob), t = new Date(); let age = t.getFullYear() - d.getFullYear(); if (t < new Date(t.getFullYear(), d.getMonth(), d.getDate())) age--; if (age < 18) { dobBad = true; msg = "Kosht is for adults 18 and over. We hope to see you when you're 18!"; } }
      app.querySelector("#dobErr").textContent = msg;
      app.querySelector("#fd").classList.toggle("invalid", dobBad);
      if (!name) return f.name.focus(); if (dobBad) return f.dob.focus();
      Object.assign(st().me, { name, dob, city: f.city.value.trim() || "Bengaluru", occupation: f.occ.value.trim() });
      P().profile = true; save(); if (location.hash === "#/p1") viewHome(); else location.hash = "#/p1";
    };
  }
  const ageRange = () => { const d = st().me.dob; if (!d) return "—"; const age = Math.floor((Date.now() - new Date(d)) / 3.15576e10); return age < 22 ? "18–21" : age < 26 ? "22–25" : age < 30 ? "26–29" : "30+"; };

  /* ================= Part 1 home ================= */
  function viewHome() {
    if (!P().profile) return viewSetup();
    const p = P(), g = p.group;
    const allTrial = g && groupMembers().length >= 1 && p.trial.done;
    const steps = [
      ["Profile", true, "#/p1/me"],
      ["Living DNA", p.dna.done, "#/p1/dna"],
      ["Invite flatmates", groupMembers().length > 0, "#/p1/match"],
      ["KOSHT Trial", p.trial.done, p.pass ? "#/p1/trial" : "#/p1/pass"],
      ["Friction Map", !!p.mapAt, "#/p1/map"],
      ["Find homes", p.favs.length > 0, "#/p1/homes"],
      ["Visits", p.visits.length > 0, "#/p1/visits"],
    ];
    const next = steps.find((s) => !s[1]);
    const upcoming = p.visits.filter((v) => ["requested", "confirmed"].includes(v.status));
    shell("home", `<h2 class="teal" style="margin:6px 0 4px">Hi ${esc(myName())} 👋</h2><p class="muted" style="margin:0 0 14px">Let's find people you'll love living with.</p>
      ${api.hasHome() ? `<a class="banner" href="#/home" style="text-decoration:none">${I("home")}<span>You have a home on Kosht 2.0. <b>Go to ${esc(st().household.flat)}</b></span></a>` : ""}
      ${next ? `<a class="card next-card" href="${next[2]}"><span class="tiny" style="opacity:.85">Next step</span><b>${next[0] === "Living DNA" && dnaCount() === 0 ? "Start with your Living DNA" : next[0]}</b>${next[0] === "Living DNA" ? `<span class="small">About 8 minutes · ${dnaCount()} of ${DNA.length} answered</span>` : ""}<span class="go">${arrowIc}</span></a>` : ""}
      <section class="card"><div class="card-head"><h3>${I("list")} Your journey</h3><span class="small muted">${steps.filter((s) => s[1]).length} of ${steps.length}</span></div>
        ${steps.map(([n, done, href], i) => `<a class="step ${done ? "done" : ""}" href="${href}"><span class="num">${done ? sm("check", 16) : i + 1}</span><span class="grow">${n}</span>${sm("right")}</a>`).join("")}</section>
      ${g ? `<a class="card" href="#/p1/match" style="display:block;text-decoration:none;color:inherit"><div class="card-head"><h3>${I("users")} ${esc(g.name || "Your group")}</h3><span class="small muted">${groupMembers().length + 1} of 3</span></div>
        <div style="display:flex;gap:8px;align-items:center">${av("me")}${g.members.map((m) => av(m.id)).join("")}<span class="small muted" style="margin-left:6px">${allTrial ? "Trial done" : g.members.some((m) => m.status === "pending") ? "Invites pending" : "Trial in progress"}</span></div></a>` : ""}
      ${upcoming.length ? `<a class="card" href="#/p1/visits" style="display:block;text-decoration:none;color:inherit"><div class="card-head"><h3>${I("calendar")} Upcoming visit</h3></div><p class="small" style="margin:0">${esc(home(upcoming[0].home).title)}, ${esc(home(upcoming[0].home).area)} · ${fmtDate(upcoming[0].at)} at ${fmtTime(upcoming[0].at)}</p></a>` : ""}
      ${p.favs.length ? `<a class="card" href="#/p1/homes?saved=1" style="display:block;text-decoration:none;color:inherit"><div class="card-head"><h3>${I("heart")} Saved homes</h3><span class="small muted">${p.favs.length}</span></div></a>` : ""}`);
  }

  /* ================= Living DNA ================= */
  function viewDna(stepStr) {
    const p = P();
    if (stepStr === "review") return viewDnaReview();
    let step = stepStr === undefined ? firstOpenSection() : Math.max(0, Math.min(SECTIONS.length - 1, +stepStr || 0));
    const qs = DNA.filter((q) => q.s === step);
    const answeredHere = () => qs.every((q) => p.dna.a[q.id]);
    shell("match", `<div class="page-title"><a class="icon-btn" href="${step ? "#/p1/dna/" + (step - 1) : "#/p1"}" aria-label="Back">${I("left")}</a><h2 style="flex:1">Living DNA</h2><span class="small muted">${step + 1} / ${SECTIONS.length}</span></div>
      ${progress(dnaCount(), DNA.length, "Living DNA progress")}
      <p class="small muted" style="margin:6px 0 14px">${dnaCount()} of ${DNA.length} answered · about ${Math.max(1, Math.round(((DNA.length - dnaCount()) / DNA.length) * 8))} min left · saves as you go</p>
      <h3 class="teal" style="margin-bottom:10px">${SECTIONS[step]}</h3>
      ${qs.map((q) => questionCard(q, p.dna.a[q.id])).join("")}
      <div class="banner">${I("lock")}<span>Your answers stay private until you choose to share them with a group.</span></div>
      <button class="btn btn-primary btn-block" id="next">${step === SECTIONS.length - 1 ? "Review my answers" : "Next section"} ${arrowIc}</button>
      <p class="tiny muted" style="text-align:center" id="hint"></p>`);
    bindQuestions(app, (id, val) => { p.dna.a[id] = { ...(p.dna.a[id] || { imp: 0 }), ...val }; p.dna.at = now(); save(); });
    app.querySelector("#next").onclick = () => {
      if (!answeredHere()) { app.querySelector("#hint").textContent = "Answer each question, or choose “Prefer not to say”."; const q = qs.find((q) => !p.dna.a[q.id]); app.querySelector(`[data-q="${q.id}"]`).scrollIntoView({ block: "center", behavior: "smooth" }); return; }
      location.hash = step === SECTIONS.length - 1 ? "#/p1/dna/review" : `#/p1/dna/${step + 1}`;
    };
  }
  const firstOpenSection = () => { const q = DNA.find((q) => !P().dna.a[q.id]); return q ? q.s : 0; };
  function questionCard(q, ans, opts = q.opts) {
    const v = ans ? ans.v : undefined;
    const body = q.type === "scale"
      ? `<div class="scale" role="radiogroup" aria-label="${esc(q.q)}">${[0, 1, 2, 3, 4].map((k) => `<button type="button" role="radio" aria-checked="${v === k}" aria-label="${k + 1} of 5" data-v="${k}">${k + 1}</button>`).join("")}</div><div class="scale-ends"><span>${esc(q.ends[0])}</span><span>${esc(q.ends[1])}</span></div>`
      : `<div class="opts" role="radiogroup" aria-label="${esc(q.q)}">${opts.map((o, k) => `<button type="button" class="opt" role="radio" aria-checked="${v === k}" data-v="${k}">${esc(o)}</button>`).join("")}</div>`;
    return `<section class="card qcard" data-q="${q.id}"><b class="qtext">${esc(q.q)}</b>${body}
      <button type="button" class="link pns ${v === null ? "on" : ""}" data-v="null" aria-pressed="${v === null}">Prefer not to say</button>
      <div class="imp" ${v === undefined || v === null ? 'style="display:none"' : ""}><span class="tiny muted">How much does this matter?</span><div class="chips">${IMP.map((l, k) => `<button type="button" class="chip chip-sm" role="radio" aria-checked="${(ans?.imp || 0) === k}" data-imp="${k}">${l}</button>`).join("")}</div></div></section>`;
  }
  function bindQuestions(root, onSet) {
    root.querySelectorAll(".qcard").forEach((card) => {
      const id = card.dataset.q;
      card.querySelectorAll("[data-v]").forEach((b) => (b.onclick = () => {
        const v = b.dataset.v === "null" ? null : +b.dataset.v;
        card.querySelectorAll("[role=radio][data-v]").forEach((x) => x.setAttribute("aria-checked", x === b));
        const pns = card.querySelector(".pns"); pns.classList.toggle("on", v === null); pns.setAttribute("aria-pressed", v === null);
        card.querySelector(".imp").style.display = v === null ? "none" : "";
        onSet(id, { v });
      }));
      card.querySelectorAll("[data-imp]").forEach((b) => (b.onclick = () => { card.querySelectorAll("[data-imp]").forEach((x) => x.setAttribute("aria-checked", x === b)); onSet(id, { imp: +b.dataset.imp }); }));
    });
  }
  function viewDnaReview() {
    const p = P();
    const missing = DNA.filter((q) => !p.dna.a[q.id]);
    shell("match", `${title("Review your Living DNA", "#/p1/dna/6")}
      ${missing.length ? `<div class="banner warn">${I("alert")}<span>${missing.length} question${missing.length > 1 ? "s" : ""} left. <a class="link" href="#/p1/dna/${missing[0].s}" style="padding:0">Finish them</a></span></div>` : ""}
      ${SECTIONS.map((s, si) => `<section class="card"><div class="card-head"><h3>${s}</h3><a class="link" href="#/p1/dna/${si}">Edit</a></div>
        ${DNA.filter((q) => q.s === si).map((q) => { const a = p.dna.a[q.id]; return `<div class="li" style="padding:6px 0"><div class="grow"><small>${esc(q.q)}</small><b style="font-size:14px">${a ? (a.v === null ? "Prefer not to say" : esc(ansText(q, a.v))) : "—"}</b></div>${a && a.v !== null && a.imp ? `<span class="tag ${a.imp === 2 ? "overdue" : "high"}">${IMP[a.imp]}</span>` : ""}</div>`; }).join("")}</section>`).join("")}
      <section class="card"><h3 class="teal" style="margin-bottom:8px">${I("shield").replace("<svg", '<svg width="20" height="20" style="vertical-align:-4px"')} Your privacy</h3>
        <p class="small" style="margin:0 0 10px">Your answers stay private until you choose to share them with a group. You can stop sharing any time in Profile → Privacy &amp; consent.</p>
        <label class="check" style="border:0"><input type="checkbox" id="share" ${p.consent.dna ? "checked" : ""}><span class="t small">Share my Living DNA with my flatmate group when I create or join one</span></label></section>
      <button class="btn btn-primary btn-block" id="done" ${missing.length ? "disabled" : ""}>Save my Living DNA</button>`);
    app.querySelector("#done").onclick = () => {
      p.dna.done = true; p.dna.at = now();
      const share = app.querySelector("#share").checked;
      if (share !== p.consent.dna) { p.consent.dna = share; p.consent.dnaAt = now(); }
      save(); toast("Living DNA saved"); location.hash = p.group ? "#/p1/match" : "#/p1/match?first=1";
    };
  }
  const ansText = (q, v) => (q.type === "scale" ? `${v + 1} of 5 (${v <= 1 ? q.ends[0] : v >= 3 ? q.ends[1] : "in between"})` : q.opts[v]);

  /* ================= Compatibility hub (group) ================= */
  function viewMatch() {
    if (!P().profile) return viewSetup();
    const p = P(), g = p.group;
    if (!g) {
      shell("match", `${title("Compatibility")}
        <div class="card" style="text-align:center"><div style="max-width:200px;margin:0 auto">${A.ILLUS.celebrate()}</div>
          <h3 class="teal">Compare living styles with up to 2 others</h3>
          <p class="small muted">Start a group, invite your possible flatmates, and see where you line up and what to talk about — before you sign a lease.</p>
          ${p.dna.done ? `<button class="btn btn-primary btn-block" id="create">Start a group</button>` : `<a class="btn btn-primary btn-block" href="#/p1/dna">Start with your Living DNA</a><p class="tiny muted">You'll need your Living DNA before starting a group.</p>`}</div>
        ${howItWorks()}`);
      app.querySelector("#create")?.addEventListener("click", () => sheet(`<h3>Start a group</h3>
        <label class="field"><span>Group name <em>(optional)</em></span><input class="input" id="gn" maxlength="40" placeholder="e.g. Koramangala hunt"></label>
        <button class="btn btn-primary btn-block" id="go">Create group</button>`, (el, close) => {
        el.querySelector("#go").onclick = () => { p.group = { name: el.querySelector("#gn").value.trim(), code: "GRP-" + uid().slice(0, 5).toUpperCase(), members: [], at: now() }; save(); close(); viewMatch(); toast("Group created — now invite your flatmates"); };
      }));
      return;
    }
    const acc = groupMembers(), full = g.members.length >= 2;
    const everyoneTrial = p.trial.done && acc.length >= 1;
    const consentsOk = p.consent.dna && p.consent.trial;
    shell("match", `${title(esc(g.name || "Your group"))}
      <section class="card"><div class="card-head"><h3>${I("users")} Members</h3><span class="small muted">${g.members.length + 1} of 3</span></div>
        ${memberRow("me", "You", { dna: p.dna.done, trial: p.trial.done, status: "accepted" })}
        ${g.members.map((m) => memberRow(m.id, DEMO[m.id].name, m)).join("")}
        ${full ? `<p class="tiny muted" style="margin:8px 0 0">Groups have up to 3 people, so you can't invite more.</p>` : `<button class="btn btn-outline btn-block" id="inv" style="margin-top:10px">${sm("userplus")} Invite a flatmate</button>`}
        <p class="tiny muted" style="margin:8px 0 0">Everyone sees who's done — never anyone's answers until all are done and agree to share.</p></section>
      <section class="card"><div class="card-head"><h3>${I("sparkle")} KOSHT Trial</h3>${p.pass ? `<span class="tag ok">Pass active</span>` : ""}</div>
        <p class="small" style="margin:0 0 10px">${TRIAL.length} real-life scenarios. Answer on your own — then see your Friction Map together.</p>
        ${!acc.length ? `<p class="small muted">Invite at least one flatmate first.</p>` : !p.pass ? `<a class="btn btn-primary btn-block" href="#/p1/pass">Unlock with a Compatibility Pass · ₹399</a>` : p.trial.done ? `<span class="tag ok">${sm("check", 12)} You've finished the Trial</span>` : `<a class="btn btn-primary btn-block" href="#/p1/trial">${trialCount() ? "Continue" : "Start"} the Trial (${trialCount()}/${TRIAL.length})</a>`}</section>
      <section class="card"><div class="card-head"><h3>${I("flag")} Friction Map</h3></div>
        ${everyoneTrial && acc.every((m) => m.trial) ? (consentsOk ? `<a class="btn btn-primary btn-block" href="#/p1/map">${p.mapAt ? "View" : "See"} your Friction Map</a>` : `<p class="small" style="margin:0 0 8px">Everyone's done. To see results, share your answers with the group.</p><button class="btn btn-primary btn-block" id="consent">Review &amp; share my answers</button>`)
          : `<p class="small muted" style="margin:0">Ready when everyone has finished their Living DNA and the Trial (${[p.trial.done, ...acc.map((m) => m.trial)].filter(Boolean).length} of ${acc.length + 1} done).</p>`}</section>
      ${p.mapAt ? `<a class="card" href="#/p1/decide" style="display:block;text-decoration:none;color:inherit"><div class="card-head"><h3>${I("heart")} Decision</h3>${sm("right")}</div><p class="small muted" style="margin:0">${p.decision ? `You chose: ${DECIDE[p.decision.choice]}` : "Did this change, clarify or strengthen your decision?"}</p></a>` : ""}
      <button class="btn btn-ghost btn-block" id="leave" style="color:var(--color-danger)">Leave group</button>`);
    app.querySelector("#inv")?.addEventListener("click", inviteSheet);
    app.querySelectorAll("[data-accept]").forEach((b) => (b.onclick = () => { const m = g.members.find((x) => x.id === b.dataset.accept); m.status = "accepted"; m.dna = true; m.trial = true; save(); viewMatch(); toast(`${DEMO[m.id].name} joined — demo flatmates have already done their Living DNA and Trial`); }));
    app.querySelectorAll("[data-revoke]").forEach((b) => (b.onclick = () => { g.members = g.members.filter((x) => x.id !== b.dataset.revoke); save(); viewMatch(); toast("Invite revoked"); }));
    app.querySelector("#consent")?.addEventListener("click", consentDialog);
    app.querySelector("#leave").onclick = () => confirmDialog("Leave this group?", "You'll lose access to the group's Friction Map. Your own Living DNA stays.", "Leave group", () => { Object.assign(p, { group: null, pass: null, mapAt: null, prompts: {}, decision: null }); p.trial = { a: {}, done: false, at: null }; save(); viewMatch(); }, true);
  }
  function memberRow(id, name, m) {
    const tick = (ok, l) => `<span class="tag ${ok ? "ok" : ""}">${ok ? sm("check", 12) : sm("clock", 12)} ${l}</span>`;
    return `<div class="li">${av(id)}<div class="grow"><b>${esc(name)}${DEMO[id] ? ' <span class="tiny muted">(demo)</span>' : ""}</b>
      <span class="meta" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${m.status === "pending" ? `<span class="tag wait">Invite pending</span>` : `${tick(m.dna, "Living DNA")}${tick(m.trial, "Trial")}`}</span></div>
      ${m.status === "pending" ? `<div style="display:grid;gap:4px"><button class="btn btn-sm btn-soft" data-accept="${id}">Demo: accept</button><button class="link" data-revoke="${id}" style="padding:2px 0;font-size:12px">Revoke</button></div>` : ""}</div>`;
  }
  function inviteSheet() {
    const g = P().group, avail = Object.keys(DEMO).filter((id) => !g.members.some((m) => m.id === id));
    const link = `https://kosht.app/g/${g.code}`;
    sheet(`<h3>Invite a flatmate</h3><p class="small muted" style="margin-top:-6px">Links expire after 7 days and work once per person.</p>
      <div class="card" style="display:flex;gap:10px;align-items:center"><div style="flex:1"><div class="tiny muted">Group code</div><b style="font-size:20px;color:var(--color-teal-strong)">${esc(g.code)}</b></div><button class="btn btn-outline btn-sm" id="cp">Copy link</button></div>
      <p class="small" style="margin:12px 0 6px;font-weight:600;color:var(--color-teal-strong)">Try it with a demo flatmate</p>
      ${avail.map((id) => `<button class="sheet-opt" data-demo="${id}">${av(id)} Invite ${DEMO[id].name} (demo)</button>`).join("")}`, (el, close) => {
      el.querySelector("#cp").onclick = async () => { try { await navigator.clipboard.writeText(link); toast("Invite link copied"); } catch { toast(link); } };
      el.querySelectorAll("[data-demo]").forEach((b) => (b.onclick = () => { g.members.push({ id: b.dataset.demo, status: "pending", at: now() }); save(); close(); viewMatch(); toast(`Invite sent to ${DEMO[b.dataset.demo].name}`); }));
    });
  }
  function consentDialog() {
    const p = P();
    sheet(`<h3>Share with ${esc(P().group.name || "your group")}?</h3>
      <p class="small">Here's exactly who will see what:</p>
      <ul class="small" style="padding-left:18px;margin:0 0 12px"><li>${groupMembers().map((m) => DEMO[m.id].name).join(" and ")} will see your <b>Living DNA answers</b> and <b>Trial answers</b>, side by side with theirs, in the Friction Map.</li><li>Kosht staff and property partners never see them.</li><li>You can stop sharing any time. The map then hides your answers.</li></ul>
      <label class="check" style="border:0"><input type="checkbox" id="c1" ${p.consent.dna ? "checked" : ""}><span class="t small">Share my Living DNA with this group</span></label>
      <label class="check" style="border:0"><input type="checkbox" id="c2" ${p.consent.trial ? "checked" : ""}><span class="t small">Share my Trial answers with this group</span></label>
      <button class="btn btn-primary btn-block" id="ok" style="margin-top:8px">Save sharing choices</button>`, (el, close) => {
      el.querySelector("#ok").onclick = () => {
        const d = el.querySelector("#c1").checked, t = el.querySelector("#c2").checked;
        if (d !== p.consent.dna) p.consent.dnaAt = now();
        if (t !== p.consent.trial) p.consent.trialAt = now();
        p.consent.dna = d; p.consent.trial = t; save(); close();
        if (d && t) { location.hash = "#/p1/map"; } else { toast("Both need to be shared to see the Friction Map"); viewMatch(); }
      };
    });
  }
  const howItWorks = () => `<section class="card"><div class="card-head"><h3>${I("help")} How it works</h3></div>
    <ol class="small" style="padding-left:18px;margin:0;display:grid;gap:6px"><li><b>Living DNA</b> — everyone answers 28 lifestyle questions privately.</li><li><b>KOSHT Trial</b> — ${TRIAL.length} real-life scenarios, answered on your own.</li><li><b>Friction Map</b> — see where you're aligned and what to talk about, and why.</li><li><b>Decide</b> — talk it through, then each choose privately.</li></ol>
    <p class="tiny muted" style="margin:10px 0 0">Kosht never gives a compatibility score. The Friction Map is a conversation guide, not a prediction.</p></section>`;

  /* ================= Compatibility Pass (simulated payment) ================= */
  function viewPass() {
    const p = P();
    if (p.pass) return (location.hash = "#/p1/trial");
    shell("match", `${title("Compatibility Pass", "#/p1/match")}
      <div class="summary" style="text-align:center"><div class="lbl">One pass for the whole group · up to 3 people</div><div class="amt">₹399</div></div>
      <section class="card"><div class="card-head"><h3>What's included</h3></div>
        ${["KOSHT Trial — " + TRIAL.length + " scenarios each person answers independently", "Your detailed Friction Map, with the reasons behind every topic", "Conversation prompts for anything worth discussing", "Private decision reflection"].map((t) => `<div class="li" style="padding:6px 0"><span class="tag ok">${sm("check", 12)}</span><div class="grow small">${t}</div></div>`).join("")}</section>
      <div class="banner">${I("users")}<span>You're paying for the whole group. If you'd like to split it, sort that out between yourselves — Kosht doesn't split payments.</span></div>
      <div class="banner warn">${I("info")}<span><b>Test payment — no money charged.</b> Payments are simulated in this demo.</span></div>
      <button class="btn btn-primary btn-block" id="pay">Pay ₹399 (test)</button>
      <p class="tiny muted" style="text-align:center">Refund policy: to be confirmed before launch.</p>`);
    app.querySelector("#pay").onclick = (e) => {
      e.target.disabled = true; e.target.textContent = "Processing…";
      setTimeout(() => {
        p.pass = { id: "PASS-" + uid().slice(0, 6).toUpperCase(), at: now(), amount: 39900, status: "simulated_success" }; save();
        sheet(`<div style="text-align:center"><div class="tag ok" style="font-size:14px;padding:6px 12px">${sm("check", 14)} Pass unlocked</div>
          <h3 style="margin-top:12px">Receipt</h3><dl class="dl" style="text-align:left"><dt>Item</dt><dd>Compatibility Pass</dd><dt>Amount</dt><dd>₹399</dd><dt>Receipt no.</dt><dd>${p.pass.id}</dd><dt>Date</dt><dd>${fmtDate(p.pass.at)}</dd></dl>
          <p class="small" style="color:var(--color-warning);font-weight:600">Test payment — no money charged.</p>
          <a class="btn btn-primary btn-block" href="#/p1/trial">Start the Trial ${arrowIc}</a></div>`);
      }, 700);
    };
  }

  /* ================= KOSHT Trial ================= */
  function viewTrial(iStr) {
    const p = P();
    if (!p.pass) return (location.hash = "#/p1/pass");
    let i = iStr === undefined ? Math.max(0, TRIAL.findIndex((q) => !p.trial.a[q.id])) : Math.max(0, Math.min(TRIAL.length - 1, +iStr || 0));
    const q = TRIAL[i];
    shell("match", `<div class="page-title"><a class="icon-btn" href="${i ? "#/p1/trial/" + (i - 1) : "#/p1/match"}" aria-label="Back">${I("left")}</a><h2 style="flex:1">KOSHT Trial</h2><span class="small muted">${i + 1} / ${TRIAL.length}</span></div>
      ${progress(trialCount(), TRIAL.length, "Trial progress")}
      <p class="small muted" style="margin:6px 0 14px">Answer honestly — your flatmates can't see this until everyone has finished and agreed to share.</p>
      <div class="scenario">${sm("sparkle", 22)}<span>Scenario ${i + 1}</span></div>
      ${questionCard({ ...q, q: q.q }, p.trial.a[q.id])}
      <div class="row"><button class="btn btn-outline" id="prev" ${i ? "" : "disabled"}>Back</button><button class="btn btn-primary" id="next">${i === TRIAL.length - 1 ? "Finish" : "Next"}</button></div>
      <p class="tiny muted" style="text-align:center" id="hint"></p>`);
    bindQuestions(app, (id, val) => { p.trial.a[id] = { ...(p.trial.a[id] || { imp: 0 }), ...val }; p.trial.at = now(); save(); });
    app.querySelector("#prev").onclick = () => (location.hash = `#/p1/trial/${i - 1}`);
    app.querySelector("#next").onclick = () => {
      if (!p.trial.a[q.id]) { app.querySelector("#hint").textContent = "Pick an answer, or “Prefer not to say”."; return; }
      if (i < TRIAL.length - 1) return (location.hash = `#/p1/trial/${i + 1}`);
      const left = TRIAL.findIndex((x) => !p.trial.a[x.id]);
      if (left >= 0) return (location.hash = `#/p1/trial/${left}`);
      p.trial.done = true; save();
      if (p.consent.dna && p.consent.trial) { toast("Trial done!"); location.hash = "#/p1/match"; }
      else { location.hash = "#/p1/match"; setTimeout(consentDialog, 50); }
    };
  }

  /* ================= Friction Map ================= */
  // Transparent rules (also explained in-app under "How Kosht decides"):
  //   gap = (highest answer − lowest answer) ÷ (number of options − 1), ignoring "Prefer not to say".
  //   close = gap ≤ 0.34 (about one step apart) · mid = gap > 0.34 · big = gap ≥ 0.7
  //   HIGH PRIORITY      mid gap and someone marked it a Deal-breaker, or big gap and 2+ people marked it Important or higher
  //   POTENTIAL FRICTION big gap, or mid gap and someone marked it Important
  //   DISCUSS            mid gap that nobody marked important, or a close-but-different answer someone marked important
  //   ALIGNED            same or close answers
  function members() {
    return [{ id: "me", name: myName() }, ...groupMembers().map((m) => ({ id: m.id, name: DEMO[m.id].name }))];
  }
  function answerOf(src, who, q) {
    if (who === "me") return (src === "dna" ? P().dna.a : P().trial.a)[q.id] || null;
    return { v: q[who], imp: q[who + "Imp"] || 0 };
  }
  function classify(q, src) {
    const steps = q.type === "scale" ? 5 : q.opts.length;
    const ans = members().map((m) => ({ ...m, a: answerOf(src, m.id, q) })).filter((m) => m.a && m.a.v !== null && m.a.v !== undefined);
    if (ans.length < 2) return { cat: null, ans };
    const vals = ans.map((m) => m.a.v), gap = (Math.max(...vals) - Math.min(...vals)) / (steps - 1);
    const deal = ans.filter((m) => m.a.imp === 2), impt = ans.filter((m) => m.a.imp >= 1);
    const mid = gap > 0.34, big = gap >= 0.7;
    const gapTxt = gap === 0 ? "You all gave the same answer" : !mid ? "Your answers are close (about one step apart)" : !big ? "Your answers are a couple of steps apart" : "Your answers are at opposite ends";
    const impTxt = (arr) => `${names(arr)} marked it ${arr.some((m) => m.a.imp === 2) ? "a deal-breaker" : "important"}`;
    let cat, why;
    if ((mid && deal.length) || (big && impt.length >= 2)) { cat = "high"; why = `${gapTxt}, and ${deal.length ? `${names(deal)} marked it a deal-breaker` : `${names(impt)} both marked it important`}.`; }
    else if (big) { cat = "friction"; why = `${gapTxt}. Nobody marked it a deal-breaker, but the difference is big.`; }
    else if (mid && impt.length) { cat = "friction"; why = `${gapTxt}, and ${impTxt(impt)}.`; }
    else if (mid) { cat = "discuss"; why = `${gapTxt}, and nobody marked it as important — worth a quick chat.`; }
    else if (gap > 0 && impt.length) { cat = "discuss"; why = `${gapTxt}, but ${impTxt(impt)}, so it's worth confirming.`; }
    else { cat = "aligned"; why = `${gapTxt}.`; }
    return { cat, why, ans, gap };
  }
  const names = (arr) => arr.map((m) => (m.id === "me" ? "you" : m.name)).join(" and ").replace(/^you/, "You").replace(/^./, (c) => c.toUpperCase());
  function computeMap() {
    return [...DNA.map((q) => ({ q, src: "dna", topic: SECTIONS[q.s] })), ...TRIAL.map((q) => ({ q, src: "trial", topic: "KOSHT Trial" }))].map((x) => ({ ...x, ...classify(x.q, x.src) })).filter((x) => x.cat);
  }
  let mapFilter = "all";
  function viewMap() {
    const p = P();
    if (!p.group || !p.trial.done || !groupMembers().length) return (location.hash = "#/p1/match");
    if (!p.consent.dna || !p.consent.trial) {
      shell("match", `${title("Friction Map", "#/p1/match")}<div class="card empty">${I("lock")}<h3 class="teal">Your answers aren't shared</h3><p class="small">The Friction Map only shows once everyone has agreed to share. You've stopped sharing, so your answers are hidden from the group.</p><button class="btn btn-primary" id="c">Review sharing</button></div>`);
      app.querySelector("#c").onclick = consentDialog; return;
    }
    const outdated = p.mapAt && ((p.dna.at && p.dna.at > p.mapAt) || (p.trial.at && p.trial.at > p.mapAt));
    if (!p.mapAt) { p.mapAt = now(); save(); }
    const items = computeMap(), order = ["high", "friction", "discuss", "aligned"];
    const counts = Object.fromEntries(order.map((c) => [c, items.filter((x) => x.cat === c).length]));
    const shown = items.filter((x) => mapFilter === "all" || x.cat === mapFilter);
    shell("match", `${title("Friction Map", "#/p1/match")}
      <div class="banner">${I("info")}<span><b>This is a conversation guide, not a prediction.</b> There's no score — just what lines up and what to talk about.</span></div>
      ${outdated ? `<div class="banner warn">${I("alert")}<span>Your answers changed since this map was made. <button class="link" id="regen" style="padding:0">Regenerate</button></span></div>` : ""}
      <div style="display:flex;gap:8px;align-items:center;margin-bottom:12px">${members().map((m) => `<div style="text-align:center">${av(m.id)}<div class="tiny">${esc(m.id === "me" ? "You" : m.name)}</div></div>`).join("")}<span class="tiny muted" style="margin-left:auto;max-width:150px;text-align:right">Names shown because everyone agreed to share</span></div>
      <div class="catgrid">${order.map((c) => `<button class="catbox ${CATS[c].cls}" data-cf="${c}" aria-pressed="${mapFilter === c}">${sm(CATS[c].icon, 20)}<b>${counts[c]}</b><span>${CATS[c].name}</span></button>`).join("")}</div>
      ${mapFilter !== "all" ? `<button class="link" data-cf="all">Show all topics</button>` : ""}
      ${order.filter((c) => mapFilter === "all" || c === mapFilter).map((c) => { const list = shown.filter((x) => x.cat === c); return list.length ? `<h3 class="cathead ${CATS[c].cls}">${sm(CATS[c].icon)} ${CATS[c].name} <span class="small">(${list.length})</span></h3><section class="card" style="padding:4px 16px">${list.map((x) => `<button class="li" data-item="${x.q.id}" style="width:100%;background:none;border:0;border-bottom:1px solid var(--color-sand);text-align:left;color:inherit"><span class="pill-cat ${CATS[c].cls}">${sm(CATS[c].icon, 14)}<span class="sr-only">${CATS[c].name}</span></span><div class="grow"><b style="font-size:14px">${esc(x.q.q)}</b><small>${esc(x.topic)}${p.prompts[x.q.id]?.discussed ? " · ✓ discussed" : ""}</small></div>${sm("right")}</button>`).join("")}</section>` : ""; }).join("")}
      <details class="card more" style="padding:12px 16px"><summary>How Kosht decides</summary>
        <p class="small">For each topic we look at how far apart your answers are on that question's scale (“Prefer not to say” is left out), and how much each of you said it matters.</p>
        <ul class="small" style="padding-left:18px"><li><b>High priority</b> — answers a couple of steps apart and someone marked it a deal-breaker, or at opposite ends and two of you marked it important.</li><li><b>Potential friction</b> — answers at opposite ends, or a couple of steps apart and someone marked it important.</li><li><b>Discuss</b> — a couple of steps apart and nobody marked it important, or close answers that someone marked important.</li><li><b>Aligned</b> — the same answer, or about one step apart.</li></ul>
        <p class="tiny muted">No AI and no hidden score. Results update when anyone's answers change.</p></details>
      <button class="btn btn-outline btn-block" id="agree">${sm("copy")} Copy our agreements</button>
      <a class="btn btn-primary btn-block" href="#/p1/decide" style="margin-top:10px">Make your decision ${arrowIc}</a>`);
    app.querySelectorAll("[data-cf]").forEach((b) => (b.onclick = () => { mapFilter = mapFilter === b.dataset.cf ? "all" : b.dataset.cf; viewMap(); }));
    app.querySelectorAll("[data-item]").forEach((b) => (b.onclick = () => itemSheet(items.find((x) => x.q.id === b.dataset.item))));
    app.querySelector("#regen")?.addEventListener("click", () => { p.mapAt = now(); save(); viewMap(); toast("Friction Map updated"); });
    app.querySelector("#agree").onclick = async () => {
      const lines = Object.entries(p.prompts).filter(([, v]) => v.note).map(([id, v]) => `• ${(DNA.concat(TRIAL).find((q) => q.id === id) || {}).prompt}\n  → ${v.note}`);
      if (!lines.length) return toast("No agreements yet — open a topic and add one");
      const text = `Our house agreements (${p.group.name || "Kosht group"})\n\n${lines.join("\n")}`;
      try { await navigator.clipboard.writeText(text); toast(`Copied ${lines.length} agreement${lines.length > 1 ? "s" : ""}`); } catch { toast(text); }
    };
  }
  function itemSheet(x) {
    const p = P(), c = CATS[x.cat], saved = p.prompts[x.q.id] || {};
    sheet(`<span class="pill-cat ${c.cls}" style="width:auto;padding:4px 10px;gap:6px;display:inline-flex">${sm(c.icon, 14)} ${c.name}</span>
      <h3 style="margin-top:10px">${esc(x.q.q)}</h3>
      <div class="side">${x.ans.map((m) => `<div class="side-row">${av(m.id)}<div class="grow"><b class="small">${esc(m.id === "me" ? "You" : m.name)}</b><div>${esc(ansText(x.q, m.a.v))}</div></div>${m.a.imp ? `<span class="tag ${m.a.imp === 2 ? "overdue" : "high"}">${IMP[m.a.imp]}</span>` : ""}</div>`).join("")}</div>
      <div class="banner" style="margin-top:10px">${I("help")}<span><b>Why this category:</b> ${esc(x.why)}</span></div>
      ${x.cat !== "aligned" ? `<h3 style="font-size:16px">Talk about it</h3><p class="small" style="margin:-4px 0 8px">${esc(x.q.prompt)}</p>
        <label class="field"><span>Your shared agreement <em>(optional)</em></span><textarea class="textarea" id="note" maxlength="300" placeholder="Write down what you agreed">${esc(saved.note || "")}</textarea></label>
        <label class="check" style="border:0"><input type="checkbox" id="disc" ${saved.discussed ? "checked" : ""}><span class="t small">We've discussed this</span></label>
        <button class="btn btn-primary btn-block" id="sv">Save</button>` : `<p class="small muted">You're on the same page here. 🎉</p>`}`, (el, close) => {
      el.querySelector("#sv")?.addEventListener("click", () => { p.prompts[x.q.id] = { discussed: el.querySelector("#disc").checked, note: el.querySelector("#note").value.trim() }; save(); close(); viewMap(); toast("Saved for your group"); });
    });
  }

  /* ================= Decision reflection ================= */
  function viewDecide() {
    const p = P();
    if (!p.mapAt) return (location.hash = "#/p1/match");
    const d = p.decision || {};
    const others = groupMembers().map((m) => ({ ...m, choice: "live", share: true })); // demo flatmates
    const all = d.choice && d.share && others.every((o) => o.share) ? [d.choice, ...others.map((o) => o.choice)] : null;
    const together = all && all.every((c) => c === "live");
    shell("match", `${title("Your decision", "#/p1/map")}
      <p class="small muted" style="margin-top:-6px">Only you see your answer. The group sees an overall outcome only if everyone chooses to share.</p>
      <section class="card"><b class="qtext">Did the Friction Map change, clarify or strengthen your decision?</b>
        <div class="opts" role="radiogroup">${Object.entries(DECIDE).map(([k, l]) => `<button type="button" class="opt" role="radio" aria-checked="${d.choice === k}" data-c="${k}">${l}</button>`).join("")}</div>
        <label class="field" style="margin-top:12px"><span>Private notes <em>(optional)</em></span><textarea class="textarea" id="notes" maxlength="300" style="min-height:70px">${esc(d.notes || "")}</textarea></label>
        <label class="check" style="border:0"><input type="checkbox" id="share" ${d.share ? "checked" : ""}><span class="t small">Include my choice in the group's overall outcome</span></label>
        <button class="btn btn-primary btn-block" id="sv">Save my decision</button></section>
      ${all ? `<section class="card" style="text-align:center">${together ? `<div style="max-width:180px;margin:0 auto">${A.ILLUS.celebrate()}</div><h3 class="teal">Everyone chose “We'll live together”</h3><p class="small muted">Lovely. Next, find a home together — or if you already have one, start Kosht 2.0.</p>
          <a class="btn btn-primary btn-block" href="#/p1/homes">Find a home together</a><button class="btn btn-outline btn-block" id="start2" style="margin-top:8px">Start Kosht 2.0</button>`
        : `<h3 class="teal">Not everyone's ready yet</h3><p class="small muted">That's okay — it's better to know now. You can keep talking, or start a new group.</p>`}</section>` : d.choice ? `<p class="small muted" style="text-align:center">${others.length ? `${others.map((o) => DEMO[o.id].name).join(" and ")} ${others.length > 1 ? "have" : "has"} shared. ` : ""}${d.share ? "" : "Share your choice to see the overall outcome."}</p>` : ""}`);
    let choice = d.choice;
    app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { choice = b.dataset.c; app.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
    app.querySelector("#sv").onclick = () => { if (!choice) return toast("Pick an option"); p.decision = { choice, notes: app.querySelector("#notes").value.trim(), share: app.querySelector("#share").checked, at: now() }; save(); viewDecide(); toast("Decision saved"); };
    app.querySelector("#start2")?.addEventListener("click", start2);
  }
  function start2() {
    if (api.hasHome()) return (location.hash = "#/home");
    st().entry = "p1"; save(); location.hash = "#/welcome/0";
  }

  /* ================= Homes ================= */
  const home = (id) => HOMES.find((h) => h.id === id);
  const verCount = (h) => h.ver.filter((v) => v === "c").length;
  const houseArt = (h, big) => `<svg viewBox="0 0 320 ${big ? 200 : 160}" role="img" aria-label="Illustration of ${esc(h.title)}" preserveAspectRatio="xMidYMid slice"><rect width="320" height="${big ? 200 : 160}" fill="${h.color}" opacity=".18"/>
    <circle cx="270" cy="40" r="20" fill="#F5C142" opacity=".8"/><rect x="70" y="${big ? 60 : 40}" width="180" height="${big ? 140 : 120}" rx="6" fill="#FFF6EE"/><rect x="70" y="${big ? 60 : 40}" width="180" height="16" fill="${h.color}"/>
    ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => `<rect x="${86 + c * 40}" y="${(big ? 88 : 66) + r * 30}" width="24" height="18" rx="3" fill="#BFE3F0"/>`).join("")).join("")}
    <rect x="145" y="${big ? 170 : 130}" width="30" height="30" fill="${h.color}"/><rect x="0" y="${big ? 196 : 156}" width="320" height="4" fill="#5DBB7A"/></svg>`;
  let filters = { max: 0, type: "", women: false, area: "", sort: "relevance" };
  function viewHomes(q) {
    const p = P(), savedOnly = q.get("saved") === "1";
    let list = HOMES.filter((h) => (!filters.max || h.rent <= filters.max) && (!filters.type || h.type === filters.type) && (!filters.women || h.women) && (!filters.area || h.area === filters.area) && (!savedOnly || p.favs.includes(h.id)));
    if (filters.sort === "low") list.sort((a, b) => a.rent - b.rent);
    if (filters.sort === "high") list.sort((a, b) => b.rent - a.rent);
    if (filters.sort === "new") list.sort((a, b) => a.from - b.from);
    const active = [filters.max, filters.type, filters.women, filters.area].filter(Boolean).length;
    shell("homes", `${title(savedOnly ? "Saved homes" : "Find a home", savedOnly ? "#/p1/homes" : "")}
      <div class="row" style="margin-bottom:12px"><button class="btn btn-outline btn-sm" id="flt">${sm("filter")} Filters${active ? ` (${active})` : ""}</button>
        <select class="select" id="sort" aria-label="Sort" style="min-height:40px;padding:6px 10px">${[["relevance", "Relevance"], ["new", "Available soonest"], ["low", "Rent: low to high"], ["high", "Rent: high to low"]].map(([k, l]) => `<option value="${k}" ${filters.sort === k ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      ${!savedOnly && p.favs.length ? `<a class="link" href="#/p1/homes?saved=1">${sm("heart", 16)} Saved (${p.favs.length})</a>` : ""}
      ${list.length ? list.map((h) => `<article class="card listing"><a href="#/p1/home/${h.id}" class="lart" aria-label="${esc(h.title)}">${houseArt(h)}</a>
        <button class="fav" data-fav="${h.id}" aria-pressed="${p.favs.includes(h.id)}" aria-label="${p.favs.includes(h.id) ? "Remove from saved" : "Save home"}">${I("heart")}</button>
        <a href="#/p1/home/${h.id}" style="text-decoration:none;color:inherit;display:block;padding-top:10px">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px"><b style="font-size:18px">${rupees(h.rent)}<span class="small muted" style="font-weight:500"> / person / month</span></b></div>
          <div style="font-weight:600">${esc(h.title)}</div><div class="small muted">${sm("pin", 14)} ${esc(h.area)}, Bengaluru · ${esc(h.type)} · from ${fmtDate(daysAhead(h.from))}</div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><span class="tag ${verCount(h) === 5 ? "ok" : "wait"}">${sm("shield", 12)} ${verCount(h)} of 5 checks done</span>${h.women ? `<span class="tag">Women-only building</span>` : ""}<span class="tag">${esc(h.partner)}</span></div></a></article>`).join("")
        : `<div class="empty">${I("building")}<p>${savedOnly ? "You haven't saved any homes yet." : "No homes match these filters. Try widening your budget or area."}</p>${active ? '<button class="btn btn-outline btn-sm" id="clr">Clear filters</button>' : ""}</div>`}
      <p class="tiny muted" style="text-align:center">Kosht doesn't own these homes. Listings come from owners, brokers and managers, and are reviewed before going live.</p>`);
    app.querySelector("#sort").onchange = (e) => { filters.sort = e.target.value; viewHomes(q); };
    app.querySelector("#clr")?.addEventListener("click", () => { filters = { max: 0, type: "", women: false, area: "", sort: filters.sort }; viewHomes(q); });
    app.querySelectorAll("[data-fav]").forEach((b) => (b.onclick = () => toggleFav(b.dataset.fav, () => viewHomes(q))));
    app.querySelector("#flt").onclick = () => sheet(`<h3>Filters</h3>
      <label class="field"><span>Max rent per person</span><select class="select" id="fm">${[[0, "Any"], [1000000, "₹10,000"], [1200000, "₹12,000"], [1500000, "₹15,000"]].map(([v, l]) => `<option value="${v}" ${filters.max == v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label class="field"><span>Area</span><select class="select" id="fa"><option value="">Anywhere</option>${[...new Set(HOMES.map((h) => h.area))].map((a) => `<option ${filters.area === a ? "selected" : ""}>${a}</option>`).join("")}</select></label>
      <label class="field"><span>Room type</span><select class="select" id="ft"><option value="">Any</option><option ${filters.type === "Private room" ? "selected" : ""}>Private room</option><option ${filters.type === "Shared room" ? "selected" : ""}>Shared room</option></select></label>
      <label class="check" style="border:0"><input type="checkbox" id="fw" ${filters.women ? "checked" : ""}><span class="t">Women-only building</span></label>
      <button class="btn btn-primary btn-block" id="ap">Show homes</button>`, (el, close) => {
      el.querySelector("#ap").onclick = () => { filters = { ...filters, max: +el.querySelector("#fm").value, area: el.querySelector("#fa").value, type: el.querySelector("#ft").value, women: el.querySelector("#fw").checked }; close(); viewHomes(q); };
    });
  }
  function toggleFav(id, rerender) {
    const f = P().favs, i = f.indexOf(id);
    if (i >= 0) f.splice(i, 1); else f.push(id);
    save(); rerender(); toast(i >= 0 ? "Removed from saved" : "Saved");
  }
  function viewHomeDetail(id) {
    const h = home(id), p = P();
    if (!h) { shell("homes", `<div class="empty" style="padding-top:60px">${I("help")}<h3 class="teal">This item isn't available</h3><a class="btn btn-primary" href="#/p1/homes">Back to homes</a></div>`); return; }
    shell("homes", `${title(esc(h.title), "#/p1/homes")}
      <div class="lart big" style="border-radius:var(--radius-lg);overflow:hidden;margin-bottom:12px">${houseArt(h, true)}</div>
      <div class="small muted">${sm("pin", 14)} ${esc(h.area)}, Bengaluru</div>
      <section class="card" style="margin-top:10px"><dl class="dl"><dt>Rent per person</dt><dd>${rupees(h.rent)} / month</dd><dt>Total rent</dt><dd>${rupees(h.total)} / month</dd><dt>Deposit</dt><dd>${rupees(h.deposit)}</dd><dt>Maintenance</dt><dd>${h.maint ? rupees(h.maint) + " / month" : "Included"}</dd><dt>Available from</dt><dd>${fmtDate(daysAhead(h.from))}</dd><dt>Room</dt><dd>${esc(h.type)} · ${h.rooms} room${h.rooms > 1 ? "s" : ""}</dd><dt>Furnishing</dt><dd>${esc(h.furnish)}</dd><dt>Listed by</dt><dd>${esc(h.partner)}</dd></dl></section>
      <section class="card"><div class="card-head"><h3>Amenities</h3></div><div class="chips">${h.amen.map((a) => `<span class="tag">${esc(a)}</span>`).join("")}${h.women ? '<span class="tag">Women-only building</span>' : ""}${h.pets ? '<span class="tag">Pets allowed</span>' : ""}</div>
        <div class="card-head" style="margin-top:12px"><h3>House rules</h3></div><ul class="small" style="margin:0;padding-left:18px">${h.rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ul></section>
      <section class="card"><div class="card-head"><h3>${I("shield")} Verification</h3><span class="tag ${verCount(h) === 5 ? "ok" : "wait"}">${verCount(h)} of 5 done</span></div>
        ${CHECKS.map(([name, desc], i) => { const v = VER_DETAIL[h.ver[i]](i, h); return `<div class="li" style="align-items:flex-start"><span class="tag ${v.cls}" style="flex:none">${sm(v.icon, 12)} ${v.label}</span><div class="grow"><b style="font-size:14px">${name}</b><small>${desc}</small><br><small>${esc(v.detail)}</small></div></div>`; }).join("")}
        <p class="tiny" style="margin:8px 0 0;color:var(--color-ink-soft)"><b>Verification confirms only the checks listed above.</b> It does not guarantee safety, quality, legal ownership or future availability.</p></section>
      <div class="row"><button class="btn btn-outline" id="fav" aria-pressed="${p.favs.includes(h.id)}">${sm("heart")} ${p.favs.includes(h.id) ? "Saved" : "Save"}</button><button class="btn btn-primary" id="book">Book a visit</button></div>
      <button class="btn btn-ghost btn-block" id="rep" style="margin-top:6px">${sm("flag")} Report this listing</button>
      <p class="tiny muted" style="text-align:center">Partner contact details are shared once a visit is confirmed.</p>`);
    app.querySelector("#fav").onclick = () => toggleFav(h.id, () => viewHomeDetail(id));
    app.querySelector("#book").onclick = () => bookSheet(h);
    app.querySelector("#rep").onclick = () => sheet(`<h3>Report this listing</h3>${["Fake or doesn't exist", "Misleading details or photos", "Feels unsafe", "Already rented"].map((r, k) => `<label class="radio-card"><input type="radio" name="r" value="${r}" ${k ? "" : "checked"}><span><b>${r}</b></span></label>`).join("")}
      <label class="field"><span>Details <em>(optional)</em></span><textarea class="textarea" id="rd" maxlength="300" style="min-height:70px"></textarea></label><button class="btn btn-primary btn-block" id="rs">Send report</button>`, (el, close) => {
      el.querySelector("#rs").onclick = () => { P().reports.push({ home: h.id, reason: el.querySelector("[name=r]:checked").value, note: el.querySelector("#rd").value.trim(), at: now() }); save(); close(); toast("Thanks — our team will review this listing"); };
    });
  }

  /* ================= Visits ================= */
  const completedCount = () => P().visits.filter((v) => v.status === "completed" && v.counted).length;
  const freeLeft = () => Math.max(0, 3 - completedCount());
  function bookSheet(h) {
    const slots = [1, 1, 2, 2, 3].map((d, k) => daysAhead(d, k % 2 ? 16 : 11));
    const fl = freeLeft();
    sheet(`<h3>Book a visit</h3><p class="small muted" style="margin-top:-6px">${esc(h.title)}, ${esc(h.area)}</p>
      <div class="field"><span>Pick a time</span><div class="chips" role="radiogroup">${slots.map((s, k) => `<button type="button" class="chip" role="radio" aria-checked="${k === 0}" data-s="${s}">${fmtDate(s)} · ${fmtTime(s)}</button>`).join("")}</div></div>
      ${groupMembers().length ? `<div class="field"><span>Who's coming?</span>${groupMembers().map((m) => `<label class="check" style="border:0"><input type="checkbox" data-co="${m.id}" checked><span class="t">${esc(DEMO[m.id].name)}</span></label>`).join("")}</div>` : ""}
      <div class="banner ${fl ? "" : "warn"}">${I("rupee")}<span>${fl ? `<b>This visit is free</b> — ${fl} of 3 free visits left.` : `<b>₹1,000 will be charged after the visit is completed</b> (test payment — no money charged).`} The visit fee is not rent and not a deposit.</span></div>
      <p class="tiny muted">Cancel at least 24 hours before and it won't count. If the partner cancels or doesn't show up, it never counts.</p>
      <button class="btn btn-primary btn-block" id="cf">Request visit</button>`, (el, close) => {
      let slot = slots[0];
      el.querySelectorAll("[data-s]").forEach((b) => (b.onclick = () => { slot = b.dataset.s; el.querySelectorAll("[data-s]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
      el.querySelector("#cf").onclick = () => {
        if (P().visits.some((v) => v.home === h.id && ["requested", "confirmed"].includes(v.status))) { close(); return toast("You already have a visit booked here"); }
        P().visits.unshift({ id: uid(), home: h.id, at: slot, co: [...el.querySelectorAll("[data-co]:checked")].map((c) => c.dataset.co), status: "requested", history: [["requested", now()]], fee: fl ? 0 : 100000 });
        save(); close(); location.hash = "#/p1/visits"; toast("Visit requested — the partner will confirm");
      };
    });
  }
  const V_LABEL = { requested: ["Requested", "wait"], confirmed: ["Confirmed", "ok"], completed: ["Completed", "ok"], cancelled_by_user: ["Cancelled", ""], cancelled_by_partner: ["Cancelled by partner", ""] };
  function viewVisits() {
    const p = P(), up = p.visits.filter((v) => ["requested", "confirmed"].includes(v.status)), past = p.visits.filter((v) => !["requested", "confirmed"].includes(v.status));
    const card = (v) => { const h = home(v.home), [lbl, cls] = V_LABEL[v.status];
      return `<section class="card"><div class="card-head"><h3 style="font-size:16px">${esc(h.title)}</h3><span class="tag ${cls}">${lbl}</span></div>
        <p class="small" style="margin:0">${sm("pin", 14)} ${esc(h.area)} · ${fmtDate(v.at)} at ${fmtTime(v.at)}${v.co.length ? ` · with ${v.co.map((c) => DEMO[c].name).join(", ")}` : ""}</p>
        <p class="tiny muted" style="margin:4px 0 0">${v.fee ? `₹1,000 after completion (test)` : "Free visit"}${v.status === "completed" && v.counted ? " · counted" : ""}</p>
        ${v.status === "confirmed" ? `<details class="more" style="margin-top:6px"><summary>Safety checklist</summary><ul class="small" style="padding-left:18px;margin:0"><li>Share your visit details with someone you trust</li><li>Visit in daylight if you can</li><li>Meet at the listed address, not somewhere else</li><li>Partner contact: ${esc(h.partner)} · +91 90000 0000X (demo)</li></ul></details>` : ""}
        ${v.feedback ? `<p class="small" style="margin:6px 0 0">Your feedback: matched the listing — <b>${esc(v.feedback.match)}</b></p>` : ""}
        <div class="row" style="margin-top:10px;flex-wrap:wrap">
          ${v.status === "requested" ? `<button class="btn btn-sm btn-soft" data-conf="${v.id}">Demo: partner confirms</button>` : ""}
          ${v.status === "confirmed" ? `<button class="btn btn-sm btn-outline" data-share="${v.id}">${sm("send", 16)} Share my visit</button><button class="btn btn-sm btn-soft" data-done="${v.id}">Demo: mark completed</button>` : ""}
          ${["requested", "confirmed"].includes(v.status) ? `<button class="btn btn-sm btn-danger" data-cancel="${v.id}">Cancel</button>` : ""}
          ${v.status === "completed" ? `${v.feedback ? "" : `<button class="btn btn-sm btn-outline" data-fb="${v.id}">Give feedback</button>`}<button class="btn btn-sm btn-primary" data-move="${v.id}">We're moving in here</button>` : ""}</div></section>`; };
    shell("visits", `${title("Visits")}
      <div class="banner">${I("info")}<span>First 3 completed visits are free, then ₹1,000 each (test payments). <b>${freeLeft()} free left.</b></span></div>
      ${up.length ? up.map(card).join("") : `<div class="card empty small">${I("calendar")}<p>No upcoming visits.</p><a class="btn btn-primary btn-sm" href="#/p1/homes">Find a home</a></div>`}
      ${past.length ? `<h3 class="teal" style="margin:14px 0 8px">History</h3>${past.map(card).join("")}` : ""}`);
    const find = (id) => p.visits.find((v) => v.id === id);
    const step = (v, s) => { v.status = s; v.history.push([s, now()]); save(); viewVisits(); };
    app.querySelectorAll("[data-conf]").forEach((b) => (b.onclick = () => { step(find(b.dataset.conf), "confirmed"); toast("Visit confirmed — safety checklist added"); }));
    app.querySelectorAll("[data-done]").forEach((b) => (b.onclick = () => { const v = find(b.dataset.done); v.counted = true; step(v, "completed"); }));
    app.querySelectorAll("[data-cancel]").forEach((b) => (b.onclick = () => { const v = find(b.dataset.cancel), late = new Date(v.at) - Date.now() < 864e5;
      confirmDialog("Cancel this visit?", late ? "It's less than 24 hours away, so it will count as one of your visits." : "It's more than 24 hours away, so it won't count.", "Cancel visit", () => { if (late) v.counted = true; step(v, "cancelled_by_user"); }, true); }));
    app.querySelectorAll("[data-share]").forEach((b) => (b.onclick = async () => { const v = find(b.dataset.share), h = home(v.home);
      const text = `My Kosht visit: ${h.title}, ${h.area}, Bengaluru · ${fmtDate(v.at)} at ${fmtTime(v.at)} · with ${h.partner}`;
      if (navigator.share) { try { await navigator.share({ title: "My visit", text }); } catch {} } else { try { await navigator.clipboard.writeText(text); toast("Visit details copied — send them to someone you trust"); } catch { toast(text); } } }));
    app.querySelectorAll("[data-fb]").forEach((b) => (b.onclick = () => sheet(`<h3>Did the home match the listing?</h3><div class="chips" role="radiogroup">${["Yes", "Partly", "No"].map((o, k) => `<button type="button" class="chip" role="radio" aria-checked="${k === 0}" data-m="${o}">${o}</button>`).join("")}</div>
      <label class="field" style="margin-top:12px"><span>Notes <em>(optional)</em></span><textarea class="textarea" id="fn" maxlength="300" style="min-height:70px"></textarea></label><button class="btn btn-primary btn-block" id="fs">Send feedback</button>`, (el, close) => {
      let m = "Yes"; el.querySelectorAll("[data-m]").forEach((x) => (x.onclick = () => { m = x.dataset.m; el.querySelectorAll("[data-m]").forEach((y) => y.setAttribute("aria-checked", y === x)); }));
      el.querySelector("#fs").onclick = () => { find(b.dataset.fb).feedback = { match: m, note: el.querySelector("#fn").value.trim() }; save(); close(); viewVisits(); toast("Thanks for the feedback"); };
    })));
    app.querySelectorAll("[data-move]").forEach((b) => (b.onclick = () => confirmDialog("Moving in? 🎉", "Kosht 2.0 helps you run your home together: chores, expenses, vibes and alerts.", "Start Kosht 2.0", start2)));
  }

  /* ================= Profile & consent ================= */
  function viewMe() {
    if (!P().profile) return viewSetup();
    const p = P(), me = st().me;
    const cons = [
      ["dna", "Living DNA", "Shared with your group in the Friction Map"],
      ["trial", "KOSHT Trial answers", "Shared with your group in the Friction Map"],
    ];
    shell("me", `<div class="profile-head">${av("me", "lg")}<h2>${esc(myName())}</h2><div class="small muted">${ageRange()} · ${esc(me.city || "Bengaluru")}${me.occupation ? " · " + esc(me.occupation) : ""}</div></div>
      <section class="card"><div class="card-head"><h3>${I("lock")} Privacy &amp; consent</h3></div>
        ${cons.map(([k, n, d]) => `<div class="li"><div class="grow"><b>${n}</b><small>${p.consent[k] ? `${d} · since ${fmtDate(p.consent[k + "At"] || p.dna.at || now())}` : "Only you"}</small></div>${p.consent[k] ? `<button class="btn btn-sm btn-danger" data-rev="${k}">Revoke</button>` : `<span class="tag">Private</span>`}</div>`).join("")}
        <p class="tiny muted" style="margin:8px 0 0">Revoking takes effect straight away. Your group sees “No longer shared”.</p></section>
      <section class="card menu">
        <a href="#/p1/dna">${I("edit")} Edit my Living DNA<span class="chev">${I("right")}</span></a>
        <a href="#/vibe?change=1">${I("smile")} ${me.vibe ? "Change" : "Pick"} my vibe character<span class="chev">${I("right")}</span></a>
        <button id="edit">${I("user")} Edit profile<span class="chev">${I("right")}</span></button>
        ${api.hasHome() ? `<a href="#/home">${I("home")} Go to my home (Kosht 2.0)<span class="chev">${I("right")}</span></a>` : `<button id="s2">${I("home")} Already living together? Start Kosht 2.0<span class="chev">${I("right")}</span></button>`}
        <a href="#/p1/help">${I("help")} How Kosht works<span class="chev">${I("right")}</span></a>
        <a href="tel:112">${I("shield")} Report a safety concern / emergency: 112<span class="chev">${I("right")}</span></a>
        <button id="reset" style="color:var(--color-danger)">${I("logout")} Reset demo &amp; start over</button></section>`);
    app.querySelectorAll("[data-rev]").forEach((b) => (b.onclick = () => confirmDialog("Stop sharing?", "Your group will no longer see these answers, and the Friction Map will be hidden until everyone shares again.", "Stop sharing", () => { p.consent[b.dataset.rev] = false; p.consent[b.dataset.rev + "At"] = now(); save(); viewMe(); toast("No longer shared"); }, true)));
    app.querySelector("#s2")?.addEventListener("click", () => { st().entry = "direct"; save(); location.hash = "#/welcome/0"; });
    app.querySelector("#edit").onclick = () => viewSetup();
    app.querySelector("#reset").onclick = () => confirmDialog("Reset Kosht on this device?", "This deletes everything you've entered in this browser. It can't be undone.", "Reset everything", api.reset, true);
  }
  function viewHelp() {
    shell("me", `${title("How Kosht works", "#/p1")}${howItWorks()}
      <section class="card"><div class="card-head"><h3>${I("shield")} What Kosht is — and isn't</h3></div><ul class="small" style="padding-left:18px;margin:0;display:grid;gap:6px">
        <li>Kosht doesn't own listed homes or do repairs. We connect you with owners, brokers, managers and partners.</li>
        <li>Verification labels say exactly what was checked, when and by whom — never “safe” or “guaranteed”.</li>
        <li>Your Living DNA and Trial answers are shared only when you say so, and you can stop any time.</li>
        <li>Payments in this demo are simulated. No money is charged.</li></ul></section>`);
  }

  /* ================= router ================= */
  function route(parts, q) {
    const [r, a] = parts;
    if (!r) return viewHome();
    const v = { setup: viewSetup, dna: () => viewDna(a), match: viewMatch, pass: viewPass, trial: () => viewTrial(a), map: viewMap, decide: viewDecide, homes: () => viewHomes(q), home: () => viewHomeDetail(a), visits: viewVisits, me: viewMe, help: viewHelp }[r];
    if (!v) return viewHome();
    if (r !== "setup" && r !== "help" && !P().profile) return viewSetup();
    v();
  }
  return { hello, route, computeMap, DNA, TRIAL };
};
