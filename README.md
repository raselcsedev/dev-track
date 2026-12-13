# DevTrack — Personal Learning & Project Tracker

DevTrack is a full-stack personal learning and project tracking application. It helps users organize learning goals, manage daily tasks, track projects and milestones, and monitor productivity through an analytics dashboard.

The project is also a practical full-stack learning journey using Next.js, NestJS, Prisma, and MySQL.

## Project Status

**Under Active Development**

Core features implemented:

- Authentication and user-specific resource management
- Learning Goals and Daily Tasks
- Project and Milestone Management
- Goal, Project, Milestone, and Task Relationships
- Drag-and-Drop Kanban Board
- Project Activity Timeline
- Dashboard Analytics and Weekly Productivity Summary

## Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- dnd-kit

### Backend
- NestJS 12
- TypeScript
- Prisma ORM 7
- MySQL
- MariaDB Driver Adapter
- Passport.js
- JWT Authentication
- bcrypt
- class-validator
- class-transformer

### Development Tools
- npm Workspaces
- Vitest
- Swagger / OpenAPI
- Git and GitHub

## Features

### 1. Authentication & Authorization

- [x] User registration and login
- [x] User logout
- [x] JWT-based authentication
- [x] HTTP-only authentication cookie
- [x] Protected API routes
- [x] Authenticated user profile endpoint
- [x] Password hashing with bcrypt
- [x] User-specific resource ownership
- [x] Unauthorized access protection

### 2. Learning Goals Management

- [x] Create, view, update, and delete goals
- [x] Retrieve individual goals
- [x] Mark goals as completed
- [x] Search goals
- [x] Filter by completion status
- [x] Pagination
- [x] User-specific goal management
- [x] Frontend CRUD interface

### 3. Daily Task Management

- [x] Create, view, update, and delete tasks
- [x] Retrieve individual tasks
- [x] Mark tasks as completed
- [x] Task descriptions and due dates
- [x] Search and filtering
- [x] Filter by completion status
- [x] Filter by project
- [x] Pagination
- [x] User-specific task management
- [x] Reusable date and time picker
- [x] Associate tasks with projects and milestones
- [x] Display related project and milestone information

### 4. Task Kanban Board

- [x] Dedicated task board
- [x] TODO column
- [x] IN_PROGRESS column
- [x] DONE column
- [x] Drag-and-drop task management
- [x] Backend task status updates
- [x] Synchronize DONE status with task completion

**Task Status Options:**

- `TODO`
- `IN_PROGRESS`
- `DONE`

### 5. Project Management

- [x] Create, view, update, and delete projects
- [x] Project status management
- [x] Project start and end dates
- [x] Track project progress
- [x] Associate projects with learning goals
- [x] User-specific project management
- [x] Project Details page
- [x] Project-wise task management
- [x] Filter project tasks by milestone
- [x] Task completion statistics

**Project Status Options:**

- `PLANNED`
- `IN_PROGRESS`
- `COMPLETED`
- `ON_HOLD`

### 6. Project Milestones

- [x] Create, view, update, and delete milestones
- [x] Milestone status management
- [x] Milestone due dates
- [x] Project-specific milestone management
- [x] Associate tasks with milestones
- [x] Automatic project progress calculation

**Milestone Status Options:**

- `PENDING`
- `IN_PROGRESS`
- `COMPLETED`

**Project Progress Calculation:**

Project progress is calculated from completed milestones:

`(Completed Milestones / Total Milestones) × 100`

The result is rounded to the nearest integer. Projects without milestones have 0% progress.

### 7. Goal, Project, Milestone & Task Relationships

DevTrack supports relationships between learning goals, projects, milestones, and tasks.

```text
Goal
 └── Projects
      ├── Milestones
      │    └── Tasks
      └── Tasks
```

**Relationship rules:**

- One Goal can have multiple Projects.
- A Project can optionally belong to a Goal.
- One Project can have multiple Milestones.
- One Project can have multiple Tasks.
- A Task can optionally belong to a Project.
- A Task can optionally belong to a Milestone.
- A Milestone belongs to a Project.
- Assigning a task to a milestone automatically establishes its project relationship when needed.
- A task's milestone must belong to the same project as the task.
- Users can only associate their own resources.

**Deletion behavior:**

- Deleting a Goal unlinks its Projects.
- Deleting a Project also deletes its associated Tasks and Milestones.
- Deleting a Milestone unlinks its associated Tasks.

### 8. Project Activity Timeline

