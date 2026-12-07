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

  /* ================= people (fictional demo profiles) ================= */
  // Each person's dna array follows the DNA question order above. Only PUBLIC answers appear on their card;
  // the rest is shown only after a mutual "compare Living DNA" consent.
  const AREAS = ["Koramangala", "HSR Layout", "Indiranagar", "Whitefield", "Bellandur", "Jayanagar", "Marathahalli", "Electronic City"];
  const MOVE = ["As soon as possible", "Within a month", "In 2–3 months", "Flexible"];
  const HOMEPREF = { women: "Women-only home", mixed: "Mixed home is fine" };
  const qById = (id) => DNA.find((q) => q.id === id);
  const BI = DNA.findIndex((q) => q.id === "budget");
  const BUDGET = qById("budget").opts;
  const col = (k) => DNA.map((q) => q[k]);
  const LIKE_LIMIT = 25;
  const PUBLIC = ["sleep", "tidy", "noise", "guests", "smoke", "diet", "pets"];
  const SHORT = { sleep: "Sleep time", tidy: "Tidiness", noise: "Noise level", guests: "Guests", smoke: "Smoking & drinking", diet: "Kitchen food", pets: "Pets" };
  const HL = {
    sleep: ["Early to bed", "Asleep by midnight", "Night owl", "Night owl"],
    tidy: ["Relaxed about mess", "Relaxed about mess", "Fairly tidy", "Very tidy", "Very tidy"],
    noise: ["Likes it quiet", "Likes it quiet", "Some noise is fine", "Noise is fine", "Noise is fine"],
    guests: ["Rarely has guests", "Guests now and then", "Loves having people over", "Loves having people over"],
    smoke: ["No smoking or drinking", "Drinks occasionally", "Okay with drinking", "Okay with smoking"],
    diet: ["Vegetarian kitchen", "Eggs are fine", "Non-veg, separate utensils", "Any food"],
    pets: ["No pets", "Small pets okay", "Pet-friendly", "Has a pet"],
  };
  const DEMO_ME = [1, 1, 2, 1, 3, 2, 0, 1, 1, 1, 2, 1, 1, 1, 1, 1, 2, 2, 2, 1, 3, 0, 1, 3, 2, 2, 1, 1];
  const DEMO_IMP = { tidy: 1, noise: 2, smoke: 1 };
  const PEOPLE = [
    { id: "p", name: "Priya", age: 24, occ: "UX researcher", area: "HSR Layout", vibe: "sun", move: 1, home: "women", verified: true, likesYou: true, dna: col("p"), imp: { tidy: 2, pets: 2, diet: 1 },
      bio: "Researcher by day, terrible baker by night. Looking for a calm, tidy home with people who like Sunday chai.",
      replies: ["Hiii! 👋 Your profile made me smile — I'm also team early mornings.", "I'm looking around HSR or Koramangala, ideally moving within a month. You?", "Want to compare our Living DNA? Easier than 20 questions over chat 😄", "Ananya is also looking — maybe the three of us could do the Trial together?"] },
    { id: "a", name: "Ananya", age: 23, occ: "Analyst at a fintech", area: "Koramangala", vibe: "heart", move: 0, home: "mixed", verified: true, likesYou: true, asksDna: true, dna: col("a"), imp: { noise: 1, overnight: 1 },
      bio: "Analyst, weekend trekker, and the friend who always has snacks. Easy-going and happy to split a streaming plan.",
      replies: ["Heyy! So glad we matched 😊", "I sent you a request to compare Living DNA — saves us a lot of guessing.", "My only real non-negotiable is having friends over sometimes. The rest I'm flexible on!", "Shall we start a group and do the Trial? I've heard it's actually fun."] },
    { id: "meher", name: "Meher", age: 25, occ: "Software engineer", area: "Bellandur", vibe: "triangle", move: 2, home: "women", verified: true, likesYou: false, dna: [2, 3, 3, 1, 2, 1, 1, 1, 1, 2, 0, 2, 0, 1, 1, 1, 2, 1, 2, 0, 4, 0, 0, 2, 2, 1, 1, 3], imp: { noise: 2 },
      bio: "Backend engineer, night owl, plant parent. Quiet on weekdays, big fan of a slow Sunday brunch.",
      replies: ["Hi! Sorry, just finished a late deploy 😅", "I mostly work from home and keep odd hours — is that okay with you?", "Happy to compare Living DNA if you'd like."] },
    { id: "sana", name: "Sana", age: 22, occ: "MBA student", area: "Indiranagar", vibe: "flower", move: 1, home: "mixed", verified: true, likesYou: true, dna: [2, 2, 1, 2, 2, 1, 0, 1, 3, 1, 2, 3, 3, 2, 3, 2, 2, 3, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3], imp: { parties: 1 },
      bio: "MBA student, amateur DJ, always up for a plan. Looking for a fun, chill home close to the Metro.",
      replies: ["Hiii 🎧", "Fair warning: I love hosting! But I'm good about cleaning up after.", "What's your ideal weekend at home?"] },
    { id: "kavya", name: "Kavya", age: 26, occ: "Resident doctor", area: "Jayanagar", vibe: "square", move: 0, home: "women", verified: false, likesYou: false, dna: [0, 1, 0, 0, 4, 3, 2, 3, 0, 0, 0, 0, 0, 0, 0, 1, 3, 2, 3, 1, 3, 0, 0, 3, 3, 0, 0, 0], imp: { tidy: 2, smoke: 2, diet: 1 },
      bio: "Resident doctor on rotating shifts. I need a clean, calm space to crash — and I always bring back chikki.",
      replies: ["Hi! Between shifts right now 🙈", "I'm particular about a clean kitchen — and it's vegetarian for me. Hope that's alright.", "Let's compare Living DNA when you get a chance."] },
    { id: "ishita", name: "Ishita", age: 24, occ: "Content writer", area: "HSR Layout", vibe: "splat", move: 3, home: "mixed", verified: true, likesYou: true, dna: [3, 3, 3, 1, 2, 1, 2, 1, 1, 0, 1, 2, 1, 1, 1, 2, 1, 1, 2, 2, 3, 1, 1, 2, 1, 3, 1, 1], imp: { pets: 2 },
      bio: "Writer, cat person (Mochi comes with me!), and a big fan of quiet mornings.",
      replies: ["Hello! Mochi says hi too 🐱", "Just to be upfront — I'm moving with my cat. Are you okay with pets?", "If that works, I'd love to compare Living DNA."] },
    { id: "tanvi", name: "Tanvi", age: 23, occ: "Data scientist", area: "Whitefield", vibe: "hexagon", move: 1, home: "women", verified: true, likesYou: false, dna: [1, 1, 2, 1, 3, 2, 3, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 3, 3, 2, 1, 1, 3, 3, 1, 0, 1], imp: { budget: 1 },
      bio: "Data scientist who meal-preps on Sundays. Organised, budget-conscious, and big on fair splits.",
      replies: ["Hey! 👋", "I like keeping a shared expense tracker — I promise I'm not scary about it 😄", "Where are you looking?"] },
    { id: "zoya", name: "Zoya", age: 27, occ: "Architect", area: "Koramangala", vibe: "circle", move: 2, home: "mixed", verified: false, likesYou: false, dna: [1, 2, 1, 2, 3, 2, 1, 2, 2, 1, 1, 2, 2, 2, 2, 2, 3, 2, 2, 1, 2, 1, 1, 3, 2, 2, 2, 3], imp: {},
      bio: "Architect, sketchbook always in my bag. Looking for a bright room and flatmates who like design-y chats.",
      replies: ["Hi there!", "I'm flexible on most things — I just want good light and good people.", "Want to compare Living DNA?"] },
  ];
  const hash = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  function personAns(src, id, q) {
    const pp = PEOPLE.find((x) => x.id === id);
    if (!pp) return null;
    if (src === "dna") return { v: pp.dna[DNA.indexOf(q)], imp: pp.imp[q.id] || 0 };
    if (q[id] !== undefined) return { v: q[id], imp: q[id + "Imp"] || 0 };
    return { v: hash(id + q.id) % q.opts.length, imp: 0 };
  }

  /* ================= state ================= */
  const st = () => api.st;
  function P() {
    const s = st();
    if (!s.p1) s.p1 = {};
    const d = { profile: false, prefsDone: false, prefs: { areas: [], move: 3, home: "women", bio: "" }, dna: { a: {}, done: false, at: null }, consent: { dna: false, trial: false }, group: null, pass: null, trial: { a: {}, done: false, at: null }, mapAt: null, prompts: {}, decision: null, favs: [], visits: [], reports: [], likes: {}, likeLog: [], matches: [], blocked: [], verified: null, undo: null };
    for (const k in d) if (s.p1[k] === undefined) s.p1[k] = d[k];
    return s.p1;
  }
  const dnaCount = () => DNA.filter((q) => P().dna.a[q.id]).length;
  const trialCount = () => TRIAL.filter((q) => P().trial.a[q.id]).length;
  const groupMembers = () => (P().group ? P().group.members.filter((m) => m.status === "accepted") : []);
  const myName = () => st().me.name || "You";
  const person = (id) => PEOPLE.find((x) => x.id === id);
  const nameOf = (id) => (id === "me" ? myName() : person(id)?.name || "Someone");
  const matchOf = (id) => P().matches.find((m) => m.id === id);
  const isBlocked = (id) => P().blocked.some((b) => b.id === id);
  const mutualDna = (id) => { const m = matchOf(id); return !!(m && m.share.me && m.share.them); };
  const vibeColor = (v) => (A.VIBES.find((x) => x.id === v) || {}).color || "#0085A0";
  const unreadTotal = () => P().matches.reduce((n, m) => n + (m.unread || 0), 0);
  const myv = (id) => { const a = P().dna.a[id]; return a && a.v !== null && a.v !== undefined ? a.v : null; };
  const pdv = (pp, id) => { const v = pp.dna[DNA.findIndex((q) => q.id === id)]; return v === undefined ? null : v; };
  const gapOf = (q, a, b) => Math.abs(a - b) / ((q.type === "scale" ? 5 : q.opts.length) - 1);
  // Re-draw the current Part 1 screen without closing open sheets or jumping to the top (used by simulated replies).
  function rerender() {
    const [path, qs] = location.hash.replace(/^#/, "").split("?");
    const parts = path.split("/").filter(Boolean);
    if (parts[0] !== "p1" || document.querySelector(".scrim")) return;
    const y = window.scrollY; route(parts.slice(1), new URLSearchParams(qs || "")); if (parts[1] !== "chat") window.scrollTo(0, y);
  }
  const later = (ms, fn) => setTimeout(() => { fn(); save(); rerender(); }, ms);

  /* ================= chrome ================= */
  const av = (id, size = "") => {
    const vibe = id === "me" ? st().me.vibe : person(id)?.vibe;
    return `<span class="avatar ${size}">${vibe ? A.vibeSvg(vibe) : `<span class="initials">${esc(nameOf(id)[0] || "?")}</span>`}</span>`;
  };
  const vbadge = (on) => (on ? `<span class="vtick" title="ID verified (demo)"><span class="sr-only">ID verified</span>${sm("check", 11)}</span>` : "");
  const header = () => `<header class="hdr"><div class="hdr-band">
      <a class="icon-btn" href="#/p1/me" aria-label="Your profile" style="padding:0">${av("me")}</a>${A.logo()}
      <a class="icon-btn" href="${api.hasHome() ? "#/home" : "#/p1/help"}" aria-label="${api.hasHome() ? "Go to your home (Kosht 2.0)" : "How Kosht works"}" style="color:#fff">${I(api.hasHome() ? "home" : "help")}</a>
    </div><svg class="hdr-wave" viewBox="0 0 400 22" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H400V8C330 22 270 22 200 12S70 0 0 14Z" fill="var(--color-teal)"/></svg></header>`;
  const nav = (on) => {
    const u = unreadTotal();
    const it = (href, ic, label, key, badge) => `<a href="${href}" class="${on === key ? "on" : ""}" ${on === key ? 'aria-current="page"' : ""}><span class="pill">${I(ic)}${badge ? `<span class="nbadge">${badge}<span class="sr-only"> unread</span></span>` : ""}</span>${label}</a>`;
    return `<nav class="nav nav5" aria-label="Main"><svg class="wave" viewBox="0 0 400 18" preserveAspectRatio="none" aria-hidden="true"><path d="M0 18V10C70 0 130 0 200 8S330 18 400 6V18Z" fill="var(--color-teal)"/></svg>
      <div class="nav-bar">${it("#/p1", "sparkle", "Discover", "discover")}${it("#/p1/chats", "chat", "Chats", "chats", u)}${it("#/p1/group", "users", "Group", "group")}${it("#/p1/homes", "building", "Homes", "homes")}${it("#/p1/me", "user", "Me", "me")}</div></nav>`;
  };
  const shell = (on, body) => { const ob = !P().profile || !P().prefsDone; app.innerHTML = `${header()}<main class="screen" id="main"${ob ? ' style="padding-bottom:40px"' : ""}>${body}</main>${ob ? "" : nav(on)}`; };
  const title = (t, back) => `<div class="page-title">${back ? `<a class="icon-btn" href="${back}" aria-label="Back">${I("left")}</a>` : ""}<h2>${t}</h2></div>`;
  const progress = (n, total, label) => `<div class="pbar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}" aria-label="${esc(label)}"><i style="width:${Math.round((n / total) * 100)}%"></i></div>`;
  const stepDots = (n) => `<ol class="stepdots" aria-label="Setup, step ${n} of 3">${["Profile", "Preferences", "Living DNA"].map((l, i) => `<li class="${i + 1 < n ? "done" : i + 1 === n ? "cur" : ""}">${l}</li>`).join("")}</ol>`;
  const demoNote = (t) => `<div class="banner demo">${sm("sparkle", 20)}<span>${t}</span></div>`;
  const notAvail = (back) => shell("discover", `<div class="empty" style="padding-top:60px">${I("help")}<h3 class="teal">This isn't available</h3><p class="small">It may have been removed, or you're no longer matched.</p><a class="btn btn-primary" href="${back}">Go back</a></div>`);
  const needVerify = (next, why) => confirmDialog("Verify your ID first", why, "Verify now", () => (location.hash = "#/p1/verify?next=" + encodeURIComponent(next)));
  const needDna = () => confirmDialog("Finish your Living DNA first", "It takes about 8 minutes. People see only a few highlights; your full answers stay private unless you choose to share them.", "Continue Living DNA", () => (location.hash = "#/p1/dna"));

  /* ================= landing + demo ================= */
  function hello() {
    app.innerHTML = `<div class="onb"><div class="onb-top"><span></span></div>
      <div class="onb-body" style="padding-top:10px">
        <div style="font-size:64px;color:var(--color-teal)">${A.logo()}</div>
        <p style="margin-top:0;font-family:var(--font-heading);font-size:20px;color:var(--color-teal-strong)">Your safe Shell-ter</p>
        <div class="onb-art" style="max-width:240px">${A.ILLUS.house()}</div>
        <h1>Find people you can <span class="o">live with</span></h1>
        <p>Match with people who live like you, talk for free, and try living together before you sign a lease.</p>
        <div style="width:100%;max-width:320px;margin-top:20px;display:grid;gap:10px">
          <a class="btn btn-primary btn-block" href="#/p1">Find my flatmates ${arrowIc}</a>
          <button class="btn btn-soft btn-block" id="demo">${sm("sparkle")} Try the demo, filled in for you</button>
          <button class="btn btn-outline btn-block" id="direct">Already living together? Set up your home</button>
        </div></div><div class="onb-foot" style="height:100px">${A.wave()}</div></div>`;
    app.querySelector("#direct").onclick = () => { st().entry = "direct"; save(); location.hash = "#/welcome/0"; };
    app.querySelector("#demo").onclick = startDemo;
  }
  function startDemo() {
    const s = st(), p = P();
    s.demo = true;
    Object.assign(s.me, { name: s.me.name || "Riya", dob: s.me.dob || "2002-05-10", gender: s.me.gender || "woman", city: s.me.city || "Bengaluru", occupation: s.me.occupation || "Product designer", vibe: s.me.vibe || "star" });
    if (!p.prefsDone) p.prefs = { areas: ["Koramangala", "HSR Layout"], move: 1, home: "women", bio: "Product designer who loves plants, filter coffee and quiet weeknights. Up early, asleep by midnight." };
    if (!p.dna.done) { DNA.forEach((q, i) => { if (!p.dna.a[q.id]) p.dna.a[q.id] = { v: DEMO_ME[i], imp: DEMO_IMP[q.id] || 0 }; }); p.dna.at = now(); }
    save(); location.hash = "#/p1/setup";
  }
  const onboarding = () => !P().profile || !P().prefsDone || !P().dna.done;

  /* ================= profile setup (step 1) ================= */
  function viewSetup() {
    const me = st().me, p = P(), demo = st().demo && !p.profile;
    let vibe = me.vibe || "";
    shell("me", `${title("Set up your profile", p.profile && !onboarding() ? "#/p1/me" : "")}
      ${onboarding() ? stepDots(1) : ""}
      ${demo ? demoNote("<b>Demo:</b> we've filled this in. Change anything you like, then continue.") : `<p class="muted" style="margin-top:-6px">Just the basics. You choose who sees what.</p>`}
      <form id="f" novalidate>
        <label class="field" id="fn"><span>Display name</span><input class="input" name="name" maxlength="40" autocomplete="given-name" value="${esc(me.name)}"><div class="err">Please add your name.</div><div class="tiny muted">Shown on your profile card</div></label>
        <label class="field" id="fd"><span>Date of birth</span><input class="input" type="date" name="dob" value="${esc(me.dob || "")}" max="${api.todayISO()}"><div class="err" id="dobErr">Please add your date of birth.</div><div class="tiny muted">Only used to confirm you're 18+. Others see your age, never the date.</div></label>
        <label class="field"><span>I am</span><select class="select" name="gender">${[["woman", "A woman"], ["man", "A man"], ["nonbinary", "Non-binary"]].map(([v, l]) => `<option value="${v}" ${(me.gender || "woman") === v ? "selected" : ""}>${l}</option>`).join("")}</select><div class="tiny muted">Only used to respect everyone's living preferences. Not shown on your card.</div></label>
        <label class="field"><span>City</span><select class="select" name="city"><option>Bengaluru</option></select><div class="tiny muted">Kosht is starting in Bengaluru.</div></label>
        <label class="field"><span>Work or study <em>(optional)</em></span><input class="input" name="occ" maxlength="60" value="${esc(me.occupation || "")}" placeholder="e.g. Product designer"></label>
        <div class="field" id="fv"><span>Pick your vibe character</span><div class="vpick" role="radiogroup" aria-label="Vibe character">${A.VIBES.map((v) => `<button type="button" role="radio" aria-checked="${vibe === v.id}" aria-label="${v.name}" data-vibe="${v.id}">${A.vibeSvg(v.id)}</button>`).join("")}</div><div class="err">Pick a character.</div><div class="tiny muted">Your avatar. No photos needed.</div></div>
        <button class="btn btn-primary btn-block">Continue ${arrowIc}</button></form>`);
    const f = app.querySelector("#f");
    f.querySelectorAll("[data-vibe]").forEach((b) => (b.onclick = () => { vibe = b.dataset.vibe; f.querySelectorAll("[data-vibe]").forEach((x) => x.setAttribute("aria-checked", x === b)); app.querySelector("#fv").classList.remove("invalid"); }));
    f.onsubmit = (e) => {
      e.preventDefault();
      const name = f.name.value.trim(), dob = f.dob.value;
      app.querySelector("#fn").classList.toggle("invalid", !name);
      let dobBad = !dob, msg = "Please add your date of birth.";
      if (dob && ageOf(dob) < 18) { dobBad = true; msg = "Kosht is for adults 18 and over. We hope to see you when you're 18!"; }
      app.querySelector("#dobErr").textContent = msg;
      app.querySelector("#fd").classList.toggle("invalid", dobBad);
      app.querySelector("#fv").classList.toggle("invalid", !vibe);
      if (!name) return f.name.focus(); if (dobBad) return f.dob.focus(); if (!vibe) return;
      Object.assign(st().me, { name, dob, gender: f.gender.value, city: "Bengaluru", occupation: f.occ.value.trim(), vibe });
      const first = !p.profile; p.profile = true; save();
      if (first || !p.prefsDone) location.hash = "#/p1/prefs"; else { toast("Profile saved"); location.hash = "#/p1/me"; }
    };
  }
  const ageOf = (dob) => { const d = new Date(dob), t = new Date(); let age = t.getFullYear() - d.getFullYear(); if (t < new Date(t.getFullYear(), d.getMonth(), d.getDate())) age--; return age; };
  const ageRange = () => (st().me.dob ? ageOf(st().me.dob) : "—");

  /* ================= preferences (step 2) ================= */
  const isPhone = (t) => /(?:^|\D)(?:\+?91|0)?[6-9]\d{9}(?!\d)/.test(t.replace(/[\s().-]/g, ""));
  const SOCIAL = /(@[a-z0-9_.]{3,}|instagram|\binsta\b|snapchat|whatsapp|telegram)/i;
  const MONEY = /\b(token|advance|deposit|upi|gpay|google ?pay|phonepe|paytm|bank|transfer|send (me )?money|pay (you|me))\b/i;
  function viewPrefs() {
    const p = P(), pr = { ...p.prefs, areas: [...p.prefs.areas] };
    let budget = myv("budget") ?? 1;
    const first = !p.prefsDone;
    shell("me", `${title("What you're looking for", first ? "#/p1/setup" : "#/p1/me")}
      ${onboarding() ? stepDots(2) : ""}
      ${st().demo && first ? demoNote("<b>Demo:</b> filled in for you. Tweak anything.") : ""}
      <form id="f" novalidate>
        <div class="field" id="fa"><span>Areas you'd live in <em>(up to 3)</em></span><div class="chips">${AREAS.map((a) => `<button type="button" class="chip" aria-pressed="${pr.areas.includes(a)}" data-area="${a}">${a}</button>`).join("")}</div><div class="err">Pick at least one area.</div></div>
        <div class="field"><span>Rent budget (your share, per month)</span><div class="opts" role="radiogroup" aria-label="Budget">${BUDGET.map((b, k) => `<button type="button" class="opt" role="radio" aria-checked="${budget === k}" data-b="${k}">${b}</button>`).join("")}</div></div>
        <div class="field"><span>When do you want to move?</span><div class="chips" role="radiogroup" aria-label="Move-in">${MOVE.map((m, k) => `<button type="button" class="chip" role="radio" aria-checked="${pr.move === k}" data-m="${k}">${m}</button>`).join("")}</div></div>
        <div class="field"><span>I'd like to live in a…</span>${Object.entries(HOMEPREF).map(([k, l]) => `<label class="radio-card"><input type="radio" name="home" value="${k}" ${pr.home === k ? "checked" : ""}><span><b>${l}</b><small>${k === "women" ? "You'll only see women who also want a women-only home, or are open to one." : "You'll see anyone whose preferences include you."}</small></span></label>`).join("")}
          <div class="tiny muted">We only show you people whose preferences include you, and the other way round.</div></div>
        <label class="field" id="fb"><span>About you <em>(optional)</em></span><textarea class="textarea" name="bio" maxlength="160" placeholder="A line or two about how you live">${esc(pr.bio)}</textarea><div class="err">For your safety, leave out phone numbers and social handles. Chat on Kosht first.</div><div class="tiny muted">Shown on your card · 160 characters</div></label>
        <button class="btn btn-primary btn-block">${first ? "Continue" : "Save"} ${arrowIc}</button></form>`);
    const f = app.querySelector("#f");
    f.querySelectorAll("[data-area]").forEach((b) => (b.onclick = () => {
      const a = b.dataset.area, i = pr.areas.indexOf(a);
      if (i >= 0) pr.areas.splice(i, 1); else { if (pr.areas.length >= 3) return toast("Pick up to 3 areas"); pr.areas.push(a); }
      b.setAttribute("aria-pressed", i < 0); app.querySelector("#fa").classList.remove("invalid");
    }));
    f.querySelectorAll("[data-b]").forEach((b) => (b.onclick = () => { budget = +b.dataset.b; f.querySelectorAll("[data-b]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
    f.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { pr.move = +b.dataset.m; f.querySelectorAll("[data-m]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
    f.onsubmit = (e) => {
      e.preventDefault();
      const bio = f.bio.value.trim(), bioBad = isPhone(bio) || SOCIAL.test(bio);
      app.querySelector("#fa").classList.toggle("invalid", !pr.areas.length);
      app.querySelector("#fb").classList.toggle("invalid", bioBad);
      if (!pr.areas.length) return app.querySelector("#fa").scrollIntoView({ block: "center" });
      if (bioBad) return f.bio.focus();
      p.prefs = { ...pr, home: f.home.value, bio };
      p.dna.a.budget = { ...(p.dna.a.budget || { imp: 0 }), v: budget }; p.dna.at = now();
      p.prefsDone = true; save();
      if (!first) { toast("Preferences saved"); location.hash = "#/p1/me"; }
      else location.hash = p.dna.done ? "#/p1" : dnaCount() === DNA.length ? "#/p1/dna/review" : "#/p1/dna";
    };
  }

  /* ================= Discover (free) ================= */
  let dTab = "discover", dFilter = { area: "", verified: false, budget: false };
  const visible = (pp) => !isBlocked(pp.id) && !(pp.home === "women" && (st().me.gender || "woman") !== "woman");
  const passesFilter = (pp) => (!dFilter.area || pp.area === dFilter.area) && (!dFilter.verified || pp.verified) && (!dFilter.budget || pdv(pp, "budget") === myv("budget"));
  const deck = () => PEOPLE.filter((pp) => visible(pp) && !P().likes[pp.id] && passesFilter(pp))
    .sort((x, y) => (P().prefs.areas.includes(y.area) ? 1 : 0) - (P().prefs.areas.includes(x.area) ? 1 : 0));
  const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  const likesToday = () => P().likeLog.filter((t) => new Date(t).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }) === today()).length;
  const highlights = (get) => PUBLIC.map((id) => { const v = get(id); return v === null ? null : HL[id][v]; }).filter((t, i, arr) => t && arr.indexOf(t) === i);
  function inCommon(pp) {
    const p = P(), out = [];
    if (p.prefs.areas.includes(pp.area)) out.push("Area");
    if (myv("budget") !== null && myv("budget") === pdv(pp, "budget")) out.push("Budget");
    if (p.prefs.move === pp.move || pp.move === 3 || p.prefs.move === 3) out.push("Move-in time");
    PUBLIC.forEach((id) => { const a = myv(id); if (a !== null && gapOf(qById(id), a, pdv(pp, id)) <= 0.34) out.push(SHORT[id]); });
    return out.slice(0, 6);
  }
  function personCard(pp, full) {
    const self = pp.id === "me", m = !self && matchOf(pp.id), liked = !self && P().likes[pp.id]?.v === "like";
    const common = self ? [] : inCommon(pp), b = pdv(pp, "budget");
    return `<article class="dcard">
      <div class="dcard-art" style="--vc:${vibeColor(pp.vibe)}"><span class="avatar xl">${pp.vibe ? A.vibeSvg(pp.vibe) : ""}</span>
        <div class="dcard-tags">${!self && pp.likesYou && !m && !liked ? `<span class="tag likes">${sm("heart", 12)} Likes you</span>` : ""}${m ? `<span class="tag ok">${sm("chat", 12)} Matched</span>` : ""}${pp.verified ? `<span class="tag ok">${sm("shield", 12)} ID verified</span>` : `<span class="tag">Not verified yet</span>`}</div></div>
      <div class="dcard-body">
        <h3>${esc(pp.name)}${pp.age ? `, ${pp.age}` : ""}</h3><div class="small muted">${esc(pp.occ || "")}${pp.occ && pp.area ? " · " : ""}${pp.area ? `${sm("pin", 13)} ${esc(pp.area)}` : ""}</div>
        ${pp.bio ? `<p class="small" style="margin:10px 0">${esc(pp.bio)}</p>` : ""}
        <div class="facts">${b !== null ? `<span>${sm("rupee", 14)} ${BUDGET[b]}</span>` : ""}<span>${sm("calendar", 14)} ${MOVE[pp.move]}</span><span>${sm("home", 14)} ${HOMEPREF[pp.home]}</span></div>
        <div class="chips" style="margin-top:10px;gap:6px">${highlights((id) => pdv(pp, id)).map((t) => `<span class="tag">${t}</span>`).join("")}</div>
        ${self ? "" : common.length ? `<div class="common"><b>${sm("sparkle", 14)} You line up on</b><div class="chips" style="gap:6px">${common.map((c) => `<span class="tag on">${c}</span>`).join("")}</div></div>` : P().dna.done ? `<div class="common"><b>Different styles</b> <span class="small">· worth a chat to see how you'd work it out.</span></div>` : ""}
        ${full || self ? "" : `<a class="link" href="#/p1/person/${pp.id}" style="padding:10px 0 0;display:inline-block">See full profile</a>`}
      </div></article>`;
  }
  function viewDiscover() {
    const p = P(), d = deck(), cur = d[0];
    const likedYou = PEOPLE.filter((pp) => visible(pp) && pp.likesYou && !p.likes[pp.id]);
    const waiting = PEOPLE.filter((pp) => visible(pp) && p.likes[pp.id]?.v === "like" && !matchOf(pp.id));
    const activeF = [dFilter.area, dFilter.verified, dFilter.budget].filter(Boolean).length;
    const canUndo = p.undo && p.likes[p.undo]?.v === "pass";
    shell("discover", `
      <div class="seg" role="tablist"><button role="tab" aria-selected="${dTab === "discover"}" data-tab="discover">Discover</button><button role="tab" aria-selected="${dTab === "likes"}" data-tab="likes">Likes${likedYou.length + waiting.length ? ` (${likedYou.length + waiting.length})` : ""}</button></div>
      ${nudges()}
      ${dTab === "discover" ? `
        <div class="row" style="margin-bottom:10px;align-items:center"><span class="small muted" style="flex:1">${d.length ? `${d.length} ${d.length > 1 ? "people" : "person"} to see` : ""}</span><button class="btn btn-outline btn-sm" id="flt" style="flex:none">${sm("filter")} Filters${activeF ? ` (${activeF})` : ""}</button></div>
        ${cur ? `<div id="dc">${personCard(cur)}</div>
          <div class="dact"><button class="round pass" id="pass" aria-label="Pass on ${esc(cur.name)}">${I("x")}</button><button class="round undo" id="undo" aria-label="Undo last pass" ${canUndo ? "" : "disabled"}>${I("repeat")}</button><button class="round like" id="like" aria-label="Like ${esc(cur.name)}">${I("heart")}</button></div>
          <p class="tiny muted" style="text-align:center">${Math.max(0, LIKE_LIMIT - likesToday())} likes left today · No scores, ever · Matching and chatting are free</p>`
        : `<div class="card empty">${I("sparkle")}<h3 class="teal">You've seen everyone for now</h3><p class="small">${activeF ? "Try widening your filters." : "New people join every day. Meanwhile, check your likes and chats."}</p>${activeF ? `<button class="btn btn-outline btn-sm" id="clr">Clear filters</button>` : `<button class="btn btn-outline btn-sm" data-tab="likes">See likes</button>`}</div>`}`
      : likesTab(likedYou, waiting)}`);
    app.querySelectorAll("[data-tab]").forEach((b) => (b.onclick = () => { dTab = b.dataset.tab; viewDiscover(); }));
    app.querySelectorAll("[data-likeback]").forEach((b) => (b.onclick = () => like(b.dataset.likeback)));
    app.querySelectorAll("[data-likesback]").forEach((b) => (b.onclick = () => makeMatch(b.dataset.likesback)));
    app.querySelector("#clr")?.addEventListener("click", () => { dFilter = { area: "", verified: false, budget: false }; viewDiscover(); });
    app.querySelector("#flt")?.addEventListener("click", () => sheet(`<h3>Filters</h3>
      <label class="field"><span>Area</span><select class="select" id="fa"><option value="">Any area</option>${AREAS.map((a) => `<option ${dFilter.area === a ? "selected" : ""}>${a}</option>`).join("")}</select></label>
      <label class="check" style="border:0"><input type="checkbox" id="fv" ${dFilter.verified ? "checked" : ""}><span class="t">ID-verified people only</span></label>
      <label class="check" style="border:0"><input type="checkbox" id="fb" ${dFilter.budget ? "checked" : ""}><span class="t">Same budget as me</span></label>
      <button class="btn btn-primary btn-block" id="ap">Show people</button>`, (el, close) => {
      el.querySelector("#ap").onclick = () => { dFilter = { area: el.querySelector("#fa").value, verified: el.querySelector("#fv").checked, budget: el.querySelector("#fb").checked }; close(); viewDiscover(); };
    }));
    if (!cur || dTab !== "discover") return;
    app.querySelector("#like").onclick = () => like(cur.id);
    app.querySelector("#pass").onclick = () => pass(cur.id);
    app.querySelector("#undo").onclick = () => { delete p.likes[p.undo]; p.undo = null; save(); viewDiscover(); };
    api.swipe(app.querySelector("#dc"), (dir) => (dir > 0 ? pass(cur.id) : like(cur.id)));
  }
  const likesTab = (likedYou, waiting) => `
    <h3 class="teal" style="margin:4px 0 8px">Liked you</h3>
    ${likedYou.length ? `<section class="card" style="padding:4px 16px">${likedYou.map((pp) => `<div class="li">${av(pp.id)}<div class="grow"><b>${esc(pp.name)}, ${pp.age} ${vbadge(pp.verified)}</b><small>${esc(pp.occ)} · ${esc(pp.area)}</small></div><a class="btn btn-sm btn-outline" href="#/p1/person/${pp.id}">View</a><button class="btn btn-sm btn-primary" data-likeback="${pp.id}">Like back</button></div>`).join("")}</section>` : `<p class="small muted">No new likes right now.</p>`}
    <h3 class="teal" style="margin:16px 0 8px">Waiting for a reply</h3>
    ${waiting.length ? `<section class="card" style="padding:4px 16px">${waiting.map((pp) => `<div class="li">${av(pp.id)}<div class="grow"><b>${esc(pp.name)}</b><small>You liked them · ${fmtWhen(P().likes[pp.id].at)}</small></div><button class="btn btn-sm btn-soft" data-likesback="${pp.id}">Demo: ${esc(pp.name)} likes you back</button></div>`).join("")}</section>` : `<p class="small muted">Nobody yet. Likes you send wait here until they reply.</p>`}
    <p class="tiny muted" style="margin-top:12px">Seeing who liked you is free. Kosht never charges to match or chat.</p>`;
  function nudges() {
    const p = P(), out = [];
    if (!p.dna.done) out.push(`<a class="card next-card" href="#/p1/dna"><span class="tiny" style="opacity:.85">Before you can like anyone</span><b>Finish your Living DNA</b><span class="small">${dnaCount()} of ${DNA.length} answered · about 8 minutes</span><span class="go">${arrowIc}</span></a>`);
    else if (!p.verified) out.push(`<a class="banner" href="#/p1/verify?next=%23%2Fp1" style="text-decoration:none;color:inherit">${I("shield")}<span><b>Get ID-verified.</b> Verified profiles get more replies, and you'll need it before paying or booking a visit.</span></a>`);
    const u = unreadTotal();
    if (u) out.push(`<a class="banner" href="#/p1/chats" style="text-decoration:none;color:inherit">${I("chat")}<span>You have <b>${u} new message${u > 1 ? "s" : ""}</b>.</span></a>`);
    return out.join("");
  }
  function like(id) {
    const p = P(), pp = person(id);
    if (!p.dna.done) return needDna();
    if (likesToday() >= LIKE_LIMIT) return toast(`You've used today's ${LIKE_LIMIT} likes. More tomorrow, which keeps Kosht spam-free.`);
    p.likes[id] = { v: "like", at: now() }; p.likeLog.push(now()); p.undo = null;
    if (pp.likesYou) makeMatch(id); else { save(); toast(`Like sent to ${pp.name}`); nextCard(); }
  }
  const nextCard = () => { rerender(); if (location.hash === "#/p1") window.scrollTo(0, 0); };
  function pass(id) { const p = P(); p.likes[id] = { v: "pass", at: now() }; p.undo = id; save(); nextCard(); }
  function makeMatch(id) {
    const p = P(), pp = person(id);
    p.likes[id] = p.likes[id]?.v === "like" ? p.likes[id] : { v: "like", at: now() };
    if (!matchOf(id)) p.matches.unshift({ id, at: now(), msgs: [{ sys: true, text: `You matched with ${pp.name}. Chatting is free.`, at: now() }], ri: 0, unread: 0, share: { me: false, them: false }, asked: null });
    save(); nextCard();
    if (pp.asksDna) later(5000, () => { const m = matchOf(id); if (!m || m.asked) return; m.asked = "them"; m.share.them = true; m.msgs.push({ sys: true, text: `${pp.name} shared their Living DNA and asked to compare.`, at: now() }); if (location.hash !== "#/p1/chat/" + id) m.unread++; });
    sheet(`<div style="text-align:center"><div class="matchpair">${av("me", "lg")}${av(id, "lg")}</div><h3 class="teal" style="font-size:28px;margin:12px 0 4px">It's a match!</h3><p class="small">You and ${esc(pp.name)} both liked each other.<br>Chatting is always free.</p>
      <a class="btn btn-primary btn-block" href="#/p1/chat/${id}" data-x>Say hi to ${esc(pp.name)}</a><button class="btn btn-ghost btn-block" data-x style="margin-top:6px">Keep browsing</button></div>`, (el, close) => el.querySelectorAll("[data-x]").forEach((b) => b.addEventListener("click", close)));
  }
  function viewPerson(id) {
    const pp = person(id), p = P();
    if (!pp || isBlocked(id) || !visible(pp)) return notAvail("#/p1");
    const m = matchOf(id), liked = p.likes[id]?.v === "like";
    shell(m ? "chats" : "discover", `${title(esc(pp.name), m ? `#/p1/chat/${id}` : "#/p1")}
      ${personCard(pp, true)}
      ${m ? `<div class="row"><a class="btn btn-primary" href="#/p1/chat/${id}">${sm("chat")} Chat</a>${mutualDna(id) ? `<a class="btn btn-outline" href="#/p1/compare/${id}">Compare Living DNA</a>` : ""}</div>`
        : liked ? `<p class="small muted" style="text-align:center">You liked ${esc(pp.name)}. If they like you back, you can chat.</p>`
        : `<div class="row"><button class="btn btn-outline" id="pass">${sm("x")} Pass</button><button class="btn btn-primary" id="like">${sm("heart")} Like</button></div>`}
      <div class="card small" style="margin-top:14px"><b class="teal">What you can see</b><p style="margin:4px 0 0">Cards show basics and a few lifestyle highlights. ${esc(pp.name)}'s full Living DNA is shared only if you match and you both agree to compare.</p></div>
      <button class="btn btn-ghost btn-block" id="rep" style="color:var(--color-danger)">${sm("flag")} Report or block ${esc(pp.name)}</button>`);
    app.querySelector("#like")?.addEventListener("click", () => like(id));
    app.querySelector("#pass")?.addEventListener("click", () => { pass(id); location.hash = "#/p1"; });
    app.querySelector("#rep").onclick = () => reportSheet(id);
  }

  /* ================= Chats (free, matches only) ================= */
  function viewChats() {
    const ms = P().matches.filter((m) => person(m.id) && !isBlocked(m.id));
    shell("chats", `${title("Chats")}
      ${ms.length ? `<p class="tiny muted" style="margin:-6px 0 4px">Only people you've matched with can message you.</p>${ms.map((m) => { const pp = person(m.id), last = m.msgs[m.msgs.length - 1];
        return `<a class="thread" href="#/p1/chat/${m.id}">${av(m.id)}<div class="grow"><b>${esc(pp.name)} ${vbadge(pp.verified)}</b><small>${last ? esc(last.sys ? last.text : (last.from === "me" ? "You: " : "") + last.text) : ""}</small></div><div class="end">${last ? fmtWhen(last.at) : ""}${m.unread ? `<br><span class="badge">${m.unread}<span class="sr-only"> unread</span></span>` : ""}</div></a>`; }).join("")}`
      : `<div class="card empty">${I("chat")}<h3 class="teal">No chats yet</h3><p class="small">When you and someone both like each other, you can chat here for free.</p><a class="btn btn-primary btn-sm" href="#/p1">Discover people</a></div>`}`);
  }
  const drafts = {};
  let typing = null;
  function dnaBar(m, pp) {
    if (m.share.me && m.share.them) return `<div class="dnabar ok">${sm("check", 18)}<span class="grow">You've both shared your Living DNA.</span><a class="btn btn-sm btn-primary" href="#/p1/compare/${pp.id}">Compare</a></div>`;
    if (m.share.them && !m.share.me && m.asked !== "declined") return `<div class="dnabar">${sm("users", 18)}<span class="grow"><b>${esc(pp.name)}</b> wants to compare Living DNA. You'd both see each other's full answers.</span><button class="btn btn-sm btn-primary" data-share>Share mine</button><button class="btn btn-sm btn-ghost" data-decline>Not now</button></div>`;
    if (m.share.me) return `<div class="dnabar">${sm("clock", 18)}<span class="grow">You shared your Living DNA. Waiting for ${esc(pp.name)}.</span></div>`;
    return `<div class="dnabar">${sm("sparkle", 18)}<span class="grow">Want to know more? Compare your full Living DNA. Free, and only if you both agree.</span><button class="btn btn-sm btn-outline" data-share>Ask to compare</button></div>`;
  }
  function viewChat(id) {
    const m = matchOf(id), pp = person(id);
    if (!m || !pp || isBlocked(id)) return notAvail("#/p1/chats");
    m.unread = 0; save();
    app.innerHTML = `<div class="convo"><div class="convo-head"><a class="icon-btn" href="#/p1/chats" aria-label="Back to chats" style="color:#fff">${I("left")}</a>
        <a href="#/p1/person/${id}" style="display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;flex:1;min-width:0">${av(id)}<div><b>${esc(pp.name)}</b><div class="tiny" style="opacity:.9">${pp.verified ? "ID verified (demo)" : "Not ID-verified yet"} · matched ${fmtDate(m.at)}</div></div></a>
        <button class="icon-btn" id="menu" aria-label="Chat options" style="color:#fff">${I("settings")}</button></div>
      <div class="msgs" id="msgs" aria-live="polite">
        <div class="sysnote">${sm("shield", 14)} Keep chatting on Kosht until you've met. Never pay anyone before a visit and a signed agreement.</div>
        ${m.msgs.map((x) => (x.sys ? `<div class="sysmsg">${esc(x.text)}</div>` : `<div class="msg ${x.from === "me" ? "me" : ""}">${esc(x.text)}<time>${fmtTime(x.at)}</time></div>`)).join("")}
        ${typing === id ? `<div class="msg typing"><span class="sr-only">${esc(pp.name)} is typing</span><i></i><i></i><i></i></div>` : ""}
      </div>
      ${dnaBar(m, pp)}
      <div id="warn"></div>
      <form class="composer" id="f"><label class="sr-only" for="m">Message</label><input class="input" id="m" placeholder="Message ${esc(pp.name)}" maxlength="1000" autocomplete="off" value="${esc(drafts[id] || "")}"><button class="icon-btn" aria-label="Send">${I("send")}</button></form></div>`;
    const input = app.querySelector("#m"), warn = app.querySelector("#warn");
    window.scrollTo(0, document.body.scrollHeight);
    input.oninput = () => (drafts[id] = input.value);
    app.querySelector("[data-share]")?.addEventListener("click", () => shareDna(id));
    app.querySelector("[data-decline]")?.addEventListener("click", () => { m.asked = "declined"; m.msgs.push({ sys: true, text: "You said not now. You can share whenever you're ready.", at: now() }); save(); viewChat(id); });
    app.querySelector("#menu").onclick = () => chatMenu(id);
    let confirmed = false;
    app.querySelector("#f").onsubmit = (e) => {
      e.preventDefault();
      const t = input.value.trim(); if (!t) return;
      const risk = MONEY.test(t) ? "money" : isPhone(t) || SOCIAL.test(t) ? "contact" : null;
      if (risk && !confirmed) {
        warn.innerHTML = `<div class="warnbox">${I(risk === "money" ? "alert" : "shield")}<div><b>${risk === "money" ? "Hold on before talking money" : "Sharing contact details?"}</b><p class="small" style="margin:2px 0 8px">${risk === "money" ? "Never pay a token, advance or deposit before you've visited the home and signed an agreement. Kosht never asks you to pay anyone in chat." : "Once you move off Kosht we can't help if something goes wrong. Many people wait until they've met."}</p><div class="row"><button type="button" class="btn btn-sm btn-outline" data-edit>Edit message</button><button type="button" class="btn btn-sm btn-primary" data-anyway>Send anyway</button></div></div></div>`;
        warn.querySelector("[data-edit]").onclick = () => { warn.innerHTML = ""; input.focus(); };
        warn.querySelector("[data-anyway]").onclick = () => { confirmed = true; app.querySelector("#f").requestSubmit(); };
        return;
      }
      m.msgs.push({ from: "me", text: t, at: now() }); drafts[id] = ""; save();
      if (m.ri < pp.replies.length) {
        typing = id; viewChat(id);
        setTimeout(() => { typing = null; const mm = matchOf(id); if (!mm) return; mm.msgs.push({ from: id, text: pp.replies[mm.ri++], at: now() }); if (location.hash !== "#/p1/chat/" + id) mm.unread++; save(); rerender(); }, 1500);
      } else viewChat(id);
    };
  }
  function chatMenu(id) {
    const m = matchOf(id), pp = person(id);
    sheet(`<h3>${esc(pp.name)}</h3>
      <a class="sheet-opt" href="#/p1/person/${id}" data-x>${sm("user")} View profile</a>
      ${mutualDna(id) ? `<a class="sheet-opt" href="#/p1/compare/${id}" data-x>${sm("list")} Compare Living DNA</a>` : m.share.me ? "" : `<button class="sheet-opt" data-act="share">${sm("list")} Ask to compare Living DNA</button>`}
      <button class="sheet-opt" data-act="group">${sm("userplus")} Invite to my group</button>
      <button class="sheet-opt" data-act="unmatch">${sm("x")} Unmatch</button>
      <button class="sheet-opt" data-act="report" style="color:var(--color-danger)">${sm("flag")} Block &amp; report</button>`, (el, close) => {
      el.querySelectorAll("[data-x]").forEach((b) => b.addEventListener("click", close));
      el.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => { close(); ({ share: () => shareDna(id), group: () => inviteToGroup(id), report: () => reportSheet(id),
        unmatch: () => confirmDialog(`Unmatch ${pp.name}?`, "Your chat will be deleted for both of you, and you won't see each other in Discover again.", "Unmatch", () => { unmatch(id); location.hash = "#/p1/chats"; toast("Unmatched"); }, true) })[b.dataset.act](); }));
    });
  }
  function shareDna(id) {
    const p = P(), m = matchOf(id), pp = person(id);
    if (!p.dna.done) return needDna();
    confirmDialog(`Share your Living DNA with ${pp.name}?`, `${pp.name} will see all your answers (except any marked "Prefer not to say"). You can stop sharing any time in Me → Privacy.`, "Share my Living DNA", () => {
      m.share.me = true; m.shareAt = now(); if (m.asked === "declined") m.asked = null;
      m.msgs.push({ sys: true, text: m.share.them ? `You shared your Living DNA with ${pp.name}. You can now compare side by side.` : `You shared your Living DNA and asked ${pp.name} to compare.`, at: now() });
      save(); rerender();
      if (!m.share.them) later(2000, () => { const mm = matchOf(id); if (!mm || !mm.share.me || mm.share.them) return; mm.share.them = true; mm.msgs.push({ sys: true, text: `${pp.name} shared their Living DNA. You can now compare side by side.`, at: now() }); if (location.hash !== "#/p1/chat/" + id) mm.unread++; });
    });
  }
  function unmatch(id) { const p = P(); p.matches = p.matches.filter((m) => m.id !== id); p.likes[id] = { v: "pass", at: now() }; removeFromGroup(id); save(); }
  function reportSheet(id) {
    const pp = person(id);
    sheet(`<h3>Report or block ${esc(pp.name)}</h3><p class="small muted" style="margin-top:-6px">${esc(pp.name)} won't be told who reported them. Blocking hides you from each other and ends any chat.</p>
      ${["Asked me for money or a deposit", "Fake profile or pretending to be someone else", "Harassment or inappropriate messages", "Seems under 18", "Something else"].map((r, k) => `<label class="radio-card"><input type="radio" name="r" value="${r}" ${k ? "" : "checked"}><span><b>${r}</b></span></label>`).join("")}
      <label class="field"><span>Details <em>(optional)</em></span><textarea class="textarea" id="rd" maxlength="300" style="min-height:70px"></textarea></label>
      <label class="check" style="border:0"><input type="checkbox" id="rb" checked><span class="t small">Also block ${esc(pp.name)}</span></label>
      <button class="btn btn-danger btn-block" id="rs">Send report</button>
      <p class="tiny muted" style="text-align:center">Our safety team reviews reports within 24 hours (demo). In an emergency, call 112.</p>`, (el, close) => {
      el.querySelector("#rs").onclick = () => {
        const p = P(), blk = el.querySelector("#rb").checked;
        p.reports.push({ person: id, reason: el.querySelector("[name=r]:checked").value, note: el.querySelector("#rd").value.trim(), at: now() });
        if (blk) { if (!isBlocked(id)) p.blocked.push({ id, at: now() }); unmatch(id); }
        save(); close(); toast(blk ? `Reported and blocked ${pp.name}` : "Thanks. Our safety team will review this.");
        if (blk) location.hash = "#/p1";
      };
    });
  }
  function removeFromGroup(id) {
    const p = P(), g = p.group;
    if (!g || !g.members.some((m) => m.id === id)) return;
    g.members = g.members.filter((m) => m.id !== id); g.meReady = false; g.members.forEach((m) => (m.ready = false));
    if (p.pass && !trialStarted()) { p.pass = null; g.pay = null; toast(`${nameOf(id)} left your group. Everyone's payment is refunded (test).`); }
    else if (p.pass) { p.mapAt = null; g.changed = now(); }
    else if (g.pay) { g.pay = null; toast(`${nameOf(id)} left your group. Shares already paid are refunded (test).`); }
  }

  /* ================= Compare Living DNA (free, mutual consent) ================= */
  let cmpF = "all";
  function viewCompare(id) {
    const pp = person(id);
    if (!pp || !matchOf(id)) return notAvail("#/p1/chats");
    if (!mutualDna(id)) { shell("chats", `${title("Compare Living DNA", `#/p1/chat/${id}`)}<div class="card empty">${I("lock")}<h3 class="teal">Not shared yet</h3><p class="small">You can compare once you've both agreed to share your Living DNA.</p><a class="btn btn-primary btn-sm" href="#/p1/chat/${id}">Back to chat</a></div>`); return; }
    const MK = { same: ["Same", "ok"], close: ["Close", ""], chat: ["Worth a chat", "wait"], na: ["Not answered", ""] };
    const rows = DNA.map((q, i) => { const a = myv(q.id), b = pp.dna[i]; const g = a === null ? null : gapOf(q, a, b); return { q, a, b, mk: g === null ? "na" : g === 0 ? "same" : g <= 0.34 ? "close" : "chat" }; });
    const nChat = rows.filter((r) => r.mk === "chat").length;
    shell("chats", `${title("Living DNA, side by side", `#/p1/chat/${id}`)}
      <div class="cmp-head">${av("me", "md")}<b>You</b><span class="muted">&amp;</span>${av(id, "md")}<b>${esc(pp.name)}</b></div>
      <div class="banner">${I("info")}<span>No scores. “Worth a chat” just means your answers are a couple of steps apart.</span></div>
      <div class="seg" role="tablist"><button role="tab" data-cf="all" aria-selected="${cmpF === "all"}">All ${DNA.length}</button><button role="tab" data-cf="chat" aria-selected="${cmpF === "chat"}">Worth a chat (${nChat})</button></div>
      ${SECTIONS.map((s, si) => { const rs = rows.filter((r) => r.q.s === si && (cmpF === "all" || r.mk === "chat")); return rs.length ? `<section class="card"><div class="card-head"><h3>${s}</h3></div>${rs.map((r) => `<div class="cmp-row"><div class="cmp-q"><b>${esc(r.q.q)}</b><span class="tag ${MK[r.mk][1]}">${MK[r.mk][0]}</span></div><div class="cmp-ans"><div><span class="tiny muted">You</span>${r.a === null ? "Prefer not to say" : esc(ansText(r.q, r.a))}</div><div><span class="tiny muted">${esc(pp.name)}</span>${esc(ansText(r.q, r.b))}</div></div></div>`).join("")}</section>` : ""; }).join("")}
      <section class="card upsell"><h3 class="teal" style="margin-bottom:6px">Thinking of living together?</h3><p class="small" style="margin:0 0 6px">Start a group of up to 3. When everyone taps “I'm in”, unlock the <b>KOSHT Trial</b>: ${TRIAL.length} real-life scenarios and a Friction Map that explains every difference, with prompts to talk it through.</p><p class="small" style="margin:0 0 10px"><b>₹399 per group.</b> One person pays or you split it, and only after everyone's in.</p><button class="btn btn-primary btn-block" id="inv">${sm("userplus")} Invite ${esc(pp.name)} to a group</button></section>`);
    app.querySelectorAll("[data-cf]").forEach((b) => (b.onclick = () => { cmpF = b.dataset.cf; viewCompare(id); }));
    app.querySelector("#inv").onclick = () => inviteToGroup(id);
  }

  /* ================= ID verification (demo) ================= */
  function viewVerify(q) {
    const p = P(), next = q.get("next") || "#/p1/me";
    if (p.verified) {
      shell("me", `${title("ID verification", "#/p1/me")}<div class="card" style="text-align:center"><span class="tag ok" style="font-size:14px;padding:6px 12px">${sm("shield", 14)} ID verified</span><p class="small">Verified ${fmtDate(p.verified.at)} via ${esc(p.verified.by)}</p><ul class="small" style="text-align:left;padding-left:18px">${p.verified.checks.map((c) => `<li>${c}</li>`).join("")}</ul><p class="tiny muted">We keep only this result and the date, never your Aadhaar number or ID images.</p></div>`);
      return;
    }
    shell("me", `${title("Verify your ID", next.startsWith("#/p1/me") ? "#/p1/me" : next)}
      <div class="verify-hero">${I("shield")}</div>
      <p class="small" style="text-align:center">Verification keeps Kosht safer for everyone. You'll need it before paying for a Compatibility Pass or booking a home visit.</p>
      <section class="card"><div class="card-head"><h3>What we check</h3></div><ul class="small" style="padding-left:18px;margin:0;display:grid;gap:4px"><li>Your name matches your government ID</li><li>You're 18 or older</li><li>A quick selfie matches your ID photo</li></ul>
        <div class="card-head" style="margin-top:12px"><h3>What we keep</h3></div><p class="small" style="margin:0">Only “verified”, your name and the date. <b>We never store your Aadhaar number or ID images.</b></p></section>
      <label class="check" style="border:0"><input type="checkbox" id="ok"><span class="t small">I agree to share my name and date of birth from DigiLocker with Kosht for verification</span></label>
      <div class="banner warn">${I("info")}<span><b>Demo:</b> no real ID is checked. Tapping verify simulates a successful check.</span></div>
      <button class="btn btn-primary btn-block" id="go" disabled>Verify with DigiLocker (demo)</button>`);
    const go = app.querySelector("#go");
    app.querySelector("#ok").onchange = (e) => (go.disabled = !e.target.checked);
    go.onclick = () => { go.disabled = true; go.textContent = "Checking…"; setTimeout(() => { p.verified = { at: now(), by: "DigiLocker (demo)", checks: ["Name matches government ID", "Age 18+ confirmed", "Selfie matches ID photo"] }; save(); toast("You're ID-verified"); location.hash = next; }, 900); };
  }

  /* ================= Living DNA ================= */
  function viewDna(stepStr) {
    const p = P();
    if (stepStr === "review") return viewDnaReview();
    let step = stepStr === undefined ? firstOpenSection() : Math.max(0, Math.min(SECTIONS.length - 1, +stepStr || 0));
    const qs = DNA.filter((q) => q.s === step);
    const answeredHere = () => qs.every((q) => p.dna.a[q.id]);
    shell("me", `<div class="page-title"><a class="icon-btn" href="${step ? "#/p1/dna/" + (step - 1) : P().dna.done ? "#/p1/me" : "#/p1/prefs"}" aria-label="Back">${I("left")}</a><h2 style="flex:1">Living DNA</h2><span class="small muted">${step + 1} / ${SECTIONS.length}</span></div>
      ${progress(dnaCount(), DNA.length, "Living DNA progress")}
      <p class="small muted" style="margin:6px 0 14px">${dnaCount()} of ${DNA.length} answered · about ${Math.max(1, Math.round(((DNA.length - dnaCount()) / DNA.length) * 8))} min left · saves as you go</p>
      <h3 class="teal" style="margin-bottom:10px">${SECTIONS[step]}</h3>
      ${qs.map((q) => questionCard(q, p.dna.a[q.id])).join("")}
      <div class="banner">${I("lock")}<span>Your full answers stay private. Only a few highlights appear on your card, and matches see more only if you both agree.</span></div>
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
    shell("me", `${title("Review your Living DNA", p.dna.done ? "#/p1/me" : "#/p1/dna/6")}
      ${onboarding() ? stepDots(3) : ""}
      ${st().demo && !p.dna.done ? demoNote("<b>Demo:</b> answers are filled in. Edit any section, then save.") : ""}
      ${missing.length ? `<div class="banner warn">${I("alert")}<span>${missing.length} question${missing.length > 1 ? "s" : ""} left. <a class="link" href="#/p1/dna/${missing[0].s}" style="padding:0">Finish them</a></span></div>` : ""}
      ${SECTIONS.map((s, si) => `<section class="card"><div class="card-head"><h3>${s}</h3><a class="link" href="#/p1/dna/${si}">Edit</a></div>
        ${DNA.filter((q) => q.s === si).map((q) => { const a = p.dna.a[q.id]; return `<div class="li" style="padding:6px 0"><div class="grow"><small>${esc(q.q)}</small><b style="font-size:14px">${a ? (a.v === null ? "Prefer not to say" : esc(ansText(q, a.v))) : "—"}</b></div>${PUBLIC.includes(q.id) ? `<span class="tag" title="Shown on your profile card">${sm("eye", 12)} On card</span>` : ""}${a && a.v !== null && a.imp ? `<span class="tag ${a.imp === 2 ? "overdue" : "high"}">${IMP[a.imp]}</span>` : ""}</div>`; }).join("")}</section>`).join("")}
      <section class="card"><h3 class="teal" style="margin-bottom:8px">${I("shield").replace("<svg", '<svg width="20" height="20" style="vertical-align:-4px"')} Who sees what</h3>
        <ul class="small" style="padding-left:18px;margin:0;display:grid;gap:4px"><li>Answers marked <b>On card</b> show as short highlights on your profile.</li><li>Everything else stays private.</li><li>A match sees your full answers only if you both agree to compare, and you can stop sharing any time.</li></ul></section>
      <button class="btn btn-primary btn-block" id="done" ${missing.length ? "disabled" : ""}>${p.dna.done ? "Save changes" : "Save and start discovering"}</button>`);
    app.querySelector("#done").onclick = () => { const first = !p.dna.done; p.dna.done = true; p.dna.at = now(); save(); toast(first ? "Living DNA saved. Let's find your people!" : "Living DNA updated"); location.hash = first ? "#/p1" : "#/p1/me"; };
  }
  const ansText = (q, v) => (q.type === "scale" ? `${v + 1} of 5 (${v <= 1 ? q.ends[0] : v >= 3 ? q.ends[1] : "in between"})` : q.opts[v]);

  /* ================= Group: match → compare (free) → everyone says "I'm in" → pay → Trial → Map ================= */
  const trialStarted = () => trialCount() > 0 || P().trial.done;
  const allIn = (g) => !!g && g.members.length >= 1 && g.members.every((m) => m.status === "accepted" && m.ready) && g.meReady;
  const newGroup = () => ({ name: "", code: "GRP-" + uid().slice(0, 5).toUpperCase(), members: [], at: now(), meReady: false, pay: null });
  function viewGroup() {
    const p = P(), g = p.group;
    if (!g) {
      const eligible = p.matches.filter((m) => mutualDna(m.id) && !isBlocked(m.id));
      shell("group", `${title("Your group")}
        <div class="card" style="text-align:center"><div style="max-width:200px;margin:0 auto">${A.ILLUS.celebrate()}</div>
          <h3 class="teal">Try living together, before you sign a lease</h3>
          <p class="small muted">Make a group of up to 3 with people you've matched with. Everyone confirms first. Then you unlock the KOSHT Trial together.</p>
          ${eligible.length ? `<p class="small" style="margin:0 0 8px">Ready to invite: <b>${eligible.map((m) => esc(nameOf(m.id))).join(", ")}</b></p><button class="btn btn-primary btn-block" id="create">Start a group</button>`
            : `<a class="btn btn-primary btn-block" href="${p.matches.length ? "#/p1/chats" : "#/p1"}">${p.matches.length ? "Compare Living DNA with a match" : "Find people to match with"}</a><p class="tiny muted">You can invite people once you've matched and compared Living DNA.</p>`}</div>
        ${howItWorks()}`);
      app.querySelector("#create")?.addEventListener("click", () => { p.group = newGroup(); save(); viewGroup(); inviteSheet(); });
      return;
    }
    const acc = groupMembers(), pending = g.members.filter((m) => m.status === "invited"), everyoneIn = allIn(g);
    const consentsOk = p.consent.dna && p.consent.trial, allTrial = p.trial.done && acc.length && acc.every((m) => m.trial);
    const cls = (done, cur) => (done ? "done" : cur ? "cur" : "");
    shell("group", `${title(esc(g.name || "Your group"))}
      <section class="card"><div class="card-head"><h3>${I("users")} Members</h3><span class="small muted">${g.members.length + 1} of 3</span></div>
        ${memberRow("me")}${g.members.map((m) => memberRow(m.id, m)).join("")}
        ${p.pass ? `<p class="tiny muted" style="margin:8px 0 0">${sm("lock", 12)} Members are locked once the pass is paid, so everyone's map uses the same people.</p>` : g.members.length >= 2 ? `<p class="tiny muted" style="margin:8px 0 0">Groups have up to 3 people, including you.</p>` : `<button class="btn btn-outline btn-block" id="inv" style="margin-top:10px">${sm("userplus")} Invite a match</button>`}</section>

      <section class="card gstep ${cls(everyoneIn, !everyoneIn)}"><div class="card-head"><h3><span class="gnum">1</span> Everyone in?</h3>${everyoneIn ? `<span class="tag ok">${sm("check", 12)} All in</span>` : ""}</div>
        <p class="small" style="margin:0 0 10px">Before anyone pays, each person confirms they're serious about trying to live together. Nobody can be charged without saying “I'm in”.</p>
        ${!acc.length ? `<p class="small muted" style="margin:0">${pending.length ? "Waiting for your invite to be accepted…" : "Invite at least one match first."}</p>`
          : g.meReady ? `<p class="small" style="margin:0">${sm("check", 14)} You're in.${everyoneIn ? "" : ` Waiting for ${g.members.filter((m) => !m.ready).map((m) => esc(nameOf(m.id))).join(" and ")}.`}</p>${!p.pass && !g.pay ? `<button class="link" id="unready" style="padding:6px 0 0">I'm not sure any more</button>` : ""}`
          : `<button class="btn btn-primary btn-block" id="ready">I'm in, let's try living together</button>${pending.length ? `<p class="tiny muted" style="margin:6px 0 0">You can confirm now. Payment waits until invites are accepted.</p>` : ""}`}</section>

      <section class="card gstep ${cls(!!p.pass, everyoneIn && !p.pass)}"><div class="card-head"><h3><span class="gnum">2</span> Compatibility Pass</h3>${p.pass ? `<span class="tag ok">Paid</span>` : ""}</div>
        ${p.pass ? `<p class="small" style="margin:0">${p.pass.mode === "split" ? "Split equally between everyone" : `Paid by ${esc(nameOf(p.pass.payer))}`} · ₹399 · receipt ${esc(p.pass.id)}</p>`
          : g.pay ? `<p class="small" style="margin:0 0 6px">Splitting ₹399. The pass unlocks when everyone has paid their share.</p>${["me", ...g.members.map((m) => m.id)].map((id) => `<div class="li" style="padding:6px 0">${av(id)}<div class="grow"><b class="small">${id === "me" ? "You" : esc(nameOf(id))}</b></div><span class="tag ${g.pay.paid[id] ? "ok" : "wait"}">${g.pay.paid[id] ? "Paid" : "Due"} · ${rupees(g.pay.shares[id])}</span></div>`).join("")}`
          : `<p class="small" style="margin:0 0 10px">₹399 per group unlocks the KOSHT Trial and your Friction Map. One person pays, or you split it equally.</p>${everyoneIn ? `<a class="btn btn-primary btn-block" href="#/p1/pass">Continue to payment</a>` : `<p class="tiny muted" style="margin:0">${sm("lock", 12)} Unlocks when everyone has said “I'm in”.</p>`}`}</section>

      <section class="card gstep ${cls(p.trial.done, p.pass && !p.trial.done)}"><div class="card-head"><h3><span class="gnum">3</span> KOSHT Trial</h3>${p.trial.done ? `<span class="tag ok">${sm("check", 12)} Done</span>` : ""}</div>
        <p class="small" style="margin:0 0 10px">${TRIAL.length} real-life scenarios. Everyone answers on their own.</p>
        ${!p.pass ? `<p class="tiny muted" style="margin:0">${sm("lock", 12)} Unlocks with the pass.</p>` : p.trial.done ? "" : `<a class="btn btn-primary btn-block" href="#/p1/trial">${trialCount() ? "Continue" : "Start"} the Trial (${trialCount()}/${TRIAL.length})</a>`}</section>

      <section class="card gstep ${cls(!!p.mapAt, allTrial && !p.mapAt)}"><div class="card-head"><h3><span class="gnum">4</span> Friction Map</h3></div>
        ${allTrial ? (consentsOk ? `<a class="btn btn-primary btn-block" href="#/p1/map">${p.mapAt ? "View" : "See"} your Friction Map</a>` : `<p class="small" style="margin:0 0 8px">Everyone's done. To see results, share your answers with the group.</p><button class="btn btn-primary btn-block" id="consent">Review &amp; share my answers</button>`)
          : `<p class="tiny muted" style="margin:0">Ready when everyone has finished the Trial (${[p.trial.done, ...acc.map((m) => m.trial)].filter(Boolean).length} of ${acc.length + 1} done).</p>`}</section>
      ${p.mapAt ? `<a class="card gstep" href="#/p1/decide" style="display:block;text-decoration:none;color:inherit"><div class="card-head"><h3><span class="gnum">5</span> Decide</h3>${sm("right")}</div><p class="small muted" style="margin:0">${p.decision ? `You chose: ${DECIDE[p.decision.choice]}` : "Each of you decides privately."}</p></a>` : ""}
      ${g.changed ? `<div class="banner warn">${I("alert")}<span>Your group changed after the Trial started. The Friction Map now shows current members only.</span></div>` : ""}
      <details class="card more" style="padding:12px 16px"><summary>Payment &amp; refund rules</summary>${refundRules()}</details>
      <button class="btn btn-ghost btn-block" id="leave" style="color:var(--color-danger)">Leave group</button>`);
    app.querySelector("#inv")?.addEventListener("click", inviteSheet);
    app.querySelector("#consent")?.addEventListener("click", consentDialog);
    app.querySelector("#unready")?.addEventListener("click", () => { g.meReady = false; save(); viewGroup(); });
    app.querySelectorAll("[data-revoke]").forEach((b) => (b.onclick = () => { g.members = g.members.filter((x) => x.id !== b.dataset.revoke); save(); viewGroup(); toast("Invite cancelled"); }));
    app.querySelector("#ready")?.addEventListener("click", () => {
      if (!p.verified) return needVerify("#/p1/group", "Everyone in a group is ID-verified before anyone pays. It takes a minute.");
      g.meReady = true; save(); viewGroup(); toast("You're in");
      g.members.filter((m) => !m.ready).forEach((m, k) => later(1400 * (k + 1), () => { const mm = P().group?.members.find((x) => x.id === m.id); if (!mm || mm.status !== "accepted" || !P().group.meReady) return; mm.ready = true; toast(`${nameOf(m.id)} is in too`); }));
    });
    app.querySelector("#leave").onclick = () => {
      const msg = p.pass && trialStarted() ? "The Trial has started, so the pass is used and can't be refunded. Your own Living DNA stays." : p.pass || g.pay ? "Nobody has started the Trial yet, so everyone's payment will be refunded in full (test)." : "Your matches and chats stay. Your own Living DNA stays.";
      confirmDialog("Leave this group?", msg, "Leave group", () => { const refunded = (p.pass || g.pay) && !trialStarted(); Object.assign(p, { group: null, pass: null, mapAt: null, prompts: {}, decision: null }); p.trial = { a: {}, done: false, at: null }; save(); viewGroup(); toast(refunded ? "You left the group. Payments refunded (test)." : "You left the group"); }, true);
    };
  }
  function memberRow(id, m) {
    const p = P(), g = p.group, me = id === "me", pp = me ? null : person(id);
    const ready = me ? g.meReady : m.ready, status = me ? "accepted" : m.status, trial = me ? p.trial.done : m.trial;
    return `<div class="li">${av(id)}<div class="grow"><b>${me ? "You" : esc(pp.name)} ${vbadge(me ? !!p.verified : pp.verified)}</b>
      <span class="meta" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${status === "invited" ? `<span class="tag wait">${sm("clock", 12)} Invite sent</span>`
        : `<span class="tag ${ready ? "ok" : ""}">${ready ? sm("check", 12) + " I'm in" : sm("clock", 12) + " Not confirmed"}</span>${p.pass ? `<span class="tag ${trial ? "ok" : ""}">${trial ? sm("check", 12) : sm("clock", 12)} Trial</span>` : ""}`}</span></div>
      ${status === "invited" ? `<button class="link" data-revoke="${id}" style="font-size:13px">Cancel</button>` : ""}</div>`;
  }
  function inviteSheet() {
    const p = P(), g = p.group;
    const cand = p.matches.filter((m) => person(m.id) && !isBlocked(m.id) && !g.members.some((x) => x.id === m.id));
    sheet(`<h3>Invite a match</h3><p class="small muted" style="margin-top:-6px">Invite people you've matched with and compared Living DNA with.</p>
      ${cand.length ? cand.map((m) => { const ok = mutualDna(m.id); return `<button class="sheet-opt" data-inv="${m.id}">${av(m.id)}<span style="flex:1;text-align:left">${esc(nameOf(m.id))}<br><span class="tiny muted" style="font-weight:500">${ok ? "Living DNA compared" : "Compare Living DNA first"}</span></span>${ok ? sm("userplus") : sm("lock")}</button>`; }).join("") : `<p class="small">No matches yet. <a class="link" href="#/p1" style="padding:0">Discover people</a></p>`}
      <div class="card" style="margin-top:12px"><b class="small">Already know someone?</b><p class="tiny muted" style="margin:4px 0 8px">Send a link. They'll still need a Kosht profile, Living DNA and an ID check before joining.</p><button class="btn btn-outline btn-sm" id="cp">Copy invite link</button></div>`, (el, close) => {
      el.querySelector("#cp").onclick = async () => { const link = `https://kosht.app/g/${g.code}`; try { await navigator.clipboard.writeText(link); toast("Invite link copied"); } catch { toast(link); } };
      el.querySelectorAll("[data-inv]").forEach((b) => (b.onclick = () => { close(); inviteToGroup(b.dataset.inv); }));
    });
  }
  function inviteToGroup(id) {
    const p = P(), pp = person(id);
    if (!mutualDna(id)) return confirmDialog("Compare Living DNA first", `Before inviting ${pp.name}, compare your Living DNA. It's free, and it helps you both decide before anyone pays for the Trial.`, "Ask to compare", () => (matchOf(id) ? shareDna(id) : null));
    if (!p.group) p.group = newGroup();
    const g = p.group;
    if (g.members.some((m) => m.id === id)) { location.hash = "#/p1/group"; return toast(`${pp.name} is already in your group`); }
    if (p.pass || g.pay) return toast("Your group is locked because payment has started. Leave it to start a new one.");
    if (g.members.length >= 2) return toast("Groups have up to 3 people, including you.");
    g.members.push({ id, status: "invited", ready: false, trial: false, at: now() });
    g.meReady = false; g.members.forEach((m) => (m.ready = false)); // a new person joining means everyone re-confirms
    save(); location.hash = "#/p1/group"; toast(`Invite sent to ${pp.name}`);
    later(1800, () => { const mm = P().group?.members.find((x) => x.id === id); if (!mm || mm.status !== "invited") return; mm.status = "accepted"; toast(`${pp.name} joined your group`); });
  }
  function consentDialog() {
    const p = P();
    sheet(`<h3>Share with ${esc(p.group.name || "your group")}?</h3>
      <p class="small">Here's exactly who will see what:</p>
      <ul class="small" style="padding-left:18px;margin:0 0 12px"><li>${groupMembers().map((m) => esc(nameOf(m.id))).join(" and ")} will see your <b>Living DNA answers</b> and <b>Trial answers</b>, side by side with theirs, in the Friction Map.</li><li>Kosht staff and property partners never see them.</li><li>You can stop sharing any time. The map then hides your answers.</li></ul>
      <label class="check" style="border:0"><input type="checkbox" id="c1" ${p.consent.dna ? "checked" : ""}><span class="t small">Share my Living DNA with this group</span></label>
      <label class="check" style="border:0"><input type="checkbox" id="c2" ${p.consent.trial ? "checked" : ""}><span class="t small">Share my Trial answers with this group</span></label>
      <button class="btn btn-primary btn-block" id="ok" style="margin-top:8px">Save sharing choices</button>`, (el, close) => {
      el.querySelector("#ok").onclick = () => {
        const d = el.querySelector("#c1").checked, t = el.querySelector("#c2").checked;
        if (d !== p.consent.dna) p.consent.dnaAt = now();
        if (t !== p.consent.trial) p.consent.trialAt = now();
        p.consent.dna = d; p.consent.trial = t; save(); close();
        if (d && t) location.hash = "#/p1/map"; else { toast("Both need to be shared to see the Friction Map"); viewGroup(); }
      };
    });
  }
  const howItWorks = () => `<section class="card"><div class="card-head"><h3>${I("help")} How it works</h3></div>
    <ol class="small how" style="padding-left:18px;margin:0;display:grid;gap:8px">
      <li><b>Profile &amp; Living DNA</b>: 28 questions about how you live. <span class="tag ok">Free</span></li>
      <li><b>Discover &amp; match</b>: like people. When it's mutual, you can chat. <span class="tag ok">Free</span></li>
      <li><b>Compare Living DNA</b>: see each other's full answers, only if you both agree. <span class="tag ok">Free</span></li>
      <li><b>Everyone says “I'm in”</b>: a group of up to 3 confirms before anyone pays.</li>
      <li><b>Compatibility Pass</b>: the KOSHT Trial and your Friction Map. <span class="tag">₹399 per group</span></li>
      <li><b>Decide, then find a home</b>: first 3 completed visits free, then ₹1,000 each.</li></ol>
    <p class="tiny muted" style="margin:10px 0 0">Kosht never gives a compatibility score. The Friction Map is a conversation guide, not a prediction.</p></section>`;
  const refundRules = () => `<ul class="small" style="padding-left:18px;margin:8px 0 0;display:grid;gap:6px">
      <li>Matching, chatting and comparing Living DNA are always free.</li>
      <li>Nobody can pay until every member has said “I'm in”, and the payer is ID-verified.</li>
      <li>₹399 covers the whole group (up to 3). One person pays, or you split it equally.</li>
      <li>If anyone leaves before the Trial starts, everyone is refunded in full.</li>
      <li>If your Friction Map isn't ready within 14 days because someone didn't finish, everyone is refunded in full.</li>
      <li>Once the Trial has started, members are locked and the pass is used.</li></ul>
    <p class="tiny muted" style="margin:6px 0 0">Draft policy, to be confirmed before launch. Payments in this demo are simulated.</p>`;

  /* ================= Compatibility Pass (simulated payment, full or split) ================= */
  function viewPass() {
    const p = P(), g = p.group;
    if (p.pass) return (location.hash = "#/p1/trial");
    if (!allIn(g) || g.pay) return (location.hash = "#/p1/group");
    if (!p.verified) return (location.hash = "#/p1/verify?next=" + encodeURIComponent("#/p1/pass"));
    const n = g.members.length + 1, share = Math.floor(39900 / n), mine = 39900 - share * (n - 1);
    shell("group", `${title("Compatibility Pass", "#/p1/group")}
      <div class="summary" style="text-align:center"><div class="lbl">One pass for your group · ${n} people</div><div class="amt">₹399</div></div>
      <section class="card"><div class="card-head"><h3>What's included</h3></div>
        ${["KOSHT Trial: " + TRIAL.length + " real-life scenarios each person answers on their own", "Your Friction Map, with the reason behind every topic", "Conversation prompts and a shared list of house agreements", "Private decision reflection"].map((t) => `<div class="li" style="padding:6px 0"><span class="tag ok">${sm("check", 12)}</span><div class="grow small">${t}</div></div>`).join("")}</section>
      <div class="field"><span>Who pays?</span>
        <label class="radio-card"><input type="radio" name="mode" value="split" checked><span><b>Split equally: ${rupees(mine)} each</b><small>Everyone pays their share in the app. The pass unlocks when all shares are in.</small></span></label>
        <label class="radio-card"><input type="radio" name="mode" value="full"><span><b>I'll pay for everyone: ₹399</b><small>You can settle up between yourselves later.</small></span></label></div>
      <details class="card more" style="padding:12px 16px"><summary>Payment &amp; refund rules</summary>${refundRules()}</details>
      <div class="banner warn">${I("info")}<span><b>Test payment — no money charged.</b> Payments are simulated in this demo.</span></div>
      <button class="btn btn-primary btn-block" id="pay">Pay ${rupees(mine)} with a UPI app (test)</button>`);
    const btn = app.querySelector("#pay"), mode = () => app.querySelector("[name=mode]:checked").value;
    app.querySelectorAll("[name=mode]").forEach((r) => (r.onchange = () => (btn.textContent = `Pay ${mode() === "full" ? "₹399" : rupees(mine)} with a UPI app (test)`)));
    btn.onclick = () => {
      const md = mode(); btn.disabled = true; btn.textContent = "Processing…";
      setTimeout(() => {
        const receipt = "KP-" + uid().slice(0, 6).toUpperCase();
        g.pay = { mode: md, at: now(), receipt, shares: md === "full" ? { me: 39900 } : Object.fromEntries([["me", mine], ...g.members.map((m) => [m.id, share])]), paid: { me: true } };
        if (md === "full") activatePass("me");
        else g.members.forEach((m, k) => later(1600 * (k + 1), () => { const gg = P().group; if (!gg || gg.pay?.receipt !== receipt || P().pass) return; gg.pay.paid[m.id] = true; toast(`${nameOf(m.id)} paid their share`); if (Object.keys(gg.pay.shares).every((id) => gg.pay.paid[id])) activatePass(null); }));
        save();
        sheet(`<div style="text-align:center"><div class="tag ok" style="font-size:14px;padding:6px 12px">${sm("check", 14)} Payment received</div>
          <h3 style="margin-top:12px">Receipt</h3><dl class="dl" style="text-align:left"><dt>Item</dt><dd>Compatibility Pass</dd><dt>You paid</dt><dd>${md === "full" ? "₹399" : rupees(mine)}</dd><dt>Group total</dt><dd>₹399</dd><dt>Receipt no.</dt><dd>${receipt}</dd><dt>Date</dt><dd>${fmtDate(now())}</dd></dl>
          <p class="small" style="color:var(--color-warning);font-weight:600">Test payment — no money charged.</p>
          ${md === "full" ? `<a class="btn btn-primary btn-block" href="#/p1/trial">Start the Trial ${arrowIc}</a>` : `<p class="small muted">The pass unlocks when everyone has paid their share.</p><a class="btn btn-primary btn-block" href="#/p1/group">Back to my group</a>`}</div>`);
      }, 800);
    };
  }
  function activatePass(payer) {
    const p = P(), g = p.group;
    p.pass = { id: g.pay.receipt, at: now(), amount: 39900, mode: g.pay.mode, payer, status: "simulated_success" };
    if (!payer) toast("Everyone's paid. Your Compatibility Pass is unlocked 🎉");
  }

  /* ================= KOSHT Trial ================= */
  function viewTrial(iStr) {
    const p = P();
    if (!p.pass) return (location.hash = "#/p1/group");
    let i = iStr === undefined ? Math.max(0, TRIAL.findIndex((q) => !p.trial.a[q.id])) : Math.max(0, Math.min(TRIAL.length - 1, +iStr || 0));
    const q = TRIAL[i];
    shell("group", `<div class="page-title"><a class="icon-btn" href="${i ? "#/p1/trial/" + (i - 1) : "#/p1/group"}" aria-label="Back">${I("left")}</a><h2 style="flex:1">KOSHT Trial</h2><span class="small muted">${i + 1} / ${TRIAL.length}</span></div>
      ${progress(trialCount(), TRIAL.length, "Trial progress")}
      <p class="small muted" style="margin:6px 0 14px">Answer honestly — your flatmates can't see this until everyone has finished and agreed to share.</p>
      <div class="scenario">${sm("sparkle", 22)}<span>Scenario ${i + 1}</span></div>
      ${questionCard({ ...q, q: q.q }, p.trial.a[q.id])}
      <div class="row"><button class="btn btn-outline" id="prev" ${i ? "" : "disabled"}>Back</button><button class="btn btn-primary" id="next">${i === TRIAL.length - 1 ? "Finish" : "Next"}</button></div>
      <p class="tiny muted" style="text-align:center" id="hint"></p>`);
    bindQuestions(app, (id, val) => { p.trial.a[id] = { ...(p.trial.a[id] || { imp: 0 }), ...val }; p.trial.at = now(); groupMembers().forEach((m) => (m.trial = true)); save(); });
    app.querySelector("#prev").onclick = () => (location.hash = `#/p1/trial/${i - 1}`);
    app.querySelector("#next").onclick = () => {
      if (!p.trial.a[q.id]) { app.querySelector("#hint").textContent = "Pick an answer, or “Prefer not to say”."; return; }
      if (i < TRIAL.length - 1) return (location.hash = `#/p1/trial/${i + 1}`);
      const left = TRIAL.findIndex((x) => !p.trial.a[x.id]);
      if (left >= 0) return (location.hash = `#/p1/trial/${left}`);
      p.trial.done = true; save();
      if (p.consent.dna && p.consent.trial) { toast("Trial done!"); location.hash = "#/p1/group"; }
      else { location.hash = "#/p1/group"; setTimeout(consentDialog, 50); }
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
    return [{ id: "me", name: myName() }, ...groupMembers().map((m) => ({ id: m.id, name: nameOf(m.id) }))];
  }
  function answerOf(src, who, q) {
    if (who === "me") return (src === "dna" ? P().dna.a : P().trial.a)[q.id] || null;
    return personAns(src, who, q);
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
    if (!p.group || !p.trial.done || !groupMembers().length) return (location.hash = "#/p1/group");
    if (!p.consent.dna || !p.consent.trial) {
      shell("group", `${title("Friction Map", "#/p1/group")}<div class="card empty">${I("lock")}<h3 class="teal">Your answers aren't shared</h3><p class="small">The Friction Map only shows once everyone has agreed to share. You've stopped sharing, so your answers are hidden from the group.</p><button class="btn btn-primary" id="c">Review sharing</button></div>`);
      app.querySelector("#c").onclick = consentDialog; return;
    }
    const outdated = p.mapAt && ((p.dna.at && p.dna.at > p.mapAt) || (p.trial.at && p.trial.at > p.mapAt));
    if (!p.mapAt) { p.mapAt = now(); save(); }
    const items = computeMap(), order = ["high", "friction", "discuss", "aligned"];
    const counts = Object.fromEntries(order.map((c) => [c, items.filter((x) => x.cat === c).length]));
    const shown = items.filter((x) => mapFilter === "all" || x.cat === mapFilter);
    shell("group", `${title("Friction Map", "#/p1/group")}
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
    if (!p.mapAt) return (location.hash = "#/p1/group");
    const d = p.decision || {};
    const others = groupMembers().map((m) => ({ ...m, choice: "live", share: true })); // demo flatmates
    const all = d.choice && d.share && others.every((o) => o.share) ? [d.choice, ...others.map((o) => o.choice)] : null;
    const together = all && all.every((c) => c === "live");
    shell("group", `${title("Your decision", "#/p1/map")}
      <p class="small muted" style="margin-top:-6px">Only you see your answer. The group sees an overall outcome only if everyone chooses to share.</p>
      <section class="card"><b class="qtext">Did the Friction Map change, clarify or strengthen your decision?</b>
        <div class="opts" role="radiogroup">${Object.entries(DECIDE).map(([k, l]) => `<button type="button" class="opt" role="radio" aria-checked="${d.choice === k}" data-c="${k}">${l}</button>`).join("")}</div>
        <label class="field" style="margin-top:12px"><span>Private notes <em>(optional)</em></span><textarea class="textarea" id="notes" maxlength="300" style="min-height:70px">${esc(d.notes || "")}</textarea></label>
        <label class="check" style="border:0"><input type="checkbox" id="share" ${d.share ? "checked" : ""}><span class="t small">Include my choice in the group's overall outcome</span></label>
        <button class="btn btn-primary btn-block" id="sv">Save my decision</button></section>
      ${all ? `<section class="card" style="text-align:center">${together ? `<div style="max-width:180px;margin:0 auto">${A.ILLUS.celebrate()}</div><h3 class="teal">Everyone chose “We'll live together”</h3><p class="small muted">Lovely. Next, find a home together. If you already have one, start Kosht 2.0.</p>
          <a class="btn btn-primary btn-block" href="#/p1/homes">Find a home together</a><button class="btn btn-outline btn-block" id="start2" style="margin-top:8px">Start Kosht 2.0</button>`
        : `<h3 class="teal">Not everyone's ready yet</h3><p class="small muted">That's okay. It's better to know now than after signing a lease. Your matches and chats stay, and you can keep looking.</p><a class="btn btn-primary btn-block" href="#/p1">Keep looking</a><a class="btn btn-outline btn-block" href="#/p1/group" style="margin-top:8px">Back to my group</a>`}</section>`
        : d.choice ? `<p class="small muted" style="text-align:center">${others.length ? `${others.map((o) => esc(nameOf(o.id))).join(" and ")} ${others.length > 1 ? "have" : "has"} shared. ` : ""}${d.share ? "" : "Share your choice to see the overall outcome."}</p>` : ""}`);
    let choice = d.choice;
    app.querySelectorAll("[data-c]").forEach((b) => (b.onclick = () => { choice = b.dataset.c; app.querySelectorAll("[data-c]").forEach((x) => x.setAttribute("aria-checked", x === b)); }));
    app.querySelector("#sv").onclick = () => { if (!choice) return toast("Pick an option"); p.decision = { choice, notes: app.querySelector("#notes").value.trim(), share: app.querySelector("#share").checked, at: now() }; save(); viewDecide(); toast("Decision saved"); };
    app.querySelector("#start2")?.addEventListener("click", start2);
  }
  function start2() {
    if (api.hasHome()) return (location.hash = "#/home");
    st().entry = groupMembers().length ? "p1" : "direct"; save(); location.hash = "#/welcome/0";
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
      <div class="row" style="margin-bottom:12px"><a class="btn btn-soft btn-sm" href="#/p1/visits">${sm("calendar")} My visits${P().visits.filter((v) => ["requested", "confirmed"].includes(v.status)).length ? ` (${P().visits.filter((v) => ["requested", "confirmed"].includes(v.status)).length})` : ""}</a><button class="btn btn-outline btn-sm" id="flt">${sm("filter")} Filters${active ? ` (${active})` : ""}</button>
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
    if (!P().verified) return needVerify("#/p1/home/" + h.id, "Home visits need an ID-verified profile. It keeps owners, brokers and you safe.");
    const slots = [1, 1, 2, 2, 3].map((d, k) => daysAhead(d, k % 2 ? 16 : 11));
    const fl = freeLeft();
    sheet(`<h3>Book a visit</h3><p class="small muted" style="margin-top:-6px">${esc(h.title)}, ${esc(h.area)}</p>
      <div class="field"><span>Pick a time</span><div class="chips" role="radiogroup">${slots.map((s, k) => `<button type="button" class="chip" role="radio" aria-checked="${k === 0}" data-s="${s}">${fmtDate(s)} · ${fmtTime(s)}</button>`).join("")}</div></div>
      ${groupMembers().length ? `<div class="field"><span>Who's coming?</span>${groupMembers().map((m) => `<label class="check" style="border:0"><input type="checkbox" data-co="${m.id}" checked><span class="t">${esc(nameOf(m.id))}</span></label>`).join("")}</div>` : ""}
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
        <p class="small" style="margin:0">${sm("pin", 14)} ${esc(h.area)} · ${fmtDate(v.at)} at ${fmtTime(v.at)}${v.co.length ? ` · with ${v.co.map((c) => esc(nameOf(c))).join(", ")}` : ""}</p>
        <p class="tiny muted" style="margin:4px 0 0">${v.fee ? `₹1,000 after completion (test)` : "Free visit"}${v.status === "completed" && v.counted ? " · counted" : ""}</p>
        ${v.status === "confirmed" ? `<details class="more" style="margin-top:6px"><summary>Safety checklist</summary><ul class="small" style="padding-left:18px;margin:0"><li>Share your visit details with someone you trust</li><li>Visit in daylight if you can</li><li>Meet at the listed address, not somewhere else</li><li>Partner contact: ${esc(h.partner)} · +91 90000 0000X (demo)</li></ul></details>` : ""}
        ${v.feedback ? `<p class="small" style="margin:6px 0 0">Your feedback: matched the listing — <b>${esc(v.feedback.match)}</b></p>` : ""}
        <div class="row" style="margin-top:10px;flex-wrap:wrap">
          ${v.status === "requested" ? `<button class="btn btn-sm btn-soft" data-conf="${v.id}">Demo: partner confirms</button>` : ""}
          ${v.status === "confirmed" ? `<button class="btn btn-sm btn-outline" data-share="${v.id}">${sm("send", 16)} Share my visit</button><button class="btn btn-sm btn-soft" data-done="${v.id}">Demo: mark completed</button>` : ""}
          ${["requested", "confirmed"].includes(v.status) ? `<button class="btn btn-sm btn-danger" data-cancel="${v.id}">Cancel</button>` : ""}
          ${v.status === "completed" ? `${v.feedback ? "" : `<button class="btn btn-sm btn-outline" data-fb="${v.id}">Give feedback</button>`}<button class="btn btn-sm btn-primary" data-move="${v.id}">We're moving in here</button>` : ""}</div></section>`; };
    shell("homes", `${title("My visits", "#/p1/homes")}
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

  /* ================= Me: profile, privacy & safety ================= */
  function myCard() {
    const p = P(), me = st().me;
    return personCard({ id: "me", name: myName(), age: me.dob ? ageOf(me.dob) : "", occ: me.occupation, area: p.prefs.areas[0] || "", vibe: me.vibe, move: p.prefs.move, home: p.prefs.home, verified: !!p.verified, bio: p.prefs.bio, dna: DNA.map((q) => myv(q.id)) });
  }
  function viewMe() {
    const p = P(), me = st().me;
    const shared = p.matches.filter((m) => m.share.me && person(m.id));
    const row = (href, ic, label, extra = "") => `<a href="${href}">${I(ic)} ${label}${extra}<span class="chev">${I("right")}</span></a>`;
    shell("me", `<div class="profile-head">${av("me", "lg")}<h2>${esc(myName())} ${vbadge(!!p.verified)}</h2><div class="small muted">${ageRange()} · Bengaluru${me.occupation ? " · " + esc(me.occupation) : ""}</div></div>
      ${p.verified ? "" : `<a class="banner" href="#/p1/verify" style="text-decoration:none;color:inherit">${I("shield")}<span><b>Verify your ID</b>, needed before paying or booking visits.</span></a>`}
      <details class="card more" style="padding:12px 16px"><summary>How others see you</summary><div style="margin-top:10px">${myCard()}</div></details>
      <section class="card"><div class="card-head"><h3>${I("lock")} Privacy &amp; consent</h3></div>
        <div class="li"><div class="grow"><b>Profile card</b><small>Basics and a few highlights (sleep, tidiness, noise, guests, smoking &amp; drinking, kitchen food, pets)</small></div><span class="tag">In Discover</span></div>
        ${shared.length ? shared.map((m) => `<div class="li"><div class="grow"><b>Full Living DNA → ${esc(nameOf(m.id))}</b><small>Shared ${fmtDate(m.shareAt || m.at)}</small></div><button class="btn btn-sm btn-danger" data-unshare="${m.id}">Stop</button></div>`).join("") : `<div class="li"><div class="grow"><b>Full Living DNA</b><small>Not shared with anyone</small></div><span class="tag">Private</span></div>`}
        ${p.group ? [["dna", "Living DNA → group"], ["trial", "Trial answers → group"]].map(([k, n]) => `<div class="li"><div class="grow"><b>${n}</b><small>${p.consent[k] ? `Shown in your Friction Map · since ${fmtDate(p.consent[k + "At"] || now())}` : "Not shared"}</small></div>${p.consent[k] ? `<button class="btn btn-sm btn-danger" data-rev="${k}">Stop</button>` : `<span class="tag">Private</span>`}</div>`).join("") : ""}
        <p class="tiny muted" style="margin:8px 0 0">Stopping takes effect straight away.</p></section>
      <section class="card menu">
        ${row("#/p1/setup", "user", "Edit profile")}
        ${row("#/p1/prefs", "filter", "What I'm looking for")}
        ${row("#/p1/dna/review", "edit", "My Living DNA")}
        ${row("#/p1/verify", "shield", "ID verification", ` <span class="tag ${p.verified ? "ok" : ""}" style="margin-left:6px">${p.verified ? "Verified" : "Not verified"}</span>`)}
        ${row("#/p1/visits", "calendar", "My visits")}
        <button id="blocked">${I("x")} Blocked people (${p.blocked.length})<span class="chev">${I("right")}</span></button>
        ${api.hasHome() ? row("#/home", "home", "Go to my home (Kosht 2.0)") : `<button id="s2">${I("home")} Already living together? Start Kosht 2.0<span class="chev">${I("right")}</span></button>`}
        ${row("#/p1/help", "help", "How Kosht works")}
        <a href="tel:112">${I("alert")} Emergency: call 112<span class="chev">${I("right")}</span></a>
        <button id="reset" style="color:var(--color-danger)">${I("logout")} Reset demo &amp; start over</button></section>`);
    app.querySelectorAll("[data-unshare]").forEach((b) => (b.onclick = () => confirmDialog(`Stop sharing with ${nameOf(b.dataset.unshare)}?`, "They'll no longer see your full Living DNA, and you'll no longer see the side-by-side comparison.", "Stop sharing", () => { const m = matchOf(b.dataset.unshare); m.share.me = false; m.asked = null; m.msgs.push({ sys: true, text: "You stopped sharing your Living DNA.", at: now() }); save(); viewMe(); toast("No longer shared"); }, true)));
    app.querySelectorAll("[data-rev]").forEach((b) => (b.onclick = () => confirmDialog("Stop sharing?", "Your group will no longer see these answers, and the Friction Map will be hidden until everyone shares again.", "Stop sharing", () => { p.consent[b.dataset.rev] = false; p.consent[b.dataset.rev + "At"] = now(); save(); viewMe(); toast("No longer shared"); }, true)));
    app.querySelector("#s2")?.addEventListener("click", () => { st().entry = "direct"; save(); location.hash = "#/welcome/0"; });
    app.querySelector("#blocked").onclick = () => sheet(`<h3>Blocked people</h3>${p.blocked.length ? p.blocked.map((b) => `<div class="li">${av(b.id)}<div class="grow"><b>${esc(nameOf(b.id))}</b><small>Blocked ${fmtDate(b.at)}</small></div><button class="btn btn-sm btn-outline" data-unblock="${b.id}">Unblock</button></div>`).join("") : `<p class="small muted">You haven't blocked anyone.</p>`}<p class="tiny muted">Unblocking lets you see each other in Discover again. Old chats don't come back.</p>`, (el, close) => {
      el.querySelectorAll("[data-unblock]").forEach((x) => (x.onclick = () => { p.blocked = p.blocked.filter((b) => b.id !== x.dataset.unblock); delete p.likes[x.dataset.unblock]; save(); close(); viewMe(); toast("Unblocked"); }));
    });
    app.querySelector("#reset").onclick = () => confirmDialog("Reset Kosht on this device?", "This deletes everything you've entered in this browser. It can't be undone.", "Reset everything", api.reset, true);
  }
  function viewHelp() {
    shell("me", `${title("How Kosht works", "#/p1/me")}${howItWorks()}
      <section class="card"><div class="card-head"><h3>${I("shield")} Staying safe</h3></div><ul class="small" style="padding-left:18px;margin:0;display:grid;gap:6px">
        <li>Only mutual matches can message you, and you can unmatch, block or report anyone.</li>
        <li>Never pay a token, advance or deposit before visiting a home and signing an agreement. Kosht never asks you to pay anyone in chat.</li>
        <li>ID verification is needed before paying or booking visits. We never store Aadhaar numbers.</li>
        <li>Verification labels say exactly what was checked, when and by whom. Never “safe” or “guaranteed”.</li>
        <li>Kosht doesn't own listed homes or do repairs. We connect you with owners, brokers, managers and partners.</li>
        <li>Payments in this demo are simulated. No money is charged.</li></ul></section>`);
  }

  /* ================= router ================= */
  function route(parts, q) {
    const [r = "", a] = parts, p = P();
    if (!p.profile && !["setup", "help"].includes(r)) return viewSetup();
    if (p.profile && !p.prefsDone && !["setup", "prefs", "help"].includes(r)) return viewPrefs();
    const v = { "": viewDiscover, setup: viewSetup, prefs: viewPrefs, dna: () => viewDna(a), person: () => viewPerson(a), chats: viewChats, chat: () => viewChat(a), compare: () => viewCompare(a), verify: () => viewVerify(q),
      group: viewGroup, match: viewGroup, pass: viewPass, trial: () => viewTrial(a), map: viewMap, decide: viewDecide, homes: () => viewHomes(q), home: () => viewHomeDetail(a), visits: viewVisits, me: viewMe, help: viewHelp }[r];
    (v || viewDiscover)();
  }
  // Group members carried into Kosht 2.0 when the group moves in together.
  const homeMates = () => groupMembers().slice(0, 2).map((m) => ({ name: nameOf(m.id), vibe: person(m.id)?.vibe }));
  return { hello, route, computeMap, DNA, TRIAL, homeMates };
};
