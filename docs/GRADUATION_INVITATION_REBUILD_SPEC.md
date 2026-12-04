# Graduation Invitation Maker — Rebuild Specification

> **Status:** Authoritative specification for the rebuild  
> **Audience:** Codex and other AI coding agents  
> **Purpose:** Replace the legacy host/Google Sheets invitation platform with a self-service, local-first graduation invitation maker.
>
> **This document supersedes the old project instructions.** During the rebuild, treat this file as the single source of truth. Do not combine it with legacy requirements unless a requirement is explicitly marked as retained below.

---

## 1. Source of Truth and Conflict Resolution

This rebuild specification is authoritative for product behavior, architecture, UX, and implementation priorities.

If other project documents or existing code conflict with this specification, use this precedence:

1. This rebuild specification.
2. Explicit requirements given by the user in the current task.
3. Existing repository conventions and working code, where they do not conflict with this specification.
4. Legacy documents and code, for historical context only.

### Legacy documents

The following documents describe the previous product and must not be treated as active implementation instructions:

- `context.md`
- `ui-ux-rules.md`
- `ai-flow-rules.md`
- `code-constraints.md`
- `code-log.md`

Do not follow legacy instructions that require Google Sheets, host validation, the old URL structure, hardcoded event data, fixed school background assets, the old invitation-card layout, or the old rate limiter.

The old `code-log.md` is historical evidence of what was previously implemented. It is not a specification for the new architecture. Preserve it as history if useful, but do not use it to infer that old features must remain.

If the repository still contains the old implementation, inspect it before changing anything. Identify reusable pieces, obsolete pieces, dependencies, and migration risks. Do not assume the old code structure is still the desired structure.

---

## 2. Product Overview

**Graduation Invitation Maker** is a focused web tool that lets anyone create personalized graduation invitations without creating an account.

A user chooses a graduation invitation template, uploads a personal background image, enters graduate and event details, adds one or more recipient names, previews the result, and exports the generated invitations.

The product is intentionally focused on graduation invitations. It is not intended to become a general-purpose invitation editor or a Canva-like free-form design tool.

### Product positioning

The intended value proposition is:

- **Custom background:** users can use their own image instead of being restricted to preset backgrounds.
- **Personalized invitations:** each invitation can include the graduate's details and an individual recipient name.
- **Batch generation:** users can generate up to 10 invitations in one batch.
- **No account:** users can start creating immediately.
- **Local-first processing:** uploaded backgrounds and generated invitation images are processed in the browser, not uploaded to the application's server.
- **Simple workflow:** configure, preview, generate, and download.

These are product goals, not claims that no competing product offers similar functionality.

---

## 3. Primary User Flow

The core flow should be understandable without documentation.

### Step 1 — Configure the invitation

The user:

1. Opens the application.
2. Selects an available template.
3. Uploads a background image, or uses a template-provided default if one exists.
4. Adjusts the image crop/position when supported.
5. Enters graduate and event information.
6. Reviews a live preview.

### Step 2 — Add recipients

Support two modes:

- **Single:** enter one recipient name.
- **Batch:** enter up to 10 recipient names.

For batch mode, users should be able to add, edit, and remove names. They should be able to preview the invitation with a selected recipient before starting generation.

### Step 3 — Generate and export

The application:

1. Renders one invitation per recipient.
2. Shows progress and clear status feedback during batch generation.
3. Allows each generated PNG to be downloaded individually.
4. Allows the whole batch to be downloaded as one ZIP file.
5. Allows the user to return to configuration and generate again after making changes.

A failed item must not silently discard invitations that have already rendered successfully.

---

## 4. Functional Scope

### 4.1 Graduate and event information

Use a typed project configuration rather than scattering values across components.

Proposed fields:

| Field | Required | Notes |
|---|---:|---|
| Graduate name | Yes | Name of the person graduating |
| School name | Template-dependent | Full school/university name |
| Venue/address | Template-dependent | Physical event location |
| Google Maps URL | No | Only show a map link when a valid URL is provided |
| Event date | Yes | Store as a date-only ISO string (`YYYY-MM-DD`); display in Vietnamese as `DD/MM/YYYY` |
| Background image | No, if template has a default | User-uploaded image or template default |

