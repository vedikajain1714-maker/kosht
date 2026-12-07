# Kosht 2.0 — Live & Manage (prototype)

*Your safe Shell-ter.* A mobile-first web app for running a shared home after moving in.

## Run it

No install needed. From this folder:

```bash
python3 -m http.server 5173
```

Then open http://localhost:5173. Data is saved only in your browser (localStorage); **Profile → Reset demo** starts over.

## What's built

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

Priya and Ananya are **demo flatmates** so every feature can be tried alone.

## Decisions to confirm

- **Colours** sampled from the design-system PDF: cream `#FFF6EE`, teal `#0085A0`, orange `#D8752D`, pale blue `#F4FAFF` / `#CDE9FF`.
- **Accessibility shades [DEFAULT — confirm]:** white on `#D8752D` is only 3.2:1, so buttons use `#B85A1A` (4.65:1). Small teal text uses `#006A80` (5.8:1 on cream).
- **Fonts:** DIN Next Rounded is licensed and not bundled, so **Nunito is a stand-in** for headings. Drop licensed files into the project and add an `@font-face`.
- **Logo:** drawn as text with a shell-star "o" until the Figma logo export is added.
- **Copy changes per the master prompt:** "Splitwise Integration" → "Split expenses"; "Connect to UPI" → "Pay with a UPI app" (Kosht doesn't process or verify payments).

## Not in this prototype

Per the master prompt, the full product is a Next.js + Supabase app with auth, Row Level Security, realtime sync, Part 1 (Living DNA, Friction Map, housing, visits), and partner/admin dashboards. This prototype covers Part 2's resident experience only, front-end only, with no server — so nothing syncs between phones yet.
