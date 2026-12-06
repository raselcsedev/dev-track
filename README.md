# DevTrack — Personal Learning & Project Tracker

A full-stack application for managing learning goals, daily tasks, and personal projects. DevTrack helps users organize their learning journey, track daily progress, manage project milestones, and monitor overall productivity through a centralized dashboard.

## Project Status

**Under Active Development**

Core features including authentication, learning goals, daily tasks, project tracking, project milestones, task management, automatic progress calculation, Kanban board, and dashboard analytics have been implemented.

DevTrack is also being developed as a practical full-stack learning project using Next.js, NestJS, Prisma, and MySQL.

## Tech Stack

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

### Backend
- NestJS 12
- TypeScript
- Prisma ORM 7
- MySQL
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

### Authentication & Authorization

- [x] User registration
- [x] User login
- [x] User logout
- [x] JWT-based authentication
- [x] HTTP-only cookie authentication
- [x] Protected API routes
- [x] Current authenticated user endpoint
- [x] Password hashing with bcrypt
- [x] User-specific data ownership
- [x] Unauthorized access protection

### Learning Goals Management

- [x] Create learning goals
- [x] View all goals
- [x] Retrieve individual goals
- [x] Update goals
- [x] Delete goals
- [x] Mark goals as completed
- [x] Search goals
- [x] Filter goals by status
- [x] Pagination support
- [x] User-specific goal management
- [x] Frontend CRUD interface
- [x] Delete confirmation modal

### Daily Task Management

- [x] Create daily tasks
- [x] View all tasks
- [x] Retrieve individual tasks
- [x] Update tasks
- [x] Delete tasks
- [x] Mark tasks as completed
- [x] Manage task descriptions
- [x] Set task due dates
- [x] Search tasks
- [x] Filter tasks by completion status
- [x] Filter tasks by project
- [x] Pagination support
- [x] User-specific task management
- [x] Frontend CRUD interface
- [x] Reusable date and time picker
- [x] Associate tasks with projects
- [x] Associate tasks with project milestones
- [x] Display related project and milestone information

### Task Kanban Board

- [x] Dedicated task board
- [x] TODO column
- [x] IN_PROGRESS column
- [x] DONE column
- [x] Drag-and-drop task management
- [x] Update task status through API
- [x] Synchronize task completion with DONE status

**Task Status Options:**

- TODO
- IN_PROGRESS
- DONE

### Project Tracking

- [x] Create projects
- [x] View all projects
- [x] Retrieve individual projects
- [x] Update projects
- [x] Delete projects
- [x] Manage project status
- [x] Set project start and end dates
- [x] Track project progress (0–100%)
- [x] Associate projects with learning goals
- [x] User-specific project management
- [x] Frontend project management interface
- [x] Project Details page
- [x] Project-wise task management
- [x] Filter project tasks by milestone
- [x] View project task completion statistics

**Project Status Options:**

- PLANNED
- IN_PROGRESS
- COMPLETED
- ON_HOLD

### Project Milestones

- [x] Create project milestones
- [x] Retrieve milestones for a project
- [x] Update milestones
- [x] Delete milestones
- [x] Manage milestone status
- [x] Set milestone due dates
- [x] Track milestone completion
- [x] Project-specific milestone management
- [x] Frontend milestone CRUD interface
- [x] Automatic project progress calculation
- [x] Associate tasks with milestones

**Milestone Status Options:**

- PENDING
- IN_PROGRESS
- COMPLETED

**Automatic Project Progress Calculation:**

Project progress is calculated based on completed milestones:

`(Completed Milestones / Total Milestones) × 100`

The calculated percentage is rounded to the nearest integer. Projects without milestones have 0% progress.

### Goal, Project & Task Relationships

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
- When a task is assigned to a milestone, its project relationship is automatically established if needed.
- A task's milestone must belong to the same project as the task.
- Users can only associate their own goals, projects, and milestones.

**Deletion behavior:**

- Deleting a Goal unlinks its Projects.
- Deleting a Project also deletes its associated Tasks and Milestones.
- Deleting a Milestone unlinks its associated Tasks.

### Dashboard & Analytics

- [x] Dashboard overview
- [x] Total goals statistics
- [x] Completed and pending goals
- [x] Total tasks statistics
- [x] Completed and pending tasks
- [x] Total projects statistics
- [x] Completed projects statistics
- [x] Average project progress
- [x] Recent tasks
- [x] Recent projects
- [x] Authenticated dashboard

### Backend Architecture & Quality

- [x] Modular NestJS architecture
- [x] Prisma ORM integration
- [x] DTO-based request validation
- [x] Global ValidationPipe
- [x] Custom response interceptor
- [x] Global HTTP exception filter
- [x] Reusable custom pipes
- [x] Service and controller unit tests
- [x] Protected resource ownership checks
- [x] Project and milestone relationship validation
- [x] Search, filtering, and pagination
- [x] Centralized API error handling

## Application Screens

