# EvaChild API - Technical Documentation

## Overview

EvaChild is a RESTful API built with Node.js, Express, and TypeScript, designed to manage child development tracking in educational environments. The application uses Prisma ORM to interact with a MySQL database and follows a clean layered architecture pattern (controllers → services → database).

## Tech Stack

- **Runtime**: Node.js with TypeScript (ES Modules)
- **Framework**: Express.js
- **ORM**: Prisma Client
- **Database**: MySQL
- **Authentication**: JWT (jsonwebtoken) + bcrypt
- **Testing**: Vitest + Supertest
- **Package Manager**: pnpm

## Architecture

### Layer Structure

```
Controllers (HTTP handlers) → Services (Business logic) → Prisma (Database)
```

- **Controllers**: Handle HTTP requests/responses, basic validation, delegate logic to services
- **Services**: Contain all business logic and data access via Prisma
- **Routes**: Define endpoints and associate controllers
- **Middleware**: JWT authentication and role-based permissions

### Naming Conventions

- **Services/Controllers**: Singular (userService.ts, childController.ts)
- **Routes**: Plural (userRoutes.ts, childRoutes.ts)
- **Prisma Models**: PascalCase

## Data Model

### Main Entities

#### 1. User (System users)

- `id`, `email` (unique), `password` (hashed)
- `first_name`, `last_name`
- `role_id` → Relationship with Role
- Timestamps: `created_at`, `updated_at`

#### 2. Role (User roles)

- `id`, `name` (unique)
- Relationship: `users[]`
- Timestamps: `created_at`, `updated_at`

#### 3. Child (Children)

- `id`, `name`, `age`
- `class_id` → Relationship with Class
- Relationships: `evaluations[]`, `milestones[]` (via ChildMilestone)
- Timestamps: `created_at`, `updated_at`

#### 4. Class (Age-based classes)

- `id`, `name`
- `min_age`, `max_age` (age range)
- Relationship: `children[]`
- Timestamps: `created_at`, `updated_at`

#### 5. Category (Development categories)

- `id`, `name`, `description`
- Relationship: `milestones[]`
- Timestamps: `created_at`, `updated_at`

#### 6. Milestone (Development milestones)

- `id`, `name`, `description`
- `category_id` → Relationship with Category
- `min_age`, `max_age` (expected achievement age)
- Relationship: `milestones[]` (via ChildMilestone)
- Timestamps: `created_at`, `updated_at`

#### 7. ChildMilestone (Achievement records)

- Pivot table between Child and Milestone
- `id`, `child_id`, `milestone_id`
- `achieved` (boolean), `achieved_at` (achievement date, nullable)
- Timestamps: `created_at`, `updated_at`

#### 8. Evaluation (Evaluations)

- `id`, `child_id` → Relationship with Child
- `score`, `comments` (optional)
- Timestamps: `created_at`, `updated_at`

## API Endpoints

All endpoints are under the `/api` prefix

### Authentication (`/api/auth`)

- `POST /register` - User registration
- `POST /login` - Login (returns JWT token)

### Users (`/api/users`) - Requires authentication + permissions

- `GET /` - List all
- `GET /:id` - Get by ID
- `POST /` - Create user
- `PUT /:id` - Update user
- `DELETE /:id` - Delete user

### Roles (`/api/roles`) - Requires authentication

- `GET /` - List all
- `GET /:id` - Get by ID
- `POST /` - Create role
- `PUT /:id` - Update role
- `DELETE /:id` - Delete role

### Classes (`/api/classes`) - Requires authentication + permissions

- `GET /` - List all
- `GET /:id` - Get by ID
- `POST /` - Create class
- `PUT /:id` - Update class
- `DELETE /:id` - Delete class

### Children (`/api/children`) - Requires authentication + permissions

- `GET /` - List all
- `GET /:id` - Get by ID
- `POST /` - Create child
- `PUT /:id` - Update child
- `DELETE /:id` - Delete child

### Categories (`/api/categories`) - Requires authentication + permissions

- `GET /` - List all
- `GET /:id` - Get by ID
- `POST /` - Create category
- `PUT /:id` - Update category
- `DELETE /:id` - Delete category

### Milestones (`/api/milestones`) - Requires authentication + permissions

- `GET /` - List all
- `GET /:id` - Get by ID
- `POST /` - Create milestone
- `PUT /:id` - Update milestone
- `DELETE /:id` - Delete milestone

