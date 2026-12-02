# PodClub UI Guide

This guide describes the current interface and where to make common UI changes. For installation, scripts, and backend configuration, see the [main README](./README.md).

## UI at a glance

| Area | Page/component | What it contains |
| --- | --- | --- |
| Home | [`src/pages/Home.jsx`](./src/pages/Home.jsx) | Hero video, sample episode cards, and links into PodClub |
| About | [`src/pages/About.jsx`](./src/pages/About.jsx) | Product story and community values |
| Login and registration | [`src/pages/Login.jsx`](./src/pages/Login.jsx), [`src/pages/Register.jsx`](./src/pages/Register.jsx) | Account forms and API feedback |
| Member studio | [`src/pages/UserDashboard.jsx`](./src/pages/UserDashboard.jsx) | PodClub list, chat, invitations, and owner/member status |
| Admin dashboard | [`src/pages/AdminDashboard.jsx`](./src/pages/AdminDashboard.jsx) | Community counts, members, reports, and PodClubs |
| Invitation | [`src/pages/Invite.jsx`](./src/pages/Invite.jsx) | Public invitation preview and authenticated acceptance |
| Shared navigation/footer | [`src/components/layout/`](./src/components/layout/) | Site-wide navigation and footer |
| Persistent player | [`src/components/player/`](./src/components/player/) | Playback state and floating player controls |

## Current UI features

- The public pages use a warm paper-and-orange theme with serif display headings.
- The member studio uses a scoped charcoal-and-orange theme; its styles are isolated by the `.club-workspace` class.
- The homepage video is framed and tinted to fit the cinematic charcoal, espresso, and copper palette. Its autoplay respects reduced-motion and data-saving preferences; users can also start or pause it manually.
- Three sample episodes can be played from the homepage. The shared player supports play/pause, previous/next, seeking, and stop, and remains available across route changes.
- The member studio loads a user's PodClubs and messages from FastAPI, and supports club creation, owner edits/deletion, message edits/deletion, and invitation links according to the user's club role.
- Invitation links preview without authentication; accepting an invitation requires sign-in.
- The admin dashboard loads FastAPI statistics, users, pending reports, and PodClubs, and uses backend user-ban and report-review actions.
- Forms and controls include labels, status/error messages, and responsive layouts.

## Where to make updates

### Change a page or add a route

Edit the screen in `src/pages/`. Shared navigation and footer changes belong in `src/components/layout/`. For a new screen, add its route in [`src/App.jsx`](./src/App.jsx).

### Change colors, typography, or shared styles

- Update the base color variables, shared component classes, and motion styles in [`src/index.css`](./src/index.css).
- Update reusable Tailwind colors, fonts, and shadows in [`tailwind.config.js`](./tailwind.config.js).
- Use the existing `surface-card`, `eyebrow`, `field-control`, `btn-primary`, and `btn-secondary` classes where they fit.
- Keep member-studio-only colors scoped under `.club-workspace` so they do not unexpectedly change the public pages.

### Change sample episodes or player behavior

- Edit episode titles, hosts, audio imports, and artwork tones in [`src/data/episodes.js`](./src/data/episodes.js).
- The provider in `src/components/player/AudioPlayerProvider.jsx` owns the shared audio instance and playback state.
- The floating controls are in `src/components/player/PersistentAudioPlayer.jsx`; the homepage cards are in `src/pages/Home.jsx`.
- Keep player state above the routes in `src/App.jsx` so playback continues when a page unmounts during navigation.

### Add or update backend-driven UI

For new FastAPI-backed UI, use the shared client and resource modules in `src/api/` rather than duplicating request setup. Endpoints return a response envelope; list and detail content is in `response.data`. Failed requests display the backend's `message` field in the page; validation details are shown when available. Keep visible loading and error states consistent with the existing screens.

The member and admin dashboards now call the current PodClub API services. Podcast, episode, member-management, and signed-upload services exist but do not yet have corresponding management screens. Keep the bundled homepage sample audio separate from API-managed podcast content unless intentionally replacing that experience.

## Suggested update workflow

1. Make the smallest change in the relevant page, shared component, theme, or player module.
2. Check both desktop and narrow/mobile layouts, especially navigation, the member studio, and the floating player.
3. Check keyboard access and visible labels/status messages when adding controls or forms. Preserve reduced-motion handling for decorative animations and the hero video.
4. Run the project checks:

   ```bash
   npm run lint
   npm run build
   ```

5. If changing playback, verify that a sample starts, the player remains visible after navigating, and stop closes it.

