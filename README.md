# Melia

Melia is an English-only, owner-controlled personal and advertising-agency assistant. The current v0.5.14 increment adds 18 owner-approved motivational JPGs to the original 12 local office scenes (30 total) for randomized launch-time ambient backgrounds; the existing cross-fade and dark readability wash remain. The app retains its Phase One foundation: device-local task reminders, a privacy/connection center, and a content-minimal on-device activity log. Android reminders use local, inexact alarms and require notification permission; browser/PWA alerts need Melia to stay open. Gmail and Google Calendar remain disconnected—no messages or events have been read or changed. Tasks/calendar/reminder data does not sync to an account. The splash retains the user-supplied monochrome room image, faint Melia wordmark, and smaller static icons. The seven existing screens remain: Home, Calendar, Tasks, Projects, Ideas, Approvals, and Talk. See `PHASE_ONE_STATUS.md` for the staged next steps and `MELIA_CAPABILITY_ROADMAP.md` for the broader target. No external action is claimed unless the app confirms it.

## Run locally

Requirements: Node.js 20.20 or newer.

```sh
cp .env.example .env.local
node server.mjs
```

Open `http://localhost:4177`. For microphone use, the browser must support SpeechRecognition and grant microphone permission. The installable web shell works offline, but assistant replies need a network connection.

## Provider and cost rules

- If/when text chat is enabled, its server-side source is hard-locked to OpenRouter `openrouter/free`; there is no paid model override, paid fallback, top-up, or credit purchase. The owner-only backend credentials are currently absent, so replies are not live.
- The Cloudflare Workers AI source is reserved for image generation only. The Worker is not deployed; it fixes the model and steps, fails closed at the Cloudflare Free daily quota, and never switches to a paid model.
- Browser/Android native speech recognition and English Text to Speech remain in use; Cloudflare is not used for speech.
- No new paid service or subscription has been enabled.

## Current integration status

