# Hologram Platform MVP Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first runnable MVP foundation for a cloud-account hologram video co-creation platform, including app shell, project model, editor preview shell, calibration helpers, template metadata, and testable core logic.

**Architecture:** Use a Next.js App Router TypeScript application with focused domain modules under `src/lib`. The first implementation stores demo project data in local JSON for runnable behavior while preserving API shapes that can move to PostgreSQL/Prisma in the next phase.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Vitest, ESLint, Zod-style typed domain logic without paid services.

---

## Scope

This plan implements the first runnable foundation, not the full production cloud platform. It intentionally creates clear seams for later PostgreSQL, object storage, auth provider, PixiJS, and FFmpeg worker integration.

## File Structure

- Create `package.json`: npm scripts and dependencies.
- Create `next.config.ts`: Next.js configuration.
- Create `tsconfig.json`: TypeScript configuration.
- Create `postcss.config.mjs`: Tailwind/PostCSS configuration.
- Create `eslint.config.mjs`: ESLint flat config.
- Create `vitest.config.ts`: Vitest configuration.
- Create `src/app/layout.tsx`: root layout.
- Create `src/app/page.tsx`: workbench homepage.
- Create `src/app/login/page.tsx`: login/register placeholder UI.
- Create `src/app/projects/page.tsx`: project list page.
- Create `src/app/projects/new/page.tsx`: new project wizard UI.
- Create `src/app/projects/[projectId]/editor/page.tsx`: editor page.
- Create `src/app/projects/[projectId]/export/page.tsx`: export page.
- Create `src/app/globals.css`: global styles and design tokens.
- Create `src/components/*`: focused UI and editor components.
- Create `src/lib/hologram.ts`: hologram defaults and preview transform helpers.
- Create `src/lib/calibration.ts`: normalized calibration helpers.
- Create `src/lib/templates.ts`: MVP template metadata and recommendation helpers.
- Create `src/lib/ai.ts`: local AI draft generator.
- Create `src/lib/projects.ts`: local project repository.
- Create `src/lib/types.ts`: shared types.
- Create `src/lib/*.test.ts`: unit tests for core domain behavior.

## Tasks

### Task 1: Scaffold App Tooling

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `postcss.config.mjs`
- Create: `eslint.config.mjs`
- Create: `vitest.config.ts`

- [ ] Create package and config files for Next.js, TypeScript, Tailwind, ESLint, and Vitest.
- [ ] Run `npm install`.
- [ ] Run `npm run typecheck` and expect project setup to compile once source files exist.

### Task 2: Define Tested Domain Types and Hologram Defaults

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/lib/hologram.test.ts`
- Create: `src/lib/hologram.ts`

- [ ] Write tests for default 16:9 profile, mirror transforms, and black-threshold clamping.
- [ ] Run tests and confirm they fail because implementation does not exist.
- [ ] Implement `createDefaultHologramProfile`, `getMirrorTransform`, and `clampHologramProfile`.
- [ ] Run tests and confirm they pass.

### Task 3: Define Tested Calibration Helpers

**Files:**
- Create: `src/lib/calibration.test.ts`
- Create: `src/lib/calibration.ts`

- [ ] Write tests for normalized anchor mapping, safe-area expansion, and fallback anchors.
- [ ] Run tests and confirm they fail because implementation does not exist.
- [ ] Implement calibration helpers.
- [ ] Run tests and confirm they pass.

### Task 4: Define Tested Template and AI Recommendation Logic

**Files:**
- Create: `src/lib/templates.test.ts`
- Create: `src/lib/templates.ts`
- Create: `src/lib/ai.test.ts`
- Create: `src/lib/ai.ts`

- [ ] Write tests for six MVP templates and keyword-based recommendations.
- [ ] Run tests and confirm they fail because implementation does not exist.
- [ ] Implement template registry and local AI draft generation.
- [ ] Run tests and confirm they pass.

### Task 5: Add Local Project Repository

**Files:**
- Create: `src/lib/projects.ts`
- Create: `src/data/demo-projects.ts`

- [ ] Implement deterministic demo projects using domain types.
- [ ] Implement read helpers for project list and project detail.
- [ ] Keep repository API async to preserve later database migration path.

### Task 6: Build Application Shell and Workbench Pages

**Files:**
- Create: `src/app/layout.tsx`
- Create: `src/app/globals.css`
- Create: `src/app/page.tsx`
- Create: `src/app/login/page.tsx`
- Create: `src/app/projects/page.tsx`
- Create: `src/app/projects/new/page.tsx`
- Create: `src/components/AppHeader.tsx`
- Create: `src/components/ProjectCard.tsx`
- Create: `src/components/SpecBadge.tsx`

- [ ] Implement bright mecha design tokens.
- [ ] Implement workbench-first homepage.
- [ ] Implement login/register placeholder page.
- [ ] Implement project list and new project wizard UI.

### Task 7: Build Editor Preview Shell

**Files:**
- Create: `src/app/projects/[projectId]/editor/page.tsx`
- Create: `src/components/editor/EditorShell.tsx`
- Create: `src/components/editor/PreviewCanvas.tsx`
- Create: `src/components/editor/HologramPreview.tsx`
- Create: `src/components/editor/LayerPanel.tsx`
- Create: `src/components/editor/TemplateParamsPanel.tsx`
- Create: `src/components/editor/TimelinePanel.tsx`
- Create: `src/components/editor/ModelCalibrationPanel.tsx`
- Create: `src/components/editor/AiAssistantPanel.tsx`

- [ ] Implement editor layout with central 16:9 preview.
- [ ] Render non-empty CSS/SVG-based canvas preview for templates.
- [ ] Render hologram preview with mirror and black-threshold labels.
- [ ] Render layer list, params, timeline, calibration, and AI panels.

### Task 8: Build Export Page

**Files:**
- Create: `src/app/projects/[projectId]/export/page.tsx`
- Create: `src/components/export/ExportSummary.tsx`

- [ ] Implement export settings summary.
- [ ] Show FFmpeg dependency status note.
- [ ] Show MP4/H.264 default output assumptions.

### Task 9: Verify

**Files:**
- Modify as needed based on verification failures.

- [ ] Run `npm run test`.
- [ ] Run `npm run lint`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm run build`.
- [ ] Report actual status, including FFmpeg availability gap.

## Self-Review

- Spec coverage: This foundation covers app shell, project workbench, editor shell, hologram defaults, calibration helpers, template registry, local AI draft generation, and export placeholder. Full account persistence, PostgreSQL, object storage, PixiJS rendering, and FFmpeg Worker are intentionally deferred to the next implementation plan.
- Placeholder scan: No code task uses TBD/TODO placeholders. Deferred items are explicitly out of this foundation scope.
- Type consistency: Domain modules share `src/lib/types.ts`; page and component props must import those shared types.