The ceremony date is static invitation content. Use a date-only input and store its `YYYY-MM-DD` value without converting it through a timezone. Display it as `DD/MM/YYYY`. Do not add an event-time field, timezone logic, countdown UI, countdown hooks, timers, or date-driven dynamic updates. The renderer includes the formatted date as fixed text in the preview and exported image.

Keep the form concise. Do not add optional fields without a clear user-facing purpose.

### 4.2 Templates

- The MVP needs **one complete, polished template**.
- Keep template definitions data-driven so additional templates can be introduced later.
- A template should define its layout, typography, colors, field placement, image frame/aspect ratio, and rendering behavior.
- Templates must support user-provided backgrounds where applicable.
- Do not build a free-form canvas editor in the MVP.
- Do not assume all templates share the same layout or background treatment.

A template should declare which project fields it uses and which fields are required. Optional data must not create awkward blank spaces or render `undefined`.

### 4.3 Background upload and image processing

Expected input formats for the MVP:

- PNG
- JPG/JPEG
- WebP

The application should process the image entirely in the browser.

Recommended processing pipeline:

1. Validate file type and file size.
2. Decode the image and handle orientation correctly where applicable.
3. Read image dimensions and enforce configurable dimension/pixel limits.
4. Allow crop and position adjustments for the selected template.
5. Resize to a reasonable working/output size.
6. Convert to WebP for optimized internal use where beneficial.
7. Use a `Blob` for preview, local persistence, and rendering.

Important implementation notes:

- Do not assume WebP output is always smaller than the source. Compare sizes and retain the more appropriate result.
- Avoid repeated lossy encoding. Keep the original upload available during the current editing session so users can adjust the crop without compounding quality loss.
- WebP supports transparency.
- Revoke object URLs and release `ImageBitmap`/canvas resources when they are no longer needed.
- SVG uploads may be rejected in the MVP to avoid security and canvas-taint complexity.
- Keep file-size and pixel-dimension limits configurable.
- Never upload the original background, optimized background, or generated invitation images to the application server or a third-party image service.

### 4.4 Recipients and batch generation

- Single-recipient generation is required.
- Batch generation supports up to 10 recipients per batch.
- Users can add, edit, and remove recipient names.
- Empty or invalid recipient entries must be caught before rendering.
- Long names must be handled gracefully through wrapping or bounded font-size adjustment.
- Vietnamese diacritics must render correctly.
- Duplicate names must not cause ZIP entries to overwrite one another. Add a stable index or another collision-safe suffix to filenames when necessary.

### 4.5 Preview and export

- Preview should closely match the final exported image.
- Users should be able to preview the invitation with a selected recipient.
- Export each invitation as PNG.
- For batch mode, package the generated PNGs into a ZIP.
- Multi-page PDF export is a possible later enhancement, not an MVP requirement.

Recommended output choices:

- Internal optimized background: WebP where beneficial.
- Final invitation: PNG.
- Batch delivery: ZIP containing PNG files.

The ceremony date is static content in both preview and exported PNG. Do not implement a countdown or any date-driven live update.

---

## 5. Architecture Principles

### 5.1 Local-first and client-side processing

The application should be stateless on the server for the invitation-creation workflow.

- No authentication.
- No backend database.
- No cloud storage for user images or generated invitations.
- No API route or server action for saving or processing invitation data.
- No Google Sheets integration or centralized list of graduates.
- Project configuration, image processing, preview, rendering, and export should happen client-side.
- Next.js primarily serves the application UI and static template assets.

Privacy wording must be accurate. It is reasonable to state that invitation images are processed in the browser and are not uploaded by the invitation workflow. Do not claim that absolutely no data ever leaves the device unless analytics, logging, fonts, hosting behavior, and all third-party requests have been checked.

Prefer local fonts and local assets. Do not send user images to external services.

### 5.2 State and persistence

Keep these concepts separate:

1. **Runtime state:** React state or Zustand for the current editing session and UI state.
2. **Local persistence (later enhancement):** IndexedDB for project configuration and image `Blob`s.
3. **Portable project backup (later enhancement):** export/import a project package.

Do not use LocalStorage for large image data or large Base64 strings.

Recommended approach:

