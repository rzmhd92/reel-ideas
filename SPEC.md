One-page spec — v1.1 (approved Sun 29 Nov; updated Tue 1 Dec after user testing, see section 10) · Sparkdrop

Hand this to Claude Code / Anti-Gravity. Decisions #3–#10 in the tracker. Guide slides in brackets.

1. User and problem [6, 7, 10]

A small travel creator who makes Reels on their iPhone struggles to turn saved Reels into their own posts because the Reel, their twist on it and when to make it live in three different places, or nowhere. Today they save Reels to an Instagram folder and jot one-line ideas in Notes, then make only a handful (Arjun: 4–5 of ~190 in 3 months) and often can't find the Reel or remember why they saved it. My product lets them paste a Reel link, tap what caught their eye, add their twist and pick a make-by date, then add it to their phone calendar in one tap, in a few steps.

One user: small travel creator, iPhone, Instagram Reels. Nobody else has to act — no other side [11 Q3, 19].

2. The one journey [11]

Open board link → + Add a Reel → paste Reel link → tap what caught my eye → type my twist → make-by already set to This week (change if needed) → Save → the idea opens with "✓ Saved to your board. Want a reminder? Add it to your calendar." (it is also on the board under its make-by group) → tap Add to my Calendar (iPhone) or Add to Google Calendar (Android, laptop) → event lands in the phone calendar. Target: ≤ 45 s, no help needed.

Aha moment: the Reel shows up on my board under a date, with the reason I saved it — and it's in my phone calendar.

