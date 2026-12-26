# Knowledge Bot Frontend

> The web interface for AI Knowledge Bot, an AI-powered assistant that answers general questions and chats with your own documents. Built with Next.js, React and TypeScript, it connects to a FastAPI microservices backend for authentication, document management and AI conversations.

![Next.js](https://img.shields.io/badge/Next.js-black?style=flat&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat)

Backend repository: [knowledge-bot](https://github.com/Rishav45-developer/knowledge-bot)

---

## Table of contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Configuration](#configuration)
- [Backend integration](#backend-integration)
- [Available scripts](#available-scripts)
- [Development guidelines](#development-guidelines)
- [Security considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)
- [Project status](#project-status)
- [License](#license)

---

## Overview

Knowledge Bot Frontend is the user interface for the AI Knowledge Bot platform. Users register, sign in, upload documents, and talk to an AI assistant in two ways:

- **Normal chat**: ask any question and get an answer from the language model.
- **Document chat**: ask questions about uploaded documents, and receive answers based on their content through a Retrieval-Augmented Generation (RAG) workflow.

The interface contains no AI logic of its own. All authentication, document processing, search and answer generation happen in the backend, and this application communicates with it through the API gateway over HTTP.

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Protected dashboard routes
- Session management and secure logout

### Dashboard
- Central dashboard for the whole application
- Navigation between the main modules

### Document management
- Upload documents
- View uploaded documents
- Use documents as the source for AI conversations

### AI chat
- Interactive conversation interface
- Conversation management
- Normal chat mode and document-based chat mode
- Conversation history stored by the backend

### Account settings
- View account information, role and authentication status
- Update profile information
- Secure logout

## Architecture

```mermaid
flowchart LR
    Browser["Browser"] --> App["Next.js application :3000"]
    App -->|"HTTP + JWT"| Gateway["API Gateway :8080"]
    Gateway --> Auth["Auth Service"]
    Gateway --> Users["User Service"]
    Gateway --> Docs["Document Service"]
    Gateway --> Chat["Chat Service"]
```

The application only talks to the API gateway. The gateway routes each request to the right backend service, and the backend repository describes those services in detail.

## Tech stack

| Technology | Purpose |
|---|---|
| Next.js (App Router) | Frontend framework and routing |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Utility-based styling |
| CSS Modules | Page-specific styling |
| Fetch API | Communication with the backend |
| Lucide React | Icons |

## Project structure

```text
knowledge-bot-frontend/
├── public/                      # Static assets
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   ├── chat/            # AI chat page
│   │   │   │   ├── page.tsx
│   │   │   │   └── chat.module.css
│   │   │   ├── documents/       # Document upload and list
│   │   │   │   ├── page.tsx
│   │   │   │   └── documents.module.css
│   │   │   ├── settings/        # Account settings
│   │   │   │   ├── page.tsx
│   │   │   │   └── settings.module.css
│   │   │   ├── page.tsx         # Dashboard home
│   │   │   └── dashboard.module.css
│   │   ├── login/               # Login page
│   │   ├── register/            # Registration page
│   │   ├── globals.css
│   │   ├── layout.tsx           # Root layout
│   │   └── page.tsx             # Landing page
│   ├── components/
│   │   └── ParticleBackground.tsx
│   └── lib/
│       └── api.ts               # Backend communication
├── .gitignore
├── next.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS version recommended) and npm
- [Git](https://git-scm.com)
- A running Knowledge Bot backend. Follow the setup guide in the [backend repository](https://github.com/Rishav45-developer/knowledge-bot) and start it with Docker Compose.

### 1. Clone the repository

```bash
git clone https://github.com/Rishav45-developer/knowledge-bot-frontend.git
cd knowledge-bot-frontend
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure the environment

Create a file named `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open the application

Visit [http://localhost:3000](http://localhost:3000).

## Configuration

| Variable | Description | Default |
|---|---|---|
| `NEXT_PUBLIC_API_URL` | Address of the Knowledge Bot API gateway | `http://localhost:8080` |

Notes:

- Restart the development server after changing `.env.local`.
- Variables that start with `NEXT_PUBLIC_` are included in the browser bundle and are visible to every visitor. Never put secrets in them.
- `.env.local` is ignored by git and must never be committed.

## Backend integration

The frontend sends every request to the API gateway at the address in `NEXT_PUBLIC_API_URL`.

| Module | Endpoint | Method |
|---|---|---|
| Authentication | `/auth/register` | POST |
| Authentication | `/auth/login` | POST |
| Authentication | `/auth/me` | GET |
| User profile | `/users/me` | GET |
| User profile | `/users/me` | PUT |
| Documents | `/documents/upload` | POST |
| Documents | `/documents/` | GET |
| Chat | `/chat/conversations` | GET |
| Chat | `/chat/conversations` | POST |
| Chat messages | `/chat/conversations/{id}/messages` | POST |
| Chat history | `/chat/conversations/{id}/messages` | GET |

Protected endpoints require a JWT in the `Authorization` header:

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

A chat message is sent with a `mode` (`"normal"` or `"document"`) and, optionally, a `document_id` to restrict the answer to one document.

### CORS

The browser calls the gateway directly, so the gateway must allow the origin the frontend runs on. The backend allows `http://localhost:3000` and `http://127.0.0.1:3000` by default. If you serve the frontend from another address, add that origin to the CORS configuration in the backend gateway (`api-gateway/app/main.py`).

## Available scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run the linter, if configured |

## Development guidelines

- Write all application code in TypeScript.
- Use React functional components and hooks.
- Follow the Next.js App Router conventions.
- Use the native Fetch API, and keep all backend calls in reusable modules such as `src/lib/api.ts`.
- Use CSS Modules for page-specific styles.
- Keep the frontend and backend in separate repositories.
- Never commit environment files, tokens or credentials.

## Security considerations

- Authentication uses JWT access tokens, which expire after a limited time. Users must sign in again once a token expires.
- Protected requests include the token in the `Authorization` header.
- The backend is responsible for enforcing authentication and authorization. The frontend only hides what a user may not see, and does not replace those checks.
- Use HTTPS and a hardened configuration for any production deployment.

## Troubleshooting

| Symptom | What to check |
|---|---|
| Requests fail with a CORS error in the browser console | The gateway must allow your frontend origin. See [CORS](#cors). |
| "Failed to fetch" or a network error | Check that the backend is running (`docker compose ps` in the backend folder) and that `NEXT_PUBLIC_API_URL` is correct. |
| You are sent back to the login page | The token expired or is invalid. Sign in again. |
| A change to `.env.local` has no effect | Stop the development server and start it again. |
| Port 3000 is already in use | Stop the other process, or run `npm run dev -- -p 3001` and add that origin to the backend CORS settings. |

## Project status

The frontend includes authentication, dashboard navigation, document management, AI chat and account settings. It is designed to work with the [Knowledge Bot backend](https://github.com/Rishav45-developer/knowledge-bot), a FastAPI microservices application.

## License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

## Author

**Rishav45-developer**: [github.com/Rishav45-developer](https://github.com/Rishav45-developer)