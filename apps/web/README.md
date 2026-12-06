# DevTrack Web

The frontend application for **DevTrack**, a full-stack personal learning and project tracking platform.

Built with Next.js, React, TypeScript, and Tailwind CSS. The frontend communicates with a NestJS backend API for authentication, data management, and project tracking.

## Tech Stack

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- ESLint
- TanStack-compatible API integration patterns
- dnd-kit (Drag and Drop)
- React Hooks

## Project Status

**Under Active Development**

The core frontend features have been implemented, including authentication, dashboard analytics, learning goals, daily tasks, Kanban board, project management, milestone management, and backend API integration.

## Features

### Authentication

- [x] User registration
- [x] User login
- [x] User logout
- [x] Authenticated user profile
- [x] HTTP-only cookie authentication
- [x] Protected dashboard routes
- [x] Credential-based API requests

### Dashboard

- [x] Dashboard overview
- [x] Goal statistics
- [x] Task statistics
- [x] Project statistics
- [x] Average project progress
- [x] Recent tasks
- [x] Recent projects

### Learning Goals Management

- [x] Create goals
- [x] View goals
- [x] Update goals
- [x] Delete goals
- [x] Search goals
- [x] Filter goals by completion status
- [x] Pagination
- [x] Goal status management

### Daily Task Management

- [x] Create tasks
- [x] View tasks
- [x] Update tasks
- [x] Delete tasks
- [x] Mark tasks as completed
- [x] Search tasks
- [x] Filter tasks by completion status
- [x] Pagination
- [x] Set task due dates
- [x] Reusable date and time picker
- [x] Associate tasks with projects
- [x] Associate tasks with milestones
- [x] Display project and milestone information

### Task Kanban Board

- [x] Dedicated task board
- [x] TODO column
- [x] IN_PROGRESS column
- [x] DONE column
- [x] Drag-and-drop task management
- [x] Update task status through backend API
- [x] Synchronize task completion status

### Project Management

- [x] Create projects
- [x] View projects
- [x] Update projects
- [x] Delete projects
- [x] Project status management
- [x] Project start and end dates
- [x] Associate projects with learning goals
- [x] Project Details page
- [x] Display milestone-based project progress

### Project Milestones

- [x] Create milestones
- [x] View project milestones
- [x] Update milestones
- [x] Delete milestones
- [x] Milestone status management
- [x] Milestone due dates
- [x] Display milestone completion progress

### Project-wise Task Management

- [x] Display tasks inside Project Details
- [x] Filter tasks by project
- [x] Filter project tasks by milestone
- [x] View task completion statistics
- [x] Update task status
- [x] Integrate project, milestone, and task relationships

## Application Routes

The frontend uses the Next.js App Router.

| Route | Description |
|---|---|
| `/` | Application entry point |
| `/login` | User login |
| `/register` | User registration |
| `/dashboard` | Productivity dashboard |
| `/goals` | Learning goals management |
| `/tasks` | Daily task management |
| `/tasks/board` | Kanban task board |
| `/projects` | Project management |
| `/projects/[id]` | Project details, milestones, and related tasks |

Authentication and dashboard routes are organized using Next.js route groups.

## Project Structure

```text
apps/web/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   │
│   ├── (dashboard)/
│   │   ├── dashboard/
│   │   ├── goals/
│   │   ├── tasks/
│   │   │   └── board/
│   │   └── projects/
│   │       └── [id]/
│   │
│   ├── layout.tsx
│   └── page.tsx
│
├── components/
│   └── ui/
│
├── lib/
│   └── api/
│       ├── auth.ts
│       ├── goals.ts
│       ├── tasks.ts
│       ├── projects.ts
│       └── ...
│
├── public/
├── .env.local
├── package.json
└── README.md
```

## Prerequisites

- Node.js 24.15 or a compatible newer release
- npm
- Running DevTrack NestJS API

## Installation

From the repository root:

```bash
npm install
```

## Environment Configuration

Create `.env.local` inside `apps/web/`.

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Use the appropriate API URL for your environment.

**Security note:** Never put private secrets in `NEXT_PUBLIC_` environment variables. These variables are exposed to the browser.

## Run the Development Server

Start the backend API first.

From the repository root:

```bash
npm run dev:api
```

Open another terminal at the repository root:

```bash
npm run dev:web
```

Or from `apps/web/`:

```bash
npm run dev
```

The frontend is configured to run at:

```text
http://localhost:3001
```

## Build for Production

From the repository root:

```bash
npm run build:web
```

Or from `apps/web/`:

```bash
npm run build
```

Start the production server:

```bash
npm run start
```

## TypeScript Validation

From the repository root:

```bash
npx tsc --noEmit -p apps/web/tsconfig.json
```

This checks the frontend TypeScript code without generating output files.

## Lint

From `apps/web/`:

```bash
npm run lint
```

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build the application |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |

From the repository root:

| Command | Description |
|---|---|
| `npm run dev:web` | Start frontend development server |
| `npm run build:web` | Build frontend application |

## Backend Integration

DevTrack uses a separate NestJS backend API.

**Backend base URL:**

```text
http://localhost:3000
```

Configure the backend URL using `NEXT_PUBLIC_API_URL` in `.env.local`.

### API Client

Frontend API functions are organized inside:

```text
lib/api/
```

These modules handle communication with the backend.

The frontend uses credential-enabled requests so the browser can send the HTTP-only authentication cookie.

### Authentication Flow

```text
User Login
    |
    v
Next.js Frontend
    |
    v
NestJS Authentication API
    |
    v
JWT Access Token
    |
    v
HTTP-only Cookie
    |
    v
Authenticated API Requests
    |
    v
Protected Dashboard Features
```

### Data Integration

The frontend integrates with these backend modules:

- Authentication
- Learning Goals
- Daily Tasks
- Task Kanban Board
- Projects
- Project Milestones
- Dashboard Analytics

See [Backend Documentation](../api/README.md) for API endpoints, authentication, database configuration, and backend architecture.

## UI and Data Management

- React Hooks for component state and lifecycle management.
- TypeScript interfaces for API data.
- Reusable UI components.
- API utility modules for backend communication.
- Next.js App Router for application navigation.
- dnd-kit for Kanban drag-and-drop interactions.
- Form handling and validation for data entry.

## Testing & Build Status

**At the completion of Day 38:**

| Validation | Result |
|---|---|
| Frontend TypeScript check | Successful |
| Frontend production build | Successful |
| Authentication integration | Successful |
| Goals and Tasks integration | Successful |
| Kanban board integration | Successful |
| Project and milestone integration | Successful |
| Project-wise task management | Successful |
| Manual browser testing | Successful |

## Related Documentation

- [Main Project README](../../README.md)
- [Backend README](../api/README.md)
- [NestJS Complete Guide — Bangla + English (PDF)](../../docs/DevTrack_NestJS_Complete_Guide_Bangla_English.pdf)

## Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [dnd-kit Documentation](https://dnd-kit.com/)