3. Screens (3) — one main button each [6, 12]
#	Screen	Shows	Main button	Other actions
1	Board (home)	When empty = landing page [13 Q3]: headline "Turn saved Reels into Reels you actually make", 3 numbered steps (1 Paste a Reel link · 2 Tap what caught your eye + add your twist · 3 Pick a make-by date, then add it to your calendar in one tap), small line "No sign-up. Your board is private to your link." With ideas: grouped Overdue / This week / Next week / Later / Made. Each card: caught-eye chips, twist, make-by date, "Opened in Calendar" once opened, Reel link (opens Instagram); tapping anywhere else on the card opens the idea, with an "Open ›" cue bottom-right	+ Add a Reel	Save my board link (opens the phone's share sheet to send it to myself: Notes, Messages, WhatsApp, Copy…; on a laptop without one it copies the link)
2	Add a Reel (also used for Edit, pre-filled)	Reel link (required) · "What caught my eye" chips: Transition / Music / Hook / Story / Camera (multi-select, optional) · My twist (one line, ≤ 280 chars, optional) · Make by (required): This week (preselected) / Next week / Pick a date · "+ Add post date" (collapsed, optional)	Save	Cancel
3	Idea	Reel link (opens Instagram) · chips · twist · make-by · post-on · after Save: "✓ Saved to your board. Want a reminder? Add it to your calendar." above the main button (until a calendar option is tapped) · 'Opened in Calendar' once opened · 'Made' date once marked as made	Add to my Calendar (iPhone) / Add to Google Calendar (Android, laptop)	The other calendar option as a small text link (iPhone: Use Google Calendar instead · Android, laptop: Download calendar file (.ics)) · Edit · Open Reel · Mark as made / not made · Delete
4. Rules and data [13]
Board: first visit creates a board with a long random ID (≥ 16 chars, unguessable); URL …/b/<id>. Browser remembers it; root URL opens the remembered board, else creates a new one. Unknown ID → "Board not found" (shown on screen; the HTTP status is 200 because of the loading screen) + start a new board. Every board is independent (two users at once).
Board link button: "Save my board link" opens the phone's share sheet with the title and text "My Sparkdrop board" and the board link (Notes, Messages, WhatsApp, Copy…); closing the sheet does nothing. With no share sheet (most laptops) it copies the link and shows "Link copied" for 2 s; if copying is blocked, it shows the link in a box to select by hand. Hint under it: "Save it to Notes or send it to yourself — it's the only way back to your board on another device."
Reel link: accept instagram.com (also www. and m.) links to /reel/…, /reels/… or /p/…, optionally after a leading /<username>/, with or without https://; save it in a standard form (https://www.instagram.com/reel/<code>/ or /p/<code>/), which drops tracking params (igsh etc.); clear error on empty/invalid.
Dates: make-by is required, default "This week" = next Sunday; "Next week" = the Sunday after. Stored as dates (IST).
Edit: same form as Add, pre-filled; saving updates the idea (and keeps created_at).
Calendar: the server picks the button from the browser's User-Agent (no flicker). iPhone (any iOS browser) → "Add to my Calendar" opens an .ics: all-day event on make-by date; title "Make: <twist, or 'Reel idea'>"; description = Reel link + board link; alert 9 AM that day. Android, laptop and anything else (incl. iPads that report as a Mac) → "Add to Google Calendar" opens Google Calendar's pre-filled event form in a new tab: same title and description, 09:00–09:15 on the make-by date, time zone Asia/Kolkata (IST); Google's default reminder applies (a link can't set a custom alert); a small "Download calendar file (.ics)" link gives the same .ics. Either tap records calendar_added_at (first tap only), and the app shows "Opened in Calendar" (a website can't confirm the event was added).
No Reel preview/embed in v1 — cards show link + chips + twist.
Data model: boards(id, created_at) · ideas(id, board_id, reel_url, caught_eye[], twist, make_by, make_by_preset, post_on, made_at, calendar_added_at, created_at, updated_at) · events(id, board_id, type, created_at) with type add_opened (for abandon rate). make_by_preset = this_week / next_week / picked.
Stack: Next.js on Vercel + Postgres (Neon via Vercel Marketplace). Database access server-side only; no keys in client code [9]. Phone-first (iPhone Safari, ~390 px), works on laptop. Vercel functions run in sin1 (Singapore), next to the Neon database (Singapore). Board, Idea, Add and Edit have loading screens while the page loads.
Demo board: not built. No login is needed, so reviewers open the live link and get their own private board.
5. Visual direction — "bold creator", dark (Decision #10)
Token	Value
Background	#0E0E10
Cards / inputs	#1A1A1F, border #2A2A31
Headings	#FFFFFF, bold sans (Space Grotesk 700)
Body text	#C9C9D1 (Inter)
Muted text	#8E8E99
Accent	Electric lime #C6FF3D, text on it black #0E0E10
Chips	Selected: lime fill + black text. Unselected: #3A3A42 outline + #C9C9D1 text, fully rounded
Danger (Delete)	#FF6B6B
Shape	Cards radius 14 px; buttons ≥ 44 px tall, main button 52 px, full width at the bottom
Don't	No gradients, no Instagram pink-purple-orange, no emoji icons; one lime button per screen draws the eye (the main button); the logo's lime drop and selected chips are the only other lime
6. Build order [13, 18]
✅ Deploy empty app to Vercel → 2. Visual theme + landing (empty Board) → 3. DB + board creation → 4. Add a Reel + Board list → 5. Idea screen + .ics → 6. Edit → 7. Mark as made + Delete → 8. Board link (WhatsApp, later the share sheet) → 9. add_opened counter → 10. Demo board (dropped: not needed without a login). Commit every time it works. First to cut if behind: post date, board link.
7. Monday test — what proves us wrong [14; thresholds are Claude's]
Signal	Source	Fails if
Capture time	Watching	> 45 s or needs help
Calendar add rate	calendar_added_at not null (measures opens: a website can't confirm the event was added)	< 50% of captures
Abandon rate	add_opened vs ideas created	> 30% opened but not saved
Date is a real choice	make_by_preset ≠ this_week	— (report the number)
Unprompted adds	created_at after the test	0 by 9 PM
8. Ready answers [17, 19, 23]
Why not ChatGPT? It can't hold your saved Reels, remember why you saved each one, or put it in your calendar with a make-by date, one tap after you save it.
Why not Notes + Calendar? Reel, reason and date in one place, in one action.
Other side? None — one user.
9. Out of scope (v1)

Login/accounts · recovering a lost board · Instagram account connection or importing the Saved folder (no API) · Android share-sheet capture · push notifications · auto-posting or post scheduling to Instagram · moving an idea into a project / status pipeline (topic → script → footage) — v2 headline · Reel preview / thumbnail embed · search, filters, custom tags · matching Reels to my footage · idea expiry / "still relevant" timer · multiple boards per person · sharing, teams, collaboration · AI suggestions, captions, scripts · TikTok / YouTube Shorts links · analytics for users · payments / monetization · onboarding tour · settings page · admin panel · light mode toggle · native iOS/Android app.

10. Changes after user testing (1 Dec 2026)

All 4 testers had trouble getting the idea into their calendar after Save → Save opens the idea with the "Want a reminder?" note (d5ff51d, 26e5a66)
Android: "Add to my Calendar" didn't work → "Add to Google Calendar" on Android and laptops (311122a)
A tester didn't know a Board card opens → whole card opens it, with an "Open ›" cue (f277e5c)
Testers tapped again when nothing seemed to happen → loading screens (f277e5c) and functions moved next to the database, pages ~0.8 s → ~0.2 s (1ba3066)
Heard, not built: earlier reminder, in-progress status, AI drafting, inside Instagram Edits / saved-collection import (no API)
