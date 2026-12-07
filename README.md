# Kosht (prototype)

*Your safe Shell-ter.* A mobile-first, **women-only** web app that helps women find other women they can live with (**Kosht 1.0 — Discover & Decide**) and run their home together after moving in (**Kosht 2.0 — Live & Manage**).

## Run it

No install needed. From this folder:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173. Data is saved only in your browser (localStorage); **Me → Reset demo** starts over.

## What's built

### Part 1 — Kosht 1.0: Discover & Decide

**Women-only is the core promise.** Every member confirms it at sign-up, ID checks make sure each profile belongs to the woman using it, reports include "may not be a woman", and listings are either women-only buildings or homes that welcome women tenants.

**Try the demo:** on the first screen, tap **Try the demo, filled in for you**. Profile, preferences and Living DNA are pre-filled (you can change anything), and you land in Discover with 8 fictional people to like and match with.

#### How money works (free to connect, pay only when everyone commits)

| Step | Cost | Gate |
|---|---|---|
| Profile, preferences, Living DNA | Free | 18+ check |
| Discover, likes, "Likes you" | Free | Living DNA done before liking · 25 likes a day (anti-spam) |
| Match + chat | Free | Only mutual matches can message |
| Compare Living DNA side by side | Free | Both people agree to share |
| Group of up to 3 | Free | Only matches you've compared Living DNA with |
| Everyone taps **"I'm in"** | Free | ID verification · new member joins → everyone re-confirms |
| **Compatibility Pass**: KOSHT Trial + Friction Map | **₹399 per group**: one pays, or split equally (₹133 each for 3) | Unlocks only when everyone is in · pass activates when all shares are paid |
| Home visits | First 3 completed free, then ₹1,000 | ID verification |

Refund rules (draft, shown in-app): anyone leaves before the Trial starts → everyone refunded in full; map not ready within 14 days → full refund; once the Trial starts, members are locked and the pass is used.

#### Screens

| Area | Screens |
|---|---|
| Entry | Find my flatmates · Try the demo · Already living together? |
| Setup (3 steps) | Profile (name, DOB 18+, vibe character, required "I'm a woman" women-only confirmation) → Preferences (areas, budget, move-in, short bio that blocks phone numbers and social handles) → Living DNA |
| Living DNA | 28 questions in 7 sections; importance; "Prefer not to say"; review shows which 7 answers appear on your card |
| Discover | Swipeable cards: vibe avatar, ID badge, bio, budget, move-in, lifestyle highlights, **"You line up on"** chips (no score) · like / pass / undo pass · filters · Likes tab (liked you, waiting) |
| Match & chat | Match celebration · chats list with unread badges · scripted demo replies · safety banner · warnings before sending money words (token, deposit, UPI…) or phone numbers / handles · menu: view profile, compare, invite to group, unmatch, block & report |
| Compare Living DNA | Side by side, all 28 answers, Same / Close / Worth a chat labels, filter to "Worth a chat", upsell to the Trial |
| Group | Stepper: Members → Everyone in? → Compatibility Pass (full or split, share tracker) → Trial → Friction Map → Decide · leave-group refund messaging |
| ID verification | DigiLocker-style demo, says exactly what's checked and that Aadhaar numbers and ID images are never stored |
| Friction Map, Decision, Homes, Visits | As before, now using whoever is in your group; "Not right now" leads back to Discover |
| Me | Verified badge · "How others see you" card preview · privacy (per-match Living DNA sharing with Stop) · blocked people with Unblock · visits · Kosht 2.0 · emergency 112 · reset |

When a group decides to live together and starts Kosht 2.0, **its members become your flatmates in 2.0** (names and characters carry over).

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

All people in the app (Priya, Ananya, Meher, Sana, Kavya, Ishita, Tanvi, Zoya) are **fictional demo profiles**, so every feature can be tried alone. Payments, invites and partner updates are simulated and labelled as such.

## Decisions to confirm

- **Colours** sampled from the design-system PDF: cream `#FFF6EE`, teal `#0085A0`, orange `#D8752D`, pale blue `#F4FAFF` / `#CDE9FF`.
- **Accessibility shades [DEFAULT — confirm]:** white on `#D8752D` is only 3.2:1, so buttons use `#B85A1A` (4.65:1). Small teal text uses `#006A80` (5.8:1 on cream).
- **Fonts:** DIN Next Rounded is licensed and not bundled, so **Nunito is a stand-in** for headings. Drop licensed files into the project and add an `@font-face`.
- **Logo:** the new pin mark (four swirling blades around a ring, with a pin point) is redrawn as SVG in `art.js` and used in the header, landing, onboarding and app icon. Swap in the official SVG export when ready.
- **Copy changes per the master prompt:** "Splitwise Integration" → "Split expenses"; "Connect to UPI" → "Pay with a UPI app" (Kosht doesn't process or verify payments).

## Not in this prototype

Per the master prompt, the full product is a Next.js + Supabase app with real accounts, Row Level Security, realtime sync, and partner/admin dashboards. This prototype is front-end only, with no server, so nothing syncs between phones yet, invites don't reach real people, and listings are sample data.
