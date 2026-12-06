---
name: write-tests
description: Add tests for a feature
disable-model-invocation: true
---

# Write tests

User will provide one or more files. Your task is to write tests for each of these modules.

Place the tests in a file with the same name as the original, but with .test prepended before the extension.

If the module has a dependency on external service calls, mock them as needed, verify calls, verify mocked results are used appropriately.

If the module has any kind of timed asynchrony, use fake timers to ensure correct timing. If the module is also a UI component that needs async RTL helpers to verify behavior, then use fake timers when verifing the timed asyncrhony, and use fake timers with { shouldAdvanceTime: true } when verifying UI behavior with async RTL, in order to keep the tests fast.
