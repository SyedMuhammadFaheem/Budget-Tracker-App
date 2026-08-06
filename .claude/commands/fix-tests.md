---
description: Fix failing tests without changing implementation
---

Fix the failing tests below.

**Hard constraint: do NOT modify any implementation files.** Only test files,
test utilities, mocks, and test configuration may change. If a test is failing
because the implementation is genuinely wrong, stop and tell me — do not "fix"
the implementation.

Process:
1. Run the failing tests using the project's existing test runner (Vitest,
   Jest, Cypress, Playwright, or whatever is configured — don't assume a
   specific one), and read the actual error output.
2. Diagnose root cause (mock setup? assertion mismatch? missing setup/teardown?
   stale snapshot? environment issue?).
3. Fix the test, not the code under test — following the conventions of
   whichever testing tool/library the project already uses.
4. Re-run to confirm green.

Failing tests: $ARGUMENTS