- [x] Automatically record project activities
- [x] Track project creation
- [x] Track task creation and updates
- [x] Track task completion
- [x] Track task status changes
- [x] Track milestone creation and completion
- [x] Store activity timestamps
- [x] Retrieve project activities through an authenticated API
- [x] Paginated project activity endpoint
- [x] Project Details activity timeline

**Supported Activity Actions:**

- `PROJECT_CREATED`
- `TASK_CREATED`
- `TASK_UPDATED`
- `TASK_COMPLETED`
- `TASK_STATUS_CHANGED`
- `MILESTONE_CREATED`
- `MILESTONE_COMPLETED`

### 9. Dashboard & Analytics

**Dashboard Overview**

- [x] Total, completed, and pending goals
- [x] Total, completed, and pending tasks
- [x] Total and completed projects
- [x] Average project progress
- [x] Recent tasks
- [x] Recent projects

**Dashboard Analytics**

- [x] Total project activities
- [x] Completed tasks this week
- [x] Weekly productivity summary
- [x] Seven-day productivity visualization
- [x] Recent activity list
- [x] Project-wise activity summary
- [x] Activity counts and proportional project bars

Weekly productivity is calculated using task completion activity timestamps for the current UTC week.

### 10. Backend Architecture & Quality

- [x] Modular NestJS architecture
- [x] Prisma ORM integration
- [x] DTO-based request validation
- [x] Global ValidationPipe
- [x] Custom response interceptor
- [x] Global HTTP exception filter
- [x] Custom pipes
- [x] Service and controller unit tests
- [x] Protected resource ownership checks
- [x] Relationship validation
- [x] Search, filtering, and pagination
- [x] Centralized API error handling

## Application Screens

| Screen | Description |
|---|---|
| Dashboard | Productivity overview, weekly analytics, and activity summary |
| Goals | Manage and search learning goals |
| Tasks | Manage daily tasks with filtering and pagination |
| Task Board | Manage task status through Kanban |
| Projects | Create and manage projects |
| Project Details | Manage milestones, tasks, and activity timeline |
| Login | Authenticate existing users |
| Register | Create a new account |

## Project Structure

```text
devtrack/
├── apps/
│   ├── api/
│   │   ├── prisma/
│   │   │   ├── migrations/
│   │   │   └── schema.prisma
│   │   ├── src/
│   │   │   ├── activities/
│   │   │   ├── auth/
│   │   │   ├── common/
│   │   │   ├── dashboard/
│   │   │   ├── goals/
│   │   │   ├── milestones/
│   │   │   ├── prisma/
│   │   │   ├── projects/
│   │   │   ├── tasks/
│   │   │   ├── generated/
│   │   │   └── app.module.ts
│   │   └── README.md
│   │
│   └── web/
│       ├── app/
│       │   ├── (auth)/
│       │   ├── (dashboard)/
│       │   │   ├── dashboard/
│       │   │   ├── goals/
│       │   │   ├── tasks/
│       │   │   │   └── board/
│       │   │   └── projects/
│       │   │       └── [id]/
│       │   ├── layout.tsx
│       │   └── page.tsx
│       ├── components/
│       └── lib/
│           └── api/
│
├── docs/
│   └── DevTrack_NestJS_Complete_Guide_Bangla_English.pdf
│
├── package.json
├── package-lock.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24.x or compatible newer release
- npm 11.x
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/raselcsedev/dev-track.git
cd dev-track
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create `apps/api/.env`:

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/devtrack_db"
JWT_SECRET="your_strong_random_secret"
```

Create `apps/web/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Replace the database credentials and JWT secret with your own values.

Never commit environment files or expose private secrets.

See the [Backend Documentation](apps/api/README.md) for additional database configuration details.

### 4. Set Up the Database

From the API directory:

```bash
cd apps/api
npx prisma migrate dev --config prisma7.config.ts
```

Return to the repository root:

```bash
cd ../..
```

### 5. Run Development Servers

Start the backend:

```bash
npm run dev:api
```

Open another terminal at the repository root and start the frontend:

```bash
npm run dev:web
```

### 6. Open the Application

| Application | URL |
|---|---|
| Frontend | http://localhost:3001 |
| Backend API | http://localhost:3000 |

## Available Root Scripts

| Command | Description |
|---|---|
| `npm run dev:api` | Start NestJS development server |
| `npm run dev:web` | Start Next.js development server |
| `npm run build:api` | Build backend |
| `npm run build:web` | Build frontend |

## API Overview

**Base URL:** `http://localhost:3000`