### Evaluations (`/api/evaluations`) - Requires authentication + permissions

- `GET /` - List all
- `GET /:id` - Get by ID
- `POST /` - Create evaluation
- `PUT /:id` - Update evaluation
- `DELETE /:id` - Delete evaluation

## Authentication and Security

### JWT System

- **Header**: `Authorization: Bearer <token>`
- **Middleware**: `authMiddleware` validates token on protected routes
- **Token payload** includes: `userId`, `email`, `roleId`, `roleName`
- Tokens generated with `jsonwebtoken`, secret in `JWT_SECRET` (.env)

### Role-Based Access Control (RBAC)

The API implements granular permission checking based on user roles.

#### Built-in Roles

- **Teacher**: Limited access - can view/edit children and evaluations, view reference data
- **Manager**: Extended access - full CRUD on children, evaluations, classes, categories, milestones; can manage users (except delete)
- **Developer**: Full access - complete CRUD on all resources

#### Permission System

- `requirePermission(resource, action)` middleware guards routes
- **Resources**: `children`, `evaluations`, `users`, `classes`, `categories`, `milestones`
- **Actions**: `view`, `create`, `edit`, `delete`, `move`
- Returns **403 Forbidden** if user lacks required permission

#### Implementation

- Permissions defined in `src/utils/permissions.ts`
- Middleware applied via `requirePermission()` from `src/middleware/roleMiddleware.ts`
- Example: `requirePermission('children', 'create')` blocks Teachers but allows Managers/Developers

### Authentication Flow

1. User sends `POST` to `/api/auth/login` with `{ email, password }`
2. API validates credentials with bcrypt
3. If valid, returns `{ token, user }` with JWT
4. Client includes token in `Authorization` header on subsequent requests
5. Middleware verifies token and adds `req.user` with decoded data (including `roleName`)
6. Permission middleware checks if user's role has required permissions

### Passwords

- Hashed with bcrypt (10 salt rounds)
- Never returned in API responses

## Error Handling

- **Standard format**: `{ error: "message" }` with appropriate HTTP status code
- Controllers wrap logic in try/catch
- Generic errors return **500** with `{ error: "Internal Server Error" }`
- Authentication errors return **401**
- Permission errors return **403**
- Resources not found return **404** (implicit in services)

## Environment Variables

Required in `.env`:

- `DATABASE_URL` - MySQL connection (Prisma format)
- `JWT_SECRET` - Secret for signing JWT tokens
- `NODE_ENV` - Environment (development, production, test)

## Frontend Considerations

### Authentication State

- JWT token must be persisted (localStorage/sessionStorage)
- Include in all requests except `/api/auth/*`
- Handle **401** responses (invalid/expired token) → logout/re-login
- Handle **403** responses (insufficient permissions) → show permission denied UI

### Data Relationships

- Child belongs to Class (one child is in one class)
- Child has multiple Evaluations
- Child can have multiple Milestones via ChildMilestone
- Milestone belongs to Category
- User has one Role

### Typical Flows

#### Milestone Tracking

1. Select a child (`GET /api/children/:id`)
2. Get categories (`GET /api/categories`)
3. For each category, get milestones (`GET /api/milestones` filtered by category)
4. Record achievement: create/update ChildMilestone

#### Evaluations

1. Select child
2. Create evaluation with score and comments (`POST /api/evaluations`)
3. View child's evaluation history

### Data to Cache/Global State

- Current user (from JWT) including role and permissions
- Roles (rarely change)
- Classes (rarely change)
- Development categories (static/semi-static)
- User permissions (derive from role for UI restrictions)

### UX Considerations

- Age ranges (`min_age`, `max_age`) in Class and Milestone are useful for filtering/suggesting
- ChildMilestone has `achieved` boolean and `achieved_at` timestamp (for temporal tracking)
- Evaluations have optional `comments` field (can be long text)
- UI should hide/disable actions based on user role permissions

## Testing

The API includes a complete test suite with Vitest:

- Unit tests for services
- Integration tests for endpoints
- Automatic test DB setup (`.env.test`)
- Coverage available: `pnpm run test:coverage`

---

**Note**: This API is designed to be consumed by a frontend that manages child development tracking, allowing educators to record milestone achievements, create evaluations, and organize children by age-based classes with role-appropriate access control.
