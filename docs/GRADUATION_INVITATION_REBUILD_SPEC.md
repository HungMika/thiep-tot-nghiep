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
| Contact | No | Optional contact information |
| Event date | Yes | Store as a date-only ISO string (`YYYY-MM-DD`); display in Vietnamese as `DD/MM/YYYY` |
| Background image | No, if template has a default | User-uploaded image or template default |

`mapUrl` is not part of the implemented event model. Track it under Open questions; do not render or validate a map link.

The ceremony date is static invitation content. Use a date-only input and store its `YYYY-MM-DD` value without converting it through a timezone. Display it as `DD/MM/YYYY`. Do not add an event-time field, timezone logic, countdown UI, countdown hooks, timers, or date-driven dynamic updates. The renderer includes the formatted date as fixed text in the preview and exported image.

Keep the form concise. Do not add optional fields without a clear user-facing purpose.

### 4.2 Templates

- The MVP requires **six complete, polished templates** with structurally different compositions: `warm-graduation`, `diagonal-split`, `landscape-split`, `arch-frame`, `floating-card`, and `curve-split`.
- Keep template definitions data-driven. A template is a layout definition and owns its size, print size, supported and required event fields, options, and renderer.
- A template should define its layout, field placement, image frame/aspect ratio, and rendering behavior. Typography and colors are controlled by the separate theme axis.
- Templates must support user-provided backgrounds where applicable.
- Do not build a free-form canvas editor in the MVP.
- Do not assume all templates share the same layout or background treatment.

A template should declare which project fields it uses and which fields are required. Optional data must not create awkward blank spaces or render `undefined`.

#### 4.2.1 Required template compositions

The reference mockups are in `docs/mockups/`. They illustrate the six designs; `tong-quan-mau.png` is a contact sheet, and the two diagonal direction mockups are variants of the single `diagonal-split` template.

| ID | Design size | Print size | Required composition |
|---|---:|---:|---|
| `warm-graduation` | 420×630 | 100×150 mm | Preserve the current portrait design, except for the required export-corner change and moving seam/shade controls into template options. |
| `diagonal-split` | 420×630 | 100×150 mm | Portrait photo/info split by a true angled seam. |
| `landscape-split` | 630×420 | 150×100 mm | Photo on the left with a slanted edge; event information is in the right region. |
| `arch-frame` | 420×630 | 100×150 mm | Arch-shaped photo at the top with graduate name and school within its lower shaded area; event information is centred below. |
| `floating-card` | 420×630 | 100×150 mm | Full-bleed photo, graduate heading above an inset cream information card, and a date pill straddling the card edge. |
| `curve-split` | 540×540 | 150×150 mm | Left photo region clipped by a cubic curve; information is centred in the right region. |

All templates use pixel ratio 3 and the default theme of cream `#FFF8F2`, accent `#C99462`, text `#3D2B1F`, Playfair Display, and Be Vietnam Pro. Theme values remain theme-driven in every renderer. Template geometry is authored in design units (pixels at the declared design width); renderers convert those units to container query width units (`cqw`). Do not use percentage coordinates for angled geometry, because that changes the angle on a non-square card.

`diagonal-split` options are `angle` (27° default, range 10°–45°), `seamPosition` (lower seam endpoint defaults to 64% of card height), `direction` (`right` or `left`), `seamSoftness`, and `photoShade`. The seam is a true geometric angle. For the right direction, its photo polygon is `(0,0), (W,0), (W,yRight), (0,yLeft)`, where `yRight = yLeft - W × tan(angle)`. The left direction mirrors this geometry. The soft mask gradient is perpendicular to the seam: angle `180° - angle` for right and `180° + angle` for left; gradient line length is `L = |W sin(theta)| + |H cos(theta)|`; seam position on the gradient is `L/2 + (seamMidY - H/2) × (-cos(theta))`. Fade from opaque at `seamPos - softness` to transparent at `seamPos + 2`. Draw a 1.2-design-unit accent line on the seam. Keep information in the lower region, mirrored and aligned to the selected direction. Clamp the effective angle/position as needed so long names and three-line venues fit below the seam; document any effective limit imposed by the content-safe area.

`landscape-split` uses a left photo region with its slanted edge at x=372 design units at the top and x=296 at the bottom, with a 1.2-unit accent line. Place the graduate heading bottom-left over a photo shade and centre event information in the right region, including the `LỄ TỐT NGHIỆP` kicker. Its options are `edgeSlant`, `edgePosition`, and `photoShade`.

