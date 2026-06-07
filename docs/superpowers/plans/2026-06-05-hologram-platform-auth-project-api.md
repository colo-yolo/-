# Hologram Platform Auth and Project API Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add runnable MVP account, session, and cloud-project API behavior using local JSON persistence, while preserving a migration path to PostgreSQL/Prisma.

**Architecture:** Implement small server-side modules for storage, password hashing, sessions, and project records. Next.js Route Handlers expose auth and project APIs; server actions connect forms to these APIs without client-side complexity.

**Tech Stack:** Next.js App Router, TypeScript, Node crypto/fs APIs, Vitest, cookie-backed sessions.

---

## Scope

This phase implements local persisted account/project behavior. It does not add PostgreSQL, Prisma, object storage, OAuth, or production-grade email verification. The local JSON store is an MVP bridge and should remain isolated under `src/server`.

## File Structure

- Create `src/server/storage.ts`: JSON file persistence helpers.
- Create `src/server/passwords.ts`: password hash and verification helpers.
- Create `src/server/sessions.ts`: session creation, lookup, and expiry helpers.
- Create `src/server/auth-store.ts`: user registration/login/session store operations.
- Create `src/server/project-store.ts`: user-owned project CRUD using existing domain defaults.
- Create `src/server/*.test.ts`: unit tests for password/session/project store behavior.
- Create `src/app/api/auth/register/route.ts`: register endpoint.
- Create `src/app/api/auth/login/route.ts`: login endpoint.
- Create `src/app/api/auth/logout/route.ts`: logout endpoint.
- Create `src/app/api/auth/me/route.ts`: current user endpoint.
- Create `src/app/api/projects/route.ts`: list/create project endpoint.
- Create `src/app/api/projects/[projectId]/route.ts`: get/update/delete project endpoint.
- Create `src/app/actions/auth.ts`: server actions for login/register/logout.
- Create `src/app/actions/projects.ts`: server action for creating a project.
- Modify `src/app/login/page.tsx`: hook form to server action.
- Modify `src/app/projects/page.tsx`: show persisted projects merged with demo fallback.
- Modify `src/app/projects/new/page.tsx`: hook new project form to server action.
- Modify `src/lib/projects.ts`: read persisted project records when available.

## Tasks

### Task 1: Tested Persistence and Password Modules

- [ ] Write tests for password hashing and verification.
- [ ] Write tests for JSON storage read/write with missing file defaults.
- [ ] Run tests and confirm failures.
- [ ] Implement password and storage modules.
- [ ] Run tests and confirm pass.

### Task 2: Tested Session and Auth Store

- [ ] Write tests for registering users, rejecting duplicate emails, login verification, and session lookup.
- [ ] Run tests and confirm failures.
- [ ] Implement session and auth store modules.
- [ ] Run tests and confirm pass.

### Task 3: Tested Project Store

- [ ] Write tests for creating user-owned 16:9 projects and filtering by user.
- [ ] Run tests and confirm failures.
- [ ] Implement project store module.
- [ ] Run tests and confirm pass.

### Task 4: API Routes

- [ ] Implement auth route handlers.
- [ ] Implement project route handlers.
- [ ] Return structured JSON errors.
- [ ] Use HTTP-only session cookie.

### Task 5: UI Integration

- [ ] Add server actions for login/register/logout and project creation.
- [ ] Connect login form.
- [ ] Connect new project form.
- [ ] Show persisted projects when logged in or demo projects as fallback.

### Task 6: Verification

- [ ] Run `npm run test`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build`.
- [ ] Start dev server and smoke-test register/login/project creation APIs.

## Self-Review

- Spec coverage: This phase advances account and cloud-project behavior from placeholder UI to runnable local persistence, but intentionally does not implement PostgreSQL or object storage.
- Placeholder scan: No TODO/TBD instructions are present.
- Type consistency: Server modules should not import React or page components; UI actions can import server stores and Next navigation helpers.

