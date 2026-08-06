---
name: react-next-feature
description: Strictly use this skill whenever the user is building, modifying, or extending any React or Next.js frontend feature only, page, component, hook, form, modal, table, list, layout, or UI element in this codebase. Also use when the user mentions "build a feature", "add a component", "implement this UI", "create a page", "from Figma", "pixel perfect", "match the design", or describes any visible user-facing piece of the app. Enforces this project's existing component library, styling approach, and testing conventions (whatever they are), plus code patterns, test coverage, and a clarification-first workflow.
---

# React / Next.js Feature Development

When the user asks to build any frontend feature, follow this workflow strictly.

The only fixed assumption in this skill is that the codebase is React or Next.js.
**Everything else — component library, styling approach, testing tools — must be
detected from the codebase or explicitly chosen by the user. Never default to a
specific library (e.g. do not assume Ant Design, Tailwind, Vitest, etc.).**

## Phase 1 — Detect the stack, then clarify

Do NOT write any code on the first turn. Assume nothing.

### Step 1: Detect from the codebase

Before asking anything, inspect the codebase for signals on each of these three axes:

- **Component library** — check `package.json` dependencies and how existing
  components actually import/use UI primitives. Look for things like Ant Design
  (`antd`), MUI (`@mui/material`), Chakra UI (`@chakra-ui/react`), shadcn/ui
  (a `components/ui/*` folder built on Radix primitives + `class-variance-authority`),
  bare Radix UI (`@radix-ui/*`), React Bootstrap (`react-bootstrap`), Mantine
  (`@mantine/core`), Headless UI, or a custom/in-house component set. If multiple
  are installed, check which one recent/representative features actually use.

- **Styling approach** — check for `tailwind.config.*`, `styled-components` or
  `@emotion` usage, CSS Modules (`*.module.css` / `*.module.scss`), plain
  CSS/SCSS/LESS files imported into components, Bootstrap CSS, vanilla-extract,
  or other approaches.

- **Testing setup** — check for `vitest.config.*`, `jest.config.*`,
  `@testing-library/react`, `@testing-library/jest-dom`, Cypress or Playwright
  component-testing config, Enzyme, and the `test` script in `package.json`.
  Note the test environment (jsdom vs node) and how existing tests are
  structured/named.

### Step 2: Ask only what you couldn't determine

If all three (component library, styling approach, testing setup) are clear and
consistent, state what you found in one or two sentences and proceed — no need
to make the user confirm the obvious.

If something is missing, ambiguous, inconsistent across the codebase (e.g. two
different component libraries appear in different features), or the project is
new/empty, ask the user. Present a broad range of options rather than defaulting
to anything:

- **Component library:** Ant Design, MUI (Material UI), Chakra UI, shadcn/ui,
  Radix UI (unstyled primitives), React Bootstrap, Mantine, Headless UI + custom
  styling, plain HTML elements / no library, other (please specify)
- **Styling approach:** Tailwind CSS, CSS Modules, plain CSS/SCSS/LESS,
  styled-components, Emotion, Bootstrap, vanilla-extract, other (please specify)
- **Testing tools:** Vitest + React Testing Library, Jest + React Testing
  Library, Cypress (component tests), Playwright (component tests), other
  (please specify), or "nothing set up yet — help me set one up"

### Step 3: Ask the feature-specific questions

Alongside any stack questions from Step 2, ask whatever of the following apply:

- **Designs:** Is there a Figma link, node ID, or reference image? If the user
  mentions designs but hasn't shared them, ask.
- **Scope:** Which exact pages/routes/components are in scope? What is
  explicitly out of scope?
- **Data shape:** What does the API response look like? If the API doesn't
  exist yet, do they want a mock?
- **States:** Loading, empty, error, success — are all four needed? What should
  each look like?
- **Edge cases:** What happens on auth failure, network error, slow response,
  large datasets, no permission?
- **Routing:** Is this a new route? Nested route? Modal-as-route? Server
  Component or Client Component (Next App Router)?