`arch-frame` uses a centred 286×306-unit arch photo with top-corner radius half its width and a 1-unit accent outline offset 9 units. Place the kicker top-centre in body text colour. The graduate name and school sit at the arch bottom over a shade gradient. Centre the remaining event information vertically in the space below. Options: `photoShade`, `outlineOffset`.

`floating-card` uses a full-bleed photo with a bottom shade. Place the graduate heading left-aligned around y=262. Inset the cream card 20 units from each side and the bottom; its top begins around 62% of card height, its radius is 26 units, and it has a 1-unit accent border. Centre the date pill over the card's top edge and centre the remaining information inside. Options: `cardTop`, `cardRadius`, `photoShade`.

`curve-split` uses a left photo path `M0 0 H270 C345 150 345 390 270 540 H0 Z`, with a 1.2-unit accent curve at the edge. Place the graduate heading bottom-left over a shade and centre event information in the roughly 164-unit-wide right region. `curveDepth` and `photoShade` are its options.

Recipient names should target nominal sizes of 28 units in `diagonal-split`, 27 in `arch-frame`, 25 in `landscape-split`, 28 in `floating-card`, and 23 in `curve-split`. Use measured width fitting where needed; cap recipient names at two lines (prefer one line for `arch-frame` and `floating-card`).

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
- Retain the existing per-invitation PDF export. Load jsPDF only when the user requests a PDF.
- For batch mode, package the generated PNGs into a ZIP. Load JSZip only when the user requests ZIP export.
- Multi-page PDF export is a possible later enhancement, not an MVP requirement.
- Derive export dimensions, pixel ratio, PDF page dimensions, and PDF orientation from the selected template definition.
- The on-screen card may retain its rounded frame. Exported PNG/PDF content is square-cornered and borderless, with no rounded frame or accent border baked into the image.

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

Normalize event and recipient values once through `toViewModel(event, recipient)`. The view model supplies consistent Vietnamese placeholders and records which values are placeholders. Preview may show placeholders; export mode must reject a view model containing placeholders as a defensive guard behind form validation.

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
  schoolName: string
  venue: string
  contact: string
  eventDate: string // YYYY-MM-DD; date only, displayed as DD/MM/YYYY
}

type BackgroundSettings = {
  // Store the actual image as a Blob/File outside serializable UI state.
  positionX: number
  positionY: number
  zoom: number
  blur: number
}

type EventField = keyof EventDetails
type TemplateId =
  | "warm-graduation"
  | "diagonal-split"
  | "landscape-split"
  | "arch-frame"
  | "floating-card"
  | "curve-split"

type RangeTemplateOptionSpec = {
  key: string
  label: string // Vietnamese
  type: "range"
  min: number
  max: number
  step: number
  default: number
  unit: string
}

type SelectTemplateOptionSpec = {
  key: string
  label: string // Vietnamese
  type: "select"
  options: readonly { value: string; label: string }[]
  default: string
}

type TemplateOptionSpec = RangeTemplateOptionSpec | SelectTemplateOptionSpec

type TemplateDefinition = {
  id: TemplateId
  name: string
  description: string
  size: { width: number; height: number; pixelRatio: number }
  printSizeMm: { width: number; height: number }
  fields: Record<EventField, "required" | "optional" | "unused">
  options: TemplateOptionSpec[]
}

type TemplateContent = {
  graduateName: string
  schoolName: string
  venue: string
  contact: string
  eventDate: string
  recipientName: string
  placeholders: {
    graduateName: boolean
    recipientName: boolean
    eventDate: boolean
  }
}

type TemplateRendererProps = {
  content: TemplateContent
  theme: CardStyle // colors and fonts only
  photo?: { url: string; settings: BackgroundSettings }
  options: Record<string, number | string>
  exportMode: boolean
}

const TEMPLATE_RENDERERS: Record<TemplateId, ComponentType<TemplateRendererProps>>

