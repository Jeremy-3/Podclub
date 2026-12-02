# PodClub UI Guide

This guide describes the current interface and where to make common UI changes. For installation, scripts, and backend configuration, see the [main README](./README.md).

## UI at a glance

| Area | Page/component | What it contains |
| --- | --- | --- |
| Home | [`src/pages/Home.jsx`](./src/pages/Home.jsx) | Hero video and links into PodClub |
| About | [`src/pages/About.jsx`](./src/pages/About.jsx) | Product story and community values |
| Login and registration | [`src/pages/Login.jsx`](./src/pages/Login.jsx), [`src/pages/Register.jsx`](./src/pages/Register.jsx) | Account forms and API feedback |
| Member studio | [`src/pages/StudioPage.jsx`](./src/pages/StudioPage.jsx) | URL-routed club selection, chat, podcasts, episodes, members, and settings |
| Club features | [`src/components/studio/`](./src/components/studio/) | Club chat, settings, invitations, member actions, podcast and episode management |
| Admin dashboard | [`src/pages/AdminDashboard.jsx`](./src/pages/AdminDashboard.jsx) | Community counts, members, reports, and PodClubs |
| Invitation | [`src/pages/Invite.jsx`](./src/pages/Invite.jsx) | Public invitation preview and authenticated acceptance |
| Shared navigation/footer | [`src/components/layout/`](./src/components/layout/) | Site-wide navigation and footer |
| Persistent player | [`src/components/player/`](./src/components/player/) | Playback state and floating player controls |

## Current UI features

- The public pages use a warm paper-and-orange theme with serif display headings.
- The member studio uses a scoped charcoal-and-orange theme; its styles are isolated by the `.club-workspace` class.
- The homepage video is framed and tinted to fit the cinematic charcoal, espresso, and copper palette. Its autoplay respects reduced-motion and data-saving preferences; users can also start or pause it manually.
- The shared player supports play/pause, previous/next, seeking, and stop. Episodes selected in the studio continue playing across route changes.
- The active member studio is URL-driven: `/app/clubs/<uid>/chat`, `/podcasts`, `/episodes`, `/members`, and `/settings` keep the selected club and tab on refresh.
- Club chat loads the latest 50 messages, retrieves older history as you scroll, and checks for new messages every four seconds while the browser tab is visible. It supports replies, own-message edits, image attachments, and reporting.
- Chat actions use the club permission response; sender ownership is checked against the authenticated user. The composer preserves drafts on send failure and supports Enter to send and Shift+Enter for a new line.
- Podcast and episode lists, create/edit/delete actions, and cover/audio uploads use the FastAPI API and signed storage URLs. Controls are gated by the club permission response.
- Club settings support name, description, privacy, cover upload, typed deletion, and leaving a club when permitted.
- The legacy [`src/pages/UserDashboard.jsx`](./src/pages/UserDashboard.jsx) remains in the source but is not the active `/app` route.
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

### Change podcast, episode, or player behavior

- Podcast management is in [`src/components/studio/PodcastsTab.jsx`](./src/components/studio/PodcastsTab.jsx) and `PodcastFormModal.jsx`; episode management is in [`src/components/studio/EpisodesTab.jsx`](./src/components/studio/EpisodesTab.jsx) and `EpisodeFormModal.jsx`.
- Signed upload requests and file validation are centralized in [`src/api/uploads.js`](./src/api/uploads.js). The API returns a public media URL that the podcast or episode endpoint stores.
- The provider in [`src/components/player/AudioPlayerProvider.jsx`](./src/components/player/AudioPlayerProvider.jsx) owns the shared audio instance and playback state.
- The floating controls are in [`src/components/player/PersistentAudioPlayer.jsx`](./src/components/player/PersistentAudioPlayer.jsx); episode play actions are in `EpisodeCard.jsx`.
- Keep player state above the routes in `src/App.jsx` so playback continues when a page unmounts during navigation.

### Change club chat

- The routed chat screen and scroll behavior are in [`src/components/studio/ChatTab.jsx`](./src/components/studio/ChatTab.jsx); API loading, polling, pagination, optimistic sends, and edits are in [`src/hooks/useClubChat.js`](./src/hooks/useClubChat.js).
- Message rendering, editing, reporting, and the composer are in [`MessageItem.jsx`](./src/components/studio/MessageItem.jsx), [`MessageEditForm.jsx`](./src/components/studio/MessageEditForm.jsx), [`ReportMessageModal.jsx`](./src/components/studio/ReportMessageModal.jsx), and [`MessageComposer.jsx`](./src/components/studio/MessageComposer.jsx). API calls remain in [`messages.js`](./src/api/messages.js), [`reports.js`](./src/api/reports.js), and [`uploads.js`](./src/api/uploads.js).
- Backend constraints: message deletion is disabled because `DELETE /messages/{uid}` returns no tombstone and the message response redacts the original content after deletion. The polling endpoint only returns IDs after its cursor, so edits and deletions to older messages do not appear in other browsers. A removed member currently receives the backend's generic 403 permission message, not “You are no longer in this club.” Do not fabricate responses or add client-side workarounds for these gaps.

### Add or update backend-driven UI

For new FastAPI-backed UI, use the shared client and resource modules in `src/api/` rather than duplicating request setup. Endpoints return a response envelope; list and detail content is in `response.data`. Failed requests display the backend's `message` field in the page; validation details are shown when available. Keep visible loading and error states consistent with the existing screens.

Use the shared client and API modules for all backend requests. Upload media through the signed-upload service; do not send a file URL directly to podcast or episode create/update endpoints unless it was returned by the upload flow. The active `/app` route uses `StudioPage`; update it and its feature components rather than the retained legacy `UserDashboard.jsx`.

Current backend constraints: signed `club_cover` uploads require `club.update`, so moderators who can manage podcasts cannot upload podcast covers. Deleting a podcast cascades to its episodes, but the backend does not currently remove those episodes' audio objects from storage. Keep these limitations visible; do not add client-side cleanup workarounds.

## Suggested update workflow

1. Make the smallest change in the relevant page, shared component, theme, or player module.
2. Check both desktop and narrow/mobile layouts, especially navigation, the member studio, and the floating player.
3. Check keyboard access and visible labels/status messages when adding controls or forms. Preserve reduced-motion handling for decorative animations and the hero video.
4. Run the project checks:

   ```bash
   npm run lint
   npm run build
   ```

5. If changing playback, verify that an API episode starts, the player remains visible after navigating, and stop closes it.