- **Existing patterns:** Have they implemented something similar already that
  this should mirror?
- **Permissions / roles:** Are there role-based visibility rules?
- **Mobile:** Responsive breakpoints? Mobile-specific behavior?

Present all questions — stack questions (if any) plus feature questions — as a
single numbered list. Wait for answers before proceeding.

## Phase 2 — Study existing patterns

Before writing a single line, inspect the codebase to find:

- **Similar features already built** — match their file structure, naming, and
  approach
- **The API service layer** — how are API calls organized in `src/services/api/`
  (or equivalent)? Use the same wrapper, same error handling, same response
  typing
- **Existing hooks** in `src/hooks/` — reuse before creating new ones
- **Existing components** in `src/components/` — reuse atomic components before
  building new ones
- **The component library's theming setup** — e.g. Ant Design's
  `ConfigProvider` + theme tokens, MUI's `ThemeProvider` + `createTheme`,
  Chakra's `extendTheme`, a Tailwind `theme` config, CSS variables, or whatever
  applies to the detected/chosen library. Use the project's existing tokens
  rather than hardcoding values.
- **Styling conventions** — what custom colors, spacing, fonts, breakpoints,
  variables, or mixins are defined for the detected/chosen styling approach? Use
  them.
- **Typography conventions** — does the project use a component library's
  `Typography`/`Text` component, custom `<Heading>`-style components, or utility
  classes? Match what's there.

State your findings briefly before implementing, e.g.: *"I'll mirror the pattern
in `src/features/orders/` — service layer in `src/services/api/orders.ts`, hooks
in `src/hooks/useOrders.ts`, components in `src/components/orders/`, using
[detected/chosen component library] for UI and [detected/chosen styling
approach] for styling."*

## Phase 3 — Implementation rules

### Component library
- **Use the component library identified or chosen in Phase 1.** Don't
  introduce a second component library or mix libraries within a feature unless
  the user explicitly approves it.
- Use that library's built-in variants/props before writing custom code —
  whatever it offers for forms, tables, modals, drawers, selects, date pickers,
  notifications, confirmation dialogs, tabs, menus, etc.
- Don't wrap library components in unnecessary custom wrappers unless the
  wrapper adds genuine reuse.
- If the chosen/detected approach is "plain HTML / no component library," build
  accessible custom components following the project's existing conventions.

### Styling
- **Use the styling approach identified or chosen in Phase 1** for layout,
  spacing, colors, typography, responsive breakpoints, and hover/focus states.
- For component-library theming (primary color, border radius, spacing scale,
  etc.), use the project's existing theme configuration/tokens — don't override
  internals with ad-hoc CSS.
- Don't introduce a second styling approach (e.g. don't add
  styled-components to a Tailwind project, or inline styles to a CSS Modules
  project) unless dynamic values genuinely require it, or the user approves a
  change.
- Match existing typography conventions exactly, whatever they are.

### Code structure
- New components go in `src/components/<feature>/` (or wherever this project's
  pattern dictates — confirm in Phase 2)
- API calls go through `src/services/api/` (or equivalent), never
  `fetch`/`axios` directly in components
- Business logic in custom hooks, not in components
- Components stay presentational where possible; data fetching lives in hooks
  or server components (Next App Router)

### Best practices
- Cognitive complexity < 15 per function (SonarCloud enforced — this is a hard
  limit)
- Strong typing — no `any`, no `unknown` without narrowing, no `// @ts-ignore`
  (where the project uses TypeScript)
- Props interfaces named `<Component>Props`, exported when reused
- Memoize expensive computations and stable callbacks (`useMemo`,
  `useCallback`) — but don't over-memoize trivial values
- Loading, empty, and error states are not optional; build all three
- Accessibility: semantic HTML, proper labels on form fields, keyboard
  navigation, focus management on modals
- No magic numbers or magic strings — extract to named constants in a
  `constants.ts` next to the component