- A fresh Melia Supabase project is active on the free plan. Auth sign-up is disabled; no migrations/tables, edge functions, or project secrets are configured. The local owner-checked `melia-chat` source is not deployed, so chat replies are not live. No AI key has been configured; future generation remains hard-locked to OpenRouter `openrouter/free` with no paid fallback.
- The Cloudflare image Worker source is in `cloudflare/melia-images/`. It is not deployed and no image endpoint is set in the app. Cloudflare deployment must be done in the owner's account; the Cloudflare connector is not available in this chat.
- The daily Gmail report Worker source is in `cloudflare/melia-reports/`. It is disabled by default. The planned reports are at 06:00, 12:00, and 21:00 Africa/Nairobi and include new company messages/possible leads, explicit follow-ups, urgent items, and drafts awaiting review. Company and personal email addresses and separate Gmail OAuth are not configured. A sample must be approved before automatic reports are enabled.
- Gmail is not connected in the app. The current design is read/search/draft with per-send approval and no delete/archive/label changes. The owner has asked for future opt-in automatic sending without per-message approval; it is not implemented or enabled and needs explicit account/message-type/recipient limits, reporting, and a stop control before consideration. The separate scheduled-report Worker remains disabled.
- The current Android debug APK is **v0.5.14** (versionCode 31), `builds/Melia-v0.5.14-Motivational-Backgrounds.apk` ([Gofile download](https://gofile.io/d/IQBnOhoH)). It includes all 18 new backgrounds. Gofile returned the matching filename, size, and MD5. `npm run check`, all 30 scene-route checks, all 102 precache checks, Android `clean assembleDebug`, ZIP integrity, alignment, v2 signature, package metadata, and packaged image count passed. Browser automation did not complete in this environment, so no new Playwright interaction pass is claimed. No Android device/emulator was attached, so native notification delivery remains untested. This is debug-signed, not Play Store-signed. All 29 APKs are indexed in `APK_Gofile_links.md`; v0.5.13 remains available at `builds/Melia-v0.5.13-Phase-One-Foundation.apk` ([Gofile](https://gofile.io/d/7XUs1Pgq)).

## Current UI and working behavior

- A single, more prominent rounded Melia portrait/name profile is centered near the top of each screen's main content. Redundant profile/brand content is removed from the Ideas/Approvals hero. The topbar retains only the hamburger control; the floating bottom-nav pill is removed, and the drawer exposes Home, Calendar, Tasks, Projects, Ideas, Approvals, and Talk. Playwright checked every route at 320×568, 390×844, and 1440×900 and verified centering, no horizontal overflow, repeated drawer activation, and offline app-shell caching without browser errors or failed requests.
- The splash keeps a dark, full-screen crop of the user-supplied monochrome room image with 24 smaller, crisp static 3-D icons, the logo-gradient Melia wordmark, and a second faint oversized wordmark watermark. The background photo, gradient artwork, all icons, and the 18 new scenes are cached in service-worker v45. Current Phase One captures are in `previews/v0.5.13/`; the v0.5.12 splash captures remain preserved.
- Tasks and Calendar follow the supplied references: Tasks uses a warm date/time header, square checks, dimmed completed rows, and Add/Edit Task; Calendar uses a month title, seven two-letter weekdays, a white selected-date circle, and a white agenda with 24-hour ranges. Edits remain local. Tasks now accept optional reminders and can edit or clear them; completing/removing a task cancels its notification. The privacy/connection center shows Gmail and Calendar as not connected, plus device notification permission. The recent-activity log stores action categories and times only—not task text, messages, or event content. No mailbox or event data has been accessed.
- Compact animated waveform, Call information sheet, Talk control, visible transcript/reply, text fallback, and device/browser speech output remain available in the same app.
- Gmail/Calendar, task API, and cloud sync remain disconnected. Tasks, calendar entries, reminders, and activity records are stored on this device. Android alarms may be deferred by OS battery restrictions; browser notifications require the tab to remain open.
- Android microphone recognition and English UK Text to Speech.
- Local model prompt supports personal-assistant work plus marketing strategy, briefs, audience research, ad concepts/copy, channel planning, content calendars, and performance analysis.
- A secondary **Image** control is available in the Android text conversation. It calls the Cloudflare image Worker only after the owner taps it; it remains unavailable until that Worker URL and owner verification are configured.
- Call control still says Internet calling is not connected; it does not dial a phone number.

## Still not live

- OpenRouter key and owner-ID secret are not configured; AI replies are not live.
- Cloudflare image Worker has not been deployed.
- Gmail OAuth and scheduled reports are not configured; no mailbox has been read and no report has been sent by the app.
- Lead tracking is not live. The clean Melia project currently has no schema, migrations, or function deployment; design and access-control review is required before adding records.
- Android app launching, Internet calls, scheduled-call invitations, and a consent-based custom voice are not connected.

## Key project files

- `index.html`, `styles.css`, `app.js` — seven responsive screens, on-device task/calendar data, local reminder scheduling, connection/permission status, privacy-minimal activity log, voice entry, and dialogs.
- `MELIA_CAPABILITY_ROADMAP.md` — staged target across all seven domains from the supplied agent-economy guide, with integration dependencies and safety/approval gates; the 11-page illustrated PDF is `MELIA_CAPABILITY_ROADMAP_illustrated.pdf` ([Gofile](https://gofile.io/d/kHBKneke)). This remains a roadmap, not live integration status. Editable PDF source: `build_melia_capability_roadmap_pdf.py`. Phase One incremental delivery status and next connection gates are in `PHASE_ONE_STATUS.md`.
- `assets/melia-icon-192.png`, `assets/melia-icon-512.png`, and `assets/melia-icon-maskable-512.png` — the current Melia launcher/PWA/drawer icon, based on the owner-selected bottom logo concept. `assets/archive/melia-footprint-logo/` preserves the earlier teal-and-white footprint assets. `assets/melia-browser-wordmark.png` is an unused historical design export; the installed app name is Melia.
- `design/reference-assets/melia-logo-concept-user-supplied.jpg` — byte-identical copy of the supplied logo sheet; the bottom chat-ghost mark is the selected app logo. `melia-logo-selected-bottom-original-crop.png` preserves the selected crop.
- `assets/melia-agent-appearance.jpg` — user-supplied 736×736 character portrait used in the shared Melia profile on every screen; stored and packaged byte-for-byte unchanged (SHA-256 `0d4f7a319031b285382ffd442477d6ba5993320c3a40608872473d9caf477e86`).
- `assets/melia-wordmark-brush.png` and `assets/melia-wordmark-gradient.png` — original custom brush wordmark and its logo-gradient version. `assets/splash-background.jpg` is the user-supplied monochrome room photo used on the current splash; `assets/splash-icons/` contains the 24 crisp static icon crops.
- `assets/icons/glass/` — bundled Nucleo Glass-derived SVGs plus Melia-made receipt/cart/shoe/dining/mail glyphs, native overlay PNGs, and source attribution/MIT license.
- `design/browser-tabs-accordion.html` — self-contained interactive visual prototype for the expandable, layered Browser tabs; it does not load pages or perform browser actions.
- `design/melia-day-widget-prototype.html` — a historical self-contained widget concept, not the current UI.
- `assets/office-scenes/` — 30 local office scenes used by the randomized launch-time ambient background effect, including the 18 new motivational JPGs. Cross-fades and the dark readability wash remain in place. `assets/melia-spatial-room.jpg` is a separate legacy image and is not in the rotation.
- `assets/project-folders/` — three local glass-folder renders used by the Projects screen; `design/reference-assets/project-folders-reference.jpg` remains the user-supplied style reference.
- `previews/v0.5.13/` — Phase One Tasks reminder and Connections/Activity UI captures. `previews/v0.5.12/` preserves the splash and Tasks/Calendar reference screenshots; v0.5.11, v0.5.10, and v0.5.9 remain archived.
- `design/reference-assets/` — selected-logo source/crop, archived Muse screen references, the splash wordmark reference, and project/task/calendar references. The user-supplied room-image splash reference is preserved at `design/reference-assets/splash-background/user-room-reference.jpg`; the supplied floating-icon reference is in `design/reference-assets/splash-mood/`.
- `design/reference-assets/modern-calendar-projects/` — preserved copies of the earlier Calendar and mobile-layout references; `design/reference-assets/task-calendar-redesign/` contains the Tasks and Calendar references, and `design/reference-assets/splash-mood/` contains the supplied floating-icon splash reference.
- `android/app/src/main/java/com/melia/app/FloatingOverlayService.java` — removable, permission-gated Android overlay dock; it opens the requested app sections and stays alive independently while an active Talk/agent session continues. `ReminderReceiver.java` schedules user-created local alarms/notifications and restores pending reminders after reboot/app upgrade.
- `server.mjs` — local development route; OpenRouter key stays server-side and model is hard-locked to `openrouter/free`.
- `supabase/functions/melia-chat/index.ts` — local owner-checked Supabase proxy source, hard-locked to `openrouter/free`; not deployed to the new project. Configure only through an approved secure server-side path.
- `cloudflare/melia-images/` — owner-checked Cloudflare image Worker (Cloudflare AI images only).
- `cloudflare/melia-reports/` — disabled-by-default scheduled Gmail report Worker and sample template.
- `APK_Gofile_links.md` — Gofile download links for every APK currently in `builds/`, with size and checksum verification.
- `android/` — native WebView wrapper and current packaged web assets.
- `builds/Melia-v0.5.14-Motivational-Backgrounds.apk` — current debug APK (versionCode 31; 7,281,733 bytes; SHA-256 `7bcbb0f77d7f5ee3cf9e075748f24f947053ecc1972870b7a55bef6a41b74fd5`); [Gofile download](https://gofile.io/d/IQBnOhoH). ZIP integrity, alignment, v2 signature, package/version metadata, and all 18 packaged motivational images passed. `npm run check`, all 30 ambient scene routes over HTTP, and all 102 service-worker precache paths passed. Browser automation did not complete in this environment; no new Playwright interaction pass is claimed. No Android device/emulator was attached, so native notification delivery remains untested. All 29 APKs are indexed in `APK_Gofile_links.md`. Previous v0.5.13: `builds/Melia-v0.5.13-Phase-One-Foundation.apk` ([Gofile](https://gofile.io/d/7XUs1Pgq)); v0.5.12: `builds/Melia-v0.5.12-Architectural-Splash.apk` ([Gofile](https://gofile.io/d/Kuqrh50F)); v0.5.11: `builds/Melia-v0.5.11-Static-Splash-Task-Calendar.apk` ([Gofile](https://gofile.io/d/VXbHoQNa)).
- `AUTOMATION.md`, `MVP_FUNCTIONS.md`, `ARCHITECTURE.md`, `GMAIL_SETUP.md`, `PHASE_ONE_STATUS.md` — scope, approval policy, setup boundaries, and Phase One status.

## Checks

```sh
npm run check
node --check cloudflare/melia-images/src/index.js
node --check cloudflare/melia-reports/src/index.js
```
