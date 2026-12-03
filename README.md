# PodClub Frontend

PodClub is a React web app for finding people to share music, podcasts, and conversations with.

## Contents

- [Overview](#overview)
- [Getting started](#getting-started)
- [Available scripts](#available-scripts)
- [Backend API](#backend-api)
- [Project structure](#project-structure)
- [Documentation](#documentation)

## Overview

The app includes public pages, account and profile management, a routed member studio, and an admin dashboard. The homepage features a theme-matched hero video, and the shared podcast player stays available while navigating between routes.

The frontend connects to the PodClub FastAPI backend for authentication, profile and password management, club management, invitations, podcast and episode management, signed media uploads, and admin data. Podcast audio is loaded from the backend rather than bundled sample tracks.

## Getting started

### Requirements

- Node.js and npm
- The PodClub backend if you want to test API-dependent flows

### Install and run

```bash
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

### Vercel deployment

The included `vercel.json` rewrites frontend routes to the React app entry point. Configure `VITE_API_BASE_URL` and `VITE_WS_BASE_URL` as absolute backend URLs in Vercel; API calls are not proxied by the SPA rewrite. This allows direct refreshes on routes such as `/about` and `/app/clubs/<uid>/episodes`.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run ESLint |
| `npm test` | Run focused Node.js tests |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Backend API

The shared request client and resource services are in [`src/api/`](./src/api/). By default, frontend requests use the `/api` path and Vite proxies them to `http://localhost:8000`.

Copy [`.env.example`](./.env.example) to `.env.local` to override the API settings:

- `VITE_API_BASE_URL` sets the API path or base URL used by the frontend.
- `VITE_API_PROXY_TARGET` sets the backend target for the local Vite proxy.
- `VITE_WS_BASE_URL` sets the WebSocket base URL.
- `VITE_WS_PROXY_TARGET` sets the backend WebSocket target for the local Vite proxy.

Login sends URL-encoded credentials; registration sends JSON. Authenticated requests from the shared client attach the saved bearer token. API responses use the backend's `data` envelope. The studio uses `/podclubs`, `/podclub-members`, `/invites`, `/podcasts`, `/episodes`, and `/uploads/sign`; the admin dashboard uses `/admin/stats`, `/users`, `/reports`, and `/podclubs`.

Club members with the required permissions can create and manage podcasts and episodes in the studio. Audio and cover files are uploaded to the backend's signed storage URL before their public URLs are saved through the API.

## Project structure

```text
.
├── src/
│   ├── api/             # API client and resource services
│   ├── assets/          # Frontend assets
│   ├── components/
│   │   ├── common/      # Shared UI controls and feedback
│   │   ├── layout/      # Shared navigation and footer
│   │   ├── player/      # Persistent podcast player
│   │   ├── profile/     # Account security forms
│   │   └── studio/      # Club, podcast, episode, and member screens
│   ├── context/         # Authentication, permissions, and notifications
│   ├── hooks/           # Shared application hooks
│   ├── pages/           # Route-level screens
│   ├── utils/           # Small media and auth utilities
│   ├── App.jsx          # Routes and shared page layout
│   └── main.jsx         # React entry point
└── test/                # Node.js unit tests
```

## Documentation

- [UI features and update guide](./UI_README.md)