| Screen | Description |
|---|---|
| Dashboard | View productivity statistics and recent activities |
| Goals | Create, manage, search, and filter learning goals |
| Tasks | Manage daily tasks with search, filtering, and pagination |
| Task Board | Manage task status using a Kanban board |
| Projects | Create and manage personal projects |
| Project Details | View project information, manage milestones, and track related tasks |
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

Make sure you have the following installed:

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

Install dependencies for both applications from the project root:

```bash
npm install
```

### 3. Configure Environment Variables

Create an `.env` file inside `apps/api/`.

```env
DATABASE_URL="mysql://USER:PASSWORD@localhost:3306/devtrack_db"
JWT_SECRET="your_strong_random_secret"
```

Replace the database username and password with your own MySQL credentials.

Create an `.env.local` file inside `apps/web/`.

```env
NEXT_PUBLIC_API_URL=http://localhost:3000
```

**Important:** Never commit your `.env` or `.env.local` files or expose your JWT secret.

See [Backend Documentation](apps/api/README.md) for additional database configuration details.

### 4. Set Up the Database

From the backend workspace:

```bash
cd apps/api
npx prisma migrate dev --config prisma7.config.ts
```

Return to the project root before starting the applications:

```bash
cd ../..
```

### 5. Run the Development Servers

From the project root:

**Start Backend:**

```bash
npm run dev:api
```

**Start Frontend:**

Open another terminal at the project root:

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

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Register a new user | Public |
| POST | `/auth/login` | Login | Public |
| GET | `/auth/me` | Get authenticated user | Protected |
| POST | `/auth/logout` | Logout | Protected |

Login establishes an HTTP-only authentication cookie.

### Learning Goals

| Method | Endpoint | Description |
|---|---|---|
| POST | `/goals` | Create a goal |
| GET | `/goals` | Get goals with search, filtering, and pagination |
| GET | `/goals/:id` | Get a specific goal |
| PATCH | `/goals/:id` | Update a goal |
| DELETE | `/goals/:id` | Delete a goal |

**Example query:**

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
| GET | `/tasks/board` | Get tasks for the Kanban board |
| PATCH | `/tasks/:id/status` | Update task status |

**Example query:**

```text
GET /tasks?search=NestJS&completed=false&page=1&limit=10
GET /tasks?projectId=1
```

### Projects

| Method | Endpoint | Description |
|---|---|---|
| POST | `/projects` | Create a project |
| GET | `/projects` | Get all projects |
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

Project progress is automatically recalculated whenever milestones are created, updated, or deleted.

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/overview` | Get dashboard statistics and recent activities |

The dashboard overview includes:

- Total, completed, and pending goals
- Total, completed, and pending tasks
- Total and completed projects
- Average project progress
- Recent tasks
- Recent projects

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
- JWT-based authentication protects private endpoints.
- Authentication cookies are HTTP-only.
- Protected resources are scoped to the authenticated user.
- DTO validation helps prevent invalid request data.
- Ownership checks prevent users from accessing other users' resources.
- Project and milestone relationships are validated against resource ownership.

## Testing & Build Status

**At the completion of Day 38:**

| Validation | Result |
|---|---|
| Backend unit tests | 78 tests passed |
| Backend production build | Successful |
| Frontend TypeScript check | Successful |
| Frontend production build | Successful |
| Project and milestone relationship tests | Successful |
| Project-wise task filtering tests | Successful |
| Kanban board and drag-and-drop testing | Successful |
| Manual browser testing | Successful |

## Documentation

- [Backend Documentation](apps/api/README.md)
- [Frontend Documentation](apps/web/README.md)
- [NestJS Complete Guide — Bangla + English (PDF)](docs/DevTrack_NestJS_Complete_Guide_Bangla_English.pdf)

### NestJS Complete Guide (Bangla + English)

Want to understand how this project is built with NestJS?

I've prepared a practical NestJS learning guide using examples and concepts from the DevTrack project.

The guide covers:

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

**[Read the NestJS Complete Guide (PDF)](docs/DevTrack_NestJS_Complete_Guide_Bangla_English.pdf)**

This guide is especially useful for Bangla-speaking developers who want to learn NestJS through a practical full-stack project.

## Development Approach

DevTrack is being developed incrementally through a practical full-stack learning process:

1. Understand the requirement
2. Design and implement the feature
3. Integrate frontend and backend
4. Test API and UI functionality
5. Review and improve the implementation
6. Commit and push changes to GitHub

## Future Improvements

- [ ] Advanced search and filtering across all modules
- [ ] Improved dashboard analytics and visualizations
- [ ] Pagination for projects
- [ ] Notifications and reminders
- [ ] Additional automated integration and E2E tests
- [ ] Production deployment
- [ ] Improved user experience and accessibility

## Author

**Md. Rasel Aktar**

Frontend Developer | Full-Stack Learner

- GitHub: [@raselcsedev](https://github.com/raselcsedev)

## License

This project is currently developed as a personal learning project. No open-source license has been specified yet.