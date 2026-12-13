# DevTrack Web

The frontend application for **DevTrack**, a personal learning and project management platform.

Built with Next.js, React, TypeScript, and Tailwind CSS. The frontend communicates with the NestJS REST API for authentication and data management.

## Tech Stack

- **Next.js 16** – React framework
- **React 19** – UI library
- **TypeScript** – Type safety
- **Tailwind CSS 4** – Styling
- **dnd-kit** – Drag-and-drop Kanban board
- **Fetch API** – Backend communication

## Features

### 1. Authentication

- User registration
- User login
- Logout
- Authenticated dashboard access
- Cookie-based authentication
- Protected dashboard routes

### 2. Dashboard

The dashboard provides a centralized overview of learning and project progress.

**Overview:**
- Total learning goals
- Total tasks
- Total projects
- Overall project progress

**Analytics:**
- Total activities
- Tasks completed this week
- Seven-day weekly productivity chart
- Recent activity timeline
- Project-wise activity summary

**Recent Items:**
- Recent tasks
- Recent projects

### 3. Learning Goals

- Create new goals
- View goal list
- Update goals
- Delete goals
- Track goal status and progress
- Search and filter goals

### 4. Tasks

- Create tasks
- View tasks
- Update tasks
- Delete tasks
- Mark tasks as completed
- Manage task status
- Search and filter tasks
- Pagination
- Date-based filtering
- Display linked project and milestone information

Task statuses:

- `TODO`
- `IN_PROGRESS`
- `DONE`

### 5. Kanban Board

A drag-and-drop interface for managing task workflow.

- Three columns: To Do, In Progress, and Done
- Drag tasks between columns
- Update task status through the backend
- Keep task status synchronized with the API

Built with dnd-kit.

### 6. Projects

- Create projects
- View project list
- Update projects
- Delete projects
- Link projects with learning goals
- Track project status
- View project progress
- Open project details

### 7. Project Details

Each project has a dedicated details page.

Features include:

- Project information
- Linked learning goal
- Project milestones
- Milestone progress
- Project-wise task management
- Create and manage project tasks
- Link tasks with milestones
- Filter project tasks
- Update task status
- Recent project activity timeline

### 8. Activity Timeline

The project details page displays recent project activities.

Activity information includes:

- Activity action
- Description
- Creation date and time

Activities are retrieved from the authenticated API with pagination.

## Application Routes

| Route | Description |
|---|---|
| `/` | Home / entry page |
| `/login` | User login |
| `/register` | User registration |
| `/dashboard` | Dashboard overview and analytics |
| `/goals` | Learning goals management |
| `/tasks` | Task management |
| `/tasks/board` | Kanban board |
| `/projects` | Project management |
| `/projects/[id]` | Project details, milestones, tasks, and activity timeline |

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
│   └── api.ts
│
├── public/
├── package.json
└── README.md
```

## Backend Integration

The frontend communicates with the NestJS API.

Default API URL:

```text
http://localhost:3000
```

The API client uses:

- `NEXT_PUBLIC_API_URL` for the backend URL
- Fetch API for HTTP requests
- `credentials: "include"` for cookie-based authentication
- A reusable `apiRequest` helper
- Standardized API response handling

The API helper returns the response's `data` property to frontend callers.

### Environment Configuration

Create a `.env.local` file inside `apps/web`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Update the URL if your backend runs on a different host or port.

## Installation

From the repository root:

```bash
npm install
```

## Running the Frontend

From the repository root:

```bash
npm run dev:web
```

The frontend runs at:

```text
http://localhost:3001
```

Make sure the NestJS API is also running.

## Build

Run the TypeScript check:

```bash
npx tsc --noEmit -p apps/web/tsconfig.json
```

Create a production build:

```bash
npm run build:web
```

## Validation Status

After the Day 40 Dashboard Analytics & Activity Summary implementation:

- Frontend TypeScript check passed
- Next.js production build passed
- Dashboard analytics manually tested
- Existing dashboard overview and recent task/project sections verified

These results represent the validation performed during the Day 40 development checkpoint.

## Related Documentation

- Root project documentation: [`../../README.md`](../../README.md)
- Backend API documentation: [`../api/README.md`](../api/README.md)

## Project

GitHub: https://github.com/raselcsedev/dev-track