- Use React state and/or Zustand for typed project data and UI state.
- Keep image data as `File`/`Blob`; do not store large Base64 strings in Zustand.
- Use `URL.createObjectURL()` for runtime preview URLs and clean them up appropriately.
- IndexedDB, optionally through Dexie.js, can be added after the core MVP works.
- If local autosave is implemented, provide a way to clear local data.
- Explain that IndexedDB data can be cleared by the browser/user and is not synchronized across devices.

A future project backup can be a ZIP containing:

- `project.json`: project metadata, template ID, event details, crop settings, and supported customization settings.
- `background.webp`: optimized background image.
- Optionally the original background if there is a clear product reason.

Do not make project backup/import a prerequisite for completing the core invitation workflow.

### 5.3 Rendering strategy

The MVP uses **one primary rendering pipeline: a DOM invitation template captured with `html-to-image`**. The invitation is naturally composed of HTML text and CSS layout, and using the same template component for preview and export keeps the two views aligned. Canvas remains appropriate for image preprocessing only; it is not a second invitation renderer.

Implementation requirements:

- Use the same template component for the interactive preview and the fixed-size export target.
- Keep the export target separate from interactive controls and render each recipient sequentially.
- Wait for required fonts and image decoding before capture.
- Use local assets and avoid cross-origin resources in the invitation template.
- Keep template CSS to features supported by the capture library; verify the final PNG dimensions and Vietnamese text rendering as part of implementation checks.
- Release temporary object URLs and image resources when they are no longer needed.

For batches of up to 10:

- Render sequentially or in small batches.
- Avoid creating many large canvases simultaneously.
- Show progress.
- Track per-recipient success/failure.
- Release temporary canvas and object URL resources.

### 5.4 Suggested domain model

Use explicit TypeScript types. Adapt names to existing repository conventions, but preserve the separation of responsibilities.

```ts
type Recipient = {
  id: string
  name: string
}

type EventDetails = {
  graduateName: string
  schoolName?: string
  venue?: string
  mapUrl?: string
  eventDate: string // YYYY-MM-DD; date only, displayed as DD/MM/YYYY
}

type BackgroundSettings = {
  // Store the actual image as a Blob/File outside serializable UI state.
  cropX?: number
  cropY?: number
  zoom?: number
}

type InvitationProject = {
  id: string
  templateId: string
  event: EventDetails
  backgroundSettings: BackgroundSettings
  recipients: Recipient[]
}
```

This is a conceptual starting point, not a mandate to duplicate these exact types if the repository already has a better, consistent domain model. Keep binary image data separate from serializable project metadata.

---

## 6. UX and Visual Design Direction

The legacy UI document contains useful visual history, but its component-specific layout rules are not binding for the rebuild.

### Retain as optional visual references

The following palette can be reused if it suits the chosen template and overall experience:

| Token | Suggested value |
|---|---|
| Background | `#FFEBD3` |
| Card surface | `#FFF8F2` |
| Primary action | `#FFB347` |
| Primary hover | `#FFA020` |
| Secondary action | `#F5D5B0` |
| Primary text | `#3D2B1F` |
| Secondary text | `#7A5C45` |
| Muted text | `#B08060` |
| Border | `#EDD5B8` |

These are design references, not hardcoded constraints. Define reusable design tokens rather than scattering hex values through JSX.

The previous use of Playfair Display and Be Vietnam Pro may be considered, but typography should be selected and tested against the new template. Ensure Vietnamese glyph coverage.

### New UX requirements

- Make the setup → recipients → export workflow clear.
- Show a useful preview early, not only after all fields are completed.
- Make background upload, crop, and replacement discoverable.
- Clearly distinguish required and optional fields.
- Use Vietnamese for all user-facing labels, helper text, validation messages, and toasts.
- Prioritize a usable desktop workflow while keeping mobile functionality acceptable.
- Provide accessible labels, keyboard operation, visible focus states, and sensible contrast.
- Use consistent loading, empty, success, and error states.
- Avoid unnecessary steps, account prompts, and features outside the graduation invitation use case.

Do not automatically carry over the old card's exact rules, including:

- 50% image / 50% cream split.
- Fixed 600×900 export dimensions.
- A mandatory school-name pill.
- Any countdown UI or date-based timer, including the old two-box days/hours countdown.
- A fixed `max-w-sm` card layout.
- The old 3D flip animation.
- The old `hcmue.webp` assumptions.

