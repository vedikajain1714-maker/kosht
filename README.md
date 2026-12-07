# Kosht (prototype)

*Your safe Shell-ter.* A mobile-first web app that helps women find people they can live with (**Kosht 1.0 — Discover & Decide**) and run their home together after moving in (**Kosht 2.0 — Live & Manage**).

## Run it

No install needed. From this folder:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173. Data is saved only in your browser (localStorage); **Profile → Reset demo** starts over.

## What's built

### Part 1 — Kosht 1.0: Discover & Decide

| Area | Screens |
|---|---|
| Entry | "Find my flatmates" or "Already living together? Set up your home" |
| Profile setup | Name, date of birth (18+ check; others only see an age range), city, work |
| Living DNA | 28 questions in 7 sections; importance (Nice to have / Important / Deal-breaker); "Prefer not to say"; autosave, progress, review, consent step |
| Group | Up to 3 people; invite code/link; pending/accepted invites; progress per member without revealing answers |
| Compatibility Pass | ₹399 per group, simulated payment with a "Test payment — no money charged" receipt |
| KOSHT Trial | 10 real-life scenarios, answered independently |
| Friction Map | Aligned / Discuss / Potential friction / High priority (colour + icon + label), side-by-side answers, **why** each topic got its label, conversation prompts, agreements. **No score or percentage.** |
| Decision | Private "We'll live together / Not right now / Still deciding"; group outcome only if everyone shares → "Find a home together" / "Start Kosht 2.0" |
| Homes | Filters, sort, saved homes, listing detail, verification panel (what was checked, when, by whom, and what wasn't), report listing |
| Visits | Book a slot with co-visitors, 3 free then ₹1,000 (simulated), 24-hour cancellation rule, safety checklist, share my visit, feedback, "We're moving in here" |
| Privacy | Consent centre with revoke; the map hides when anyone stops sharing |

Friction Map rules (no AI, no hidden score): gap = spread of answers ÷ scale length. About one step apart = Aligned; a couple of steps apart = Discuss (or Potential friction if someone marked it important); opposite ends = Potential friction. Deal-breakers and shared importance raise a topic to High priority. The rules are also shown in-app under "How Kosht decides".

### Part 2 — Kosht 2.0: Live & Manage

| Area | Screens |
|---|---|
| Onboarding | Congratulations · The Real Journey Begins · kosht 2.0 Welcome · What's New · Your Shared Home Awaits (progress dots, Skip, Back, swipe) |
| Setup | Pick your vibe (9 characters) · Create or join a home · Design Your Space (flat no., room photo, up to 6 shared-space photos with camera/library picker) · Invite flatmates |
| Home | Flat badge, roommates with shared-mood bubbles, isometric room carousel (or your own photos), Smart List quick add, Expenses / Vibe Check / Alerts tiles |
| Smart List | All · Mine · By room · Done; task details (assignee, due date, priority, category, room, repeat); undo on complete/delete; convert to Fix & Flow or expense |
| Expenses | Owed/owe summary, simplified balances, monthly list, add expense (Equal / Exact / % / Shares with live "left to assign"), manual settle-up, "Pay with a UPI app" deep link, CSV export |
| Vibe Check | 7 moods, note (280 chars), **private by default**, optional household sharing (mood only; note separately), private history calendar, delete entries |
| Alerts | Activity feed with filters · Guest Alert · Fix & Flow (report, status timeline, "Select Resolved Issue" confirmation) · Household Help (custom templates, salary → expense) |
| Chat | Household group + 1-to-1 chats, search, unread badges, "Let's talk" from a guest alert |
| Profile | Avatar, roommates, details + UPI ID, change character, mood-sharing default, export, reset |

Priya and Ananya are **demo flatmates** in both parts, so every feature can be tried alone. Payments, invites and partner updates are simulated and labelled as such.

## Decisions to confirm

- **Colours** sampled from the design-system PDF: cream `#FFF6EE`, teal `#0085A0`, orange `#D8752D`, pale blue `#F4FAFF` / `#CDE9FF`.
- **Accessibility shades [DEFAULT — confirm]:** white on `#D8752D` is only 3.2:1, so buttons use `#B85A1A` (4.65:1). Small teal text uses `#006A80` (5.8:1 on cream).
- **Fonts:** DIN Next Rounded is licensed and not bundled, so **Nunito is a stand-in** for headings. Drop licensed files into the project and add an `@font-face`.
- **Logo:** drawn as text with a shell-star "o" until the Figma logo export is added.
- **Copy changes per the master prompt:** "Splitwise Integration" → "Split expenses"; "Connect to UPI" → "Pay with a UPI app" (Kosht doesn't process or verify payments).

## Not in this prototype

Per the master prompt, the full product is a Next.js + Supabase app with real accounts, Row Level Security, realtime sync, and partner/admin dashboards. This prototype is front-end only, with no server, so nothing syncs between phones yet, invites don't reach real people, and listings are sample data.
