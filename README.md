# Knowledge Bot – Frontend

A modern AI-powered knowledge management platform built with Next.js, React, and TypeScript. The application provides an interactive interface for managing documents, communicating with AI, and retrieving information through a Retrieval-Augmented Generation (RAG) workflow.

The frontend integrates with a FastAPI-based microservices backend to deliver authentication, document management, and AI-powered conversations.

## Features

### Authentication
- User registration and login.
- JWT-based authentication.
- Protected dashboard access.
- Session management and logout.

### Dashboard
- Centralized application dashboard.
- Navigation between application modules.
- Organized interface for accessing platform features.

### Document Management
- Upload documents.
- View uploaded documents.
- Access documents for AI-powered interactions.

### AI Chat
- Interactive AI conversation interface.
- Conversation management.
- Normal chat mode.
- Document-based chat mode.
- Persistent conversation history through backend integration.

### Account Settings
- View account information.
- Update profile information.
- View account role and authentication status.
- Secure logout.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Frontend framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| CSS Modules | Component-specific styling |
| Fetch API | Backend communication |
| Lucide React | Icons |
| FastAPI | Backend API integration |
| JWT | Authentication |

## Project Structure

```text
knowledge-bot-frontend/
│
├── public/
│
├── src/
│   ├── app/
│   │   ├── dashboard/
│   │   │   ├── chat/
│   │   │   │   ├── page.tsx
│   │   │   │   └── chat.module.css
│   │   │   │
│   │   │   ├── documents/
│   │   │   │   ├── page.tsx
│   │   │   │   └── documents.module.css
│   │   │   │
│   │   │   ├── settings/
│   │   │   │   ├── page.tsx
│   │   │   │   └── settings.module.css
│   │   │   │
│   │   │   ├── page.tsx
│   │   │   └── dashboard.module.css
│   │   │
│   │   ├── login/
│   │   ├── register/
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   │
│   ├── components/
│   │   └── ParticleBackground.tsx
│   │
│   └── lib/
│       └── api.ts
│
├── .gitignore
├── next.config.ts
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md
```

## Prerequisites

Make sure you have the following installed:

- Node.js (LTS recommended)
- npm
- Git
- A running Knowledge Bot FastAPI backend

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Rishav45-developer/knowledge-bot-frontend.git
```

### 2. Navigate to the project

```bash
cd knowledge-bot-frontend
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
```

This URL points to the Knowledge Bot API Gateway.

If your backend is running on another address, update the environment variable accordingly.

### 5. Start the development server

```bash
npm run dev
```

### 6. Open the application

Visit:

```text
http://localhost:3000
```

## Backend Integration

The frontend communicates with the Knowledge Bot FastAPI API Gateway.

Default backend URL:

```text
http://localhost:8080
```

Main API operations include:

| Module | Endpoint | Method |
|---|---|---|
| Authentication | `/auth/register` | POST |
| Authentication | `/auth/login` | POST |
| Authentication | `/auth/me` | GET |
| User Profile | `/users/me` | GET |
| User Profile | `/users/me` | PUT |
| Documents | `/documents/upload` | POST |
| Documents | `/documents/` | GET |
| Chat | `/chat/conversations` | GET |
| Chat | `/chat/conversations` | POST |
| Chat Messages | `/chat/conversations/{id}/messages` | POST |
| Chat History | `/chat/conversations/{id}/messages` | GET |

Protected endpoints use JWT authentication through the HTTP Authorization header.

```http
Authorization: Bearer YOUR_ACCESS_TOKEN
```

## Development Guidelines

- Use TypeScript for application development.
- Use React functional components and hooks.
- Follow the Next.js App Router architecture.
- Use the native Fetch API for HTTP requests.
- Keep frontend and backend projects separate.
- Use CSS Modules for page-specific styling.
- Keep API communication organized in reusable modules.
- Never commit environment secrets or credentials.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run linting if configured |

## Security Considerations

- Authentication is handled using JWT tokens.
- Protected API requests include authorization headers.
- Environment files containing secrets must not be committed.
- Backend services are responsible for enforcing authentication and authorization.
- Production deployments should use HTTPS and appropriate security configurations.

## Project Status

The frontend currently includes authentication, dashboard navigation, document management, AI chat, and account settings.

The application is designed to integrate with a separate FastAPI microservices backend.

## License

No license has been specified for this repository yet.