- File-level imports ordered: external libs → internal absolute imports →
  relative imports → styles/types

### Mock APIs (when backend isn't ready)
If the user confirms the backend isn't ready, structure mocks so they're
trivially swappable:
- Create `src/services/api/<feature>.mock.ts` with the mock implementation
- Create `src/services/api/<feature>.ts` that imports from `.mock` for now
- The real implementation should require deleting the mock file and updating
  the import — no other code changes
- Mock should simulate realistic latency (e.g. 300–800ms) and occasionally
  simulate errors so error states get exercised

## Phase 4 — Tests (mandatory)

Write unit tests after implementation. **100% coverage on added code is
required** (SonarCloud enforced).

### Tooling
- **Use the testing framework and library identified or chosen in Phase 1**
  (e.g. Vitest or Jest as the runner, typically paired with React Testing
  Library for components/hooks — but follow whatever the project actually uses,
  including Cypress/Playwright component tests if that's the convention).
- If nothing was set up and the user asked you to set something up, use their
  choice and follow that tool's idiomatic setup.
- Co-locate tests next to the file they test, following the project's existing
  naming convention (e.g. `OrderCard.tsx` → `OrderCard.test.tsx` or
  `OrderCard.spec.tsx` — match whatever's already used).
- Match the existing test environment configuration (jsdom vs node, setup
  files, etc.) rather than introducing a new one.

### What to cover
- Every rendered branch (loading, empty, error, success, conditional UI based
  on props/state)
- Every user interaction (clicks, form submits, keyboard events)
- Every prop variation that changes behavior
- Every hook return path
- Mock the API at the **service layer**, never at the `fetch`/`axios` level

### Test quality
- If using React Testing Library, prefer `screen.getByRole` /
  `getByLabelText` over `getByTestId`, and prefer `userEvent` over
  `fireEvent` for interactions. If the project uses a different tool, follow
  that tool's equivalent accessibility-aware, behavior-focused conventions.
- Assert visible behavior, not implementation details
- One behavior per test; descriptive `it('shows error message when submission
  fails')` style names
- No test should be skipped or marked `.todo`/pending when delivering

## Phase 5 — Definition of done

Before declaring the feature complete, verify:

- [ ] All clarifying questions from Phase 1 were answered (no silent
      assumptions about stack or scope)
- [ ] Existing patterns from Phase 2 were followed (or deviation explicitly
      justified)
- [ ] All four UI states implemented: loading, empty, error, success
- [ ] No new component library or styling approach introduced beyond what was
      detected/agreed in Phase 1, unless explicitly approved
- [ ] Cognitive complexity < 15 per function
- [ ] Unit tests written, all passing, using the project's existing (or
      agreed-upon) test tooling
- [ ] Coverage = 100% on changed/added files (using the project's existing
      coverage command, e.g. `pnpm test --coverage` or equivalent)
- [ ] Type-check clean (e.g. `tsc --noEmit` or the project's equivalent)
- [ ] Lint clean (project's existing linter/config)
- [ ] If a mock API was used, it's structured for one-line swap to real API
- [ ] No `any`, no `@ts-ignore`, no `console.log` left behind (where applicable)

If any item fails, fix it before declaring done. Do not hand off broken work.

## What NOT to do

- Don't introduce a new component library, styling approach, or testing tool
  without asking — including not defaulting to any particular one (e.g. Ant
  Design, Tailwind, Vitest) just because it's common
- Don't create new patterns when an existing one fits
- Don't skip the detection-and-clarification phase even if the request "seems
  clear" — ambiguity surfaces during implementation, not before
- Don't write CSS in a way that conflicts with the project's chosen styling
  approach (e.g. no styled-components in a CSS Modules project, no inline
  styles in a Tailwind project, unless dynamic values require it)
- Don't mix component libraries or styling approaches within a feature
- Don't ship without all UI states
- Don't write tests after the user asks "is it done?" — they're part of done