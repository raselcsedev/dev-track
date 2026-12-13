# DevTrack API

A NestJS REST API for **DevTrack**, a personal learning and project management application.

The API provides authentication, learning goals, tasks, projects, milestones, project activity tracking, and dashboard analytics. It uses Prisma ORM with MySQL.

## Tech Stack

- **NestJS** – Backend framework
- **TypeScript** – Programming language
- **Prisma ORM** – Database ORM
- **MySQL** – Relational database
- **JWT** – Authentication
- **HTTP-only Cookies** – Token storage
- **bcrypt** – Password hashing
- **Vitest** – Unit testing

## Features

### 1. Authentication

- User registration
- User login and logout
- Get authenticated user profile
- JWT-based authentication
- HTTP-only access token cookie
- Password hashing with bcrypt

### 2. Learning Goals

- Create, read, update, and delete goals
- Track goal progress and status
- Search and filter goals
- Pagination
- User-specific data access

### 3. Tasks

- Create, read, update, and delete tasks
- Task completion tracking
- Task status management:
  - `TODO`
  - `IN_PROGRESS`
  - `DONE`
- Search and filter tasks
- Pagination
- Date-based task filtering
- Kanban board data
- Update task status through the board

### 4. Projects

- Create, read, update, and delete projects
- Link projects with learning goals
- Track project status and progress
- User-specific project access
- Project-wise task management

### 5. Milestones

- Create milestones under a project
- List project milestones
- Update and delete milestones
- Track milestone status:
  - `PENDING`
  - `IN_PROGRESS`
  - `COMPLETED`
- Calculate project milestone progress

Milestone progress is calculated using:

`Completed Milestones / Total Milestones × 100`

If a project has no milestones, its milestone progress is `0%`.

### 6. Project Activity Timeline

The activity system records important events related to projects.

Supported activity actions:

- `PROJECT_CREATED`
- `TASK_CREATED`
- `TASK_UPDATED`
- `TASK_COMPLETED`
- `TASK_STATUS_CHANGED`
- `MILESTONE_CREATED`
- `MILESTONE_COMPLETED`

Activities include:

- Action type
- Description
- Related project
- User
- Creation timestamp

The API provides a paginated endpoint for retrieving a project's activity history. Users can only access activities belonging to their own projects.

### 7. Dashboard Analytics

The dashboard endpoint provides an overview of the user's learning and project activities.

Analytics include:

- Total activities
- Tasks completed this week
- Seven-day productivity data
- Recent activities
- Project-wise activity summary

Weekly productivity is calculated from `TASK_COMPLETED` activity records for the current UTC week, Monday through Sunday.

The dashboard also includes the existing goal, task, and project overview statistics.

## Project Structure

```text
apps/api/
├── prisma/
│   └── schema.prisma
│
├── src/
│   ├── activities/
│   │   ├── activities.controller.ts
│   │   ├── activities.service.ts
│   │   └── activities.module.ts
│   │
│   ├── auth/
│   ├── dashboard/
│   ├── goals/
│   ├── milestones/
│   ├── projects/
│   ├── tasks/
│   │
│   ├── prisma/
│   │   ├── prisma.module.ts
│   │   └── prisma.service.ts
│   │
│   ├── common/
│   │
│   ├── app.module.ts
│   └── main.ts
│
├── prisma7.config.ts
├── package.json
└── README.md
```

## Database Relationships

The main database relationships are:

- A **User** can have multiple Goals.
- A **User** can have multiple Tasks.
- A **User** can have multiple Projects.
- A **Goal** can be associated with multiple Projects.
- A **Project** can have multiple Tasks.
- A **Project** can have multiple Milestones.
- A **Milestone** can be associated with multiple Tasks.
- A **Project** can have multiple Activities.
- A **User** can have multiple Activities.

### Relationship behavior