All protected endpoints require authentication.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login |
| GET | `/auth/me` | Get authenticated user |
| POST | `/auth/logout` | Logout |

Login establishes an HTTP-only authentication cookie.

### Learning Goals

| Method | Endpoint | Description |
|---|---|---|
| POST | `/goals` | Create a goal |
| GET | `/goals` | Get goals with search, filtering, and pagination |
| GET | `/goals/:id` | Get a specific goal |
| PATCH | `/goals/:id` | Update a goal |
| DELETE | `/goals/:id` | Delete a goal |

Example:

```text
GET /goals?search=NestJS&completed=false&page=1&limit=10
```

### Daily Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks` | Create a task |
| GET | `/tasks` | Get tasks with search, filtering, and pagination |
| GET | `/tasks/:id` | Get a specific task |
| PATCH | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |
| GET | `/tasks/board` | Get Kanban board tasks |
| PATCH | `/tasks/:id/status` | Update task status |

Examples:

```text
GET /tasks?search=NestJS&completed=false&page=1&limit=10
GET /tasks?projectId=1
```

### Projects

| Method | Endpoint | Description |
|---|---|---|
| POST | `/projects` | Create a project |
| GET | `/projects` | Get projects |
| GET | `/projects/:id` | Get a specific project |
| PATCH | `/projects/:id` | Update a project |
| DELETE | `/projects/:id` | Delete a project |

### Project Milestones

| Method | Endpoint | Description |
|---|---|---|
| POST | `/projects/:projectId/milestones` | Create a milestone |
| GET | `/projects/:projectId/milestones` | Get project milestones |
| PATCH | `/projects/:projectId/milestones/:id` | Update a milestone |
| DELETE | `/projects/:projectId/milestones/:id` | Delete a milestone |

### Activities

| Method | Endpoint | Description |
|---|---|---|
| GET | `/activities/projects/:projectId?page=1&limit=10` | Get paginated activities for a project |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/overview` | Get dashboard overview and analytics |

Dashboard analytics include activity totals, weekly task completions, recent activities, and project-wise activity summaries.

See [Backend Documentation](apps/api/README.md) for more details.

## API Response Format

Successful responses follow a consistent structure:

```json
{
  "success": true,
  "data": {}
}
```

Error responses include status information, a message, timestamp, and request path.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private endpoints.
- Authentication cookies are HTTP-only.
- Protected resources are scoped to the authenticated user.
- DTO validation helps prevent invalid request data.
- Ownership checks prevent users from accessing other users' resources.
- Project and milestone relationships are validated against resource ownership.

## Testing & Build Status

**Day 40 verification:**

| Validation | Result |
|---|---|
| Backend unit test files | 16 passed |
| Backend unit tests | 92 passed |
| Backend TypeScript check | Successful |
| Backend production build | Successful |
| Frontend TypeScript check | Successful |
| Frontend production build | Successful |
| Dashboard analytics unit tests | Successful |
| Dashboard manual testing | Successful |
| Activity timeline manual testing | Successful |

## Documentation

- [Backend Documentation](apps/api/README.md)
- [Frontend Documentation](apps/web/README.md)
- [NestJS Complete Guide — Bangla + English (PDF)](docs/DevTrack_NestJS_Complete_Guide_Bangla_English.pdf)

### NestJS Complete Guide (Bangla + English)

The practical guide covers:

- Backend fundamentals and NestJS architecture
- Modules, Controllers, Services, and Dependency Injection
- REST APIs and HTTP methods
- DTOs and request validation
- Prisma ORM and MySQL relationships
- Authentication, JWT, and Guards
- Exception filters and interceptors
- Unit testing with Vitest
- Next.js and NestJS integration
- Advanced NestJS concepts and learning roadmap

## Development Approach

DevTrack is developed incrementally through a practical full-stack learning process:

1. Understand the requirement.
2. Design and implement the feature.
3. Integrate frontend and backend.
4. Test API and UI functionality.
5. Review and improve the implementation.
6. Commit and push changes to GitHub.

## Future Improvements

- [ ] Notifications and reminders
- [ ] Additional automated integration and E2E tests
- [ ] Production deployment
- [ ] Improved user experience and accessibility
- [ ] Additional productivity reporting

## Author

**Md. Rasel Aktar**

Frontend Developer | Full-Stack Learner

- GitHub: [@raselcsedev](https://github.com/raselcsedev)

## License

This project is currently developed as a personal learning project. No open-source license has been specified yet.