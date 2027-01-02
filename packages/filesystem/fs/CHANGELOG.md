## @visulima/fs [7.0.7](https://github.com/visulima/visulima/compare/@visulima/fs@7.0.6...@visulima/fs@7.0.7) (2027-01-02)

### Documentation

* add upgrade notes and fix pagination docs ([#1077](https://github.com/visulima/visulima/issues/1077)) ([756b810](https://github.com/visulima/visulima/commit/756b8108b92694369b0e7b5d77b0c79a701c2daa))
* complete the upgrade and pagination notes ([#1078](https://github.com/visulima/visulima/issues/1078)) ([9b9e1e4](https://github.com/visulima/visulima/commit/9b9e1e4758b8020de214ebc8db4938d929bc992e))


### Dependencies

* **@visulima/yaml:** upgraded to 2.0.2

## @visulima/fs [7.0.6](https://github.com/visulima/visulima/compare/@visulima/fs@7.0.5...@visulima/fs@7.0.6) (2026-12-26)

### Bug Fixes

* **fs:** keep the mode of rewritten files ([#1059](https://github.com/visulima/visulima/issues/1059)) ([c04377c](https://github.com/visulima/visulima/commit/c04377c578df2c4d4677581a2156a0c4a1019478))

## @visulima/fs [7.0.5](https://github.com/visulima/visulima/compare/@visulima/fs@7.0.4...@visulima/fs@7.0.5) (2026-12-26)

### Bug Fixes

* **fs:** keep backslashes in POSIX file names ([#1055](https://github.com/visulima/visulima/issues/1055)) ([8e37623](https://github.com/visulima/visulima/commit/8e37623864b957a7192768609e65e581b98cd8ac))

## @visulima/fs [7.0.4](https://github.com/visulima/visulima/compare/@visulima/fs@7.0.3...@visulima/fs@7.0.4) (2026-12-26)

### Miscellaneous Chores

* **deps:** update all dependencies and clear audit findings ([#1042](https://github.com/visulima/visulima/issues/1042)) ([3ae300c](https://github.com/visulima/visulima/commit/3ae300cc200bd8b57a9f4739ec0110347f42daa7))
* drop the CodiumAI header and bump vite to 7.3.8 ([#1041](https://github.com/visulima/visulima/issues/1041)) ([10ec61e](https://github.com/visulima/visulima/commit/10ec61e6b5f2ee5c867d321956dbecf88ef77861))


### Dependencies

* **@visulima/yaml:** upgraded to 2.0.1

## @visulima/fs [7.0.3](https://github.com/visulima/visulima/compare/@visulima/fs@7.0.2...@visulima/fs@7.0.3) (2026-12-09)

### Bug Fixes

* **fs:** keep strip-json-comments regex linear ([#1033](https://github.com/visulima/visulima/issues/1033)) ([dc2c685](https://github.com/visulima/visulima/commit/dc2c685cb8a53835a469551963e6540d6e53981c))

## @visulima/fs [7.0.2](https://github.com/visulima/visulima/compare/@visulima/fs@7.0.1...@visulima/fs@7.0.2) (2026-12-09)

### Bug Fixes

* **fs:** never return a dot-only name from sanitize ([#1029](https://github.com/visulima/visulima/issues/1029)) ([ab8e7a1](https://github.com/visulima/visulima/commit/ab8e7a156614ee71ad43a168a9874517384582f4))

## @visulima/fs [7.0.1](https://github.com/visulima/visulima/compare/@visulima/fs@7.0.0...@visulima/fs@7.0.1) (2026-11-11)

### Bug Fixes

* **deps:** patch node-forge, fast-xml-parser and glob ([63b8070](https://github.com/visulima/visulima/commit/63b8070d7f5eef8b2595e1712565e24d66b5eafc))

### Tests

* **bench:** use vitest 5 test-context bench ([424a875](https://github.com/visulima/visulima/commit/424a87567a935ae96d1b7d5c8af9f16e2b854fdc))


### Dependencies

* **@visulima/error:** upgraded to 6.1.1

## @visulima/fs [7.0.0](https://github.com/visulima/visulima/compare/@visulima/fs@6.1.0...@visulima/fs@7.0.0) (2026-10-15)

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
* **@visulima/yaml:** upgraded to 2.0.0

## @visulima/fs [6.1.0](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.29...@visulima/fs@6.1.0) (2026-10-13)

### Features

* **vis:** release, task, audit and SBOM support for all languages ([#954](https://github.com/visulima/visulima/issues/954)) ([3bbd816](https://github.com/visulima/visulima/commit/3bbd816777b409d841bb6a2501ebc96db9bf0233)), closes [#947](https://github.com/visulima/visulima/issues/947)

## @visulima/fs [6.0.29](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.28...@visulima/fs@6.0.29) (2026-10-07)

### Bug Fixes

* **package:** depend on @visulima/yaml directly ([#932](https://github.com/visulima/visulima/issues/932)) ([852c6d3](https://github.com/visulima/visulima/commit/852c6d3298c59d2895c998c1f4ceb7db0be6bb6f)), closes [#931](https://github.com/visulima/visulima/issues/931)


### Dependencies

* **smol-toml:** ^1.7.1 → ^1.8.1

## @visulima/fs [6.0.28](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.27...@visulima/fs@6.0.28) (2026-10-04)

## @visulima/fs [6.0.27](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.26...@visulima/fs@6.0.27) (2026-10-04)

## @visulima/fs [6.0.26](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.25...@visulima/fs@6.0.26) (2026-10-04)

## @visulima/fs [6.0.25](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.24...@visulima/fs@6.0.25) (2026-10-03)

## @visulima/fs [6.0.24](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.23...@visulima/fs@6.0.24) (2026-10-03)

## @visulima/fs [6.0.23](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.22...@visulima/fs@6.0.23) (2026-10-03)

### Bug Fixes

* unbreak main ci (email lint, fs windows ino) ([#888](https://github.com/visulima/visulima/issues/888)) ([47611c1](https://github.com/visulima/visulima/commit/47611c172537d020d1f5bc55f7ad8777c40dd72e))

## @visulima/fs [6.0.22](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.21...@visulima/fs@6.0.22) (2026-10-03)

## @visulima/fs [6.0.21](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.20...@visulima/fs@6.0.21) (2026-10-02)

## @visulima/fs [6.0.20](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.19...@visulima/fs@6.0.20) (2026-10-01)

## @visulima/fs [6.0.19](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.18...@visulima/fs@6.0.19) (2026-09-30)

## @visulima/fs [6.0.18](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.17...@visulima/fs@6.0.18) (2026-09-29)

## @visulima/fs [6.0.17](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.16...@visulima/fs@6.0.17) (2026-09-28)

## @visulima/fs [6.0.16](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.15...@visulima/fs@6.0.16) (2026-09-27)

## @visulima/fs [6.0.15](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.14...@visulima/fs@6.0.15) (2026-09-26)

## @visulima/fs [6.0.14](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.13...@visulima/fs@6.0.14) (2026-09-25)

## @visulima/fs [6.0.13](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.12...@visulima/fs@6.0.13) (2026-09-24)

## @visulima/fs [6.0.12](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.11...@visulima/fs@6.0.12) (2026-09-23)

## @visulima/fs [6.0.11](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.10...@visulima/fs@6.0.11) (2026-09-22)

## @visulima/fs [6.0.10](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.9...@visulima/fs@6.0.10) (2026-09-21)

## @visulima/fs [6.0.9](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.8...@visulima/fs@6.0.9) (2026-09-21)

### Miscellaneous Chores

* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([4002bfc](https://github.com/visulima/visulima/commit/4002bfcd8d3c748d7008efe208e6aaae7bd18753))

## @visulima/fs [6.0.8](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.7...@visulima/fs@6.0.8) (2026-09-07)

## @visulima/fs [6.0.7](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.6...@visulima/fs@6.0.7) (2026-09-06)

## @visulima/fs [6.0.6](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.5...@visulima/fs@6.0.6) (2026-09-03)

## @visulima/fs [6.0.5](https://github.com/visulima/visulima/compare/@visulima/fs@6.0.4...@visulima/fs@6.0.5) (2026-08-19)

## @visulima/fs [6.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%406.0.3...%40visulima%2Ffs%406.0.4) (2026-08-19)

## @visulima/fs [6.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%406.0.2...%40visulima%2Ffs%406.0.3) (2026-08-19)

## @visulima/fs [6.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%406.0.1...%40visulima%2Ffs%406.0.2) (2026-08-18)

## @visulima/fs [6.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%406.0.0...%40visulima%2Ffs%406.0.1) (2026-08-17)

## @visulima/fs [6.0.0](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.1.0...%40visulima%2Ffs%406.0.0) (2026-08-08)


### Dependencies

* **@visulima/path:** upgraded to 4.0.0
* **@visulima/yaml:** upgraded to 1.0.0

## @visulima/fs [5.1.0](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.11...%40visulima%2Ffs%405.1.0) (2026-08-02)


### Dependencies

* **@visulima/path:** upgraded to 3.1.0
* **@visulima/error:** upgraded to 6.1.0

## @visulima/fs [5.0.11](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.10...%40visulima%2Ffs%405.0.11) (2026-07-27)

## @visulima/fs [5.0.10](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.9...%40visulima%2Ffs%405.0.10) (2026-07-27)

## @visulima/fs [5.0.9](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.8...%40visulima%2Ffs%405.0.9) (2026-07-27)

## @visulima/fs [5.0.8](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.7...%40visulima%2Ffs%405.0.8) (2026-07-27)

## @visulima/fs [5.0.7](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.6...%40visulima%2Ffs%405.0.7) (2026-07-26)

## @visulima/fs [5.0.6](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.5...%40visulima%2Ffs%405.0.6) (2026-07-26)

## @visulima/fs [5.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.4...%40visulima%2Ffs%405.0.5) (2026-07-19)

## @visulima/fs [5.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.3...%40visulima%2Ffs%405.0.4) (2026-07-17)

## @visulima/fs [5.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.2...%40visulima%2Ffs%405.0.3) (2026-07-17)

## @visulima/fs [5.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.1...%40visulima%2Ffs%405.0.2) (2026-07-15)

## @visulima/fs [5.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Ffs%405.0.0...%40visulima%2Ffs%405.0.1) (2026-07-15)

## @visulima/fs [5.0.0](https://github.com/visulima/visulima/compare/@visulima/fs@4.1.0...@visulima/fs@5.0.0) (2026-07-03)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Features

* **fs:** add glob, isGlob, globParent, match helpers ([f0f0a2f](https://github.com/visulima/visulima/commit/f0f0a2f6f834015ba5d9915b8afb4318910225c4)), closes [micromatch/picomatch#150](https://github.com/micromatch/picomatch/issues/150) [#188](https://github.com/visulima/visulima/issues/188) [#143](https://github.com/visulima/visulima/issues/143)
* **fs:** add TOML, JSONC, JSON5, INI support with style preservation ([f07446c](https://github.com/visulima/visulima/commit/f07446c97c0b5c3a2bd05297abc7705379ad336f))
* **fs:** include __bench__ in eslint tsconfig ([90ca264](https://github.com/visulima/visulima/commit/90ca264770479e4bcaa35edaaf62fd48560ec39b))
* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* **filesystem:** resolve eslint issues in fs, path, and find-cache-dir ([59ad5e3](https://github.com/visulima/visulima/commit/59ad5e3051e92365eb8b1fdd73d4f4fd1f4bb547))
* **fs:** 2 bug fixes + 1 perf ([2fde6e6](https://github.com/visulima/visulima/commit/2fde6e6253556e5934775584d88a204bb4c8d445))
* **fs:** disable isolated declarations to unblock Windows CI ([e510ddf](https://github.com/visulima/visulima/commit/e510ddfd18759dff63e33badeffb7623dbe5d570))
* **fs:** drop undefined retry fields from rm options ([c937df3](https://github.com/visulima/visulima/commit/c937df37401f14a4b3a0fc8b26f4a779b3a1e26e))
* **fs:** fix walk symlinks, read/write/remove semantics, add copy ([d3d0070](https://github.com/visulima/visulima/commit/d3d0070a82e50a6fb42ed49fa0179aca2c18ee26))
* **fs:** narrow walk directory type and drop unsupported parseJson generic ([2f709ba](https://github.com/visulima/visulima/commit/2f709ba9aab0ca24d56a9a1bb0d10c35bbd7505a))
* **fs:** normalize file:// URL names via path's toPath in find-up ([124b2ce](https://github.com/visulima/visulima/commit/124b2ced6f165ba161a4a29bf26ffb0e2fc389cf))
* **fs:** prevent walk/walkSync from crashing on symlinks pointing to files ([e6338b0](https://github.com/visulima/visulima/commit/e6338b0c169048240762d22fe14152e370f7e862))
* **fs:** properly fix eslint errors in code ([da36de3](https://github.com/visulima/visulima/commit/da36de37493cdd65aa28505d5fbdd671ce842663))
* **fs:** relax no-unsafe-* rules and remove stale disable comments ([d49d900](https://github.com/visulima/visulima/commit/d49d9002bf0e07b420833531a22490c088384509))
* **fs:** remove remaining eslint suppressions with proper code fixes ([cede286](https://github.com/visulima/visulima/commit/cede2869d5a31a3b2cd020f2050dddbfd742a619))
* **fs:** resolve eslint errors ([817fd4d](https://github.com/visulima/visulima/commit/817fd4d0f5f74debaf222837b94bd1f3a16d66ae))
* **fs:** update package files ([be82cef](https://github.com/visulima/visulima/commit/be82cef29dfcc917ec0c4790649d7a29c90d0644))
* **fs:** update packem to 2.0.0-alpha.54 ([017eb8b](https://github.com/visulima/visulima/commit/017eb8bc3608d01bf78c6cb3732591d6e234cfa3))
* **fs:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([419339e](https://github.com/visulima/visulima/commit/419339ec3b90bb2e4405b5430186e20a577dc997))
* **pail,fs:** bind logger.raw and inline picomatch options ([e8b20d2](https://github.com/visulima/visulima/commit/e8b20d2afdbcadf2f531ac3593dc0b7210684955))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* **vis:** stop Windows test hangs; start fallow dead-code cleanup ([e87ca70](https://github.com/visulima/visulima/commit/e87ca708223560775c2bd9ec7a59e1aa5853b5de))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Performance Improvements

* **fs:** share walk entry accessors, disable keepNames ([7fbae0b](https://github.com/visulima/visulima/commit/7fbae0b27c4b7eafef559446ec0dddcf1044151d))

### Documentation

* **object,redact,colorize,path,fs:** add comprehensive Fumadocs documentation ([19c3840](https://github.com/visulima/visulima/commit/19c384041db855e1c2de41ce2067458b39737565))
* prettier-format agent instructions ([71b6414](https://github.com/visulima/visulima/commit/71b6414528780ac82c4e0bb25b5f4f11faba5549))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* apply safe prettier and eslint formatting ([05120af](https://github.com/visulima/visulima/commit/05120af8c898d18c495575680f01134681e29b65))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* cs fixes ([#659](https://github.com/visulima/visulima/issues/659)) ([61f8912](https://github.com/visulima/visulima/commit/61f891274c1de22a36af256fc981b585b9ec6a6a))
* **filesystem:** remove empty dependency objects from package.json ([76ffc54](https://github.com/visulima/visulima/commit/76ffc545660695dde19130d1c01d9bd1aaf2ca98))
* **filesystem:** update dependencies ([d1a4591](https://github.com/visulima/visulima/commit/d1a45917ba9547a1d7f1b6f62d85ab99bc059dd4))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))
* **fs:** add tsconfig.eslint.json for type-aware linting ([701b2cb](https://github.com/visulima/visulima/commit/701b2cb4801dbefe12db85ff3c772c6a8a975539))
* **fs:** apply formatter and lint fixes ([6bd7a2d](https://github.com/visulima/visulima/commit/6bd7a2d6397e38caf12b2799c5f0cdd6933db64a))
* **fs:** apply formatter and lint fixes ([f59a388](https://github.com/visulima/visulima/commit/f59a38866c232e832de00777486ed4a8f24129a9))
* **fs:** apply pending changes ([91490a8](https://github.com/visulima/visulima/commit/91490a801d4821a97e3a45c44173090f7bc8b97f))
* **fs:** apply pending lint and source updates ([9d1cf79](https://github.com/visulima/visulima/commit/9d1cf793f5ea2baa5efdc55faae0ddb6772678ad))
* **fs:** apply prettier and eslint formatting sweep ([6e442f3](https://github.com/visulima/visulima/commit/6e442f3fe4413d52db2959f92574c4159e0450ce))
* **fs:** apply prettier and eslint quote-style auto-fix ([cc5525e](https://github.com/visulima/visulima/commit/cc5525e0d5fe37f689ca7357cf274b88b604aba0))
* **fs:** apply prettier formatting ([29bc3ed](https://github.com/visulima/visulima/commit/29bc3eda63666c911c8810be20e3b550eaab7377))
* **fs:** apply prettier formatting across src and tests ([03409d7](https://github.com/visulima/visulima/commit/03409d783d96d0ed6358da88a72edea92a8b944b))
* **fs:** bump bench glob and globby to latest majors ([9f9fe58](https://github.com/visulima/visulima/commit/9f9fe58eb491abe7442f9612226f793b861d6865))
* **fs:** enforce curly braces and apply lint fixes ([b77fb0b](https://github.com/visulima/visulima/commit/b77fb0b3915b05fc8e3937b2866a3e23c3e58f5b))
* **fs:** housekeeping cleanup ([95e8643](https://github.com/visulima/visulima/commit/95e8643922856fa21bd7b6830ff0e94e29c1b783))
* **fs:** migrate .prettierrc.cjs to prettier.config.js ([fa37870](https://github.com/visulima/visulima/commit/fa37870179d8dbebe210229a9fd00296efac5f4d))
* **fs:** migrate deps to pnpm catalogs ([02ac1ae](https://github.com/visulima/visulima/commit/02ac1ae0b0b864c43ed6711aef2956a18e8fd528))
* **fs:** update dependencies ([2f21870](https://github.com/visulima/visulima/commit/2f21870e83b4eb55a80e5bbf7144ff0642fbc347))
* **fs:** update dependencies ([5b63f2b](https://github.com/visulima/visulima/commit/5b63f2bd2a83467a54b2247dbf0c41576e31185d))
* **fs:** update dependencies ([05c4ca6](https://github.com/visulima/visulima/commit/05c4ca60f967ff859ed1d76dcdfa1c521227a533))
* **fs:** upgrade packem to 2.0.0-alpha.76 ([3dfa709](https://github.com/visulima/visulima/commit/3dfa709d723dd74576ce7003c63c11858c1e72e3))
* jsr.json update and lock file ([73fce38](https://github.com/visulima/visulima/commit/73fce38c7cb4603f3fffb88609b1b18e2feb4937))
* lock update ([4c82df0](https://github.com/visulima/visulima/commit/4c82df0f7df233b9da14cb6c8543cf15870a9008))
* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **release:** @visulima/fs@5.0.0-alpha.1 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/fs@4.1.0...@visulima/fs@5.0.0-alpha.1) (2025-12-07) ([fe6efd0](https://github.com/visulima/visulima/commit/fe6efd06978b6c9b1c4b4cf88bfb1466196c77e1))
* **release:** @visulima/fs@5.0.0-alpha.10 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.9...@visulima/fs@5.0.0-alpha.10) (2026-04-21) ([0c30975](https://github.com/visulima/visulima/commit/0c30975060164b5844edd3c5982f88dfee398754))
* **release:** @visulima/fs@5.0.0-alpha.11 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.10...@visulima/fs@5.0.0-alpha.11) (2026-04-21) ([ac2b595](https://github.com/visulima/visulima/commit/ac2b595238bc2842cee7e7bcfd50e1953c57e239))
* **release:** @visulima/fs@5.0.0-alpha.12 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.11...@visulima/fs@5.0.0-alpha.12) (2026-04-22) ([7f0eb48](https://github.com/visulima/visulima/commit/7f0eb48df1299a72db3e9368a7f3e2ce175ec1d4))
* **release:** @visulima/fs@5.0.0-alpha.13 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.12...@visulima/fs@5.0.0-alpha.13) (2026-05-04) ([e5cdb76](https://github.com/visulima/visulima/commit/e5cdb76e0cb83cb65ccca86719180dac4f07bd22))
* **release:** @visulima/fs@5.0.0-alpha.14 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.13...@visulima/fs@5.0.0-alpha.14) (2026-05-06) ([24ad220](https://github.com/visulima/visulima/commit/24ad2202f9ddec70837944d1bd41b3dca6d0ed2d))
* **release:** @visulima/fs@5.0.0-alpha.15 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.14...@visulima/fs@5.0.0-alpha.15) (2026-05-06) ([a17462e](https://github.com/visulima/visulima/commit/a17462ecdb6ef746f5028a7f5fb7f14123e8ef8c))
* **release:** @visulima/fs@5.0.0-alpha.16 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.15...@visulima/fs@5.0.0-alpha.16) (2026-05-07) ([e85753d](https://github.com/visulima/visulima/commit/e85753d20e4bdc2bd4f0e56feb2783576f1de386))
* **release:** @visulima/fs@5.0.0-alpha.17 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.16...@visulima/fs@5.0.0-alpha.17) (2026-05-07) ([1c78b3e](https://github.com/visulima/visulima/commit/1c78b3e98e7486fe0c08cf68a921dbfd7f531443))
* **release:** @visulima/fs@5.0.0-alpha.18 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.17...@visulima/fs@5.0.0-alpha.18) (2026-05-10) ([71dcf53](https://github.com/visulima/visulima/commit/71dcf53e292725887ba6a82ce405341e8a0e2f98))
* **release:** @visulima/fs@5.0.0-alpha.19 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.18...@visulima/fs@5.0.0-alpha.19) (2026-05-10) ([976cb1b](https://github.com/visulima/visulima/commit/976cb1b456450c34ec78d098f6486a755d94c1b5))
* **release:** @visulima/fs@5.0.0-alpha.2 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.1...@visulima/fs@5.0.0-alpha.2) (2025-12-11) ([e5a83ea](https://github.com/visulima/visulima/commit/e5a83eafb7f42e18cbbb3cdc8f704eb8da4dcd57))
* **release:** @visulima/fs@5.0.0-alpha.20 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.19...@visulima/fs@5.0.0-alpha.20) (2026-05-11) ([80ddc9c](https://github.com/visulima/visulima/commit/80ddc9c4036be640304de73746d1ea81a4574a2e))
* **release:** @visulima/fs@5.0.0-alpha.21 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.20...@visulima/fs@5.0.0-alpha.21) (2026-05-11) ([5da30a4](https://github.com/visulima/visulima/commit/5da30a48898f258582c2069e6ca641f24346727c))
* **release:** @visulima/fs@5.0.0-alpha.22 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.21...@visulima/fs@5.0.0-alpha.22) (2026-05-14) ([bffff8a](https://github.com/visulima/visulima/commit/bffff8a1da776edebd8acb0329ed565105658718))
* **release:** @visulima/fs@5.0.0-alpha.23 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.22...@visulima/fs@5.0.0-alpha.23) (2026-05-16) ([c94bf94](https://github.com/visulima/visulima/commit/c94bf9436156cbd04d9a4d41697b684ac609f546))
* **release:** @visulima/fs@5.0.0-alpha.24 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.23...@visulima/fs@5.0.0-alpha.24) (2026-05-19) ([d9998bd](https://github.com/visulima/visulima/commit/d9998bdf7f8830807687ec87ec3b04cc02c8eba8))
* **release:** @visulima/fs@5.0.0-alpha.25 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.24...@visulima/fs@5.0.0-alpha.25) (2026-05-20) ([8dde93f](https://github.com/visulima/visulima/commit/8dde93f81fe349867b83db708747204024d1c442))
* **release:** @visulima/fs@5.0.0-alpha.26 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.25...@visulima/fs@5.0.0-alpha.26) (2026-05-26) ([a1168eb](https://github.com/visulima/visulima/commit/a1168eb8bdf471704f9a7e98053b645895370238))
* **release:** @visulima/fs@5.0.0-alpha.27 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.26...@visulima/fs@5.0.0-alpha.27) (2026-05-26) ([ba59301](https://github.com/visulima/visulima/commit/ba5930113b275394093f9dc3853c0d2f60356d73))
* **release:** @visulima/fs@5.0.0-alpha.28 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.27...@visulima/fs@5.0.0-alpha.28) (2026-05-27) ([34b1a06](https://github.com/visulima/visulima/commit/34b1a0608f5c0ea08578ead1d07bc887ae356e4a))
* **release:** @visulima/fs@5.0.0-alpha.29 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.28...@visulima/fs@5.0.0-alpha.29) (2026-06-02) ([069d936](https://github.com/visulima/visulima/commit/069d936ba0aa76c7e2b510cc332a348594351cca))
* **release:** @visulima/fs@5.0.0-alpha.3 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.2...@visulima/fs@5.0.0-alpha.3) (2025-12-27) ([b322cdc](https://github.com/visulima/visulima/commit/b322cdc145c420a67c5d00ba49b7bb09180a9923))
* **release:** @visulima/fs@5.0.0-alpha.30 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.29...@visulima/fs@5.0.0-alpha.30) (2026-06-04) ([3bc7c3e](https://github.com/visulima/visulima/commit/3bc7c3e446e90a26be0ec98a94ccd3a92409af05))
* **release:** @visulima/fs@5.0.0-alpha.31 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.30...@visulima/fs@5.0.0-alpha.31) (2026-06-04) ([0e8ed0f](https://github.com/visulima/visulima/commit/0e8ed0f107b96b447c774fd3015e076a1feb937b))
* **release:** @visulima/fs@5.0.0-alpha.32 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.31...@visulima/fs@5.0.0-alpha.32) (2026-06-13) ([ab53856](https://github.com/visulima/visulima/commit/ab5385645bc1f8423ad7dd0dec208617a41f7b5c))
* **release:** @visulima/fs@5.0.0-alpha.33 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.32...@visulima/fs@5.0.0-alpha.33) (2026-06-30) ([65aeb52](https://github.com/visulima/visulima/commit/65aeb5295a59c3412f2797eedbd5747a38b5a311))
* **release:** @visulima/fs@5.0.0-alpha.4 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.3...@visulima/fs@5.0.0-alpha.4) (2026-03-06) ([19a7e58](https://github.com/visulima/visulima/commit/19a7e58a00529115e259fed33a0b451045cd8b65))
* **release:** @visulima/fs@5.0.0-alpha.5 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.4...@visulima/fs@5.0.0-alpha.5) (2026-03-26) ([efe61b7](https://github.com/visulima/visulima/commit/efe61b773bb3cf9d004d0ffb0bfaf7911f1d7b87))
* **release:** @visulima/fs@5.0.0-alpha.6 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.5...@visulima/fs@5.0.0-alpha.6) (2026-03-26) ([cb69642](https://github.com/visulima/visulima/commit/cb6964245a41de570015d09d5e9c74661b28451e))
* **release:** @visulima/fs@5.0.0-alpha.7 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.6...@visulima/fs@5.0.0-alpha.7) (2026-04-08) ([0764b69](https://github.com/visulima/visulima/commit/0764b69f44008fa475b8c3b40bb04d6ea4cf5369))
* **release:** @visulima/fs@5.0.0-alpha.8 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.7...@visulima/fs@5.0.0-alpha.8) (2026-04-15) ([f4d569c](https://github.com/visulima/visulima/commit/f4d569cc210c064a2092e2a498c0ce0c55921c71))
* **release:** @visulima/fs@5.0.0-alpha.9 [skip ci]\n\n## @visulima/fs [5.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.8...@visulima/fs@5.0.0-alpha.9) (2026-04-21) ([bdbb15d](https://github.com/visulima/visulima/commit/bdbb15d28d5953d88bc395fef04b3fb083612f18))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* update the jsr.json ([864ab7e](https://github.com/visulima/visulima/commit/864ab7e71c4b5ae82f64792d1ae8debfea2c539b))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Code Refactoring

* **fs-bench:** move fixture creation to pretest:bench + idempotent ([767dc11](https://github.com/visulima/visulima/commit/767dc1113ace6da2fe7b814d836c27f683698c91))

### Tests

* **fs:** cover ini-preserve rewrites, sanitize fallbacks, json5 hooks, walk symlinks, and move/remove options ([6e61c3a](https://github.com/visulima/visulima/commit/6e61c3adba9e438e45bcd2a277b7a1db3b6845b7))
* **fs:** expect ENOENT (not EPERM) for readJson on a missing file ([7ccb840](https://github.com/visulima/visulima/commit/7ccb8404b4144cba2ec1ddcede62845fcfe91eb4))
* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))
* repair cerebro, fs, colorize bench CI runs ([03b530e](https://github.com/visulima/visulima/commit/03b530edc678ca6f5c2869ae283f0f3ca6e86c5e))
* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))

### Build System

* **deps:** update fs dependencies ([f30e540](https://github.com/visulima/visulima/commit/f30e5406813b18c48704761ea23d665a019eeab2))
* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))

### Continuous Integration

* disable isolatedDeclarationTransformer ([d5845d8](https://github.com/visulima/visulima/commit/d5845d888012fbe20a020cb2c02ec57269356e56))
* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))
* **fs-bench:** skip fixture postinstall on windows ([906bfd4](https://github.com/visulima/visulima/commit/906bfd417c2c78f8bfcb7467e947d8c250b2723b))
* integrate codspeed for benchmark tracking ([e758f3d](https://github.com/visulima/visulima/commit/e758f3da491cc00d3f8bbf10d7ba3fdf8deb5325))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0
* **@visulima/error:** upgraded to 6.0.0

## @visulima/fs [5.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.32...@visulima/fs@5.0.0-alpha.33) (2026-06-30)

### Bug Fixes

* **vis:** stop Windows test hangs; start fallow dead-code cleanup ([e87ca70](https://github.com/visulima/visulima/commit/e87ca708223560775c2bd9ec7a59e1aa5853b5de))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.35

## @visulima/fs [5.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.31...@visulima/fs@5.0.0-alpha.32) (2026-06-13)

### Bug Fixes

* **fs:** fix walk symlinks, read/write/remove semantics, add copy ([d3d0070](https://github.com/visulima/visulima/commit/d3d0070a82e50a6fb42ed49fa0179aca2c18ee26))

### Miscellaneous Chores

* apply safe prettier and eslint formatting ([05120af](https://github.com/visulima/visulima/commit/05120af8c898d18c495575680f01134681e29b65))
* **fs:** apply prettier formatting across src and tests ([03409d7](https://github.com/visulima/visulima/commit/03409d783d96d0ed6358da88a72edea92a8b944b))

### Tests

* **fs:** expect ENOENT (not EPERM) for readJson on a missing file ([7ccb840](https://github.com/visulima/visulima/commit/7ccb8404b4144cba2ec1ddcede62845fcfe91eb4))

### Build System

* **deps:** update fs dependencies ([f30e540](https://github.com/visulima/visulima/commit/f30e5406813b18c48704761ea23d665a019eeab2))
* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.13
* **@visulima/error:** upgraded to 6.0.0-alpha.33

## @visulima/fs [5.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.30...@visulima/fs@5.0.0-alpha.31) (2026-06-04)

### Performance Improvements

* **fs:** share walk entry accessors, disable keepNames ([7fbae0b](https://github.com/visulima/visulima/commit/7fbae0b27c4b7eafef559446ec0dddcf1044151d))

## @visulima/fs [5.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.29...@visulima/fs@5.0.0-alpha.30) (2026-06-04)

### Bug Fixes

* **fs:** 2 bug fixes + 1 perf ([2fde6e6](https://github.com/visulima/visulima/commit/2fde6e6253556e5934775584d88a204bb4c8d445))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.12
* **@visulima/error:** upgraded to 6.0.0-alpha.32

## @visulima/fs [5.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.28...@visulima/fs@5.0.0-alpha.29) (2026-06-02)

### Bug Fixes

* **fs:** normalize file:// URL names via path's toPath in find-up ([124b2ce](https://github.com/visulima/visulima/commit/124b2ced6f165ba161a4a29bf26ffb0e2fc389cf))

### Miscellaneous Chores

* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* cs fixes ([#659](https://github.com/visulima/visulima/issues/659)) ([61f8912](https://github.com/visulima/visulima/commit/61f891274c1de22a36af256fc981b585b9ec6a6a))

### Tests

* **fs:** cover ini-preserve rewrites, sanitize fallbacks, json5 hooks, walk symlinks, and move/remove options ([6e61c3a](https://github.com/visulima/visulima/commit/6e61c3adba9e438e45bcd2a277b7a1db3b6845b7))
* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.31

## @visulima/fs [5.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.27...@visulima/fs@5.0.0-alpha.28) (2026-05-27)

### Bug Fixes

* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))

### Documentation

* prettier-format agent instructions ([71b6414](https://github.com/visulima/visulima/commit/71b6414528780ac82c4e0bb25b5f4f11faba5549))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.11
* **@visulima/error:** upgraded to 6.0.0-alpha.30

## @visulima/fs [5.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.26...@visulima/fs@5.0.0-alpha.27) (2026-05-26)

### Miscellaneous Chores

* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.29

## @visulima/fs [5.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.25...@visulima/fs@5.0.0-alpha.26) (2026-05-26)

### Bug Fixes

* **pail,fs:** bind logger.raw and inline picomatch options ([e8b20d2](https://github.com/visulima/visulima/commit/e8b20d2afdbcadf2f531ac3593dc0b7210684955))

### Miscellaneous Chores

* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))

### Tests

* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.28

## @visulima/fs [5.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.24...@visulima/fs@5.0.0-alpha.25) (2026-05-20)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.27

## @visulima/fs [5.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.23...@visulima/fs@5.0.0-alpha.24) (2026-05-19)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.26

## @visulima/fs [5.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.22...@visulima/fs@5.0.0-alpha.23) (2026-05-16)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.25

## @visulima/fs [5.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.21...@visulima/fs@5.0.0-alpha.22) (2026-05-14)

### Features

* **fs:** include __bench__ in eslint tsconfig ([90ca264](https://github.com/visulima/visulima/commit/90ca264770479e4bcaa35edaaf62fd48560ec39b))

### Miscellaneous Chores

* **fs:** apply prettier and eslint formatting sweep ([6e442f3](https://github.com/visulima/visulima/commit/6e442f3fe4413d52db2959f92574c4159e0450ce))

### Code Refactoring

* **fs-bench:** move fixture creation to pretest:bench + idempotent ([767dc11](https://github.com/visulima/visulima/commit/767dc1113ace6da2fe7b814d836c27f683698c91))

### Continuous Integration

* **fs-bench:** skip fixture postinstall on windows ([906bfd4](https://github.com/visulima/visulima/commit/906bfd417c2c78f8bfcb7467e947d8c250b2723b))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.24

## @visulima/fs [5.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.20...@visulima/fs@5.0.0-alpha.21) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.23

## @visulima/fs [5.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.19...@visulima/fs@5.0.0-alpha.20) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.22

## @visulima/fs [5.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.18...@visulima/fs@5.0.0-alpha.19) (2026-05-10)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.21

## @visulima/fs [5.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.17...@visulima/fs@5.0.0-alpha.18) (2026-05-10)

### Tests

* repair cerebro, fs, colorize bench CI runs ([03b530e](https://github.com/visulima/visulima/commit/03b530edc678ca6f5c2869ae283f0f3ca6e86c5e))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.20

## @visulima/fs [5.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.16...@visulima/fs@5.0.0-alpha.17) (2026-05-07)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.19

## @visulima/fs [5.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.15...@visulima/fs@5.0.0-alpha.16) (2026-05-07)

### Miscellaneous Chores

* **fs:** bump bench glob and globby to latest majors ([9f9fe58](https://github.com/visulima/visulima/commit/9f9fe58eb491abe7442f9612226f793b861d6865))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.18

## @visulima/fs [5.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.14...@visulima/fs@5.0.0-alpha.15) (2026-05-06)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.17

## @visulima/fs [5.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.13...@visulima/fs@5.0.0-alpha.14) (2026-05-06)

### Miscellaneous Chores

* **fs:** apply prettier and eslint quote-style auto-fix ([cc5525e](https://github.com/visulima/visulima/commit/cc5525e0d5fe37f689ca7357cf274b88b604aba0))
* **fs:** housekeeping cleanup ([95e8643](https://github.com/visulima/visulima/commit/95e8643922856fa21bd7b6830ff0e94e29c1b783))

### Continuous Integration

* integrate codspeed for benchmark tracking ([e758f3d](https://github.com/visulima/visulima/commit/e758f3da491cc00d3f8bbf10d7ba3fdf8deb5325))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.16

## @visulima/fs [5.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.12...@visulima/fs@5.0.0-alpha.13) (2026-05-04)

### Miscellaneous Chores

* **fs:** upgrade packem to 2.0.0-alpha.76 ([3dfa709](https://github.com/visulima/visulima/commit/3dfa709d723dd74576ce7003c63c11858c1e72e3))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.15

## @visulima/fs [5.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.11...@visulima/fs@5.0.0-alpha.12) (2026-04-22)

### Bug Fixes

* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.10
* **@visulima/error:** upgraded to 6.0.0-alpha.13

## @visulima/fs [5.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.10...@visulima/fs@5.0.0-alpha.11) (2026-04-21)

### Miscellaneous Chores

* jsr.json update and lock file ([73fce38](https://github.com/visulima/visulima/commit/73fce38c7cb4603f3fffb88609b1b18e2feb4937))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.12

## @visulima/fs [5.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.9...@visulima/fs@5.0.0-alpha.10) (2026-04-21)

### Miscellaneous Chores

* update the jsr.json ([864ab7e](https://github.com/visulima/visulima/commit/864ab7e71c4b5ae82f64792d1ae8debfea2c539b))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.11

## @visulima/fs [5.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.8...@visulima/fs@5.0.0-alpha.9) (2026-04-21)

### Features

* **fs:** add glob, isGlob, globParent, match helpers ([f0f0a2f](https://github.com/visulima/visulima/commit/f0f0a2f6f834015ba5d9915b8afb4318910225c4)), closes [micromatch/picomatch#150](https://github.com/micromatch/picomatch/issues/150) [#188](https://github.com/visulima/visulima/issues/188) [#143](https://github.com/visulima/visulima/issues/143)
* **fs:** add TOML, JSONC, JSON5, INI support with style preservation ([f07446c](https://github.com/visulima/visulima/commit/f07446c97c0b5c3a2bd05297abc7705379ad336f))

### Bug Fixes

* **fs:** disable isolated declarations to unblock Windows CI ([e510ddf](https://github.com/visulima/visulima/commit/e510ddfd18759dff63e33badeffb7623dbe5d570))
* **fs:** drop undefined retry fields from rm options ([c937df3](https://github.com/visulima/visulima/commit/c937df37401f14a4b3a0fc8b26f4a779b3a1e26e))

### Miscellaneous Chores

* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* **fs:** apply formatter and lint fixes ([6bd7a2d](https://github.com/visulima/visulima/commit/6bd7a2d6397e38caf12b2799c5f0cdd6933db64a))
* **fs:** apply formatter and lint fixes ([f59a388](https://github.com/visulima/visulima/commit/f59a38866c232e832de00777486ed4a8f24129a9))
* **fs:** apply pending changes ([91490a8](https://github.com/visulima/visulima/commit/91490a801d4821a97e3a45c44173090f7bc8b97f))
* **fs:** apply pending lint and source updates ([9d1cf79](https://github.com/visulima/visulima/commit/9d1cf793f5ea2baa5efdc55faae0ddb6772678ad))
* **fs:** enforce curly braces and apply lint fixes ([b77fb0b](https://github.com/visulima/visulima/commit/b77fb0b3915b05fc8e3937b2866a3e23c3e58f5b))
* lock update ([4c82df0](https://github.com/visulima/visulima/commit/4c82df0f7df233b9da14cb6c8543cf15870a9008))

### Continuous Integration

* disable isolatedDeclarationTransformer ([d5845d8](https://github.com/visulima/visulima/commit/d5845d888012fbe20a020cb2c02ec57269356e56))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.10

## @visulima/fs [5.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.7...@visulima/fs@5.0.0-alpha.8) (2026-04-15)

### Bug Fixes

* **filesystem:** resolve eslint issues in fs, path, and find-cache-dir ([59ad5e3](https://github.com/visulima/visulima/commit/59ad5e3051e92365eb8b1fdd73d4f4fd1f4bb547))
* **fs:** narrow walk directory type and drop unsupported parseJson generic ([2f709ba](https://github.com/visulima/visulima/commit/2f709ba9aab0ca24d56a9a1bb0d10c35bbd7505a))
* **fs:** relax no-unsafe-* rules and remove stale disable comments ([d49d900](https://github.com/visulima/visulima/commit/d49d9002bf0e07b420833531a22490c088384509))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.9
* **@visulima/error:** upgraded to 6.0.0-alpha.9

## @visulima/fs [5.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.6...@visulima/fs@5.0.0-alpha.7) (2026-04-08)

### Bug Fixes

* **fs:** prevent walk/walkSync from crashing on symlinks pointing to files ([e6338b0](https://github.com/visulima/visulima/commit/e6338b0c169048240762d22fe14152e370f7e862))
* **fs:** properly fix eslint errors in code ([da36de3](https://github.com/visulima/visulima/commit/da36de37493cdd65aa28505d5fbdd671ce842663))
* **fs:** remove remaining eslint suppressions with proper code fixes ([cede286](https://github.com/visulima/visulima/commit/cede2869d5a31a3b2cd020f2050dddbfd742a619))
* **fs:** resolve eslint errors ([817fd4d](https://github.com/visulima/visulima/commit/817fd4d0f5f74debaf222837b94bd1f3a16d66ae))

### Miscellaneous Chores

* **filesystem:** remove empty dependency objects from package.json ([76ffc54](https://github.com/visulima/visulima/commit/76ffc545660695dde19130d1c01d9bd1aaf2ca98))
* **fs:** add tsconfig.eslint.json for type-aware linting ([701b2cb](https://github.com/visulima/visulima/commit/701b2cb4801dbefe12db85ff3c772c6a8a975539))
* **fs:** apply prettier formatting ([29bc3ed](https://github.com/visulima/visulima/commit/29bc3eda63666c911c8810be20e3b550eaab7377))
* **fs:** migrate .prettierrc.cjs to prettier.config.js ([fa37870](https://github.com/visulima/visulima/commit/fa37870179d8dbebe210229a9fd00296efac5f4d))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.8
* **@visulima/error:** upgraded to 6.0.0-alpha.8

## @visulima/fs [5.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.5...@visulima/fs@5.0.0-alpha.6) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Miscellaneous Chores

* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.7
* **@visulima/error:** upgraded to 6.0.0-alpha.7

## @visulima/fs [5.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.4...@visulima/fs@5.0.0-alpha.5) (2026-03-26)

### Bug Fixes

* **fs:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([419339e](https://github.com/visulima/visulima/commit/419339ec3b90bb2e4405b5430186e20a577dc997))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Miscellaneous Chores

* **fs:** migrate deps to pnpm catalogs ([02ac1ae](https://github.com/visulima/visulima/commit/02ac1ae0b0b864c43ed6711aef2956a18e8fd528))
* **fs:** update dependencies ([2f21870](https://github.com/visulima/visulima/commit/2f21870e83b4eb55a80e5bbf7144ff0642fbc347))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.6
* **@visulima/error:** upgraded to 6.0.0-alpha.6

## @visulima/fs [5.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.3...@visulima/fs@5.0.0-alpha.4) (2026-03-06)

### Bug Fixes

* **fs:** update packem to 2.0.0-alpha.54 ([017eb8b](https://github.com/visulima/visulima/commit/017eb8bc3608d01bf78c6cb3732591d6e234cfa3))

### Documentation

* **object,redact,colorize,path,fs:** add comprehensive Fumadocs documentation ([19c3840](https://github.com/visulima/visulima/commit/19c384041db855e1c2de41ce2067458b39737565))

### Miscellaneous Chores

* **filesystem:** update dependencies ([d1a4591](https://github.com/visulima/visulima/commit/d1a45917ba9547a1d7f1b6f62d85ab99bc059dd4))
* **fs:** update dependencies ([5b63f2b](https://github.com/visulima/visulima/commit/5b63f2bd2a83467a54b2247dbf0c41576e31185d))
* **fs:** update dependencies ([05c4ca6](https://github.com/visulima/visulima/commit/05c4ca60f967ff859ed1d76dcdfa1c521227a533))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.5
* **@visulima/error:** upgraded to 6.0.0-alpha.5

## @visulima/fs [5.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.2...@visulima/fs@5.0.0-alpha.3) (2025-12-27)

### Bug Fixes

* **fs:** update package files ([be82cef](https://github.com/visulima/visulima/commit/be82cef29dfcc917ec0c4790649d7a29c90d0644))

### Miscellaneous Chores

* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.4
* **@visulima/error:** upgraded to 6.0.0-alpha.3

## @visulima/fs [5.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/fs@5.0.0-alpha.1...@visulima/fs@5.0.0-alpha.2) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))


### Dependencies

* **@visulima/path:** upgraded to 3.0.0-alpha.3
* **@visulima/error:** upgraded to 6.0.0-alpha.2

## @visulima/fs [5.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/fs@4.1.0...@visulima/fs@5.0.0-alpha.1) (2025-12-07)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))

### Miscellaneous Chores

* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.1

## @visulima/fs [4.1.0](https://github.com/visulima/visulima/compare/@visulima/fs@4.0.6...@visulima/fs@4.1.0) (2025-11-19)

### Features

* **fs:** Added new `sanitize.ts` utility for string file name sanitization ([78ee034](https://github.com/visulima/visulima/commit/78ee0349fe8b35145cfa6eebe3d72e1907da2990))

### Miscellaneous Chores

* **release:** update dependencies and versions across multiple packages ([39ad777](https://github.com/visulima/visulima/commit/39ad777e15aeb77d1ec4182763ab7473740ccbc4))

## @visulima/fs [4.0.6](https://github.com/visulima/visulima/compare/@visulima/fs@4.0.5...@visulima/fs@4.0.6) (2025-11-13)

### Bug Fixes

* bump packem, to fix minified version of the code ([2a36ceb](https://github.com/visulima/visulima/commit/2a36ceb09251b0ca1178701a26547a871ed717a7))


### Dependencies

* **@visulima/path:** upgraded to 2.0.5
* **@visulima/error:** upgraded to 5.0.6

## @visulima/fs [4.0.5](https://github.com/visulima/visulima/compare/@visulima/fs@4.0.4...@visulima/fs@4.0.5) (2025-11-12)

### Bug Fixes

* **deps:** update type-fest dependency across multiple packages ([93e13be](https://github.com/visulima/visulima/commit/93e13be5248207968a96303710db2a0604d16b9b))
* update package configurations and TypeScript definitions ([b59aa59](https://github.com/visulima/visulima/commit/b59aa59dac1508216b944f4b917fb4a7ab1f70a4))

### Miscellaneous Chores

* Add jsr file to all packages for release ([#565](https://github.com/visulima/visulima/issues/565)) ([ec91652](https://github.com/visulima/visulima/commit/ec91652b4e4112adf14ba152c1239a7703ba425a))
* update license files and clean up TypeScript definitions ([fe668cc](https://github.com/visulima/visulima/commit/fe668cc26de23591d4df54a0954455ebbe31b22d))


### Dependencies

* **@visulima/path:** upgraded to 2.0.4
* **@visulima/error:** upgraded to 5.0.5

## @visulima/fs [4.0.4](https://github.com/visulima/visulima/compare/@visulima/fs@4.0.3...@visulima/fs@4.0.4) (2025-11-07)

### Bug Fixes

* update TypeScript configurations and improve linting across multiple packages ([6f25ec7](https://github.com/visulima/visulima/commit/6f25ec7841da7246f8f9166efc5292a7089d37ee))

### Miscellaneous Chores

* update npm and pnpm configurations for monorepo optimization ([#564](https://github.com/visulima/visulima/issues/564)) ([5512b42](https://github.com/visulima/visulima/commit/5512b42f672c216b6a3c9e39035199a4ebd9a4b8))
* update package.json files and pnpm-lock.yaml ([95d9f5b](https://github.com/visulima/visulima/commit/95d9f5b607105d05a006deadb4379e89f06dfe99))


### Dependencies

* **@visulima/path:** upgraded to 2.0.3
* **@visulima/error:** upgraded to 5.0.4

## @visulima/fs [4.0.3](https://github.com/visulima/visulima/compare/@visulima/fs@4.0.2...@visulima/fs@4.0.3) (2025-11-05)

### Bug Fixes

* update dependencies across multiple packages ([36a47f2](https://github.com/visulima/visulima/commit/36a47f26d65d25a7b4d8371186710e7d0ab61a2b))
* Upgraded `type-fest` to version `5.2.0` ([bd6cd53](https://github.com/visulima/visulima/commit/bd6cd5367ff102a7487372dc1ca7742a41c69ea9))

### Miscellaneous Chores

* update package dependencies and configurations ([7bfe7e7](https://github.com/visulima/visulima/commit/7bfe7e71869580900aab50efb064b4293994ed9a))


### Dependencies

* **@visulima/path:** upgraded to 2.0.2
* **@visulima/error:** upgraded to 5.0.3

## @visulima/fs [4.0.2](https://github.com/visulima/visulima/compare/@visulima/fs@4.0.1...@visulima/fs@4.0.2) (2025-10-21)

### Bug Fixes

* allow node v25 and updated dev deps ([8158cc5](https://github.com/visulima/visulima/commit/8158cc53ec92bd0331e8c6bd0fcbc8ab61b9320f))

### Miscellaneous Chores

* update copyright year in LICENSE.md files ([c46a28d](https://github.com/visulima/visulima/commit/c46a28d2afb4cc7d73a7edde9a271a7156f87eae))
* update license years and add validation rules ([b97811e](https://github.com/visulima/visulima/commit/b97811ed2d253d908c0d86b4579a0a6bc33673a8))


### Dependencies

* **@visulima/path:** upgraded to 2.0.1
* **@visulima/error:** upgraded to 5.0.2

## @visulima/fs [4.0.1](https://github.com/visulima/visulima/compare/@visulima/fs@4.0.0...@visulima/fs@4.0.1) (2025-10-20)

### Bug Fixes

* **deps:** update minor updates ([#455](https://github.com/visulima/visulima/issues/455)) ([cebf7dc](https://github.com/visulima/visulima/commit/cebf7dcdc7f6ca423ad141f90f6c30279f5fa392))
* **deps:** update patch updates ([#452](https://github.com/visulima/visulima/issues/452)) ([4da5cbd](https://github.com/visulima/visulima/commit/4da5cbd411ccd961be7fd6f454aaec841e220b5e))

### Miscellaneous Chores

* **deps:** update package versions and dependencies ([88d8d32](https://github.com/visulima/visulima/commit/88d8d32c4629a7a06c8770369191da2cc81087cc))
* update package dependencies across multiple packages ([17e3f23](https://github.com/visulima/visulima/commit/17e3f2377c8a3f98e2eed2192c5adaf6e32558b5))


### Dependencies

* **@visulima/error:** upgraded to 5.0.1

## @visulima/fs [4.0.0](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.9...@visulima/fs@4.0.0) (2025-10-15)

### ⚠ BREAKING CHANGES

* Adjusted the node engine requirement to support versions 20.19 and above

### Features

* Adjusted the node engine requirement to support versions 20.19 and above ([cd2a95f](https://github.com/visulima/visulima/commit/cd2a95fd5af8c551ed8a26f9e19f647075a6a374))

### Bug Fixes

* update @visulima/packem to 2.0.0-alpha.32 across multiple packages for improved compatibility ([27b346e](https://github.com/visulima/visulima/commit/27b346eaa1c0fb0e420d9a9824482028307f4249))

### Miscellaneous Chores

* update ESLint configuration and improve linting commands ([97bcdbf](https://github.com/visulima/visulima/commit/97bcdbf1430d3a6859a2aacb42403f74c19bde4e))
* update package dependencies across multiple packages for improved compatibility and performance ([9567591](https://github.com/visulima/visulima/commit/9567591c415da3002f3a4fe08f8caf7ce01ca5f7))
* update type-fest dependency and adjust package configurations ([e8a1d89](https://github.com/visulima/visulima/commit/e8a1d8969f5e15f9323b1ca2a4bcff1beb8446fb))


### Dependencies

* **@visulima/path:** upgraded to 2.0.0
* **@visulima/error:** upgraded to 5.0.0

## @visulima/fs [3.1.9](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.8...@visulima/fs@3.1.9) (2025-09-23)

### Miscellaneous Chores

* update package.json and pnpm-lock.yaml to include publint@0.3.12 and adjust build/test commands to exclude shared-utils ([1f7b3c0](https://github.com/visulima/visulima/commit/1f7b3c0381d77edfeec80ea1bf57b3469e929414))


### Dependencies

* **@visulima/error:** upgraded to 4.6.2

## @visulima/fs [3.1.8](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.7...@visulima/fs@3.1.8) (2025-09-19)

### Miscellaneous Chores

* **deps:** update build scripts and remove cross-env dependency ([7510e82](https://github.com/visulima/visulima/commit/7510e826b9235a0013fe61c82a7eb333bc4cbb78))


### Dependencies

* **@visulima/error:** upgraded to 4.6.1

## @visulima/fs [3.1.7](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.6...@visulima/fs@3.1.7) (2025-09-12)

### Miscellaneous Chores

* update dependencies and fix linting issues ([0e802fe](https://github.com/visulima/visulima/commit/0e802fe02bb9ed791659cb5f3c77605ae5b42ec8))


### Dependencies

* **@visulima/error:** upgraded to 4.6.0

## @visulima/fs [3.1.6](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.5...@visulima/fs@3.1.6) (2025-09-07)


### Dependencies

* **@visulima/error:** upgraded to 4.5.0

## @visulima/fs [3.1.5](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.4...@visulima/fs@3.1.5) (2025-06-04)

### Miscellaneous Chores

* **fs:** clear up ([e30b80d](https://github.com/visulima/visulima/commit/e30b80d7fc39b0d8db5bf234dd1840b63c4b8b7d))


### Dependencies

* **@visulima/path:** upgraded to 1.4.0
* **@visulima/error:** upgraded to 4.4.18

## @visulima/fs [3.1.4](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.3...@visulima/fs@3.1.4) (2025-06-03)

### Bug Fixes

* **fs:** enhance file system utilities with detailed documentation updates ([678fb90](https://github.com/visulima/visulima/commit/678fb90a7799ceb78729414054be1ff499cc008b))
* **fs:** enhance file system utilities with new documentation updates ([926a4fe](https://github.com/visulima/visulima/commit/926a4fe993cd82a6e40abbc54a301ba9ed05b227))

### Miscellaneous Chores

* **fs:** formatting utilities with documentation updates ([cc473c2](https://github.com/visulima/visulima/commit/cc473c21e707f7a425742f83137d10934465c6d1))

## @visulima/fs [3.1.3](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.2...@visulima/fs@3.1.3) (2025-05-30)

### Bug Fixes

* **fs:** update dependencies ([3a35af3](https://github.com/visulima/visulima/commit/3a35af359d55461ca158061020508668cc397d55))

### Styles

* cs fixes ([6570d56](https://github.com/visulima/visulima/commit/6570d568a80bd3fd4bfd73c824dc78f7e3a372f8))

### Miscellaneous Chores

* **fs-bench:** update devDependencies ([a7ec775](https://github.com/visulima/visulima/commit/a7ec775fe1a918a7724f3edc9cc8139cd7233b0e))
* **fs:** add benchmarking for file operations and find-up functionality ([d9ab1ee](https://github.com/visulima/visulima/commit/d9ab1eedff8a0ea1960c6c4549bf791c52780d26))
* updated dev dependencies ([2433ed5](https://github.com/visulima/visulima/commit/2433ed5fb662e0303c37edee8ddc21b46c21263f))


### Dependencies

* **@visulima/path:** upgraded to 1.3.6
* **@visulima/error:** upgraded to 4.4.17

## @visulima/fs [3.1.2](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.1...@visulima/fs@3.1.2) (2025-03-07)

### Bug Fixes

* updated @visulima/packem and other dev deps, for better bundling size ([e940581](https://github.com/visulima/visulima/commit/e9405812201594e54dd81d17ddb74177df5f3c24))


### Dependencies

* **@visulima/path:** upgraded to 1.3.5
* **@visulima/error:** upgraded to 4.4.16

## @visulima/fs [3.1.1](https://github.com/visulima/visulima/compare/@visulima/fs@3.1.0...@visulima/fs@3.1.1) (2025-03-03)

### Bug Fixes

* **fs:** update entry methods to use function calls for isFile, isDirectory, and isSymbolicLink to not directly call the stat fn ([8efc158](https://github.com/visulima/visulima/commit/8efc158e8358bd5becfd263879837701b26d16d4))

### Miscellaneous Chores

* updated dev dependencies ([487a976](https://github.com/visulima/visulima/commit/487a976932dc7c39edfc19ffd3968960ff338066))

## @visulima/fs [3.1.0](https://github.com/visulima/visulima/compare/@visulima/fs@3.0.1...@visulima/fs@3.1.0) (2025-01-29)

### Features

* **fs:** adding size helper ([#488](https://github.com/visulima/visulima/issues/488)) ([3276bd7](https://github.com/visulima/visulima/commit/3276bd79b678e39b82d9ba8bc3d56e3af6f65746))

### Code Refactoring

* **fs:** moved some files into different folders ([80733b2](https://github.com/visulima/visulima/commit/80733b29737ec19389947056012cd33c8fefeea4))

## @visulima/fs [3.0.1](https://github.com/visulima/visulima/compare/@visulima/fs@3.0.0...@visulima/fs@3.0.1) (2025-01-25)

### Bug Fixes

* fixed wrong node version range in package.json ([4ae2929](https://github.com/visulima/visulima/commit/4ae292984681c71a770e4d4560432f7b7c5a141a))

### Miscellaneous Chores

* fixed typescript url ([fe65a8c](https://github.com/visulima/visulima/commit/fe65a8c0296ece7ee26474c70d065b06d4d0da89))


### Dependencies

* **@visulima/path:** upgraded to 1.3.4
* **@visulima/error:** upgraded to 4.4.15

## @visulima/fs [3.0.0](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.8...@visulima/fs@3.0.0) (2025-01-25)

### ⚠ BREAKING CHANGES

* **fs:** The yaml dep is not more include out of the box, you need to install it your self, all yaml function can now be found on @visulima/fs/yaml
Signed-off-by: prisis <d.bannert@anolilab.de>

### Features

* **fs:** moved all yaml functions out of the main exports into `/yaml`, to reduce the bundle size ([b3766a0](https://github.com/visulima/visulima/commit/b3766a002bd53ce6ec8ef63e7da22c5e4d03becc))

### Miscellaneous Chores

* updated all dev dependencies ([37fb298](https://github.com/visulima/visulima/commit/37fb298b2af7c63be64252024e54bb3af6ddabec))

## @visulima/fs [2.3.8](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.7...@visulima/fs@2.3.8) (2025-01-22)

### Styles

* cs fixes ([f615a6a](https://github.com/visulima/visulima/commit/f615a6af4c0d4fb9ec054565fe5c93e88df487e9))

### Miscellaneous Chores

* **fs:** changed wrong name in test, moved parameter out of the try ([09c73c8](https://github.com/visulima/visulima/commit/09c73c815df2a1cb9ab3a7c3500c69d347c40368))
* updated all dev dependencies and all dependencies in the app folder ([87f4ccb](https://github.com/visulima/visulima/commit/87f4ccbf9f7900ec5b56f3c1477bc4a0ef571bcf))


### Dependencies

* **@visulima/error:** upgraded to 4.4.14

## @visulima/fs [2.3.7](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.6...@visulima/fs@2.3.7) (2025-01-13)


### Dependencies

* **@visulima/path:** upgraded to 1.3.3
* **@visulima/error:** upgraded to 4.4.13

## @visulima/fs [2.3.6](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.5...@visulima/fs@2.3.6) (2025-01-12)

### Bug Fixes

* **fs:** updated yaml to 2.7.0 and all dev deps ([f836ac3](https://github.com/visulima/visulima/commit/f836ac3fa28c345d56218ab7918f86fe75034804))


### Dependencies

* **@visulima/path:** upgraded to 1.3.2
* **@visulima/error:** upgraded to 4.4.12

## @visulima/fs [2.3.5](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.4...@visulima/fs@2.3.5) (2025-01-08)


### Dependencies

* **@visulima/path:** upgraded to 1.3.1
* **@visulima/error:** upgraded to 4.4.11

## @visulima/fs [2.3.4](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.3...@visulima/fs@2.3.4) (2025-01-08)


### Dependencies

* **@visulima/path:** upgraded to 1.3.0
* **@visulima/error:** upgraded to 4.4.10

## @visulima/fs [2.3.3](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.2...@visulima/fs@2.3.3) (2024-12-31)


### Dependencies

* **@visulima/path:** upgraded to 1.2.0
* **@visulima/error:** upgraded to 4.4.9

## @visulima/fs [2.3.2](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.1...@visulima/fs@2.3.2) (2024-12-27)

### Bug Fixes

* **fs:** added missing yaml to dependencies ([210b995](https://github.com/visulima/visulima/commit/210b99503da7a30ceb3aa01019ae7d3f8bed6807))

### Miscellaneous Chores

* updated dev dependencies ([9de2eab](https://github.com/visulima/visulima/commit/9de2eab91e95c8b9289d12f863a5167218770650))

## @visulima/fs [2.3.1](https://github.com/visulima/visulima/compare/@visulima/fs@2.3.0...@visulima/fs@2.3.1) (2024-12-12)

### Bug Fixes

* allow node v23 ([8ca929a](https://github.com/visulima/visulima/commit/8ca929af311ce8036cbbfde68b6db05381b860a5))
* allowed node 23, updated dev dependencies ([f99d34e](https://github.com/visulima/visulima/commit/f99d34e01f6b13be8586a1b5d37dc8b8df0a5817))
* **fs:** fixed constrain of yaml peer dependency ([ddb7981](https://github.com/visulima/visulima/commit/ddb798129787043e710ce2c0452463e4a8d040c4))
* updated packem to v1.8.2 ([23f869b](https://github.com/visulima/visulima/commit/23f869b4120856cc97e2bffa6d508e2ae30420ea))
* updated packem to v1.9.2 ([47bdc2d](https://github.com/visulima/visulima/commit/47bdc2dfaeca4e7014dbe7772eae2fdf8c8b35bb))

### Styles

* cs fixes ([46d31e0](https://github.com/visulima/visulima/commit/46d31e082e1865262bf380859c14fabd28ff456d))

### Miscellaneous Chores

* updated dev dependencies ([a916944](https://github.com/visulima/visulima/commit/a916944b888bb34c34b0c54328b38d29e4399857))
* updated README.md ([fa3d4aa](https://github.com/visulima/visulima/commit/fa3d4aaef3435488b70e5ee1141559b85dcbb6c4))


### Dependencies

* **@visulima/path:** upgraded to 1.1.2
* **@visulima/error:** upgraded to 4.4.8

## @visulima/fs [2.3.0](https://github.com/visulima/visulima/compare/@visulima/fs@2.2.2...@visulima/fs@2.3.0) (2024-10-25)

### Features

* **fs:** added moveFile, moveFileSync, renameFile, renameFileSync ([#477](https://github.com/visulima/visulima/issues/477)) ([1f2cd29](https://github.com/visulima/visulima/commit/1f2cd29e3c62a9cc661f6f97b1d1cbda8566ea9c))

## @visulima/fs [2.2.2](https://github.com/visulima/visulima/compare/@visulima/fs@2.2.1...@visulima/fs@2.2.2) (2024-10-05)


### Dependencies

* **@visulima/path:** upgraded to 1.1.1
* **@visulima/error:** upgraded to 4.4.7

## @visulima/fs [2.2.1](https://github.com/visulima/visulima/compare/@visulima/fs@2.2.0...@visulima/fs@2.2.1) (2024-10-05)

### Bug Fixes

* **fs:** fixed typing of findUp and findUpSync when a function is used, export new result types ([08c322a](https://github.com/visulima/visulima/commit/08c322a12270b65766cd4cef7c30c3b8dee88475))
* updated dev dependencies, updated packem to v1.0.7, fixed naming of some lint config files ([c071a9c](https://github.com/visulima/visulima/commit/c071a9c8e129014a962ff654a16f302ca18a5c67))


### Dependencies

* **@visulima/path:** upgraded to 1.1.0
* **@visulima/error:** upgraded to 4.4.6

## @visulima/fs [2.2.0](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.18...@visulima/fs@2.2.0) (2024-09-29)

### Features

* **fs:** added allowSymlinks to findUp and findUpSync ([1ef8c03](https://github.com/visulima/visulima/commit/1ef8c039e4e7b054177d25f74b98b56d79f2d27b))

## @visulima/fs [2.1.18](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.17...@visulima/fs@2.1.18) (2024-09-24)

### Bug Fixes

* update packem to v1 ([05f3bc9](https://github.com/visulima/visulima/commit/05f3bc960df10a1602e24f9066e2b0117951a877))
* updated esbuild from v0.23 to v0.24 ([3793010](https://github.com/visulima/visulima/commit/3793010d0d549c0d41f85dea04b8436251be5fe8))

### Miscellaneous Chores

* updated dev dependencies ([05edb67](https://github.com/visulima/visulima/commit/05edb671285b1cc42875223314b24212e6a12588))


### Dependencies

* **@visulima/path:** upgraded to 1.0.9
* **@visulima/error:** upgraded to 4.4.5

## @visulima/fs [2.1.17](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.16...@visulima/fs@2.1.17) (2024-09-11)

### Bug Fixes

* fixed node10 support ([f5e78d9](https://github.com/visulima/visulima/commit/f5e78d9bff8fd603967666598b34f9338a8726b5))

### Miscellaneous Chores

* updated dev dependencies ([28b5ee5](https://github.com/visulima/visulima/commit/28b5ee5c805ca8868536418829cde7ba8c5bb8dd))


### Dependencies

* **@visulima/path:** upgraded to 1.0.8
* **@visulima/error:** upgraded to 4.4.4

## @visulima/fs [2.1.16](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.15...@visulima/fs@2.1.16) (2024-09-07)

### Bug Fixes

* fixed broken chunk splitting from packem ([1aaf277](https://github.com/visulima/visulima/commit/1aaf27779292d637923c5f8a220e18606e78caa2))


### Dependencies

* **@visulima/path:** upgraded to 1.0.7
* **@visulima/error:** upgraded to 4.4.3

## @visulima/fs [2.1.15](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.14...@visulima/fs@2.1.15) (2024-09-07)

### Bug Fixes

* added types support for node10 ([604583f](https://github.com/visulima/visulima/commit/604583fa3c24b950fafad45d17e7a1333040fd76))

### Styles

* cs fixes ([f5c4af7](https://github.com/visulima/visulima/commit/f5c4af7cfa9fc79b6d3fa60c1e48d88bffab5a08))

### Miscellaneous Chores

* update dev dependencies ([0738f98](https://github.com/visulima/visulima/commit/0738f9810478bb215ce4b2571dc8874c4c503089))


### Dependencies

* **@visulima/path:** upgraded to 1.0.6
* **@visulima/error:** upgraded to 4.4.2

## @visulima/fs [2.1.14](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.13...@visulima/fs@2.1.14) (2024-08-30)

### Bug Fixes

* updated license content ([63e34b3](https://github.com/visulima/visulima/commit/63e34b3a173d0b05b4eea97f85d37f08559559dd))

### Miscellaneous Chores

* updated dev dependencies ([45c2a76](https://github.com/visulima/visulima/commit/45c2a76bc974ecb2c6b172c3af03373d4cc6a5ce))


### Dependencies

* **@visulima/path:** upgraded to 1.0.5
* **@visulima/error:** upgraded to 4.4.1

## @visulima/fs [2.1.13](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.12...@visulima/fs@2.1.13) (2024-08-08)

### Miscellaneous Chores

* updated dev dependencies ([da46d8e](https://github.com/visulima/visulima/commit/da46d8ef8a964c086060944172f1bd931b7bde9a))


### Dependencies

* **@visulima/error:** upgraded to 4.4.0

## @visulima/fs [2.1.12](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.11...@visulima/fs@2.1.12) (2024-08-04)


### Dependencies

* **@visulima/path:** upgraded to 1.0.4
* **@visulima/error:** upgraded to 4.3.2

## @visulima/fs [2.1.11](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.10...@visulima/fs@2.1.11) (2024-08-01)

### Bug Fixes

* upgraded @visulima/packem ([dc0cb57](https://github.com/visulima/visulima/commit/dc0cb5701b30f3f81404346c909fd4daf891b894))

### Styles

* cs fixes ([6f727ec](https://github.com/visulima/visulima/commit/6f727ec36437384883ca4b764d920cf03ffe44df))
* cs fixes ([ee5ed6f](https://github.com/visulima/visulima/commit/ee5ed6f31bdabcfacdb0d1abd1eff2cc6207cefc))

### Miscellaneous Chores

* added private true into fixture package.json files ([4a9494c](https://github.com/visulima/visulima/commit/4a9494c642fa98f224505a1d231b5af4e73d6c79))
* updated dev dependencies ([ac67ec1](https://github.com/visulima/visulima/commit/ac67ec1bcba16175d225958e318199f60b10d179))
* updated dev dependencies and sorted the package.json ([9571572](https://github.com/visulima/visulima/commit/95715725a8ed053ca24fd1405a55205c79342ecb))


### Dependencies

* **@visulima/path:** upgraded to 1.0.3
* **@visulima/error:** upgraded to 4.3.1

## @visulima/fs [2.1.10](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.9...@visulima/fs@2.1.10) (2024-07-02)

### Miscellaneous Chores

* changed typescript version back to 5.4.5 ([55d28bb](https://github.com/visulima/visulima/commit/55d28bbdc103718d19f844034b38a0e8e5af798a))


### Dependencies

* **@visulima/error:** upgraded to 4.3.0

## @visulima/fs [2.1.9](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.8...@visulima/fs@2.1.9) (2024-07-02)

### Miscellaneous Chores

* updated dev dependencies ([34df456](https://github.com/visulima/visulima/commit/34df4569f2fc074823a406c44a131c8fbae2b147))


### Dependencies

* **@visulima/error:** upgraded to 4.2.0

## @visulima/fs [2.1.8](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.7...@visulima/fs@2.1.8) (2024-07-01)

### Styles

* cs fixes ([cf19938](https://github.com/visulima/visulima/commit/cf199384f25cd6e97d4041317b35b6a3cc586f88))
* cs fixes found by eslint and prettier ([69ef744](https://github.com/visulima/visulima/commit/69ef7444c0bfbf1c94763623332e06b7fffc0039))


### Dependencies

* **@visulima/error:** upgraded to 4.1.0

## @visulima/fs [2.1.7](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.6...@visulima/fs@2.1.7) (2024-06-17)

### Bug Fixes

* **fs:** changed from tsup to packem ([#426](https://github.com/visulima/visulima/issues/426)) ([e74adad](https://github.com/visulima/visulima/commit/e74adaded8d0f5298fb755afe4536a1ec3f88f1c))

### Miscellaneous Chores

* updated dev dependencies ([c889486](https://github.com/visulima/visulima/commit/c889486f8980741f459b993648c1b6d0815e3d66))

## @visulima/fs [2.1.6](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.5...@visulima/fs@2.1.6) (2024-06-16)


### Dependencies

* **@visulima/error:** upgraded to 4.0.0

## @visulima/fs [2.1.5](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.4...@visulima/fs@2.1.5) (2024-06-11)

### Bug Fixes

* **fs:** updated type-fest to v4.20.0 ([b34f417](https://github.com/visulima/visulima/commit/b34f417537b209f4c411103b6eef0e5a6d9b947d))

### Build System

* fixed found audit error, updated all dev package deps, updated deps in apps and examples ([4c51950](https://github.com/visulima/visulima/commit/4c519500dc5504579d35725572920658999885cb))

## @visulima/fs [2.1.4](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.3...@visulima/fs@2.1.4) (2024-06-06)


### Bug Fixes

* allow node v22 ([890d457](https://github.com/visulima/visulima/commit/890d4570f18428e2463944813c0c638b3f142803))



### Dependencies

* **@visulima/path:** upgraded to 1.0.2
* **@visulima/error:** upgraded to 3.2.11

## @visulima/fs [2.1.3](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.2...@visulima/fs@2.1.3) (2024-06-05)


### Bug Fixes

* **fs:** updated type-fest ([f1ba811](https://github.com/visulima/visulima/commit/f1ba81100ad6eddeeda80066b2fb0f0b57a4cfa5))


### Miscellaneous Chores

* **fs:** added test for dot file ([105c6f3](https://github.com/visulima/visulima/commit/105c6f329312c71d3596b7115c16eb3829d7eac9))



### Dependencies

* **@visulima/error:** upgraded to 3.2.10

## @visulima/fs [2.1.2](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.1...@visulima/fs@2.1.2) (2024-05-24)


### Bug Fixes

* changed pathe to @visulima/path ([#410](https://github.com/visulima/visulima/issues/410)) ([bfe1287](https://github.com/visulima/visulima/commit/bfe1287aff6d28d5dca302fd4d58c1f6234ce0bb))


### Miscellaneous Chores

* changed semantic-release-npm to pnpm ([b6d100a](https://github.com/visulima/visulima/commit/b6d100a2bf3fd026577be48726a37754947f0973))
* fixed wrong named folders to integration, added TEST_PROD_BUILD ([1b826f5](https://github.com/visulima/visulima/commit/1b826f5baf8285847199de9ede8fbdbadf201ad6))



### Dependencies

* **@visulima/path:** upgraded to 1.0.1
* **@visulima/error:** upgraded to 3.2.9

## @visulima/fs [2.1.1](https://github.com/visulima/visulima/compare/@visulima/fs@2.1.0...@visulima/fs@2.1.1) (2024-05-15)



### Dependencies

* **@visulima/error:** upgraded to 3.2.8

## @visulima/fs [2.1.0](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.9...@visulima/fs@2.1.0) (2024-05-06)


### Features

* **fs:** adding ensure symlink ([#350](https://github.com/visulima/visulima/issues/350)) ([3e2fd19](https://github.com/visulima/visulima/commit/3e2fd191c4de13a2a6ebf599cd83926b7f8ad9a6))

## @visulima/fs [2.0.9](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.8...@visulima/fs@2.0.9) (2024-05-03)


### Bug Fixes

* updated type-fest to version ^4.18.1 ([ab96053](https://github.com/visulima/visulima/commit/ab9605355b6d84d1662fa19ef919682c33e68b5b))

## @visulima/fs [2.0.8](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.7...@visulima/fs@2.0.8) (2024-04-27)


### Bug Fixes

* **deps:** updated type-fest dep ([93445aa](https://github.com/visulima/visulima/commit/93445aaa7c8a5431b3ecffe5bfb90a54f635d68d))



### Dependencies

* **@visulima/error:** upgraded to 3.2.7

## @visulima/fs [2.0.7](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.6...@visulima/fs@2.0.7) (2024-04-17)



### Dependencies

* **@visulima/error:** upgraded to 3.2.6

## @visulima/fs [2.0.6](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.5...@visulima/fs@2.0.6) (2024-04-09)



### Dependencies

* **@visulima/error:** upgraded to 3.2.5

## @visulima/fs [2.0.5](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.4...@visulima/fs@2.0.5) (2024-04-05)


### Bug Fixes

* updated type-fest and dev deps ([d7f648d](https://github.com/visulima/visulima/commit/d7f648debdb10eeeb4b8942c45b2e6f6ead560e2))

## @visulima/fs [2.0.4](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.3...@visulima/fs@2.0.4) (2024-04-02)


### Bug Fixes

* **fs:** fixed default behavior of collect ([#387](https://github.com/visulima/visulima/issues/387)) ([172baa9](https://github.com/visulima/visulima/commit/172baa9ebd724c1d145e78f926ec12d068ef73bb))

## @visulima/fs [2.0.3](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.2...@visulima/fs@2.0.3) (2024-03-30)


### Bug Fixes

* updated dev dependencies and type-fest ([1df1a35](https://github.com/visulima/visulima/commit/1df1a353f0bc7968087d5c68e0712c262837535b))



### Dependencies

* **@visulima/error:** upgraded to 3.2.4

## @visulima/fs [2.0.2](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.1...@visulima/fs@2.0.2) (2024-03-27)


### Bug Fixes

* added missing os key to package.json ([4ad1268](https://github.com/visulima/visulima/commit/4ad1268ed12cbdcf60aeb46d4c052ed1696bc150))



### Dependencies

* **@visulima/error:** upgraded to 3.2.3

## @visulima/fs [2.0.1](https://github.com/visulima/visulima/compare/@visulima/fs@2.0.0...@visulima/fs@2.0.1) (2024-03-24)


### Bug Fixes

* changed parse back to node:path ([#371](https://github.com/visulima/visulima/issues/371)) ([675dd0a](https://github.com/visulima/visulima/commit/675dd0a39b6cd3c4559472608b23c55196df12a0))

## @visulima/fs [2.0.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.11.1...@visulima/fs@2.0.0) (2024-03-23)


### ⚠ BREAKING CHANGES

* **fs:** moved node:path to pathe and changed NotFoundError message

Signed-off-by: prisis <d.bannert@anolilab.de>

### Features

* **fs:** moved node:path to pathe, changed NotFoundError message ([0557a18](https://github.com/visulima/visulima/commit/0557a18d97af6061ba9cb1581c420c2bc72965ef))

## @visulima/fs [1.11.1](https://github.com/visulima/visulima/compare/@visulima/fs@1.11.0...@visulima/fs@1.11.1) (2024-03-22)


### Bug Fixes

* **fs:** updated type-fest ([aa84569](https://github.com/visulima/visulima/commit/aa84569aca39f2b3af3508fbae9a56ea2da33b9e))



### Dependencies

* **@visulima/error:** upgraded to 3.2.2

## @visulima/fs [1.11.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.10.0...@visulima/fs@1.11.0) (2024-03-20)


### Features

* **fs:** adding ensure methods ([#355](https://github.com/visulima/visulima/issues/355)) ([0456bc7](https://github.com/visulima/visulima/commit/0456bc7753d8a117e5bab23d74000906ba1d98ba))

## @visulima/fs [1.10.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.9.0...@visulima/fs@1.10.0) (2024-03-19)


### Features

* **fs:** added remove a wrapper around rm and unlink ([#354](https://github.com/visulima/visulima/issues/354)) ([ea30c3e](https://github.com/visulima/visulima/commit/ea30c3e3efd75e2bf07ca81af701543e087aff25))

## @visulima/fs [1.9.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.8.0...@visulima/fs@1.9.0) (2024-03-19)


### Features

* **fs:** added read and write yaml functions ([#351](https://github.com/visulima/visulima/issues/351)) ([365b1ed](https://github.com/visulima/visulima/commit/365b1ed5cbf33c356e4427fb4fd8f2d93ee14733))

## @visulima/fs [1.8.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.7.1...@visulima/fs@1.8.0) (2024-03-17)


### Features

* **fs:** added eol, emptyDir and emptyDirSync ([#348](https://github.com/visulima/visulima/issues/348)) ([8084200](https://github.com/visulima/visulima/commit/8084200779f671403b9585c3b6fec985641c1cf6))

## @visulima/fs [1.7.1](https://github.com/visulima/visulima/compare/@visulima/fs@1.7.0...@visulima/fs@1.7.1) (2024-03-16)



### Dependencies

* **@visulima/error:** upgraded to 3.2.1

## @visulima/fs [1.7.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.6.0...@visulima/fs@1.7.0) (2024-03-16)


### Features

* **package:** added cjs and esm export ([#335](https://github.com/visulima/visulima/issues/335)) ([62b873a](https://github.com/visulima/visulima/commit/62b873a76d2a5356e7596d3a7e299d8e51eb2fcd))

## @visulima/fs [1.6.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.5.0...@visulima/fs@1.6.0) (2024-03-14)


### Features

* **fs:** added matcher and FIND_UP_STOP to findup ([#344](https://github.com/visulima/visulima/issues/344)) ([34a5844](https://github.com/visulima/visulima/commit/34a584450416b8e99b70b920357cbde57e2c6b5b))


### Bug Fixes

* **fs:** added missing constants exports ([51915b2](https://github.com/visulima/visulima/commit/51915b257fa416c7fbcca24f16eb98132273cf4c))

## @visulima/fs [1.5.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.4.0...@visulima/fs@1.5.0) (2024-03-14)


### Features

* **fs:** added findUp array support, based on the other the file will be found ([#343](https://github.com/visulima/visulima/issues/343)) ([4816318](https://github.com/visulima/visulima/commit/4816318770049c4d9a9cfa27c251449ce3077e8f))
* **fs:** added new toPath util ([d65cf3e](https://github.com/visulima/visulima/commit/d65cf3e2f53a4d81f927740050741d59bcccfc9f))


### Bug Fixes

* **fs:** fixed wrong return type on findUp ([f3c96de](https://github.com/visulima/visulima/commit/f3c96def18cd8e70093bdd943c2e2f396436dda4))

## @visulima/fs [1.4.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.3.1...@visulima/fs@1.4.0) (2024-03-11)


### Features

* **fs:** added new stringify option to write json ([5549b80](https://github.com/visulima/visulima/commit/5549b80386aa8ea5f47997dea50dc05209245008))

## @visulima/fs [1.3.1](https://github.com/visulima/visulima/compare/@visulima/fs@1.3.0...@visulima/fs@1.3.1) (2024-03-11)


### Bug Fixes

* **fs:** exported the find-up options as type ([f8b2321](https://github.com/visulima/visulima/commit/f8b2321cead794003f5100d2aa8b30b31d42cc64))

## @visulima/fs [1.3.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.2.1...@visulima/fs@1.3.0) (2024-03-11)


### Features

* **fs:** add read and write for file and json ([#341](https://github.com/visulima/visulima/issues/341)) ([a2e16d8](https://github.com/visulima/visulima/commit/a2e16d88ea6b14cef1b55ff7ee5d6a9e4afe262f))

## @visulima/fs [1.2.1](https://github.com/visulima/visulima/compare/@visulima/fs@1.2.0...@visulima/fs@1.2.1) (2024-03-09)


### Bug Fixes

* added missing type module to the package.json ([510c5b7](https://github.com/visulima/visulima/commit/510c5b7e9cdca2b6de104d0b6b0f5ad2fbf50956))

## @visulima/fs [1.2.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.1.0...@visulima/fs@1.2.0) (2024-03-09)


### Features

* added readFile and readFileSync ([#340](https://github.com/visulima/visulima/issues/340)) ([47dd800](https://github.com/visulima/visulima/commit/47dd800cbadc8d353e9546487fa4c288d3f8be79))

## @visulima/fs [1.1.0](https://github.com/visulima/visulima/compare/@visulima/fs@1.0.0...@visulima/fs@1.1.0) (2024-03-09)


### Features

* **fs:** added isAccessibleSync and isAccessible ([#339](https://github.com/visulima/visulima/issues/339)) ([552eaec](https://github.com/visulima/visulima/commit/552eaec4a1b36db08a6386c562fa6a3bf248c40d))

## @visulima/fs 1.0.0 (2024-03-09)


### Features

* **fs:** added collect-sync ([ed76052](https://github.com/visulima/visulima/commit/ed760529d190a177c64c4028c572160da62c9a0f))
* migrating readdir to fs package ([664d567](https://github.com/visulima/visulima/commit/664d5670ac84811963a830b594968f19bf81809a))
* renamed readdir to fs ([29b0564](https://github.com/visulima/visulima/commit/29b0564913cd136cd126a1e3a6d9461a85158930))


### Bug Fixes

* **fs:** fixed test and lint errors ([01e5f92](https://github.com/visulima/visulima/commit/01e5f921fd2a8700f40464bdc77b0a9ea00ab613))
