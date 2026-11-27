# PodClub Frontend

**PodClub** is a social platform for people interested in music and podcasts. The front-end is built using ReactJS, enabling users to create and join group channels, share messages, and interact with others who have similar interests.

## Table of Contents

- [Project Overview](#project-overview)
- [Features](#features)
- [Technologies Used](#technologies-used)
- [Getting Started](#getting-started)
- [Scripts](#scripts)
- [Folder Structure](#folder-structure)
- [Contributing](#contributing)
- [License](#license)

---

## Project Overview

This repository contains the front-end code for **PodClub**. The main purpose of this app is to allow users to create group channels related to music and podcasts, send messages, share images, and join in discussions. Admins can manage channels and oversee user activity.

## Features

### User Features

- **Authentication**: Users can register and log in.
- **Channel Management**: Users can create, update, and delete group channels (up to 5 per user).
- **Messaging**: Send, edit, and delete messages within group chats.
- **Replies and Images**: Reply to messages in threads and share images.
- **Join Channels**: Users can join channels upon invitation and report offensive users.

### Admin Features

- **Manage Users**: View all channels, ban reported users, and unban previously banned users.

## Technologies Used

- **Frontend**: ReactJS, JavaScript (ES6+)
- **Styling**: CSS Modules
- **Routing**: React Router
- **Package Manager**: npm

## Getting Started

To get a local copy of the project up and running, follow these steps.

### Prerequisites

- **Node.js** and **npm** installed on your machine.

### Installation

1. Install dependencies with `npm install`.
2. Start the Vite development server with `npm run dev`.
3. Open the local URL printed by Vite (usually http://localhost:5173).

## Backend API

The frontend API client is in `src/api`. It targets the local FastAPI backend at
`http://localhost:8000` through the Vite `/api` proxy by default. Start the API
with `uvicorn main:app --reload` from the backend repository.

Copy `.env.example` to `.env.local` to override the API settings. For a deployed
backend, set `VITE_API_BASE_URL` to its base URL (and configure the backend CORS
origins to allow the frontend).

Auth requests follow the FastAPI contract: login sends URL-encoded credentials,
registration sends JSON, and protected requests attach the saved bearer token.
Service modules return the backend response envelope; resource values are in
`response.data`.

The login and registration pages use this FastAPI contract. The dashboard pages
still contain the older channel-based requests and need a separate UI migration
before those workflows can use the current PodClub endpoints.

## Folder Structure

```text
src/
├── api/                 # FastAPI client and resource-specific service calls
├── assets/              # Images, audio, and video
├── components/
│   └── layout/          # Shared navigation and footer
├── pages/               # Route-level screens
├── App.jsx              # Routes and shared page layout
└── main.jsx             # React entry point
```

## Contributing

Contributions are welcome! To contribute:

1. Fork the project.

2. Create your feature branch:
   ```bash
   git checkout -b feature/AmazingFeature
3. Commit the changes:
   ```bash
     Commit your changes (git commit -m 'first version').

# License

This project is licensed under the MIT License - see the LICENSE file for details.