- A project's `goalId` is optional.
- A task's `projectId` is optional.
- A task's `milestoneId` is optional.
- When a task is linked to a milestone without an explicit project, its project is derived from that milestone.
- A milestone must belong to the same project as its linked task.
- Linked goals, projects, and milestones must belong to the authenticated user.
- Deleting a goal unlinks associated projects.
- Deleting a project also deletes its related tasks, milestones, and activities.
- Deleting a milestone unlinks its associated tasks.

## API Endpoints

Base URL:

```text
http://localhost:3000
```

All endpoints below are relative to the base URL.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login |
| GET | `/auth/me` | Get current authenticated user |
| POST | `/auth/logout` | Logout |

### Goals

| Method | Endpoint | Description |
|---|---|---|
| POST | `/goals` | Create a goal |
| GET | `/goals` | Get goals |
| GET | `/goals/:id` | Get a goal by ID |
| PATCH | `/goals/:id` | Update a goal |
| DELETE | `/goals/:id` | Delete a goal |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks` | Create a task |
| GET | `/tasks` | Get tasks |
| GET | `/tasks/:id` | Get a task by ID |
| PATCH | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |
| GET | `/tasks/board` | Get Kanban board tasks |
| PATCH | `/tasks/:id/status` | Update task status |

### Projects

| Method | Endpoint | Description |
|---|---|---|
| POST | `/projects` | Create a project |
| GET | `/projects` | Get projects |
| GET | `/projects/:id` | Get a project by ID |
| PATCH | `/projects/:id` | Update a project |
| DELETE | `/projects/:id` | Delete a project |

### Milestones

| Method | Endpoint | Description |
|---|---|---|
| POST | `/projects/:projectId/milestones` | Create a milestone |
| GET | `/projects/:projectId/milestones` | Get project milestones |
| PATCH | `/projects/:projectId/milestones/:id` | Update a milestone |
| DELETE | `/projects/:projectId/milestones/:id` | Delete a milestone |

### Activities

| Method | Endpoint | Description |
|---|---|---|
| GET | `/activities/projects/:projectId?page=1&limit=10` | Get paginated project activities |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard/overview` | Get dashboard overview and analytics |

## Installation

From the repository root:

```bash
npm install
```

## Environment Configuration

Configure the database connection and other required environment variables according to the API's Prisma and application configuration.

Example database connection string:

```env
DATABASE_URL="mysql://root:password@localhost:3306/devtrack_db"
```

Update the username, password, host, and database name according to your local MySQL setup.

The Prisma CLI reads its configuration from `prisma7.config.ts`.

## Database Setup

Run Prisma commands from `apps/api`:

```bash
cd apps/api
```

Generate the Prisma Client:

```bash
npx prisma generate
```

Run database migrations:

```bash
npx prisma migrate dev
```

Open Prisma Studio:

```bash
npx prisma studio
```

## Running the API

From the repository root:

```bash
npm run dev:api
```

The API runs at:

```text
http://localhost:3000
```

## Testing

Run all API unit tests:

```bash
cd apps/api
npm test
```

Run a specific test file:

```bash
npm test -- tasks.service.spec.ts
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run the API TypeScript build:

```bash
npm run build
```

## Validation Status

After the Day 40 Dashboard Analytics & Activity Summary implementation:

- **16 test files passed**
- **92 unit tests passed**
- API TypeScript check passed
- API production build passed

These results represent the validation performed during the Day 40 development checkpoint.

## Development Notes

- The API uses NestJS modules to organize application features.
- Prisma is used for database access.
- Authentication uses JWT stored in an HTTP-only cookie.
- Protected resources are scoped to the authenticated user.
- Global request validation is configured using NestJS `ValidationPipe`.
- A response interceptor standardizes API responses.
- A global exception filter handles application errors.
- The Prisma module is globally available to other modules.

## Related Documentation

- Root project documentation: [`../../README.md`](../../README.md)
- Frontend documentation: [`../web/README.md`](../web/README.md)

## Project

GitHub: https://github.com/raselcsedev/dev-track