type InvitationProject = {
  templateId: TemplateId
  templateOptions: Partial<Record<TemplateId, Record<string, number | string>>>
  event: EventDetails
  backgroundSettings: BackgroundSettings
  cardStyle: CardStyle // theme: colors and fonts; no seam or shade settings
  recipients: Recipient[]
}
```

`toViewModel(event, recipient)` trims values, hides empty optional fields, and returns a `TemplateContent` with placeholder flags. The shared template copy constants define the placeholders exactly once: graduate name `Tên người tốt nghiệp`, recipient name `Tên người nhận`, and date `DD/MM/YYYY`. The invitation message is `Đến chung vui cùng {graduateName} trong ngày đặc biệt này.`; it uses the same graduate-name placeholder when the name is empty and has no `tôi` fallback. Export mode must throw if any placeholder flag is true; the UI maps that error to a clear Vietnamese message.

`BackgroundSettings` contains the required photo-generic settings `positionX`, `positionY`, `zoom`, and `blur`. In the final model it has no `edgeFade` property; seam softness and photo shade are template options, not background or theme settings. `CardStyle` remains the theme for colours and fonts only.

The current six-template state contains six template IDs and per-template option values so selecting another layout preserves the previous layout's tuning. Definitions stay data-driven and renderer components remain in `TEMPLATE_RENDERERS`; do not place renderer functions in the serialisable project state. Blobs remain outside the project model.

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

The default theme uses Playfair Display and Be Vietnam Pro with Vietnamese glyph coverage. Font and colour customisation are part of the MVP and are controlled by the theme axis; template options control composition only.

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
- jsPDF for the retained per-invitation PDF export; dynamically import it only when requested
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
- Missing optional school name, venue, or contact information.
- Contact information with unsupported characters or too few digits.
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

- [ ] Six structurally different, polished graduation invitation templates: `warm-graduation`, `diagonal-split`, `landscape-split`, `arch-frame`, `floating-card`, and `curve-split`.
- [ ] Graduate and event details form.
- [ ] PNG/JPG/JPEG/WebP background upload.
- [ ] Client-side file validation and image processing.
- [ ] WebP optimization when beneficial.
- [ ] Background crop/position controls.
- [ ] Live invitation preview.
- [ ] Single-recipient generation.
- [ ] Batch generation for up to 10 recipients.
- [ ] Individual PNG export.
- [ ] Per-invitation PDF export.
- [ ] Font and colour customisation through the theme axis.
- [ ] ZIP export for a batch.
- [ ] No account, backend database, or server-side image upload.
- [ ] Responsive and usable UI.
- [ ] Vietnamese text rendering and validation.

### Later enhancements

- [ ] IndexedDB autosave.
- [ ] Project ZIP export/import.
- [ ] Multi-page PDF export.
- [ ] Multiple locally saved projects.

### Explicitly out of scope for the MVP

- User accounts or authentication.
- Backend database or cloud image storage.
- Server-side project sharing.
- Google Sheets or a centralized graduate list.
- Admin dashboard.
- Template marketplace.
- A seventh template.
- Free-form editor comparable to Canva.
- Social network, guest RSVP management, or invitation analytics unless separately requested.

---

## 10. MVP Acceptance Criteria

The MVP is ready when:

1. A user can open the application and start creating without signing in.
2. A user can select any of the six MVP templates and enter graduate/event details.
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

### Approved milestone workflow for this refactor

1. **M0 — Spec amendment and repository audit:** update this document first, record the current worktree/package/script audit, then report.
2. **M1 — Domain and no-visible-change cleanup:** central defaults and updates, string event fields, recipient handling, validation, copy/view model/placeholders, shared fields, and unit tests.
3. **M2 — Hooks and export pipeline:** extract `useBackgroundAsset`, `useRecipients`, `useInvitationExport`, and `useDownloads`; mount one export node at a time; cache background/font data per batch; add cancellation and per-item causes; lazy-load jsPDF and JSZip; export square and borderless.
4. **M3 — Template registry and plumbing:** add data-driven definitions/renderers, migrate current appearance to `warm-graduation`, wire template state and per-template options, add picker and generated controls, and make preview/PDF sizing template-driven. Stop for user approval after reporting M3.
5. **M4 — Measured fit-text utility:** implement and test width fitting, then use it in `warm-graduation`.
6. **M5 — `diagonal-split`:** implement both directions and pure geometry/soft-mask calculations, test edge cases and long content, and verify real html-to-image exports.
7. **M6 — `landscape-split`:** implement its landscape composition and verify size, pixel ratio, and PDF orientation.
8. **M7 — `arch-frame` and `floating-card`:** implement and verify both compositions.
9. **M8 — `curve-split`:** implement and verify the square curved composition.
10. **M9 — styling and font cleanup:** scope template CSS, use design-unit sizing, add editor design tokens, and resolve font loading and Tailwind token mappings.

After every milestone, run typecheck, lint, unit tests, and `next build`. Stop at the first failed check and report it. For visual milestones, launch the app and verify actual exports for each template and the specified content/photo/theme fixtures; report browser limitations, including Safari/iOS if unavailable. Compare the default `warm-graduation` export before and after M3; say it is identical only after an actual image diff, accounting for the approved export-corner change.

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
| JSZip | Retain for client-side batch ZIP export; lazy-load on click |
| `jsPDF` | Retain for per-invitation PDF export; lazy-load on demand |
| Client-side 3-download-per-minute limiter | Remove unless a new, evidence-based requirement justifies it |
| Zustand | Retain only if useful for client project/UI state |
| Sonner and lucide-react | Retain if already installed and consistent with the UI |
| Old code log | Preserve as history or archive; do not treat as active requirements |

---

## 13. Documentation Policy for the Rebuild

### Explicit amendments for the multi-template refactor

The following previous rules are **superseded** by this task and the amended sections above:

- **[SUPERSEDED — §§4.2 and 9]** “MVP = one template”, “at least two templates”, and “Multiple templates” as a later enhancement. The MVP requires exactly the six IDs listed in §4.2.1; there is no seventh template in this task.
- **[SUPERSEDED — previous task amendment to §4.2]** The earlier two-template scope (`warm-graduation` and `diagonal-split`) is replaced by the six-template scope. The diagonal angle default is 27°, with a 10°–45° range.
- **[SUPERSEDED — §§4.5, 7, 9, and 12]** Deferring PDF export or jsPDF. Per-invitation PDF export is retained and jsPDF is lazy-loaded; multi-page PDF remains a later enhancement.
- **[SUPERSEDED — §9]** Treating font and colour customisation as a later enhancement. These existing controls remain in MVP scope and theme axis.
- **[SUPERSEDED — §§4.1 and 5.4 sketch]** Showing `mapUrl` as an implemented event field. `contact` is the optional field in code; `mapUrl` remains an open product question and must not be implemented in this task.
- **[SUPERSEDED — §5.4 sketch]** Making `blur` and `edgeFade` optional background settings. `blur` is required; `edgeFade` is removed from the final model and migrated to template-specific seam options where applicable. `positionX`, `positionY`, and `zoom` are required too.
- **[SUPERSEDED — earlier geometry proposal]** A 45° default for `diagonal-split`. The six-template task sets its default to 27° and clamps its selectable range to 10°–45°.
- **[SUPERSEDED — earlier milestone approval gate]** The instruction to stop after M1. Continue after milestone reports unless a decision is needed; M3 is the explicit approval gate.

These amendment labels document the conflict resolution. The task-specific decisions are reflected in the normative sections above.

### Open questions

- Should a future template support a Google Maps link (`mapUrl`)? It is not implemented or included in `EventDetails` for this task.

For the rebuild, this document should be the single authoritative specification.

Avoid maintaining several overlapping documents that repeat product and architecture rules. If separate files are later needed, keep them narrowly scoped:

- `README.md`: setup and developer commands.
- `docs/GRADUATION_INVITATION_REBUILD_SPEC.md`: this authoritative product/architecture/UX specification.
- `docs/DECISIONS.md`: only important decisions and their rationale.
- `docs/CHANGELOG.md`: concise implementation history.

Do not reintroduce a second context document that contradicts or duplicates this specification. If a new requirement changes the product direction, update this file first and explicitly identify the superseded rule.

## 14. M0 Repository Audit (2026-12-05)

This is a dated audit of the repository baseline for the multi-template refactor, not a second product specification. The original audit recorded a clean worktree on branch `main` at commit `e0471b9`. On re-entry for the six-template scope, the M1 implementation and its tests were already present as uncommitted changes; this task continues from that work rather than repeating it.

### Reusable implementation

- The application already uses the Next.js App Router and the `src/features/invitation-maker/` feature structure.
- `process-background.ts`, `render-invitation.ts`, and the existing background, recipient, event, and design controls are reusable foundations.
- Existing typed project/domain code, `html-to-image`, JSZip batch generation, individual PNG/PDF downloads, Vietnamese copy, and the font/color controls are retained foundations.
- The legacy Google Sheets/host flow is not present in the current `src` application code; legacy reference documents remain under `docs/legacy/`.

### Replacements and cleanup

- Replace direct `GRADUATION_TEMPLATE` orchestration and the single shared invitation JSX/CSS with a data-driven registry and per-template renderers.
- Split the state and export responsibilities currently concentrated in `InvitationMaker.tsx` into feature hooks while keeping the page composition-focused.
- Remove `lib/rate-limit.ts` and its call sites; revoke download object URLs in the download helper.
- Treat `contact` as the optional code field. Do not implement the spec-only `mapUrl` field; keep it under Open questions.
- Move seam and shade settings from photo/theme state to template options as the registry is introduced.

### Dependencies and scripts

- The repository uses pnpm and `pnpm-lock.yaml` (lockfile version 9). Existing dependencies include Next.js, React, TypeScript, `html-to-image`, jsPDF, JSZip, Sonner, and lucide-react.
- Existing package scripts are `dev`, `build`, `start`, and `lint`; the README documents `pnpm exec tsc --noEmit`. No unit-test runner or test script is present.
- Vitest is the sole permitted dependency addition because the approved M1 scope requires unit tests for pure domain functions. No other dependency addition is planned. jsPDF and JSZip remain installed; both will be loaded on demand in the export milestone.

### Target structure and migration risks

- Keep `components/`, `config/`, `domain/`, `lib/`, and `templates/` as the feature boundaries. Add `hooks/` for the explicitly requested state orchestration hooks and renderer/style modules under each template.
- Main risks are preserving the current `warm-graduation` output through extraction, ensuring long names and optional fields fit each composition, and getting `html-to-image` clipping to match browser preview for `diagonal-split`.
- Browser export checks must use actual rendered PNGs. The repository has no browser automation setup; Safari/iOS coverage depends on an available browser runtime and will be reported accurately.

### Original approved milestone sequence

1. **M0 — Spec amendment and audit:** complete this document update only.
2. **M1 — No-behavior-change cleanup:** defaults, typed string event fields, centralized project updates, recipients, errors, shared fields, domain rules, and required unit tests.
3. **M2 — Hooks and export pipeline:** single export node, cancellation, resource cleanup, cached capture data, and lazy-loaded jsPDF/JSZip.
4. **M3 — Template registry and plumbing:** six data-driven template definitions, template picker, per-template options, and size-driven rendering. Stop after its report for user approval.
5. **M4–M9:** measured fitting, diagonal, landscape, arch/floating, curve, then styling/font cleanup, in the order in §11.

### Re-entry verification and current worktree

- The user's seven mockup files are present under `docs/mockups/`; they are references and are not to be changed.
- `package.json` and `pnpm-lock.yaml` show Next.js 16.2.10, React 19.2.4, pnpm lockfile version 9, and installed `html-to-image`, jsPDF, and JSZip. The scripts are `dev`, `build`, `start`, `lint`, and `test`.
- Vitest 5.1.2 was added in the earlier M1 work because no test runner existed. Its declared Node engine range (`^22.12.0 || ^24.0.0 || >=26.0.0`) excludes the audited Node 23.11.0 runtime; the existing `@types/node` is 20.19.43. Resolve this compatibility issue before treating the test-runner setup as complete, without adding another dependency.
- Earlier M1 checks recorded: `pnpm exec tsc --noEmit` passed; `pnpm lint` passed; the five test files passed (14 tests) when Vitest was run with the threads pool and one worker. Default fork workers failed with sandbox `EPERM`. The final `pnpm build` passed after deduplicating Playfair and Be Vietnam font declarations; a prior build attempt failed while fetching Google Fonts. Browser export checks were not run.
- Re-entry verification for this six-template task: `git diff --check`, `pnpm exec tsc --noEmit`, `pnpm lint`, and the 14 tests passed. The required `pnpm build` rerun failed in Turbopack while resolving `next/font/google` (`next/font/google queries have exactly one entry`; unresolved `@vercel/turbopack-next/internal/font/google/font`). This current failure supersedes the earlier recorded build pass for the purposes of this task; stop here and report before M2.
- The font-loader deduplication and CSS font token mapping are a small M9 fix pulled forward because the build rejected duplicate Next font loader declarations. Report this deviation; complete and verify the rest of M9 at its planned milestone.
- M1 keeps `BackgroundSettings.edgeFade`, `CardStyle.shadeOpacity`, and `CardStyle.bodyBlend` until M3 migrates them into template options. These are not the final model defined in §5.4.

This section records the M0 re-entry snapshot. Implementation continued after that snapshot; the current milestone status and remaining work are recorded in §15 below.

## 15. Implementation Status and Remaining Work (2026-12-05)

This status reflects the work completed in the current six-template refactor. It supersedes the earlier forward-looking milestone notes at the end of §14.

### Completed milestones

- **M1 — Domain and no-visible-change cleanup: complete.** Centralized defaults and project updates; made event fields consistently string-valued; fixed recipient updates and IDs; added shared field controls, field limits, validation, date parsing/range checks, strict color parsing/contrast checks, the font registry, and the normalized view model with shared Vietnamese placeholders and an export-mode guard. Removed the rate limiter and corrected download URL cleanup and filename extensions. Added unit tests for the requested domain behavior. Vitest was added because the repository previously had no test runner, as allowed by the task.
- **M2 — Hooks and export pipeline: complete.** Extracted background, recipient, download, and invitation-export hooks. Export renders one recipient at a time, reuses batch capture data, supports cancellation and per-item errors, lazy-loads jsPDF/JSZip, and revokes download URLs. Export rendering omits the rounded frame and border.
- **M3 — Template registry and plumbing: complete.** Added data-driven definitions and a renderer registry for all six template IDs, active `templateId` and per-template options state, a template picker with renderer previews, generated option controls, and template-driven preview/export sizing. The existing composition is represented by `warm-graduation`.
- **M4 — Measured fit text: complete.** Added a measured width-fitting utility with an injected measurement function and integrated it into `warm-graduation`.
- **M5 — Diagonal split: complete in code.** Added both seam directions, design-unit geometry, angle/position clamping, gradient geometry, SVG seam rendering, and geometry tests.
- **M6 — Landscape split: complete in code.** Added the landscape composition and geometry tests, including clamping to preserve the information area.
- **M7 — Arch frame and floating card: complete in code.** Added both renderers, template options, and content-aware layout behavior.
- **M8 — Curve split: complete in code.** Added the square composition, curve geometry, renderer, template options, and geometry tests.
- **M9 — Styling and font cleanup: in progress.** Moved template styles to `templates/template-styles.css`, scoped template selectors, placed editor and template styles in component layers, removed redundant reset rules and the input padding hack, added editor palette tokens, converted some warm-template dimensions to container units, and adjusted non-default font preloading and metadata. Remaining cleanup and verification are listed below.

### Remaining work

1. Finish M9 by replacing remaining editor color literals with the `--maker-*` tokens, removing any remaining repeated template color fallbacks, and checking that card-specific dimensions use container units consistently.
2. Verify in a browser that the `font-playfair` utility resolves to Playfair Display and inspect the final font loading behavior.
3. Run the unit tests and `next build` during manual verification. They were not run for the continued M4–M9 work at the user's request; do not treat the new geometry and fit-text tests as passing until run.
4. Perform real PNG exports for all six templates using the acceptance fixtures: Vietnamese diacritics, very long graduate and recipient names, a three-line venue, empty optional fields, with and without a photo, and the dark theme. Check that text remains within each safe area and that template clipping matches the preview.
5. Compare the default `warm-graduation` PNG before and after M3 with an image diff. No diff has been recorded, so visual identity is not yet verified; account for the approved square-cornered, borderless export change.
6. Verify landscape PNG dimensions, pixel ratio, PDF page size/orientation, and the square-cornered export. Check Safari/iOS if available and record any browser coverage that could not be performed.
7. After those items, report M9 completion with the checks actually run and any remaining limitations.

### Verification recorded so far

- `pnpm lint`, `pnpm exec tsc --noEmit`, and `git diff --check` passed through M8, as recorded in the milestone updates. They have not been rerun after the M9 styling edits.
- Tests and `next build` have not been run for the continued M4–M9 work, following the user's instruction to leave them for manual verification. Earlier M1/re-entry results and the failed build attempt remain documented in §14 and should not be interpreted as verification of the current tree.
- Browser-based export checks, the warm-template image diff, and Safari/iOS checks have not been performed.

### Scope reminders

`mapUrl`, a seventh template, new editable invitation fields, IndexedDB autosave, project ZIP import/export, background-processing changes, and a user-selectable export shape remain out of scope. `mapUrl` remains an open product question as recorded in §13.
