One-page spec — v1 (approved Sun 29 Nov, 15:42) · name TBD

Hand this to Claude Code / Anti-Gravity. Decisions #3–#8 in the tracker. Guide slides in brackets.

1. User and problem [6, 7, 10]

A small travel creator who makes Reels on their iPhone struggles to turn saved Reels into their own posts because the Reel, their twist on it and when to make it live in three different places, or nowhere. Today they save Reels to an Instagram folder and jot one-line ideas in Notes, then make only a handful (Arjun: 4–5 of ~190 in 3 months) and often can't find the Reel or remember why they saved it. My product lets them paste a Reel link, tap what caught their eye, add their twist and pick a make-by date that goes straight into their phone calendar, in a few steps.

One user: small travel creator, iPhone, Instagram Reels. Nobody else has to act — no other side [11 Q3, 19].

2. The one journey [11]

Open board link → + Add a Reel → paste Reel link → tap what caught my eye → type my twist → make-by already set to This week (change if needed) → Save → idea appears on the board under "This week" → tap Add to my Calendar → event lands in iPhone Calendar. Target: ≤ 45 s, no help needed.

Aha moment: the Reel shows up on my board under a date, with the reason I saved it — and it's in my phone calendar.

3. Screens (3) — one main button each [6, 12]
#	Screen	Shows	Main button	Other actions
1	Board (home)	Ideas grouped: Overdue / This week / Next week / Later / Made. Each card: caught-eye chips, twist, make-by date, Reel link. Empty state: one line on what this is + example	+ Add a Reel	Send my board link to myself (WhatsApp)
2	Add a Reel (also used for Edit, pre-filled)	Reel link (required) · "What caught my eye" chips: Transition / Music / Hook / Story / Camera (multi-select, optional) · My twist (one line, ≤ 280 chars, optional) · Make by (required): This week (preselected) / Next week / Pick a date · "+ Add post date" (collapsed, optional)	Save	Cancel
3	Idea	Reel link (opens Instagram) · chips · twist · make-by · post-on	Add to my Calendar	Edit · Open Reel · Mark as made / not made · Delete
4. Rules and data [13]
Board: first visit creates a board with a long random ID (≥ 16 chars, unguessable); URL …/b/<id>. Browser remembers it; root URL opens the remembered board, else creates a new one. Every board is independent (two users at once).
Board link button: opens wa.me/?text= with the board link prefilled.
Reel link: accept only instagram.com/reel/… or /p/…; strip tracking params (igsh etc.); clear error on empty/invalid.
Dates: make-by is required, default "This week" = coming Sunday; "Next week" = Sunday after. Stored as dates (IST).
Edit: same form as Add, pre-filled; saving updates the idea (and keeps created_at).
Calendar (.ics): all-day event on make-by date; title "Make: <twist, or 'Reel idea'>"; description = Reel link + board link; reminder 9 AM that day. Record calendar_added_at on tap.
No Reel preview/embed in v1 — cards show link + chips + twist.
Data model: boards(id, created_at) · ideas(id, board_id, reel_url, caught_eye[], twist, make_by, make_by_preset, post_on, made_at, calendar_added_at, created_at, updated_at) · events(id, board_id, type, created_at) with type add_opened (for abandon rate). make_by_preset = this_week / next_week / picked.
Stack: Vercel + a database you can attach in Vercel. No API keys in client code [9]. Phone-first (iPhone Safari, ~390 px), works on laptop.
Demo board for reviewers: seeded with Riz's own real saved Reels, not fake ones [5, 19].
5. Build order [13, 18]
Deploy empty app to Vercel (+ subdomain on nomadicriz.com) → 2. DB + board creation → 3. Add a Reel + Board list → 4. Idea screen + .ics → 5. Edit → 6. Mark as made + Delete → 7. WhatsApp link → 8. add_opened counter → 9. Demo board. Commit every time it works.
6. Monday test — what proves us wrong [14; thresholds are Claude's]
Signal	Source	Fails if
Capture time	Watching	> 45 s or needs help
Calendar add rate	calendar_added_at not null	< 50% of captures
Abandon rate	add_opened vs ideas created	> 30% opened but not saved
Date is a real choice	make_by_preset ≠ this_week	— (report the number)
Unprompted adds	created_at after the test	0 by 9 PM
7. Ready answers [17, 19, 23]
Why not ChatGPT? It can't hold your saved Reels, remember why you saved each one, or put a make-by date in your calendar the moment you save it.
Why not Notes + Calendar? Reel, reason and date in one place, in one action.
Other side? None — one user.
8. Out of scope (v1)

Login/accounts · recovering a lost board · Instagram account connection or importing the Saved folder (no API) · Android share-sheet capture · push notifications · auto-posting or post scheduling to Instagram · moving an idea into a project / status pipeline (topic → script → footage) — v2 headline · Reel preview / thumbnail embed · search, filters, custom tags · matching Reels to my footage · idea expiry / "still relevant" timer · multiple boards per person · sharing, teams, collaboration · AI suggestions, captions, scripts · TikTok / YouTube Shorts links · analytics for users · payments / monetization · onboarding tour · settings page · admin panel · dark mode · native iOS/Android app.