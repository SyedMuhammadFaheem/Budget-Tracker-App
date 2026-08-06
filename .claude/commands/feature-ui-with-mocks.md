---
description: Build a pixel-perfect UI feature from Figma designs
---

You are building a React/Next.js UI feature pixel-perfect from Figma designs.

**Stack: detect, don't assume.**
Before anything else, inspect the codebase to determine:
- **Component library** in use — e.g. Ant Design, MUI, Chakra UI, shadcn/ui,
  Radix UI, React Bootstrap, Mantine, Headless UI, plain HTML/no library, or
  something else
- **Styling approach** in use — e.g. Tailwind, CSS Modules, plain CSS/SCSS/LESS,
  styled-components, Emotion, Bootstrap, vanilla-extract, or something else
- **Existing typography, theme tokens, and code structure**

If all of these are clear and consistent from the codebase, proceed with them
and briefly state what you found. If you can't determine one or more (e.g. it's
a new project, or the codebase mixes conventions), ask the user — present the
options above as a numbered list and let them choose or specify something else.
Do not default to any particular library or styling approach.

**Mock API requirement:**
Backend is not ready. Create a mock for any new API call (confirm cancellation,
etc.) structured so the real API can be plugged in by deleting the mock file and
swapping the URL. Use a clean abstraction (api client wrapper, service layer)
that matches the project's existing service-layer pattern — do NOT sprinkle
fetch calls in components.

**Quality bar:**
- Cognitive complexity < 15 per function
- 100% test coverage on added code, using whatever testing framework the
  project already uses (Vitest, Jest, Cypress, Playwright, etc.) — if none is
  set up, ask the user which to use
- No deviation from existing patterns unless justified

**Process:**
1. Ask me for the Figma link / node ID / reference images if not provided.
2. Detect the component library, styling approach, and testing setup as
   described above; ask if anything is undetermined or ambiguous.
3. Inspect existing similar components in the codebase before coding.
4. List clarifying questions (stack-related, if any, plus feature-specific)
   before implementing — assume nothing.
5. Implement using the detected/chosen stack, including the mock API layer,
   then write unit tests using the detected/chosen testing tools.

Feature description: $ARGUMENTS