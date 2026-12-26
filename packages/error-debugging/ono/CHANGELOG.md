## @visulima/ono [3.0.5](https://github.com/visulima/visulima/compare/@visulima/ono@3.0.4...@visulima/ono@3.0.5) (2026-12-26)

### Bug Fixes

* **ono:** guard the open-in-editor endpoint ([#1056](https://github.com/visulima/visulima/issues/1056)) ([bca5e47](https://github.com/visulima/visulima/commit/bca5e4752f4aa14cd48abbb5aca12a9e74ec6095))
* **ono:** publish installable dependencies ([#1051](https://github.com/visulima/visulima/issues/1051)) ([f281166](https://github.com/visulima/visulima/commit/f2811660b111b4cafb42eab2faa0d2c2fc44ce53))

## @visulima/ono [3.0.4](https://github.com/visulima/visulima/compare/@visulima/ono@3.0.3...@visulima/ono@3.0.4) (2026-12-22)


### Dependencies

* **isomorphic-dompurify:** 3.22.0 → 4.10.0

## @visulima/ono [3.0.3](https://github.com/visulima/visulima/compare/@visulima/ono@3.0.2...@visulima/ono@3.0.3) (2026-11-11)


### Dependencies

* **@visulima/error:** upgraded to 6.1.1
* **@shikijs/langs:** ^4.4.3 → ^4.6.0
* **shiki:** ^4.4.3 → ^4.6.0

## @visulima/ono [3.0.2](https://github.com/visulima/visulima/compare/@visulima/ono@3.0.1...@visulima/ono@3.0.2) (2026-10-23)


### Dependencies

* **launch-editor-middleware:** 2.14.1 → 2.14.2

## @visulima/ono [3.0.1](https://github.com/visulima/visulima/compare/@visulima/ono@3.0.0...@visulima/ono@3.0.1) (2026-10-16)

### Bug Fixes

* **deps:** patch critical tanstack router xss ([#977](https://github.com/visulima/visulima/issues/977)) ([9a56da4](https://github.com/visulima/visulima/commit/9a56da4873ac61d40c52c6d2bbf600d30d2d8f71))

## @visulima/ono [3.0.0](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.28...@visulima/ono@3.0.0) (2026-10-15)

### ⚠ BREAKING CHANGES

* Deno is no longer a supported runtime or package manager.
vis targets node/bun runtimes and aube/npm/pnpm/yarn package managers; the
deno-lint/deno-fmt adapters and deno inference targets are removed.

* fix: resolve eslint errors after deno removal

- vis: use a block body for applyIgnoreScripts (arrow-body-style)
- is-ansi-color-supported: drop stale eslint-disable directives and
  replace the raw-release if/else with a ternary (unicorn/prefer-ternary)

* docs(cron-parser): remove remaining deno runtime mentions

These doc/config files arrived with main's dialect-gating commit after this
branch's base, so they still listed Deno as a supported runtime.

* feat!: remove deno runtime and tooling support

Deno is being wound down: Cloudflare is acquiring the Deno team, the runtime
gets one more year of monthly maintenance before development ends, and Deno
Deploy shuts down. Drop Deno as a supported runtime, package manager, and
lint/fmt/inference target across the monorepo.

- vis: remove the deno runtime path, deno-lint/deno-fmt adapters, the
  deno.json inference detector, Deno PM handling (TypeScript + Rust native
  resolver), and the devcontainer deno mount; regenerate the JSON schemas.
- libraries: drop Deno runtime detection from cerebro, ono,
  is-ansi-color-supported, and task-runner command parsing; remove Deno
  wording from package docs and READMEs.
- delete the examples/deno directories (ono, pail, storage) and Deno docs.
- keep JSR publishing (registry usable from Node), license/attribution
  comments, the secret-scanner Deno-token rule, and the historical RFCs.
* Deno is no longer a supported runtime or package manager.
vis targets node/bun runtimes and aube/npm/pnpm/yarn package managers; the
deno-lint/deno-fmt adapters and deno inference targets are removed.

* fix: resolve eslint errors after deno removal

- vis: use a block body for applyIgnoreScripts (arrow-body-style)
- is-ansi-color-supported: drop stale eslint-disable directives and
  replace the raw-release if/else with a ternary (unicorn/prefer-ternary)

* chore(vis): tidy deno-removal leftovers from review

* fix(vis): drop unused logger from x handler, restore bun typing

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* docs: add migration notes for removed deno exports

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* feat(vis): warn on stale adapter ids and deno-only projects

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* refactor(vis): derive runtime ids and reuse bun detection

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* refactor(vis): drop jsr deno option and deno auth reference

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* fix(vis): restore runtime id schema description

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* refactor(vis): remove jsr publishing support

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* feat(bytes): port @std/bytes helpers back in

Carries the Uint8Array helpers from @std/bytes@1.0.6 (MIT, Copyright the Deno authors)
into src/std-bytes.ts and re-exports them from the package entry. Keeps the public API that
the Deno-removal commit dropped, without the jsr: devDependency. Docs and AGENTS notes are
restored to describe the ported functions.

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* docs(bytes): attribute ported @std/bytes source

The license file still listed @jsr/std__bytes as a bundled dependency.
Replace it with the MIT notice for the ported src/std-bytes.ts, placed outside
the generated dependency blocks.

Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>

* fix(cron-parser): keep reviewed docs and 1.1.0 version

The rebase onto the remote branch dropped the reviewed dialect sentence in the README and
the installation table row, and the release commit's 1.1.0 version bump.

### Features

* remove deno runtime and tooling support ([#973](https://github.com/visulima/visulima/issues/973)) ([26fada1](https://github.com/visulima/visulima/commit/26fada1ac04731cba9db8f74fe20849c0a15db74))


### Dependencies

* **@visulima/path:** upgraded to 5.0.0

## @visulima/ono [2.1.28](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.27...@visulima/ono@2.1.28) (2026-10-04)

## @visulima/ono [2.1.27](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.26...@visulima/ono@2.1.27) (2026-10-04)

## @visulima/ono [2.1.26](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.25...@visulima/ono@2.1.26) (2026-10-04)

## @visulima/ono [2.1.25](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.24...@visulima/ono@2.1.25) (2026-10-03)

## @visulima/ono [2.1.24](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.23...@visulima/ono@2.1.24) (2026-10-03)

## @visulima/ono [2.1.23](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.22...@visulima/ono@2.1.23) (2026-10-03)

## @visulima/ono [2.1.22](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.21...@visulima/ono@2.1.22) (2026-10-03)

## @visulima/ono [2.1.21](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.20...@visulima/ono@2.1.21) (2026-10-02)

## @visulima/ono [2.1.20](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.19...@visulima/ono@2.1.20) (2026-10-01)

## @visulima/ono [2.1.19](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.18...@visulima/ono@2.1.19) (2026-09-30)

## @visulima/ono [2.1.18](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.17...@visulima/ono@2.1.18) (2026-09-29)

## @visulima/ono [2.1.17](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.16...@visulima/ono@2.1.17) (2026-09-28)

## @visulima/ono [2.1.16](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.15...@visulima/ono@2.1.16) (2026-09-27)

## @visulima/ono [2.1.15](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.14...@visulima/ono@2.1.15) (2026-09-26)

## @visulima/ono [2.1.14](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.13...@visulima/ono@2.1.14) (2026-09-25)

## @visulima/ono [2.1.13](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.12...@visulima/ono@2.1.13) (2026-09-24)

## @visulima/ono [2.1.12](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.11...@visulima/ono@2.1.12) (2026-09-23)

## @visulima/ono [2.1.11](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.10...@visulima/ono@2.1.11) (2026-09-22)

## @visulima/ono [2.1.10](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.9...@visulima/ono@2.1.10) (2026-09-21)

## @visulima/ono [2.1.9](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.8...@visulima/ono@2.1.9) (2026-09-21)

## @visulima/ono [2.1.8](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.7...@visulima/ono@2.1.8) (2026-09-07)

## @visulima/ono [2.1.7](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.6...@visulima/ono@2.1.7) (2026-09-06)

## @visulima/ono [2.1.6](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.5...@visulima/ono@2.1.6) (2026-09-03)

## @visulima/ono [2.1.5](https://github.com/visulima/visulima/compare/@visulima/ono@2.1.4...@visulima/ono@2.1.5) (2026-08-19)

### Bug Fixes

* restore commit groups in generated changelogs ([#850](https://github.com/visulima/visulima/issues/850)) ([409ff00](https://github.com/visulima/visulima/commit/409ff0034963eb2ec9ac1b7e85d52916fc1a661f))

## @visulima/ono [2.1.4](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.1.3...%40visulima%2Fono%402.1.4) (2026-08-19)

## @visulima/ono [2.1.3](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.1.2...%40visulima%2Fono%402.1.3) (2026-08-19)

## @visulima/ono [2.1.2](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.1.1...%40visulima%2Fono%402.1.2) (2026-08-18)

## @visulima/ono [2.1.1](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.1.0...%40visulima%2Fono%402.1.1) (2026-08-17)

## @visulima/ono [2.1.0](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.11...%40visulima%2Fono%402.1.0) (2026-08-02)


### Dependencies

* **@visulima/error:** upgraded to 6.1.0
* **@visulima/path:** upgraded to 3.1.0

## @visulima/ono [2.0.11](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.10...%40visulima%2Fono%402.0.11) (2026-07-27)

## @visulima/ono [2.0.10](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.9...%40visulima%2Fono%402.0.10) (2026-07-27)

## @visulima/ono [2.0.9](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.8...%40visulima%2Fono%402.0.9) (2026-07-27)

## @visulima/ono [2.0.8](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.7...%40visulima%2Fono%402.0.8) (2026-07-27)

## @visulima/ono [2.0.7](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.6...%40visulima%2Fono%402.0.7) (2026-07-26)

## @visulima/ono [2.0.6](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.5...%40visulima%2Fono%402.0.6) (2026-07-26)

## @visulima/ono [2.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.4...%40visulima%2Fono%402.0.5) (2026-07-19)

## @visulima/ono [2.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.3...%40visulima%2Fono%402.0.4) (2026-07-17)

## @visulima/ono [2.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.2...%40visulima%2Fono%402.0.3) (2026-07-17)

## @visulima/ono [2.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.1...%40visulima%2Fono%402.0.2) (2026-07-15)

## @visulima/ono [2.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Fono%402.0.0...%40visulima%2Fono%402.0.1) (2026-07-15)

## @visulima/ono [2.0.0](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.12...@visulima/ono@2.0.0) (2026-07-03)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* **dependencies:** update hono and isomorphic-dompurify to versions 4.11.3 and 2.35.0 in package.json files ([0169fa9](https://github.com/visulima/visulima/commit/0169fa94d187c5e6a22e2ed48353124953996aee))
* **dependencies:** update hono and related packages to version 4.11.2 and update @hono/swagger-ui to version 0.5.3 ([5d3eed5](https://github.com/visulima/visulima/commit/5d3eed57d30d8216bf91484f35d39678938651fb))
* **error-debugging:** resolve eslint and type-safety issues ([886dbff](https://github.com/visulima/visulima/commit/886dbffe3f744c9493fcc54e781de3fd21eebf78))
* **ono:** 4 bug fixes ([c42baed](https://github.com/visulima/visulima/commit/c42baedb403b69d57ee25f81abf61e01ca8e71ad))
* **ono:** annotate renderJson for isolatedDeclarations ([bf8853f](https://github.com/visulima/visulima/commit/bf8853f1ffe39485fabbe3486eac4af1dc70d5d7))
* **ono:** collapse stringifiedBody to a single toString() call ([1847db9](https://github.com/visulima/visulima/commit/1847db944e78349f932bb6dc51e3247c5a71b01e))
* **ono:** fix runtime detection, request masking, add json renderer ([dcbd84b](https://github.com/visulima/visulima/commit/dcbd84b80a9153e262a645e0f6ffa2b5b0dd60c6))
* **ono:** guard circular request bodies and mask password-shaped body keys ([42a288c](https://github.com/visulima/visulima/commit/42a288cf3c0e2f3f00a02812b4879db95e718fda))
* **ono:** properly fix eslint errors in code ([ca1d1a2](https://github.com/visulima/visulima/commit/ca1d1a2aa4d4db69f2f38d2b85d8df5e32b906fb))
* **ono:** remove remaining eslint suppressions with proper code fixes ([ab20811](https://github.com/visulima/visulima/commit/ab20811c01df07a836303c4b4a478de79d1d338c))
* **ono:** resolve eslint and formatting issues ([3113c1f](https://github.com/visulima/visulima/commit/3113c1fbd668a0f99016f8f590977b033d19aa96))
* **ono:** resolve eslint errors ([4d8e045](https://github.com/visulima/visulima/commit/4d8e0455f2420bef082e3aa3f00e76461e8c17c8))
* **ono:** update package files ([2e8a1dd](https://github.com/visulima/visulima/commit/2e8a1dd987c061f57e9e60c64a40245c499f8c98))
* **ono:** update packem to 2.0.0-alpha.54 ([e3bf220](https://github.com/visulima/visulima/commit/e3bf220c8813bb04a1d5061c62e1897010f5340b))
* **ono:** use min-dark/min-light shiki themes for code highlighting ([793a345](https://github.com/visulima/visulima/commit/793a345bbb9dc6520ce8d37a3488a83b1cbe8ce2))
* **ono:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([2e4ff1a](https://github.com/visulima/visulima/commit/2e4ff1a1ae8f849f9fb4cf26e7b58446bb47c1f1))
* remove deprecated baseUrl and downlevelIteration from tsconfigs ([a708366](https://github.com/visulima/visulima/commit/a708366b5c3bc73cfde480a712ed397bd921fb93))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* update dependencies and improve error handling in error-debugging packages ([b95fea4](https://github.com/visulima/visulima/commit/b95fea4ef0e0a6777b3dd465603b1dd3c40aa4e8))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0
* **@visulima/path:** upgraded to 3.0.0

## @visulima/ono [2.0.0-alpha.38](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.37...@visulima/ono@2.0.0-alpha.38) (2026-06-30)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.35

## @visulima/ono [2.0.0-alpha.37](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.36...@visulima/ono@2.0.0-alpha.37) (2026-06-19)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.34

## @visulima/ono [2.0.0-alpha.36](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.35...@visulima/ono@2.0.0-alpha.36) (2026-06-13)

### Bug Fixes

* **ono:** annotate renderJson for isolatedDeclarations ([bf8853f](https://github.com/visulima/visulima/commit/bf8853f1ffe39485fabbe3486eac4af1dc70d5d7))
* **ono:** fix runtime detection, request masking, add json renderer ([dcbd84b](https://github.com/visulima/visulima/commit/dcbd84b80a9153e262a645e0f6ffa2b5b0dd60c6))
* **ono:** guard circular request bodies and mask password-shaped body keys ([42a288c](https://github.com/visulima/visulima/commit/42a288cf3c0e2f3f00a02812b4879db95e718fda))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.33
* **@visulima/path:** upgraded to 3.0.0-alpha.13

## @visulima/ono [2.0.0-alpha.35](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.34...@visulima/ono@2.0.0-alpha.35) (2026-06-04)

### Bug Fixes

* **ono:** 4 bug fixes ([c42baed](https://github.com/visulima/visulima/commit/c42baedb403b69d57ee25f81abf61e01ca8e71ad))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.32
* **@visulima/path:** upgraded to 3.0.0-alpha.12

## @visulima/ono [2.0.0-alpha.34](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.33...@visulima/ono@2.0.0-alpha.34) (2026-06-02)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.31

## @visulima/ono [2.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.32...@visulima/ono@2.0.0-alpha.33) (2026-05-27)

### Bug Fixes

* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.30
* **@visulima/path:** upgraded to 3.0.0-alpha.11

## @visulima/ono [2.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.31...@visulima/ono@2.0.0-alpha.32) (2026-05-26)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.29

## @visulima/ono [2.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.30...@visulima/ono@2.0.0-alpha.31) (2026-05-26)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.28

## @visulima/ono [2.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.29...@visulima/ono@2.0.0-alpha.30) (2026-05-20)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.27

## @visulima/ono [2.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.28...@visulima/ono@2.0.0-alpha.29) (2026-05-19)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.26

## @visulima/ono [2.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.27...@visulima/ono@2.0.0-alpha.28) (2026-05-16)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.25

## @visulima/ono [2.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.26...@visulima/ono@2.0.0-alpha.27) (2026-05-14)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.24

## @visulima/ono [2.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.25...@visulima/ono@2.0.0-alpha.26) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.23

## @visulima/ono [2.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.24...@visulima/ono@2.0.0-alpha.25) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.22

## @visulima/ono [2.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.23...@visulima/ono@2.0.0-alpha.24) (2026-05-10)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.21

## @visulima/ono [2.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.22...@visulima/ono@2.0.0-alpha.23) (2026-05-10)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.20

## @visulima/ono [2.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.21...@visulima/ono@2.0.0-alpha.22) (2026-05-07)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.19

## @visulima/ono [2.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.20...@visulima/ono@2.0.0-alpha.21) (2026-05-07)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.18

## @visulima/ono [2.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.19...@visulima/ono@2.0.0-alpha.20) (2026-05-06)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.17

## @visulima/ono [2.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.18...@visulima/ono@2.0.0-alpha.19) (2026-05-06)

### Bug Fixes

* **ono:** collapse stringifiedBody to a single toString() call ([1847db9](https://github.com/visulima/visulima/commit/1847db944e78349f932bb6dc51e3247c5a71b01e))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.16

## @visulima/ono [2.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.17...@visulima/ono@2.0.0-alpha.18) (2026-05-04)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.15

## @visulima/ono [2.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.16...@visulima/ono@2.0.0-alpha.17) (2026-04-30)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.14

## @visulima/ono [2.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.15...@visulima/ono@2.0.0-alpha.16) (2026-04-28)

## @visulima/ono [2.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.14...@visulima/ono@2.0.0-alpha.15) (2026-04-22)

### Bug Fixes

* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.13
* **@visulima/path:** upgraded to 3.0.0-alpha.10

## @visulima/ono [2.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.13...@visulima/ono@2.0.0-alpha.14) (2026-04-21)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.12

## @visulima/ono [2.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.12...@visulima/ono@2.0.0-alpha.13) (2026-04-21)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.11

## @visulima/ono [2.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.11...@visulima/ono@2.0.0-alpha.12) (2026-04-21)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.10

## @visulima/ono [2.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.10...@visulima/ono@2.0.0-alpha.11) (2026-04-15)

### Bug Fixes

* **error-debugging:** resolve eslint and type-safety issues ([886dbff](https://github.com/visulima/visulima/commit/886dbffe3f744c9493fcc54e781de3fd21eebf78))
* **ono:** resolve eslint and formatting issues ([3113c1f](https://github.com/visulima/visulima/commit/3113c1fbd668a0f99016f8f590977b033d19aa96))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.9
* **@visulima/path:** upgraded to 3.0.0-alpha.9

## @visulima/ono [2.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.9...@visulima/ono@2.0.0-alpha.10) (2026-04-09)

## @visulima/ono [2.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.8...@visulima/ono@2.0.0-alpha.9) (2026-04-08)

### Bug Fixes

* **ono:** properly fix eslint errors in code ([ca1d1a2](https://github.com/visulima/visulima/commit/ca1d1a2aa4d4db69f2f38d2b85d8df5e32b906fb))
* **ono:** remove remaining eslint suppressions with proper code fixes ([ab20811](https://github.com/visulima/visulima/commit/ab20811c01df07a836303c4b4a478de79d1d338c))
* **ono:** resolve eslint errors ([4d8e045](https://github.com/visulima/visulima/commit/4d8e0455f2420bef082e3aa3f00e76461e8c17c8))
* **ono:** use min-dark/min-light shiki themes for code highlighting ([793a345](https://github.com/visulima/visulima/commit/793a345bbb9dc6520ce8d37a3488a83b1cbe8ce2))
* remove deprecated baseUrl and downlevelIteration from tsconfigs ([a708366](https://github.com/visulima/visulima/commit/a708366b5c3bc73cfde480a712ed397bd921fb93))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.8
* **@visulima/path:** upgraded to 3.0.0-alpha.8

## @visulima/ono [2.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.7...@visulima/ono@2.0.0-alpha.8) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.7
* **@visulima/path:** upgraded to 3.0.0-alpha.7

## @visulima/ono [2.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.6...@visulima/ono@2.0.0-alpha.7) (2026-03-26)

### Bug Fixes

* **ono:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([2e4ff1a](https://github.com/visulima/visulima/commit/2e4ff1a1ae8f849f9fb4cf26e7b58446bb47c1f1))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.6
* **@visulima/path:** upgraded to 3.0.0-alpha.6

## @visulima/ono [2.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.5...@visulima/ono@2.0.0-alpha.6) (2026-03-06)

### Bug Fixes

* **ono:** update packem to 2.0.0-alpha.54 ([e3bf220](https://github.com/visulima/visulima/commit/e3bf220c8813bb04a1d5061c62e1897010f5340b))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.5
* **@visulima/path:** upgraded to 3.0.0-alpha.5

## @visulima/ono [2.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.4...@visulima/ono@2.0.0-alpha.5) (2026-01-17)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.4

## @visulima/ono [2.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.3...@visulima/ono@2.0.0-alpha.4) (2025-12-27)

### Bug Fixes

* **dependencies:** update hono and isomorphic-dompurify to versions 4.11.3 and 2.35.0 in package.json files ([0169fa9](https://github.com/visulima/visulima/commit/0169fa94d187c5e6a22e2ed48353124953996aee))
* **dependencies:** update hono and related packages to version 4.11.2 and update @hono/swagger-ui to version 0.5.3 ([5d3eed5](https://github.com/visulima/visulima/commit/5d3eed57d30d8216bf91484f35d39678938651fb))
* **ono:** update package files ([2e8a1dd](https://github.com/visulima/visulima/commit/2e8a1dd987c061f57e9e60c64a40245c499f8c98))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.3
* **@visulima/path:** upgraded to 3.0.0-alpha.4

## @visulima/ono [2.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.2...@visulima/ono@2.0.0-alpha.3) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.2
* **@visulima/path:** upgraded to 3.0.0-alpha.3

## @visulima/ono [2.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/ono@2.0.0-alpha.1...@visulima/ono@2.0.0-alpha.2) (2025-12-11)

### Bug Fixes

* update dependencies and improve error handling in error-debugging packages ([b95fea4](https://github.com/visulima/visulima/commit/b95fea4ef0e0a6777b3dd465603b1dd3c40aa4e8))

## @visulima/ono [2.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.12...@visulima/ono@2.0.0-alpha.1) (2025-12-07)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.1

## @visulima/ono [1.0.12](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.11...@visulima/ono@1.0.12) (2025-11-13)

### Bug Fixes

* bump packem, to fix minified version of the code ([2a36ceb](https://github.com/visulima/visulima/commit/2a36ceb09251b0ca1178701a26547a871ed717a7))


### Dependencies

* **@visulima/error:** upgraded to 5.0.6
* **@visulima/path:** upgraded to 2.0.5

## @visulima/ono [1.0.11](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.10...@visulima/ono@1.0.11) (2025-11-12)

### Bug Fixes

* update package configurations and TypeScript definitions ([b59aa59](https://github.com/visulima/visulima/commit/b59aa59dac1508216b944f4b917fb4a7ab1f70a4))


### Dependencies

* **@visulima/error:** upgraded to 5.0.5
* **@visulima/path:** upgraded to 2.0.4

## @visulima/ono [1.0.10](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.9...@visulima/ono@1.0.10) (2025-11-07)

### Bug Fixes

* update TypeScript configurations and improve linting across multiple packages ([6f25ec7](https://github.com/visulima/visulima/commit/6f25ec7841da7246f8f9166efc5292a7089d37ee))


### Dependencies

* **@visulima/error:** upgraded to 5.0.4
* **@visulima/path:** upgraded to 2.0.3

## @visulima/ono [1.0.9](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.8...@visulima/ono@1.0.9) (2025-11-05)

### Bug Fixes

* update dependencies across multiple packages ([36a47f2](https://github.com/visulima/visulima/commit/36a47f26d65d25a7b4d8371186710e7d0ab61a2b))
* Upgraded `isomorphic-dompurify` to version `2.31.0` ([f529e7d](https://github.com/visulima/visulima/commit/f529e7de2a5f79f88c792d01e9880990a4170f4a))


### Dependencies

* **@visulima/error:** upgraded to 5.0.3
* **@visulima/path:** upgraded to 2.0.2

## @visulima/ono [1.0.8](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.7...@visulima/ono@1.0.8) (2025-10-22)

### Bug Fixes

* updated isomorphic-dompurify to 2.30.1 ([c5d125d](https://github.com/visulima/visulima/commit/c5d125dc00405b501b7e1b095de1ab387da6cfe3))

## @visulima/ono [1.0.7](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.6...@visulima/ono@1.0.7) (2025-10-21)

### Bug Fixes

* allowed node v25 ([4b3023b](https://github.com/visulima/visulima/commit/4b3023bf2423b85e118af49ade096aec7534653f))


### Dependencies

* **@visulima/error:** upgraded to 5.0.2
* **@visulima/path:** upgraded to 2.0.1

## @visulima/ono [1.0.6](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.5...@visulima/ono@1.0.6) (2025-10-20)

### Bug Fixes

* **deps:** update minor updates ([#455](https://github.com/visulima/visulima/issues/455)) ([cebf7dc](https://github.com/visulima/visulima/commit/cebf7dcdc7f6ca423ad141f90f6c30279f5fa392))
* **deps:** update patch updates ([#452](https://github.com/visulima/visulima/issues/452)) ([4da5cbd](https://github.com/visulima/visulima/commit/4da5cbd411ccd961be7fd6f454aaec841e220b5e))


### Dependencies

* **@visulima/error:** upgraded to 5.0.1

## @visulima/ono [1.0.5](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.4...@visulima/ono@1.0.5) (2025-10-15)

### Bug Fixes

* update @visulima/packem to 2.0.0-alpha.32 across multiple packages for improved compatibility ([27b346e](https://github.com/visulima/visulima/commit/27b346eaa1c0fb0e420d9a9824482028307f4249))
* update dependencies and lock file ([1ad755e](https://github.com/visulima/visulima/commit/1ad755e4a4b68fb194631cf8fe5f9ddb312bc261))
* update dependencies and packem configuration ([d4fbbc2](https://github.com/visulima/visulima/commit/d4fbbc20dc92426437ff1769f5f8364328f5ddbe))


### Dependencies

* **@visulima/error:** upgraded to 5.0.0
* **@visulima/path:** upgraded to 2.0.0

## @visulima/ono [1.0.4](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.3...@visulima/ono@1.0.4) (2025-09-23)


### Dependencies

* **@visulima/error:** upgraded to 4.6.2

## @visulima/ono [1.0.3](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.2...@visulima/ono@1.0.3) (2025-09-19)


### Dependencies

* **@visulima/error:** upgraded to 4.6.1

## @visulima/ono [1.0.2](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.1...@visulima/ono@1.0.2) (2025-09-12)


### Dependencies

* **@visulima/error:** upgraded to 4.6.0

## @visulima/ono [1.0.1](https://github.com/visulima/visulima/compare/@visulima/ono@1.0.0...@visulima/ono@1.0.1) (2025-09-12)

### Bug Fixes

* **ono:** update import statements for createRequestContextPage ([77770b0](https://github.com/visulima/visulima/commit/77770b05d5905856a4b63d688acae19f2de98145))

## @visulima/ono 1.0.0 (2025-09-12)

### Features

* **ono:** initialize flare package with error handling utilities a… ([#515](https://github.com/visulima/visulima/issues/515)) ([9eaf418](https://github.com/visulima/visulima/commit/9eaf41878717a4d34c07f5513a60ca3e09bceda6))
