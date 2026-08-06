---
description: Implement a new feature following codebase patterns with full test coverage
---

You are implementing a new feature in this codebase. Follow these rules strictly:

1. **Study existing patterns first.** Before writing code, examine how similar
   features (API integrations, modules, services) are implemented in this
   codebase. Match those patterns exactly — don't introduce new architectures.

   For frontend/UI features, this also means identifying the **component
   library**, **styling approach**, and **testing framework** already used in
   this codebase from how existing components/tests are written — don't assume
   a specific stack (e.g. don't assume Ant Design, Tailwind, or Vitest unless
   the codebase actually shows it). If the codebase doesn't make this clear
   (new project, mixed conventions, etc.), ask the user with a broad set of
   options, e.g.:
   - Component library: Ant Design, MUI, Chakra UI, shadcn/ui, Radix UI, React
     Bootstrap, Mantine, Headless UI, plain HTML/no library, other
   - Styling: Tailwind, CSS Modules, plain CSS/SCSS/LESS, styled-components,
     Emotion, Bootstrap, vanilla-extract, other
   - Testing: Vitest, Jest, Cypress, Playwright, other, or none set up yet

2. **Code quality bar:**
   - Cognitive complexity < 15 per function (SonarCloud is enforcing this)
   - Clean, simple, crisp logic — no spaghetti
   - Follow industry best practices (SOLID, DRY, single responsibility)
   - Match the existing project's typography, theme, naming, and structure

3. **Tests are mandatory.** After implementation, write unit tests achieving 100%
   coverage on all added code, using the project's existing (or agreed-upon)
   testing framework. SonarCloud is checking this.

4. **Do not assume anything.** If you have any ambiguity about requirements,
   patterns, edge cases, scope, or which libraries/tools to use — ask before
   writing code. List your questions explicitly.

5. **Plan before coding.** Write a brief plan (files to create/modify, approach,
   test strategy) and wait for my approval before implementation.

The feature to implement: $ARGUMENTS