# Melia — Phase One foundation

This repository contains the v0.5.13 source snapshot for Melia's local web/PWA app and Android wrapper.

## Current boundary

- Tasks, reminders, calendar entries, and activity history are device-local.
- Gmail and Google Calendar are **not connected** in this build; no mailbox or calendar data has been read or changed.
- API keys, OAuth tokens, mailbox addresses, private planning notes, debug APKs, and design-reference captures are not included.
- The text route is locked to OpenRouter `openrouter/free`; no paid model fallback is implemented.
- The local chat server and Supabase function are source only. Production credentials are not configured here; keep secrets in a confirmed server-side secret store, never in browser code or an APK.

## Local web development

Requirements: Node.js 20.20 or newer.

```sh
cp .env.example .env.local
# Add OPENROUTER_API_KEY only on a trusted development machine; never commit .env.local.
node server.mjs
```

Open `http://localhost:4177`. Check the JavaScript syntax with `npm run check`.

## Android

Open the `android/` folder in Android Studio or build with its Gradle wrapper and a configured Android SDK. The repository intentionally excludes generated build folders, APKs, and machine-specific SDK paths.

## Secrets and deployment

`.env.local` is ignored by Git. Production keys belong only in the approved backend's server-side secret manager. This source snapshot does not authorize or perform a deployment; connect integrations separately with explicit scopes and verify revocation and failure paths.
