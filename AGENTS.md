# AGENTS.md – Knowledge Bot Frontend

## 1. Project Overview

This repository contains the frontend application for Knowledge Bot, an AI-powered knowledge management platform.

The application is built using:

- Next.js with App Router
- React
- TypeScript
- Tailwind CSS
- CSS Modules
- Native Fetch API

The frontend communicates with a separate FastAPI microservices backend through an API Gateway.

## 2. Project Architecture

The frontend and backend are maintained as separate projects.

Important rules:

- Work only within the frontend repository unless explicitly instructed otherwise.
- Do not move frontend files into the backend repository.
- Do not introduce a monorepo structure.
- Do not modify backend services to solve frontend-only problems.
- Preserve the existing API contracts.

## 3. Directory Structure

```text
src/
├── app/
│   ├── dashboard/
│   │   ├── chat/
│   │   ├── documents/
│   │   ├── settings/
│   │   ├── page.tsx
│   │   └── dashboard.module.css
│   │
│   ├── login/
│   ├── register/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   └── ParticleBackground.tsx
│
└── lib/
    └── api.ts
```

Follow the existing structure when adding new features.

## 4. Coding Standards

### TypeScript

- Use TypeScript for all new application components.
- Define appropriate types and interfaces.
- Avoid unnecessary use of `any`.
- Handle nullable and optional values safely.
- Keep components readable and maintainable.

### React and Next.js

- Follow the Next.js App Router architecture.
- Use functional components and React hooks.
- Add `"use client"` only when client-side functionality is required.
- Use Next.js navigation utilities for internal routing.
- Keep server and client components appropriately separated.

### API Communication

- Use the native Fetch API.
- Do not introduce Axios.
- Keep reusable API communication inside `src/lib/api.ts` where appropriate.
- Read the API base URL from:

```ts
process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080"
```

- Handle API errors and loading states.
- Include the JWT Authorization header for protected endpoints.
- Do not hardcode API credentials.

### Styling

- Use CSS Modules for page-specific styles.
- Follow the existing dark interface design.
- Maintain consistent spacing, typography, colors, and component behavior.
- Ensure responsive layouts for desktop, tablet, and mobile.
- Avoid unnecessary global CSS modifications.

## 5. Authentication Rules

The application currently stores the access token in sessionStorage.

The storage key is:

```text
access_token
```

Protected API requests should include:

```http
Authorization: Bearer <access_token>
```

Important:

- Check authentication before displaying protected dashboard content.
- Handle expired or invalid tokens.
- Redirect unauthenticated users to the login page.
- Clear the authentication token during logout.
- Do not expose tokens in URLs, logs, or error messages.

Do not change the existing authentication flow without an explicit requirement.

Note: sessionStorage is a client-side storage mechanism. Do not treat it as a replacement for server-side authorization.

## 6. Existing Backend API

The frontend integrates with the API Gateway:

```text
http://localhost:8080
```

Existing API operations include:

### Authentication

```text
POST /auth/register
POST /auth/login
GET  /auth/me
```

### User Management

```text
GET /users/me
PUT /users/me
```

### Documents

```text
POST   /documents/upload
GET    /documents/
POST   /documents/search
GET    /documents/{document_id}
DELETE /documents/{document_id}
```

### Chat

```text
GET  /chat/conversations
POST /chat/conversations
GET  /chat/conversations/{conversation_id}/messages
POST /chat/conversations/{conversation_id}/messages
```

Do not invent new endpoints or change request/response formats without verifying the backend API documentation.

## 7. Existing Features

The following frontend modules are already implemented:

- Landing page
- User registration
- User login
- Dashboard
- Document management
- AI chat
- Conversation history
- Account settings

When extending these modules, preserve their existing functionality.

## 8. Error Handling

Every API-dependent feature should handle:

- Loading states
- Successful responses
- Empty states
- Network failures
- Unauthorized responses
- Invalid server responses

Display understandable error messages to users.

Avoid exposing internal server traces or sensitive information.

## 9. Performance and Maintainability

- Avoid unnecessary component re-renders.
- Use React hooks appropriately.
- Keep components focused on specific responsibilities.
- Reuse existing components and utilities where practical.
- Avoid unnecessary dependencies.
- Keep package.json dependencies organized.
- Use meaningful variable and function names.

## 10. Git Guidelines

Use clear and descriptive commit messages.

Examples:

```bash
git add .
git commit -m "Add document management interface"
git commit -m "Improve AI chat interface"
git commit -m "Add account settings page"
```

Never commit:

- `.env`
- `.env.local`
- API secrets
- Access tokens
- Private credentials
- `node_modules`
- `.next`

## 11. Instructions for AI Coding Agents

Before modifying existing functionality:

1. Inspect the relevant files.
2. Understand the existing implementation.
3. Identify dependencies and API interactions.
4. Preserve working functionality.
5. Make only the changes required by the task.
6. Check TypeScript errors.
7. Verify the production build when possible.

When providing code changes:

- Specify the exact file path.
- Provide complete replacement code when requested.
- Explain required dependencies.
- Do not silently remove existing features.
- Do not make assumptions about backend behavior.
- Do not modify unrelated files.

## 12. Development Commands

Install dependencies:

```bash
npm install
```

Run development server:

```bash
npm run dev
```

Build production application:

```bash
npm run build
```

Run production server:

```bash
npm run start
```

---

These instructions apply to all AI-assisted development within the Knowledge Bot frontend repository.
