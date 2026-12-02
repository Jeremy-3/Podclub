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

The app includes public pages, account forms, a member studio, and an admin dashboard. The homepage features sample episodes and a podcast player that stays available while navigating between routes.

The frontend connects to the PodClub FastAPI backend for authentication, PodClub and message workflows, invitations, and admin data. Sample homepage audio remains bundled with the frontend.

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

The included `vercel.json` proxies `/api/*` requests to the FastAPI service on Render, then rewrites frontend routes to the React app entry point. This keeps API requests such as login out of the SPA fallback and allows direct refreshes on routes such as `/about` and `/userdashboard`.

## Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run lint` | Run ESLint |
| `npm run build` | Create the production build in `dist/` |
| `npm run preview` | Preview the production build locally |

## Backend API

The shared request client and resource services are in [`src/api/`](./src/api/). By default, frontend requests use the `/api` path and Vite proxies them to `http://localhost:8000`.

Copy [`.env.example`](./.env.example) to `.env.local` to override the API settings:

- `VITE_API_BASE_URL` sets the API path or base URL used by the frontend.
- `VITE_API_PROXY_TARGET` sets the backend target for the local Vite proxy.

Login sends URL-encoded credentials; registration sends JSON. Authenticated requests from the shared client attach the saved bearer token. API responses use the backend's `data` envelope. The member dashboard uses `/podclubs`, `/messages`, and `/invites`; the admin dashboard uses `/admin/stats`, `/users`, `/reports`, and `/podclubs`.

Podcast, episode, member-management, and signed-upload service modules are available in `src/api`, but they do not yet have corresponding management screens.

## Project structure

```text
src/
├── api/                 # API client and resource services
├── assets/              # Images, audio, and video
├── components/
│   ├── layout/          # Shared navigation and footer
│   └── player/          # Persistent podcast player
├── data/                # Sample episode metadata
├── pages/               # Route-level screens
├── App.jsx              # Routes and shared page layout
└── main.jsx             # React entry point
```

## Documentation

- [UI features and update guide](./UI_README.md)