These can be used only if intentionally selected for the new template.

---

## 7. Technical Stack and Dependency Policy

Prefer the familiar stack and browser APIs where practical:

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui
- Zustand, if shared client state is useful
- `html-to-image` for the single DOM-based invitation renderer
- JSZip for batch ZIP export
- IndexedDB + Dexie.js for later local persistence
- jsPDF only if PDF export is later prioritized
- Sonner for toast feedback, if already used by the repository
- lucide-react for icons, if already used by the repository

Dependency rules:

1. Inspect `package.json` and the lockfile before installing anything.
2. Reuse installed packages when they fit the new requirements.
3. Do not install a library just because it appeared in a legacy document.
4. Prefer browser APIs such as `createImageBitmap`, Canvas, and `canvas.toBlob()` for basic image processing.
5. Add a dependency only when it materially reduces complexity or supports a required capability.
6. Explain the reason for significant dependency or architecture changes.

The implementation retains `html-to-image`, `jszip`, `sonner`, and `lucide-react`. It uses browser image APIs for local image processing and CSS range controls for crop position/zoom; no crop library, state library, persistence library, or PDF library is needed for the MVP.

---

## 8. Validation and Failure Handling

The application should handle at least these cases:

- Empty required graduate name, school (when required by the template), event date, or recipient name.
- Recipient list exceeding 10 entries.
- Duplicate recipient names.
- Very long graduate or recipient names.
- Vietnamese diacritics and mixed Latin characters.
- Missing optional venue or map URL.
- Invalid Google Maps URL.
- Invalid, oversized, unsupported, or undecodable image.
- Extremely large image dimensions that could exhaust browser memory.
- Browser API unavailable or image conversion failure.
- Font or image not loaded before export.
- A single item failing during batch rendering.
- ZIP filename collisions.
- User navigating away or changing project data during an export.
- Object URL, canvas, and bitmap cleanup.

Show clear Vietnamese error messages. Do not silently substitute incorrect data or produce broken files.

---

## 9. MVP Scope and Priorities

### Must have

- [ ] One polished graduation invitation template.
- [ ] Graduate and event details form.
- [ ] PNG/JPG/JPEG/WebP background upload.
- [ ] Client-side file validation and image processing.
- [ ] WebP optimization when beneficial.
- [ ] Background crop/position controls.
- [ ] Live invitation preview.
- [ ] Single-recipient generation.
- [ ] Batch generation for up to 10 recipients.
- [ ] Individual PNG export.
- [ ] ZIP export for a batch.
- [ ] No account, backend database, or server-side image upload.
- [ ] Responsive and usable UI.
- [ ] Vietnamese text rendering and validation.

### Later enhancements

- [ ] IndexedDB autosave.
- [ ] Project ZIP export/import.
- [ ] Multiple templates.
- [ ] Multi-page PDF export.
- [ ] Additional font/color/element-position customization.
- [ ] Multiple locally saved projects.

### Explicitly out of scope for the MVP

- User accounts or authentication.
- Backend database or cloud image storage.
- Server-side project sharing.
- Google Sheets or a centralized graduate list.
- Admin dashboard.
- Template marketplace.
- Free-form editor comparable to Canva.
- Social network, guest RSVP management, or invitation analytics unless separately requested.

---

## 10. MVP Acceptance Criteria

The MVP is ready when:

1. A user can open the application and start creating without signing in.
2. A user can select the MVP template and enter graduate/event details.
   The ceremony date is entered as a calendar date and displayed as static `DD/MM/YYYY` text.
3. A user can upload a personal background and see the result in preview.
4. Image processing occurs in the browser; the invitation workflow does not upload the image to the server.
5. Vietnamese text and diacritics render correctly in both preview and exported PNG.
6. A user can generate one invitation or a batch of up to 10.
7. Each successful recipient produces a separate PNG.
8. A batch ZIP includes every successfully generated image and avoids filename collisions.
9. A failed batch item is reported without losing other successful outputs.
10. The application gives clear validation and failure feedback instead of crashing.
11. The workflow is usable on modern desktop browsers and remains functional on mobile.

---

## 11. Instructions for Codex

### Before making changes

