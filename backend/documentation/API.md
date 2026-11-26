# Guide to API
# BeatCode API Documentation

## Overview

BeatCode uses a REST API built with **Node.js, Express, and MySQL**.

**Local base URL:**
```text
http://localhost:5173/api
```

All API endpoints require authentication. During local development, the Vite proxy can be configured to use a test user.

## 1. User API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/me` | Get the current user's information |

```bash
curl http://localhost:5173/api/me
```

## 2. Units API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/units` | Get all units |
| GET | `/units/:unitId` | Get a specific unit |
| GET | `/units/:unitId/overview` | Get unit details, lesson progress, and completion totals |
| GET | `/units/:unitId/progress` | Get progress for all lessons in a unit |
| GET | `/units/:unitId/lessons` | Get all lessons in a unit |

**Example:**
```bash
curl http://localhost:5173/api/units/arrays/overview
```

## 3. Lessons API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/units/:unitId/lessons/:lessonId` | Get lesson details |
| GET | `/units/:unitId/lessons/:lessonId/video` | Get the lesson's video |
| PATCH | `/units/:unitId/lessons/:lessonId/progress` | Update the user's lesson progress |

**Get the Array Fundamentals video:**
```bash
curl http://localhost:5173/api/units/arrays/lessons/array-basics/video
```

**Mark a lesson completed:**
```bash
curl -X PATCH http://localhost:5173/api/units/arrays/lessons/array-basics/progress \
  -H "Content-Type: application/json" \
  -d '{
    "lessonWatched": true,
    "exampleCompleted": true,
    "questionsCompleted": 3
  }'
```

**Progress fields:**

| Field | Type | Description |
|---|---|---|
| `lessonWatched` | boolean | Whether the lesson video was watched |
| `exampleCompleted` | boolean | Whether the example was completed |
| `questionsCompleted` | integer | Number of completed questions |

A lesson is considered completed when its video and example are marked complete and all planned questions are completed.

## 4. Exercises API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/units/:unitId/lessons/:lessonId/exercises` | List exercises in a lesson |
| GET | `/units/:unitId/lessons/:lessonId/exercises/:number` | Get an exercise by number |

Exercises use their **number within the lesson** rather than their slug.

**List exercises:**
```bash
curl http://localhost:5173/api/units/arrays/lessons/array-basics/exercises
```

**Get Exercise 1 (Two Sum):**
```bash
curl http://localhost:5173/api/units/arrays/lessons/array-basics/exercises/1
```

The exercise detail endpoint returns the problem information and its test cases.

## 5. Learning Path API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/learning-path` | Get learning path units and completion counts |

**Examples:**
```bash
curl http://localhost:5173/api/learning-path
```
## 6. Prerequisites API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/prerequisites` | Get prerequisite relationships between learning topics |

**Examples:**
```bash
curl http://localhost:5173/api/prerequisites
```

## 6. Authentication

In the normal application flow:

1. The frontend sends requests to `/api`.
2. The Nginx gateway validates authentication through the Auth0 service.
3. The gateway forwards the authenticated user identity to the backend.
4. The backend uses that identity for user-specific data.

**Local development only:**

In `frontend/vite.config.ts`, a temporary configuration can bypass the gateway for testing:

```typescript
proxy: {
  '/api': {
    target: 'http://backend:1234',
    changeOrigin: true,
    headers: {
      'X-User-Id': 'local-test-user',
    },
  },
},
```

Rebuild the frontend:

```bash
sudo docker compose up -d --build frontend
```

**Security:** This configuration is only suitable for an isolated local development environment. Restore the gateway target and remove the test identity header before committing or deploying.

## 7. HTTP Status Codes

| Status | Meaning |
|---|---|
| `200` | Request successful |
| `400` | Invalid request |
| `401` | Authentication required |
| `404` | Requested resource not found |
| `500` | Internal server error |

## 8. Running the API Locally

From the project root:

```bash
sudo docker compose up -d --build
```

Check running services:

```bash
sudo docker compose ps
```

View backend logs:

```bash
sudo docker compose logs --tail=30 backend
```

Test the API:

```bash
curl http://localhost:5173/api/units
```

**Note:** All examples assume the frontend is available at `localhost:5173` and that authentication is configured or the temporary local testing proxy is enabled.