1. Read this document completely.
2. Inspect the repository, current branch, package manager, lockfile, `package.json`, App Router structure, current features, and existing coding conventions.
3. Identify which parts of the existing app implement the legacy Google Sheets/host-based flow.
4. Produce a concise audit:
   - reusable code/components;
   - obsolete features to remove or replace;
   - dependencies to retain, remove, or add;
   - proposed target structure;
   - migration risks.
5. Present a milestone-based implementation plan before broad or destructive changes.
6. Do not assume that the current repository is empty or that the old implementation must be preserved.

### During implementation

- Follow this specification over legacy documents and comments.
- Keep Next.js pages thin; put feature logic in appropriate feature modules.
- Separate domain types, project state, image processing, rendering, export, and UI.
- Keep template definitions data-driven.
- Do not hardcode a specific graduate, school, venue, event date, or background.
- Do not introduce backend persistence or image upload.
- Do not add unnecessary dependencies.
- Use strict TypeScript; avoid `any`.
- Handle async errors and show user-friendly Vietnamese feedback.
- Clean up object URLs, image bitmaps, and canvas resources.
- Implement in small, testable milestones.
- Do not leave placeholder behavior or misleading TODOs in completed work.

### Recommended implementation milestones

1. **Repository audit and cleanup plan** — understand the old app and decide what can be reused.
2. **Domain model and static template** — define project/event/recipient/template types and render a representative invitation.
3. **Event form and client state** - enter and validate graduate/event details, including date-only `YYYY-MM-DD` input and static Vietnamese `DD/MM/YYYY` display.
4. **Background pipeline** — upload, validate, decode, crop/position, resize, and optimize.
5. **Preview integration** — ensure the preview reflects current project data.
6. **Single PNG export** — validate output dimensions, Vietnamese text, fonts, and image quality.
7. **Batch generation and ZIP** — support up to 10 recipients with progress and per-item errors.
8. **Responsive/accessibility/edge-case pass** — test the complete workflow.
9. **Optional persistence and project backup** — only after the core MVP is stable.

### Completion report

At the end of each milestone, report:

- What changed.
- Important files created/modified/deleted.
- Dependencies added/removed and why.
- Validation performed (typecheck, lint, tests, manual checks).
- Known limitations or remaining work.

Do not claim a check passed unless it was actually run.

---

## 12. Legacy Feature Disposition

Use this table when auditing the old repository.

| Legacy feature or rule | Rebuild decision |
|---|---|
| Google Sheets TSV fetch | Remove |
| `SHEET_TSV_URL` environment variable | Remove if no other feature needs it |
| Host existence server action | Remove |
| Central host list | Remove |
| `/{hostName}` and `/{hostName}/{guestName}` flow | Replace with self-service creation workflow |
| Hardcoded `EVENT` object | Replace with user-owned project configuration |
| Fixed `/public/images/<school>.webp` background mapping | Replace with upload pipeline; template defaults may remain optional |
| `InviteCard` / `InviteCardExport` split | Reassess; keep only if the selected renderer benefits from separate preview/export components |
| Countdown hook | Remove with the legacy flow; countdowns and date-driven updates are out of scope |
| Old 3D flip animation | Do not carry over by default |
| Old 50/50 card layout | Optional visual reference only |
| `html-to-image` | Retain as the selected DOM template renderer |
| JSZip | Retain for client-side batch ZIP export |
| `jsPDF` | Defer; PDF is not MVP |
| Client-side 3-download-per-minute limiter | Remove unless a new, evidence-based requirement justifies it |
| Zustand | Retain only if useful for client project/UI state |
| Sonner and lucide-react | Retain if already installed and consistent with the UI |
| Old code log | Preserve as history or archive; do not treat as active requirements |

---

## 13. Documentation Policy for the Rebuild

For the rebuild, this document should be the single authoritative specification.

Avoid maintaining several overlapping documents that repeat product and architecture rules. If separate files are later needed, keep them narrowly scoped:

- `README.md`: setup and developer commands.
- `docs/GRADUATION_INVITATION_REBUILD_SPEC.md`: this authoritative product/architecture/UX specification.
- `docs/DECISIONS.md`: only important decisions and their rationale.
- `docs/CHANGELOG.md`: concise implementation history.

Do not reintroduce a second context document that contradicts or duplicates this specification. If a new requirement changes the product direction, update this file first and explicitly identify the superseded rule.
