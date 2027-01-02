## @visulima/storage [3.4.1](https://github.com/visulima/visulima/compare/@visulima/storage@3.4.0...@visulima/storage@3.4.1) (2027-01-02)

### Bug Fixes

* limit yaml aliases, TUS parts, style time ([#1101](https://github.com/visulima/visulima/issues/1101)) ([99abbb2](https://github.com/visulima/visulima/commit/99abbb26bb45ddc004772f2b1d43c874ac07b81a))

### Continuous Integration

* repair the lockfile, the audit and slow tests ([#1099](https://github.com/visulima/visulima/issues/1099)) ([8adce47](https://github.com/visulima/visulima/commit/8adce47967bb73199f6bf119106a5411916ec79b))


### Dependencies

* **@visulima/fs:** upgraded to 7.0.7

## @visulima/storage [3.4.0](https://github.com/visulima/visulima/compare/@visulima/storage@3.3.1...@visulima/storage@3.4.0) (2026-12-27)

### Features

* **storage:** add a limit for transformed images ([#1071](https://github.com/visulima/visulima/issues/1071)) ([b03ec83](https://github.com/visulima/visulima/commit/b03ec839dee3578f1ac327ea6ad6ef8ab56969d1))

### Bug Fixes

* **storage:** copy and move chunked uploads ([#1075](https://github.com/visulima/visulima/issues/1075)) ([c51f897](https://github.com/visulima/visulima/commit/c51f89780f02979d30d4e7e2a1d61e95a30b8bfd))
* **storage:** wait for a lock file Windows deletes ([#1076](https://github.com/visulima/visulima/issues/1076)) ([9210f23](https://github.com/visulima/visulima/commit/9210f23517b6d63a0271ec98825335c355c2081a))

## @visulima/storage [3.3.1](https://github.com/visulima/visulima/compare/@visulima/storage@3.3.0...@visulima/storage@3.3.1) (2026-12-27)

### Bug Fixes

* **storage:** limit work and details per request ([#1072](https://github.com/visulima/visulima/issues/1072)) ([50c15be](https://github.com/visulima/visulima/commit/50c15be482ea025ea476380bd9993f726e35c0c1))

## @visulima/storage [3.3.0](https://github.com/visulima/visulima/compare/@visulima/storage@3.2.4...@visulima/storage@3.3.0) (2026-12-26)

### Features

* **storage:** let served files run scripts on request ([#1068](https://github.com/visulima/visulima/issues/1068)) ([2629062](https://github.com/visulima/visulima/commit/262906202d6d1238c2a871d1cd8fbed97a46aa4c))

## @visulima/storage [3.2.4](https://github.com/visulima/visulima/compare/@visulima/storage@3.2.3...@visulima/storage@3.2.4) (2026-12-26)


### Dependencies

* **@visulima/pagination:** upgraded to 7.0.3

## @visulima/storage [3.2.3](https://github.com/visulima/visulima/compare/@visulima/storage@3.2.2...@visulima/storage@3.2.3) (2026-12-26)

### Bug Fixes

* **storage:** keep files on copy and move ([#1064](https://github.com/visulima/visulima/issues/1064)) ([522954c](https://github.com/visulima/visulima/commit/522954c6f1889152d6d1a7a0349237aa0ed6cfb7))

## @visulima/storage [3.2.2](https://github.com/visulima/visulima/compare/@visulima/storage@3.2.1...@visulima/storage@3.2.2) (2026-12-26)

### Bug Fixes

* **storage:** keep keys in their folder ([#1063](https://github.com/visulima/visulima/issues/1063)) ([b2ae6b1](https://github.com/visulima/visulima/commit/b2ae6b1647038b0cf26d7502566fee22bc96c619))

## @visulima/storage [3.2.1](https://github.com/visulima/visulima/compare/@visulima/storage@3.2.0...@visulima/storage@3.2.1) (2026-12-26)

### Bug Fixes

* **storage:** reserve the names of metadata files ([#1050](https://github.com/visulima/visulima/issues/1050)) ([69de310](https://github.com/visulima/visulima/commit/69de3102af1e73689d978e585a454cb57a08b9fa))


### Dependencies

* **@visulima/fs:** upgraded to 7.0.4

## @visulima/storage [3.2.0](https://github.com/visulima/visulima/compare/@visulima/storage@3.1.1...@visulima/storage@3.2.0) (2026-12-23)

### Features

* **storage:** add fast-s3 provider ([#1043](https://github.com/visulima/visulima/issues/1043)) ([8c7ab11](https://github.com/visulima/visulima/commit/8c7ab119354b1efcafef3fe1110ddf38a2671ac6))

## @visulima/storage [3.1.1](https://github.com/visulima/visulima/compare/@visulima/storage@3.1.0...@visulima/storage@3.1.1) (2026-12-22)

### Miscellaneous Chores

* **deps:** update all dependencies and clear audit findings ([#1042](https://github.com/visulima/visulima/issues/1042)) ([3ae300c](https://github.com/visulima/visulima/commit/3ae300cc200bd8b57a9f4739ec0110347f42daa7))


### Dependencies

* **@remix-run/multipart-parser:** 1.1.1 → 1.1.3
* **file-type:** 22.1.1 → 22.4.0
* **lru-cache:** 11.5.3 → 11.6.3
* **openapi-types:** ^12.1.3 → ^13.1.1

## @visulima/storage [3.1.0](https://github.com/visulima/visulima/compare/@visulima/storage@3.0.1...@visulima/storage@3.1.0) (2026-12-08)

### Features

* **storage:** let FtpStorage allow a separate transfer host ([96d3072](https://github.com/visulima/visulima/commit/96d3072697f0820d24ac0f89e51870131dec2e55))

### Miscellaneous Chores

* **deps:** fold in the open renovate security bumps ([5ea4d15](https://github.com/visulima/visulima/commit/5ea4d1536847236c7b5221ff386ab713da9f28a0)), closes [994-#1002](https://github.com/visulima/994-/issues/1002)
* **deps:** tighten the basic-ftp peer and audit notes ([63717eb](https://github.com/visulima/visulima/commit/63717eb9762670f2fc77ac5cd9d0a35a58cf2a5e))

## @visulima/storage [3.0.1](https://github.com/visulima/visulima/compare/@visulima/storage@3.0.0...@visulima/storage@3.0.1) (2026-11-11)

### Miscellaneous Chores

* improve npm search metadata ([#979](https://github.com/visulima/visulima/issues/979)) ([3f4ed10](https://github.com/visulima/visulima/commit/3f4ed1087286a57b5abbccbb481e352e8a9d4f58))


### Dependencies

* **@visulima/fs:** upgraded to 7.0.1
* **@remix-run/multipart-parser:** 1.0.0 → 1.1.1
* **mime:** ^4.1.0 → ^4.1.2
* **nanoid:** 6.0.1 → 6.0.2

## @visulima/storage [3.0.0](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.39...@visulima/storage@3.0.0) (2026-10-15)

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

* **@visulima/fs:** upgraded to 7.0.0
* **@visulima/path:** upgraded to 5.0.0

## @visulima/storage [2.0.39](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.38...@visulima/storage@2.0.39) (2026-10-13)

### Bug Fixes

* **storage:** drop unneeded auth cast in google drive client ([#958](https://github.com/visulima/visulima/issues/958)) ([28c79e2](https://github.com/visulima/visulima/commit/28c79e2a3f78651fa71408ecced32d8e53efe615))


### Dependencies

* **@visulima/fs:** upgraded to 6.1.0

## @visulima/storage [2.0.38](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.37...@visulima/storage@2.0.38) (2026-10-12)

### Bug Fixes

* **storage:** retry metafile delete while windows holds it open ([#946](https://github.com/visulima/visulima/issues/946)) ([04ed038](https://github.com/visulima/visulima/commit/04ed0380265ac9b32e0cf5fb385cbc89567f11bc))

## @visulima/storage [2.0.37](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.36...@visulima/storage@2.0.37) (2026-10-09)

### Bug Fixes

* **storage:** drain bodies abandoned by failed writes and web adapters ([#944](https://github.com/visulima/visulima/issues/944)) ([273cda1](https://github.com/visulima/visulima/commit/273cda1b185634534c255bcd5d94d14024737bb7))

## @visulima/storage [2.0.36](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.35...@visulima/storage@2.0.36) (2026-10-09)

### Bug Fixes

* **storage:** drain abandoned tus and multipart bodies before the 413 ([#943](https://github.com/visulima/visulima/issues/943)) ([6c37576](https://github.com/visulima/visulima/commit/6c37576916dfe8e5824864825991cb195e0d2d15))

## @visulima/storage [2.0.35](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.34...@visulima/storage@2.0.35) (2026-10-09)

### Bug Fixes

* **storage:** drain an oversized body before closing so clients read the 413 ([#942](https://github.com/visulima/visulima/issues/942)) ([1f32696](https://github.com/visulima/visulima/commit/1f3269648c7a13311e14af284cd81090d9ca9203))

## @visulima/storage [2.0.34](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.33...@visulima/storage@2.0.34) (2026-10-07)

### Bug Fixes

* **package:** depend on @visulima/yaml directly ([#932](https://github.com/visulima/visulima/issues/932)) ([852c6d3](https://github.com/visulima/visulima/commit/852c6d3298c59d2895c998c1f4ceb7db0be6bb6f)), closes [#931](https://github.com/visulima/visulima/issues/931)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.29

## @visulima/storage [2.0.33](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.32...@visulima/storage@2.0.33) (2026-10-05)

### Bug Fixes

* **storage:** accept empty files on every protocol and adapter ([#925](https://github.com/visulima/visulima/issues/925)) ([cff34cf](https://github.com/visulima/visulima/commit/cff34cf82bad2afc8d1664b91fc7a166f3f50cab))

## @visulima/storage [2.0.32](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.31...@visulima/storage@2.0.32) (2026-10-05)

### Bug Fixes

* **storage:** merge chunk ranges, narrow method overrides, export parseTusMetadata ([#923](https://github.com/visulima/visulima/issues/923)) ([f1c5d75](https://github.com/visulima/visulima/commit/f1c5d75840b692d1b5eeec7e8073616b35389785))

## @visulima/storage [2.0.31](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.30...@visulima/storage@2.0.31) (2026-10-05)

### Bug Fixes

* **storage:** security fixes ([#918](https://github.com/visulima/visulima/issues/918), [#919](https://github.com/visulima/visulima/issues/919), [#921](https://github.com/visulima/visulima/issues/921)) and storage bug hunt ([#920](https://github.com/visulima/visulima/issues/920)) ([2d86ad0](https://github.com/visulima/visulima/commit/2d86ad09a4367355557ccbeb5520d200b91a6cb1))


### Dependencies

* **@remix-run/multipart-parser:** 0.16.3 → 1.0.0
* **file-type:** 22.0.1 → 22.1.1
* **lru-cache:** 11.5.2 → 11.5.3
* **type-is:** ^2.1.0 → ^3.0.0

## @visulima/storage [2.0.30](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.29...@visulima/storage@2.0.30) (2026-10-04)

### Bug Fixes

* **storage:** S3 chunked REST completion, ListParts paging, HEAD after completion ([#915](https://github.com/visulima/visulima/issues/915), [#916](https://github.com/visulima/visulima/issues/916)) ([#917](https://github.com/visulima/visulima/issues/917)) ([85bdd14](https://github.com/visulima/visulima/commit/85bdd142b6790f72a3b61e228b35f3d6d5d85ce7))
* **storage:** stop re-sending the completing chunk on resume ([#913](https://github.com/visulima/visulima/issues/913)) ([#914](https://github.com/visulima/visulima/issues/914)) ([d477200](https://github.com/visulima/visulima/commit/d47720029253c47a6e0cf7da188a3f077d128e28))

## @visulima/storage [2.0.29](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.28...@visulima/storage@2.0.29) (2026-10-04)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.28

## @visulima/storage [2.0.28](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.27...@visulima/storage@2.0.28) (2026-10-04)

### Bug Fixes

* **storage:** chunked uploads over S3 and dropped clients ([#907](https://github.com/visulima/visulima/issues/907)-[#910](https://github.com/visulima/visulima/issues/910)) ([#911](https://github.com/visulima/visulima/issues/911)) ([e97f5fd](https://github.com/visulima/visulima/commit/e97f5fda30447dc880ecbd23074b4141ff3e1f34)), closes [#908](https://github.com/visulima/visulima/issues/908) [#909](https://github.com/visulima/visulima/issues/909) [#908](https://github.com/visulima/visulima/issues/908) [#909](https://github.com/visulima/visulima/issues/909) [#909](https://github.com/visulima/visulima/issues/909)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.27

## @visulima/storage [2.0.27](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.26...@visulima/storage@2.0.27) (2026-10-04)

### Bug Fixes

* **storage:** lazy s3 readiness and concurrent chunked patch progress ([#905](https://github.com/visulima/visulima/issues/905), [#902](https://github.com/visulima/visulima/issues/902)) ([#906](https://github.com/visulima/visulima/issues/906)) ([42ab722](https://github.com/visulima/visulima/commit/42ab7223481aabf795dd564553e2bfe885793271))


### Dependencies

* **@visulima/fs:** upgraded to 6.0.26

## @visulima/storage [2.0.26](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.25...@visulima/storage@2.0.26) (2026-10-03)

### Bug Fixes

* **storage:** tus 1.0 compliance for server and client ([#899](https://github.com/visulima/visulima/issues/899), [#900](https://github.com/visulima/visulima/issues/900)) ([#901](https://github.com/visulima/visulima/issues/901)) ([5b4aae6](https://github.com/visulima/visulima/commit/5b4aae6403024d294e69ea4864971eb5d72787f3))


### Dependencies

* **@visulima/fs:** upgraded to 6.0.25

## @visulima/storage [2.0.25](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.24...@visulima/storage@2.0.25) (2026-10-03)

### Bug Fixes

* **storage:** chunked REST data integrity and client result parsing ([#896](https://github.com/visulima/visulima/issues/896)) ([625b240](https://github.com/visulima/visulima/commit/625b24069b1432c4cc398529af1ee6e963c7c4c9))


### Dependencies

* **@visulima/fs:** upgraded to 6.0.24

## @visulima/storage [2.0.24](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.23...@visulima/storage@2.0.24) (2026-10-03)

### Bug Fixes

* **deps:** patch transitive audit advisories ([#886](https://github.com/visulima/visulima/issues/886)) ([dca4293](https://github.com/visulima/visulima/commit/dca4293ca14bf7bfe6681b839bcd5b4f62aad86a))
* **storage:** chunked REST uploads and GET in fetch handlers ([#885](https://github.com/visulima/visulima/issues/885)) ([1a6f77d](https://github.com/visulima/visulima/commit/1a6f77da602d0395c8f6965a104d54dffdf171c2))


### Dependencies

* **@visulima/pagination:** upgraded to 7.0.2
* **@visulima/fs:** upgraded to 6.0.23

## @visulima/storage [2.0.23](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.22...@visulima/storage@2.0.23) (2026-10-03)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.22

## @visulima/storage [2.0.22](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.21...@visulima/storage@2.0.22) (2026-10-02)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.21

## @visulima/storage [2.0.21](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.20...@visulima/storage@2.0.21) (2026-10-01)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.20

## @visulima/storage [2.0.20](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.19...@visulima/storage@2.0.20) (2026-09-30)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.19

## @visulima/storage [2.0.19](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.18...@visulima/storage@2.0.19) (2026-09-29)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.18

## @visulima/storage [2.0.18](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.17...@visulima/storage@2.0.18) (2026-09-28)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.17

## @visulima/storage [2.0.17](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.16...@visulima/storage@2.0.17) (2026-09-27)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.16

## @visulima/storage [2.0.16](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.15...@visulima/storage@2.0.16) (2026-09-26)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.15

## @visulima/storage [2.0.15](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.14...@visulima/storage@2.0.15) (2026-09-25)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.14

## @visulima/storage [2.0.14](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.13...@visulima/storage@2.0.14) (2026-09-24)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.13

## @visulima/storage [2.0.13](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.12...@visulima/storage@2.0.13) (2026-09-23)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.12

## @visulima/storage [2.0.12](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.11...@visulima/storage@2.0.12) (2026-09-22)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.11

## @visulima/storage [2.0.11](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.10...@visulima/storage@2.0.11) (2026-09-21)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.10

## @visulima/storage [2.0.10](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.9...@visulima/storage@2.0.10) (2026-09-21)

### Miscellaneous Chores

* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([4002bfc](https://github.com/visulima/visulima/commit/4002bfcd8d3c748d7008efe208e6aaae7bd18753))


### Dependencies

* **@visulima/fs:** upgraded to 6.0.9

## @visulima/storage [2.0.9](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.8...@visulima/storage@2.0.9) (2026-09-07)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.8

## @visulima/storage [2.0.8](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.7...@visulima/storage@2.0.8) (2026-09-06)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.7

## @visulima/storage [2.0.7](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.6...@visulima/storage@2.0.7) (2026-09-03)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.6

## @visulima/storage [2.0.6](https://github.com/visulima/visulima/compare/@visulima/storage@2.0.5...@visulima/storage@2.0.6) (2026-08-19)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.5

## @visulima/storage [2.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%402.0.4...%40visulima%2Fstorage%402.0.5) (2026-08-19)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.4

## @visulima/storage [2.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%402.0.3...%40visulima%2Fstorage%402.0.4) (2026-08-19)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.3

## @visulima/storage [2.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%402.0.2...%40visulima%2Fstorage%402.0.3) (2026-08-18)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.2

## @visulima/storage [2.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%402.0.1...%40visulima%2Fstorage%402.0.2) (2026-08-17)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.1

## @visulima/storage [2.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%402.0.0...%40visulima%2Fstorage%402.0.1) (2026-08-17)


### Dependencies

* **@visulima/pagination:** upgraded to 7.0.1

## @visulima/storage [2.0.0](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.11...%40visulima%2Fstorage%402.0.0) (2026-08-08)


### Dependencies

* **@visulima/pagination:** upgraded to 7.0.0
* **@visulima/fs:** upgraded to 6.0.0
* **@visulima/humanizer:** upgraded to 4.0.0
* **@visulima/path:** upgraded to 4.0.0

## @visulima/storage [1.0.11](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.10...%40visulima%2Fstorage%401.0.11) (2026-08-02)


### Dependencies

* **@visulima/pagination:** upgraded to 6.0.0
* **@visulima/fs:** upgraded to 5.1.0
* **@visulima/humanizer:** upgraded to 3.1.0
* **@visulima/path:** upgraded to 3.1.0

## @visulima/storage [1.0.10](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.9...%40visulima%2Fstorage%401.0.10) (2026-07-27)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.11

## @visulima/storage [1.0.9](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.8...%40visulima%2Fstorage%401.0.9) (2026-07-27)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.10

## @visulima/storage [1.0.8](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.7...%40visulima%2Fstorage%401.0.8) (2026-07-27)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.8

## @visulima/storage [1.0.7](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.6...%40visulima%2Fstorage%401.0.7) (2026-07-26)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.7

## @visulima/storage [1.0.6](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.5...%40visulima%2Fstorage%401.0.6) (2026-07-26)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.6

## @visulima/storage [1.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.4...%40visulima%2Fstorage%401.0.5) (2026-07-19)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.5

## @visulima/storage [1.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.3...%40visulima%2Fstorage%401.0.4) (2026-07-17)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.4

## @visulima/storage [1.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.2...%40visulima%2Fstorage%401.0.3) (2026-07-17)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.3
* **@visulima/humanizer:** upgraded to 3.0.1

## @visulima/storage [1.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.1...%40visulima%2Fstorage%401.0.2) (2026-07-15)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.2

## @visulima/storage [1.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Fstorage%401.0.0...%40visulima%2Fstorage%401.0.1) (2026-07-15)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.1

## @visulima/storage 1.0.0 (2026-07-03)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Features

* **storage:** add bulk operations, prefix namespacing, and per-call options ([95f2c9d](https://github.com/visulima/visulima/commit/95f2c9d3f86a04824c65cf358df8393c78062ae2))
* **storage:** add Bun-native S3 adapter and S3-compatible docs ([12650a4](https://github.com/visulima/visulima/commit/12650a4d9da7ca93a3d0f86c0952026dcdaa03ed))
* **storage:** add Bunny, consumer providers, and S3 client expansions ([c03bad7](https://github.com/visulima/visulima/commit/c03bad782698dfc7f9a19139f5ccf22fcc695132))
* **storage:** add Cloudinary, Firebase, PocketBase, SharePoint adapters + S3-compat presets ([72e0fc5](https://github.com/visulima/visulima/commit/72e0fc5e0d433f5af0768e7d194a1d533dd46940))
* **storage:** add exists() to Files facade ([#633](https://github.com/visulima/visulima/issues/633)) ([86893da](https://github.com/visulima/visulima/commit/86893da4f462b652e6b5821a4eece997f9f9890d))
* **storage:** add Files facade and AI tool integrations ([969311a](https://github.com/visulima/visulima/commit/969311a9f1d7c2644bc3d2bbf4fc67a6b232328d))
* **storage:** add FTP and SFTP storage backends ([5631dd2](https://github.com/visulima/visulima/commit/5631dd2d1193bc51decc8cc34a1c71df1220d75a))
* **storage:** add move, listAll, hooks, range, multipart, transfer, MemoryStorage ([1750846](https://github.com/visulima/visulima/commit/1750846768a2e6b088bdc44485851c07b0863afe))
* **storage:** add per-operation signal/timeout/retries ([45797da](https://github.com/visulima/visulima/commit/45797dacb4757ab9a1c857ed4f795e50d41fdbab))
* **storage:** add sync, read-only, delimiter and range support ([20258fd](https://github.com/visulima/visulima/commit/20258fdf4be3ea9edce03a9c788bb492a2781aa5))
* **storage:** add Vercel OIDC support to vercel-blob adapter ([f6fbdd9](https://github.com/visulima/visulima/commit/f6fbdd98ac96194a944c10dd9fc4bb54c1669505))
* **storage:** clear lint findings across cloud adapters ([42ab8f4](https://github.com/visulima/visulima/commit/42ab8f47013b326c9e602236f819120f2fbf5a74))
* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* **dependencies:** update hono and related packages to version 4.11.2 and update @hono/swagger-ui to version 0.5.3 ([5d3eed5](https://github.com/visulima/visulima/commit/5d3eed57d30d8216bf91484f35d39678938651fb))
* remove deprecated baseUrl and downlevelIteration from tsconfigs ([a708366](https://github.com/visulima/visulima/commit/a708366b5c3bc73cfde480a712ed397bd921fb93))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* resolve 5 audit vulnerabilities (simple-git, express-rate-limit, tar, file-type, hono) ([2986d77](https://github.com/visulima/visulima/commit/2986d770746afd3223a074dc1a1a0040cca56e61))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* **storage:** 4 bug fixes ([587b168](https://github.com/visulima/visulima/commit/587b16893bfd85d20ce205ac6836e83e4e3f8cdf))
* **storage:** align tests and adapters with lint rules ([0b2db31](https://github.com/visulima/visulima/commit/0b2db31cc5d7fca76a43d6bb7d73c9767855df9d))
* **storage:** fix facade key normalization and add stream/checksum gaps ([6c7da29](https://github.com/visulima/visulima/commit/6c7da29b9c86b6559a997381500498fc20ca65fa))
* **storage:** fix tsconfig.eslint.json to extend local tsconfig ([af2628a](https://github.com/visulima/visulima/commit/af2628ae8a8bc6f10693a96c9280feb81da2c0eb))
* **storage:** make operation timeout per-attempt ([3610ffa](https://github.com/visulima/visulima/commit/3610ffa498c1bf7ec8515ddf1e556648393c149e))
* **storage:** parameterize BaseStorage with subclass file type for gcs/netlify/vercel ([4d26390](https://github.com/visulima/visulima/commit/4d26390c75023edba40dc38d1291808e0722fdeb))
* **storage:** pass concrete file types as BaseStorage generics ([6a4e8f7](https://github.com/visulima/visulima/commit/6a4e8f7bba252be24cf8f9763abb0f63f6d25832))
* **storage:** pin BaseStorage TFile generic and cast list body ([13f0253](https://github.com/visulima/visulima/commit/13f0253c61f96b0daa4d18e17b273eddea27e20a))
* **storage:** reject unenforceable URL signing options and harden path traversal ([#670](https://github.com/visulima/visulima/issues/670)) ([8711c03](https://github.com/visulima/visulima/commit/8711c0364afb71d3c76cf6bba51a63cb6f0e0ddd))
* **storage:** resolve eslint and formatting issues ([31e5078](https://github.com/visulima/visulima/commit/31e5078beb640bfca419c144ca22fbfef56926cd))
* **storage:** resolve google dependency type skew breaking lint:types ([eea95f4](https://github.com/visulima/visulima/commit/eea95f4cafd2e329b0583c2267be81a1c4b74f08))
* **storage:** satisfy eslint on bulk-ops files ([25602d4](https://github.com/visulima/visulima/commit/25602d405c4fb333eb16cb35f557d4cf8ce322ff))
* **storage:** update package files ([5ef0060](https://github.com/visulima/visulima/commit/5ef0060c39b4457395583a828eb2f72fc3949496))
* **storage:** update packem to 2.0.0-alpha.54 ([a65ad87](https://github.com/visulima/visulima/commit/a65ad877ac5804a0c1354331a380fbcceddf261f))
* **storage:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([ff79afe](https://github.com/visulima/visulima/commit/ff79afe26f1941eab24cff80477d8c18aaec65e9))
* **tests:** revert unsafe vitest autofixes from the lint sweep ([378f27c](https://github.com/visulima/visulima/commit/378f27caa370f1d3188aef2ed36d46839abc88c4))
* **tui:** inline component and hook barrel exports in ink entry ([1cf8dd2](https://github.com/visulima/visulima/commit/1cf8dd25c91a2001268fb9d964d95df649bf7832))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Documentation

* prettier-format agent instructions ([71b6414](https://github.com/visulima/visulima/commit/71b6414528780ac82c4e0bb25b5f4f11faba5549))
* **storage:** rewrite docs to lead with Files facade ([0c3a7bf](https://github.com/visulima/visulima/commit/0c3a7bf238a2873226b5d44b4a3e5164f9c634b9))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))
* **storage:** reorder Transform flush before transform in detect-file-type ([ac29bc8](https://github.com/visulima/visulima/commit/ac29bc81632f867b5d12a08cb974abcb67afc78c))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **dependencies:** update file-type to version 21.2.0, hono to version 4.11.3, and improve README for storage-client with detailed usage examples ([90bebfa](https://github.com/visulima/visulima/commit/90bebfa9b732afd8d80c133ca0636192b8496801))
* **fallow:** resolve dead-code findings ([c4125d5](https://github.com/visulima/visulima/commit/c4125d53e03ac9d90115399634535991927a96cc))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))
* jsr.json update and lock file ([73fce38](https://github.com/visulima/visulima/commit/73fce38c7cb4603f3fffb88609b1b18e2feb4937))
* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* re-enable jsdoc/match-description in api-platform and tighten config docs ([4ecaa31](https://github.com/visulima/visulima/commit/4ecaa315064cdd798af1ea1296be1fe52967bf9a))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **release:** @visulima/storage@1.0.0-alpha.10 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.9...@visulima/storage@1.0.0-alpha.10) (2026-03-26) ([6dee3b0](https://github.com/visulima/visulima/commit/6dee3b077affe669941661bab8886248e2d605c7))
* **release:** @visulima/storage@1.0.0-alpha.11 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.10...@visulima/storage@1.0.0-alpha.11) (2026-04-08) ([4b2ed8a](https://github.com/visulima/visulima/commit/4b2ed8a4bbb33c20436ca7072a41da686c1b0841))
* **release:** @visulima/storage@1.0.0-alpha.12 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.11...@visulima/storage@1.0.0-alpha.12) (2026-04-21) ([718d2ba](https://github.com/visulima/visulima/commit/718d2baf9f1cadcdcae4cfd8be5057d56e98fbaa))
* **release:** @visulima/storage@1.0.0-alpha.13 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.12...@visulima/storage@1.0.0-alpha.13) (2026-04-21) ([a4d22a6](https://github.com/visulima/visulima/commit/a4d22a6edce39421a2fef3fa00e3d138939020ff))
* **release:** @visulima/storage@1.0.0-alpha.14 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.13...@visulima/storage@1.0.0-alpha.14) (2026-04-21) ([c143b67](https://github.com/visulima/visulima/commit/c143b67534941c4753132c00f410954b5c3a89c9))
* **release:** @visulima/storage@1.0.0-alpha.15 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.14...@visulima/storage@1.0.0-alpha.15) (2026-04-22) ([a6223f2](https://github.com/visulima/visulima/commit/a6223f2a626d192e646ccc7678c83f98703c993c))
* **release:** @visulima/storage@1.0.0-alpha.16 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.15...@visulima/storage@1.0.0-alpha.16) (2026-04-28) ([c1b91c7](https://github.com/visulima/visulima/commit/c1b91c7ee0ed34e3bc62c99fcf1f41ee678b962a))
* **release:** @visulima/storage@1.0.0-alpha.17 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.16...@visulima/storage@1.0.0-alpha.17) (2026-04-30) ([c8d8ba8](https://github.com/visulima/visulima/commit/c8d8ba822d1ecf0906b720d994118c406643e73e))
* **release:** @visulima/storage@1.0.0-alpha.18 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.17...@visulima/storage@1.0.0-alpha.18) (2026-05-04) ([3e4b161](https://github.com/visulima/visulima/commit/3e4b16186c3b5c5ed695e3939d8d3be08015453c))
* **release:** @visulima/storage@1.0.0-alpha.19 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.18...@visulima/storage@1.0.0-alpha.19) (2026-05-06) ([821c0fe](https://github.com/visulima/visulima/commit/821c0fe80b791a86b3fb86ebb82b7aea36e0d635))
* **release:** @visulima/storage@1.0.0-alpha.2 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.1...@visulima/storage@1.0.0-alpha.2) (2025-12-07) ([c3849dd](https://github.com/visulima/visulima/commit/c3849ddf84e55a97da9de9ddddaf0930b06ee735))
* **release:** @visulima/storage@1.0.0-alpha.20 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.19...@visulima/storage@1.0.0-alpha.20) (2026-05-06) ([b990cbd](https://github.com/visulima/visulima/commit/b990cbdbe304b6150b600f950503d50babd35ab0))
* **release:** @visulima/storage@1.0.0-alpha.21 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.20...@visulima/storage@1.0.0-alpha.21) (2026-05-07) ([a223dc0](https://github.com/visulima/visulima/commit/a223dc0490ae49a75126597ddb3e004f4b0b3c63))
* **release:** @visulima/storage@1.0.0-alpha.22 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.21...@visulima/storage@1.0.0-alpha.22) (2026-05-07) ([a24a037](https://github.com/visulima/visulima/commit/a24a03725021dce6cbc127233de6a5f15a652747))
* **release:** @visulima/storage@1.0.0-alpha.23 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.22...@visulima/storage@1.0.0-alpha.23) (2026-05-10) ([ce0bda8](https://github.com/visulima/visulima/commit/ce0bda8cef2e0ff65aaf557f1224abe6618cd4ec))
* **release:** @visulima/storage@1.0.0-alpha.24 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.23...@visulima/storage@1.0.0-alpha.24) (2026-05-10) ([8be39d1](https://github.com/visulima/visulima/commit/8be39d14cd22250dd271dbee85c6e724e41e89cd))
* **release:** @visulima/storage@1.0.0-alpha.25 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.24...@visulima/storage@1.0.0-alpha.25) (2026-05-11) ([56825cb](https://github.com/visulima/visulima/commit/56825cb5137d7783a203766ca394510b77d3b263))
* **release:** @visulima/storage@1.0.0-alpha.26 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.25...@visulima/storage@1.0.0-alpha.26) (2026-05-11) ([91c7d1e](https://github.com/visulima/visulima/commit/91c7d1e545b7b6543fdc5aa3af15580fd1d9f4ab))
* **release:** @visulima/storage@1.0.0-alpha.27 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.26...@visulima/storage@1.0.0-alpha.27) (2026-05-14) ([882417a](https://github.com/visulima/visulima/commit/882417a5989399bbfd31131b84d3be0ed65c3ef3))
* **release:** @visulima/storage@1.0.0-alpha.28 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.27...@visulima/storage@1.0.0-alpha.28) (2026-05-16) ([3a0aa46](https://github.com/visulima/visulima/commit/3a0aa460a63868806e194309f2283a4f84713395))
* **release:** @visulima/storage@1.0.0-alpha.29 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.28...@visulima/storage@1.0.0-alpha.29) (2026-05-19) ([d3476e1](https://github.com/visulima/visulima/commit/d3476e138a2bc1c09d7a81d3eada213a73c2ae9f))
* **release:** @visulima/storage@1.0.0-alpha.3 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.2...@visulima/storage@1.0.0-alpha.3) (2025-12-10) ([163252d](https://github.com/visulima/visulima/commit/163252d54d45b12416054a64dc899ded93630943))
* **release:** @visulima/storage@1.0.0-alpha.30 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.29...@visulima/storage@1.0.0-alpha.30) (2026-05-20) ([6b43f7d](https://github.com/visulima/visulima/commit/6b43f7d64d755dae7904c22861481caf300075a8))
* **release:** @visulima/storage@1.0.0-alpha.31 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.30...@visulima/storage@1.0.0-alpha.31) (2026-05-26) ([114d8ed](https://github.com/visulima/visulima/commit/114d8edadc100ef9e76bcab0fa2f65ff22024ad5))
* **release:** @visulima/storage@1.0.0-alpha.32 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.31...@visulima/storage@1.0.0-alpha.32) (2026-05-27) ([bf0e880](https://github.com/visulima/visulima/commit/bf0e8804340cbded56dc7df1fc051bd34d12a597))
* **release:** @visulima/storage@1.0.0-alpha.33 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.32...@visulima/storage@1.0.0-alpha.33) (2026-06-02) ([a1b5054](https://github.com/visulima/visulima/commit/a1b50540e9e18efb428c3106af2c15affe3e6879))
* **release:** @visulima/storage@1.0.0-alpha.34 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.34](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.33...@visulima/storage@1.0.0-alpha.34) (2026-06-04) ([abbb388](https://github.com/visulima/visulima/commit/abbb38831b1ffb965dfcab16550c5f942ac76642))
* **release:** @visulima/storage@1.0.0-alpha.35 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.35](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.34...@visulima/storage@1.0.0-alpha.35) (2026-06-13) ([3f0ed60](https://github.com/visulima/visulima/commit/3f0ed60906a96af01cb2081095aafc30767814f5))
* **release:** @visulima/storage@1.0.0-alpha.36 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.36](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.35...@visulima/storage@1.0.0-alpha.36) (2026-06-20) ([3e8e07a](https://github.com/visulima/visulima/commit/3e8e07a43a5096df9cca3d0e1d1e9162cdd46770))
* **release:** @visulima/storage@1.0.0-alpha.4 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.3...@visulima/storage@1.0.0-alpha.4) (2025-12-11) ([032dd69](https://github.com/visulima/visulima/commit/032dd690e5003f7706015462ccb096b95b456e9e))
* **release:** @visulima/storage@1.0.0-alpha.5 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.4...@visulima/storage@1.0.0-alpha.5) (2025-12-27) ([77549b4](https://github.com/visulima/visulima/commit/77549b4984b2c964a7a79049ca847bf73e161e27))
* **release:** @visulima/storage@1.0.0-alpha.6 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.5...@visulima/storage@1.0.0-alpha.6) (2026-01-17) ([992e643](https://github.com/visulima/visulima/commit/992e643e74613f0ee8420202b6fde5ea6b38aa4b))
* **release:** @visulima/storage@1.0.0-alpha.7 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.6...@visulima/storage@1.0.0-alpha.7) (2026-03-06) ([1497762](https://github.com/visulima/visulima/commit/1497762a79c5195c551f484a4547793884fb09c2))
* **release:** @visulima/storage@1.0.0-alpha.8 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.7...@visulima/storage@1.0.0-alpha.8) (2026-03-16) ([395f10c](https://github.com/visulima/visulima/commit/395f10c41443150ef1c779ff90903c7dbaff8a1c))
* **release:** @visulima/storage@1.0.0-alpha.9 [skip ci]\n\n## @visulima/storage [1.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.8...@visulima/storage@1.0.0-alpha.9) (2026-03-26) ([8cb4047](https://github.com/visulima/visulima/commit/8cb40470102690dee5b7fe42e9ef868232b1b51b))
* **repo:** apply eslint --fix and prettier --fix across packages ([#650](https://github.com/visulima/visulima/issues/650)) ([2e26a84](https://github.com/visulima/visulima/commit/2e26a84774f218f21345e9a8ecd68236b6542743)), closes [#620](https://github.com/visulima/visulima/issues/620)
* **storage:** apply formatter and lint fixes ([093d35e](https://github.com/visulima/visulima/commit/093d35edc53ed4e8f48c86b48a74e4062a7e539e))
* **storage:** apply partial lint cleanup from agent batch ([ffcbea2](https://github.com/visulima/visulima/commit/ffcbea2a738fd2a116b26e58eda433109a944d85))
* **storage:** apply pending changes ([89a3f64](https://github.com/visulima/visulima/commit/89a3f647d2836a0c48b224d28658ac912e9e1af2))
* **storage:** apply prettier and eslint quote-style auto-fix ([437aab6](https://github.com/visulima/visulima/commit/437aab6dc248a8ac058c2af3832bd898a2c51053))
* **storage:** apply prettier formatting ([b2fa58d](https://github.com/visulima/visulima/commit/b2fa58d4364fa580b321b2df47a4264fd22eb070))
* **storage:** apply prettier formatting to migration and test ([e680d95](https://github.com/visulima/visulima/commit/e680d95b715c66c1020da2c9269285e411ff4c57))
* **storage:** bump sharp peer to >=0.34.5 ([2a40154](https://github.com/visulima/visulima/commit/2a401542f3a02c21e441fa97c196785d9f9276c8))
* **storage:** clear lint and prettier diagnostics ([d6c05b1](https://github.com/visulima/visulima/commit/d6c05b11d278d844c872a6cd3364f95778381003))
* **storage:** enforce curly braces and apply lint fixes ([2093253](https://github.com/visulima/visulima/commit/20932531885ae51604907008f730b9edbc06b962))
* **storage:** expand inline if-return to block syntax ([29671ac](https://github.com/visulima/visulima/commit/29671ac54f22ae01029f40be73dbd745a1e9a8f9))
* **storage:** migrate .prettierrc.cjs to prettier.config.js ([98b0fe6](https://github.com/visulima/visulima/commit/98b0fe60cd98ea4c33b8a54ee0b2229ad3c1d4c1))
* **storage:** migrate deps to pnpm catalogs ([7dfea89](https://github.com/visulima/visulima/commit/7dfea8981d74cd84317133242d2ab5a31f3f98b7))
* **storage:** remove empty dependency objects from package.json ([ddfeb08](https://github.com/visulima/visulima/commit/ddfeb08fd392ad2553a1ce833dd331540ecc8b09))
* **storage:** update dependencies ([a2d2577](https://github.com/visulima/visulima/commit/a2d257702693aac7f368bddfd0481cdac09c3901))
* **storage:** update dependencies ([19b3d5c](https://github.com/visulima/visulima/commit/19b3d5c5fd1e535fbbb1419a827e5c4c0b35fa77))
* **storage:** update dependencies ([f591768](https://github.com/visulima/visulima/commit/f591768de337c1b201191e4b78dd7e3fb79ca42b))
* **storage:** update dependencies ([b2450d8](https://github.com/visulima/visulima/commit/b2450d8f096991389ceed4bf4def2f99363daf6f))
* **storage:** upgrade packem to 2.0.0-alpha.76 ([9095f20](https://github.com/visulima/visulima/commit/9095f201a4d28970badbf69f8de1eb87aa9f3c2d))
* upate lock and readme ([a4c331e](https://github.com/visulima/visulima/commit/a4c331e7f7e498d6c23435b18040862f402b7557))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update implicit dependencies in project.json for storage package ([2473f8a](https://github.com/visulima/visulima/commit/2473f8a2297df40425ba4eb4d9eb14d40db0b6ac))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* update the jsr.json ([864ab7e](https://github.com/visulima/visulima/commit/864ab7e71c4b5ae82f64792d1ae8debfea2c539b))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Code Refactoring

* **crud:** break handler <-> types circular imports ([#613](https://github.com/visulima/visulima/issues/613)) ([a3c7692](https://github.com/visulima/visulima/commit/a3c7692a5c47cb6ce2284cef7507f4fb992ad3a3))
* **docs:** migrate Nextra components to fumadocs-ui, remove Nextra stripping ([484878f](https://github.com/visulima/visulima/commit/484878f01879363ef5e9a0282904dc4627d6060c))
* replace inline import() types with top-level imports ([4569a4c](https://github.com/visulima/visulima/commit/4569a4ca04723da069f985855dcfab292f7347e1))
* resolve fallow dead-code across 13 packages ([8c458d2](https://github.com/visulima/visulima/commit/8c458d2eb17225ed48fc4bee4569e522912e8c3d))
* **storage:** format code with prettier ([21477ce](https://github.com/visulima/visulima/commit/21477ce4354f83f68fbcbd11e07621e3329357e2))
* **storage:** replace SuperHeaders with native Headers ([68546c5](https://github.com/visulima/visulima/commit/68546c52bedad5c1338d571ad9a2034cc9f49b53))
* **storage:** split files barrel into modules ([6f26246](https://github.com/visulima/visulima/commit/6f26246bd7fd4f78cc3ff3e68f8f203a00407fa3))

### Tests

* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))
* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))
* **storage:** refresh openapi snapshots for pagination meta schema ([42a61cf](https://github.com/visulima/visulima/commit/42a61cf9a067c76078939b801005462b4a608d86))

### Build System

* **deps:** update storage dependencies ([b9a9a68](https://github.com/visulima/visulima/commit/b9a9a684d01d45b7042f3bc27d7bfa71396024c5))
* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))

### Continuous Integration

* build vis deps before schema drift + drop nested nuxt exports ([e217fcd](https://github.com/visulima/visulima/commit/e217fcdf3660cb73dd85514a0a387762ee52b873))
* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))
* **lint:** raise eslint job timeout and cache slow per-package eslint runs ([#717](https://github.com/visulima/visulima/issues/717)) ([c93878d](https://github.com/visulima/visulima/commit/c93878dbfa1888cc834704448ae6eefd3098597e)), closes [#713](https://github.com/visulima/visulima/issues/713)
* tighten workflow yaml + restore missing publint dep ([b478f9a](https://github.com/visulima/visulima/commit/b478f9a9329d9c7243e694e3f360d385cc34567c))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0
* **@visulima/fs:** upgraded to 5.0.0
* **@visulima/humanizer:** upgraded to 3.0.0
* **@visulima/path:** upgraded to 3.0.0

## @visulima/storage [1.0.0-alpha.36](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.35...@visulima/storage@1.0.0-alpha.36) (2026-06-20)

### Bug Fixes

* **storage:** resolve google dependency type skew breaking lint:types ([eea95f4](https://github.com/visulima/visulima/commit/eea95f4cafd2e329b0583c2267be81a1c4b74f08))

## @visulima/storage [1.0.0-alpha.35](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.34...@visulima/storage@1.0.0-alpha.35) (2026-06-13)

### Bug Fixes

* **storage:** fix facade key normalization and add stream/checksum gaps ([6c7da29](https://github.com/visulima/visulima/commit/6c7da29b9c86b6559a997381500498fc20ca65fa))

### Styles

* **storage:** reorder Transform flush before transform in detect-file-type ([ac29bc8](https://github.com/visulima/visulima/commit/ac29bc81632f867b5d12a08cb974abcb67afc78c))

### Miscellaneous Chores

* **storage:** apply prettier formatting to migration and test ([e680d95](https://github.com/visulima/visulima/commit/e680d95b715c66c1020da2c9269285e411ff4c57))

### Code Refactoring

* **storage:** split files barrel into modules ([6f26246](https://github.com/visulima/visulima/commit/6f26246bd7fd4f78cc3ff3e68f8f203a00407fa3))

### Tests

* **storage:** refresh openapi snapshots for pagination meta schema ([42a61cf](https://github.com/visulima/visulima/commit/42a61cf9a067c76078939b801005462b4a608d86))

### Build System

* **deps:** update storage dependencies ([b9a9a68](https://github.com/visulima/visulima/commit/b9a9a684d01d45b7042f3bc27d7bfa71396024c5))
* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.14
* **@visulima/fs:** upgraded to 5.0.0-alpha.32
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.14
* **@visulima/path:** upgraded to 3.0.0-alpha.13

## @visulima/storage [1.0.0-alpha.34](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.33...@visulima/storage@1.0.0-alpha.34) (2026-06-04)

### Bug Fixes

* **storage:** 4 bug fixes ([587b168](https://github.com/visulima/visulima/commit/587b16893bfd85d20ce205ac6836e83e4e3f8cdf))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.13
* **@visulima/fs:** upgraded to 5.0.0-alpha.30
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.13
* **@visulima/path:** upgraded to 3.0.0-alpha.12

## @visulima/storage [1.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.32...@visulima/storage@1.0.0-alpha.33) (2026-06-02)

### Features

* **storage:** add sync, read-only, delimiter and range support ([20258fd](https://github.com/visulima/visulima/commit/20258fdf4be3ea9edce03a9c788bb492a2781aa5))

### Bug Fixes

* **storage:** reject unenforceable URL signing options and harden path traversal ([#670](https://github.com/visulima/visulima/issues/670)) ([8711c03](https://github.com/visulima/visulima/commit/8711c0364afb71d3c76cf6bba51a63cb6f0e0ddd))
* **tests:** revert unsafe vitest autofixes from the lint sweep ([378f27c](https://github.com/visulima/visulima/commit/378f27caa370f1d3188aef2ed36d46839abc88c4))

### Miscellaneous Chores

* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))

### Tests

* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.29

## @visulima/storage [1.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.31...@visulima/storage@1.0.0-alpha.32) (2026-05-27)

### Features

* **storage:** add move, listAll, hooks, range, multipart, transfer, MemoryStorage ([1750846](https://github.com/visulima/visulima/commit/1750846768a2e6b088bdc44485851c07b0863afe))

### Bug Fixes

* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))

### Documentation

* prettier-format agent instructions ([71b6414](https://github.com/visulima/visulima/commit/71b6414528780ac82c4e0bb25b5f4f11faba5549))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.12
* **@visulima/fs:** upgraded to 5.0.0-alpha.28
* **@visulima/path:** upgraded to 3.0.0-alpha.11

## @visulima/storage [1.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.30...@visulima/storage@1.0.0-alpha.31) (2026-05-26)

### Features

* **storage:** add bulk operations, prefix namespacing, and per-call options ([95f2c9d](https://github.com/visulima/visulima/commit/95f2c9d3f86a04824c65cf358df8393c78062ae2))

### Bug Fixes

* **storage:** satisfy eslint on bulk-ops files ([25602d4](https://github.com/visulima/visulima/commit/25602d405c4fb333eb16cb35f557d4cf8ce322ff))

### Miscellaneous Chores

* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **repo:** apply eslint --fix and prettier --fix across packages ([#650](https://github.com/visulima/visulima/issues/650)) ([2e26a84](https://github.com/visulima/visulima/commit/2e26a84774f218f21345e9a8ecd68236b6542743)), closes [#620](https://github.com/visulima/visulima/issues/620)

### Tests

* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.26

## @visulima/storage [1.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.29...@visulima/storage@1.0.0-alpha.30) (2026-05-20)

### Features

* **storage:** add Vercel OIDC support to vercel-blob adapter ([f6fbdd9](https://github.com/visulima/visulima/commit/f6fbdd98ac96194a944c10dd9fc4bb54c1669505))

### Continuous Integration

* build vis deps before schema drift + drop nested nuxt exports ([e217fcd](https://github.com/visulima/visulima/commit/e217fcdf3660cb73dd85514a0a387762ee52b873))
* tighten workflow yaml + restore missing publint dep ([b478f9a](https://github.com/visulima/visulima/commit/b478f9a9329d9c7243e694e3f360d385cc34567c))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.25

## @visulima/storage [1.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.28...@visulima/storage@1.0.0-alpha.29) (2026-05-19)

### Features

* **storage:** add Bun-native S3 adapter and S3-compatible docs ([12650a4](https://github.com/visulima/visulima/commit/12650a4d9da7ca93a3d0f86c0952026dcdaa03ed))
* **storage:** add Cloudinary, Firebase, PocketBase, SharePoint adapters + S3-compat presets ([72e0fc5](https://github.com/visulima/visulima/commit/72e0fc5e0d433f5af0768e7d194a1d533dd46940))
* **storage:** add FTP and SFTP storage backends ([5631dd2](https://github.com/visulima/visulima/commit/5631dd2d1193bc51decc8cc34a1c71df1220d75a))
* **storage:** add per-operation signal/timeout/retries ([45797da](https://github.com/visulima/visulima/commit/45797dacb4757ab9a1c857ed4f795e50d41fdbab))

### Bug Fixes

* **storage:** make operation timeout per-attempt ([3610ffa](https://github.com/visulima/visulima/commit/3610ffa498c1bf7ec8515ddf1e556648393c149e))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.24

## @visulima/storage [1.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.27...@visulima/storage@1.0.0-alpha.28) (2026-05-16)

### Features

* **storage:** add exists() to Files facade ([#633](https://github.com/visulima/visulima/issues/633)) ([86893da](https://github.com/visulima/visulima/commit/86893da4f462b652e6b5821a4eece997f9f9890d))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.23

## @visulima/storage [1.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.26...@visulima/storage@1.0.0-alpha.27) (2026-05-14)

### Features

* **storage:** add Bunny, consumer providers, and S3 client expansions ([c03bad7](https://github.com/visulima/visulima/commit/c03bad782698dfc7f9a19139f5ccf22fcc695132))
* **storage:** add Files facade and AI tool integrations ([969311a](https://github.com/visulima/visulima/commit/969311a9f1d7c2644bc3d2bbf4fc67a6b232328d))
* **storage:** clear lint findings across cloud adapters ([42ab8f4](https://github.com/visulima/visulima/commit/42ab8f47013b326c9e602236f819120f2fbf5a74))

### Bug Fixes

* **storage:** align tests and adapters with lint rules ([0b2db31](https://github.com/visulima/visulima/commit/0b2db31cc5d7fca76a43d6bb7d73c9767855df9d))

### Documentation

* **storage:** rewrite docs to lead with Files facade ([0c3a7bf](https://github.com/visulima/visulima/commit/0c3a7bf238a2873226b5d44b4a3e5164f9c634b9))

### Miscellaneous Chores

* upate lock and readme ([a4c331e](https://github.com/visulima/visulima/commit/a4c331e7f7e498d6c23435b18040862f402b7557))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.22

## @visulima/storage [1.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.25...@visulima/storage@1.0.0-alpha.26) (2026-05-11)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.21

## @visulima/storage [1.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.24...@visulima/storage@1.0.0-alpha.25) (2026-05-11)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.20

## @visulima/storage [1.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.23...@visulima/storage@1.0.0-alpha.24) (2026-05-10)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.19

## @visulima/storage [1.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.22...@visulima/storage@1.0.0-alpha.23) (2026-05-10)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.18

## @visulima/storage [1.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.21...@visulima/storage@1.0.0-alpha.22) (2026-05-07)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.17

## @visulima/storage [1.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.20...@visulima/storage@1.0.0-alpha.21) (2026-05-07)

### Miscellaneous Chores

* **storage:** bump sharp peer to >=0.34.5 ([2a40154](https://github.com/visulima/visulima/commit/2a401542f3a02c21e441fa97c196785d9f9276c8))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.16

## @visulima/storage [1.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.19...@visulima/storage@1.0.0-alpha.20) (2026-05-06)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.15

## @visulima/storage [1.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.18...@visulima/storage@1.0.0-alpha.19) (2026-05-06)

### Miscellaneous Chores

* re-enable jsdoc/match-description in api-platform and tighten config docs ([4ecaa31](https://github.com/visulima/visulima/commit/4ecaa315064cdd798af1ea1296be1fe52967bf9a))
* **storage:** apply partial lint cleanup from agent batch ([ffcbea2](https://github.com/visulima/visulima/commit/ffcbea2a738fd2a116b26e58eda433109a944d85))
* **storage:** apply prettier and eslint quote-style auto-fix ([437aab6](https://github.com/visulima/visulima/commit/437aab6dc248a8ac058c2af3832bd898a2c51053))
* **storage:** clear lint and prettier diagnostics ([d6c05b1](https://github.com/visulima/visulima/commit/d6c05b11d278d844c872a6cd3364f95778381003))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.14

## @visulima/storage [1.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.17...@visulima/storage@1.0.0-alpha.18) (2026-05-04)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.13

## @visulima/storage [1.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.16...@visulima/storage@1.0.0-alpha.17) (2026-04-30)

## @visulima/storage [1.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.15...@visulima/storage@1.0.0-alpha.16) (2026-04-28)

### Bug Fixes

* **storage:** pin BaseStorage TFile generic and cast list body ([13f0253](https://github.com/visulima/visulima/commit/13f0253c61f96b0daa4d18e17b273eddea27e20a))

### Miscellaneous Chores

* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **storage:** upgrade packem to 2.0.0-alpha.76 ([9095f20](https://github.com/visulima/visulima/commit/9095f201a4d28970badbf69f8de1eb87aa9f3c2d))

## @visulima/storage [1.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.14...@visulima/storage@1.0.0-alpha.15) (2026-04-22)

### Bug Fixes

* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.11
* **@visulima/fs:** upgraded to 5.0.0-alpha.12
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.11
* **@visulima/path:** upgraded to 3.0.0-alpha.10

## @visulima/storage [1.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.13...@visulima/storage@1.0.0-alpha.14) (2026-04-21)

### Miscellaneous Chores

* jsr.json update and lock file ([73fce38](https://github.com/visulima/visulima/commit/73fce38c7cb4603f3fffb88609b1b18e2feb4937))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.11

## @visulima/storage [1.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.12...@visulima/storage@1.0.0-alpha.13) (2026-04-21)

### Miscellaneous Chores

* update the jsr.json ([864ab7e](https://github.com/visulima/visulima/commit/864ab7e71c4b5ae82f64792d1ae8debfea2c539b))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.10

## @visulima/storage [1.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.11...@visulima/storage@1.0.0-alpha.12) (2026-04-21)

### Bug Fixes

* **storage:** parameterize BaseStorage with subclass file type for gcs/netlify/vercel ([4d26390](https://github.com/visulima/visulima/commit/4d26390c75023edba40dc38d1291808e0722fdeb))
* **storage:** pass concrete file types as BaseStorage generics ([6a4e8f7](https://github.com/visulima/visulima/commit/6a4e8f7bba252be24cf8f9763abb0f63f6d25832))
* **storage:** resolve eslint and formatting issues ([31e5078](https://github.com/visulima/visulima/commit/31e5078beb640bfca419c144ca22fbfef56926cd))
* **tui:** inline component and hook barrel exports in ink entry ([1cf8dd2](https://github.com/visulima/visulima/commit/1cf8dd25c91a2001268fb9d964d95df649bf7832))

### Miscellaneous Chores

* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* **storage:** apply formatter and lint fixes ([093d35e](https://github.com/visulima/visulima/commit/093d35edc53ed4e8f48c86b48a74e4062a7e539e))
* **storage:** apply pending changes ([89a3f64](https://github.com/visulima/visulima/commit/89a3f647d2836a0c48b224d28658ac912e9e1af2))
* **storage:** enforce curly braces and apply lint fixes ([2093253](https://github.com/visulima/visulima/commit/20932531885ae51604907008f730b9edbc06b962))

### Code Refactoring

* **crud:** break handler <-> types circular imports ([#613](https://github.com/visulima/visulima/issues/613)) ([a3c7692](https://github.com/visulima/visulima/commit/a3c7692a5c47cb6ce2284cef7507f4fb992ad3a3))
* replace inline import() types with top-level imports ([4569a4c](https://github.com/visulima/visulima/commit/4569a4ca04723da069f985855dcfab292f7347e1))
* **storage:** format code with prettier ([21477ce](https://github.com/visulima/visulima/commit/21477ce4354f83f68fbcbd11e07621e3329357e2))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.9

## @visulima/storage [1.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.10...@visulima/storage@1.0.0-alpha.11) (2026-04-08)

### Bug Fixes

* remove deprecated baseUrl and downlevelIteration from tsconfigs ([a708366](https://github.com/visulima/visulima/commit/a708366b5c3bc73cfde480a712ed397bd921fb93))
* **storage:** fix tsconfig.eslint.json to extend local tsconfig ([af2628a](https://github.com/visulima/visulima/commit/af2628ae8a8bc6f10693a96c9280feb81da2c0eb))

### Miscellaneous Chores

* **storage:** apply prettier formatting ([b2fa58d](https://github.com/visulima/visulima/commit/b2fa58d4364fa580b321b2df47a4264fd22eb070))
* **storage:** expand inline if-return to block syntax ([29671ac](https://github.com/visulima/visulima/commit/29671ac54f22ae01029f40be73dbd745a1e9a8f9))
* **storage:** migrate .prettierrc.cjs to prettier.config.js ([98b0fe6](https://github.com/visulima/visulima/commit/98b0fe60cd98ea4c33b8a54ee0b2229ad3c1d4c1))
* **storage:** remove empty dependency objects from package.json ([ddfeb08](https://github.com/visulima/visulima/commit/ddfeb08fd392ad2553a1ce833dd331540ecc8b09))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.9
* **@visulima/fs:** upgraded to 5.0.0-alpha.7
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.9
* **@visulima/path:** upgraded to 3.0.0-alpha.8

## @visulima/storage [1.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.9...@visulima/storage@1.0.0-alpha.10) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.8
* **@visulima/fs:** upgraded to 5.0.0-alpha.6
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.8
* **@visulima/path:** upgraded to 3.0.0-alpha.7

## @visulima/storage [1.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.8...@visulima/storage@1.0.0-alpha.9) (2026-03-26)

### Bug Fixes

* **storage:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([ff79afe](https://github.com/visulima/visulima/commit/ff79afe26f1941eab24cff80477d8c18aaec65e9))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Miscellaneous Chores

* **storage:** migrate deps to pnpm catalogs ([7dfea89](https://github.com/visulima/visulima/commit/7dfea8981d74cd84317133242d2ab5a31f3f98b7))

### Code Refactoring

* **docs:** migrate Nextra components to fumadocs-ui, remove Nextra stripping ([484878f](https://github.com/visulima/visulima/commit/484878f01879363ef5e9a0282904dc4627d6060c))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.7
* **@visulima/fs:** upgraded to 5.0.0-alpha.5
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.7
* **@visulima/path:** upgraded to 3.0.0-alpha.6

## @visulima/storage [1.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.7...@visulima/storage@1.0.0-alpha.8) (2026-03-16)

### Bug Fixes

* resolve 5 audit vulnerabilities (simple-git, express-rate-limit, tar, file-type, hono) ([2986d77](https://github.com/visulima/visulima/commit/2986d770746afd3223a074dc1a1a0040cca56e61))

### Miscellaneous Chores

* **storage:** update dependencies ([a2d2577](https://github.com/visulima/visulima/commit/a2d257702693aac7f368bddfd0481cdac09c3901))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))

## @visulima/storage [1.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.6...@visulima/storage@1.0.0-alpha.7) (2026-03-06)

### Bug Fixes

* **storage:** update packem to 2.0.0-alpha.54 ([a65ad87](https://github.com/visulima/visulima/commit/a65ad877ac5804a0c1354331a380fbcceddf261f))

### Miscellaneous Chores

* **storage:** update dependencies ([19b3d5c](https://github.com/visulima/visulima/commit/19b3d5c5fd1e535fbbb1419a827e5c4c0b35fa77))
* **storage:** update dependencies ([f591768](https://github.com/visulima/visulima/commit/f591768de337c1b201191e4b78dd7e3fb79ca42b))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Code Refactoring

* **storage:** replace SuperHeaders with native Headers ([68546c5](https://github.com/visulima/visulima/commit/68546c52bedad5c1338d571ad9a2034cc9f49b53))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.6
* **@visulima/fs:** upgraded to 5.0.0-alpha.4
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.6
* **@visulima/path:** upgraded to 3.0.0-alpha.5

## @visulima/storage [1.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.5...@visulima/storage@1.0.0-alpha.6) (2026-01-17)

### Miscellaneous Chores

* **storage:** update dependencies ([b2450d8](https://github.com/visulima/visulima/commit/b2450d8f096991389ceed4bf4def2f99363daf6f))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.5

## @visulima/storage [1.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.4...@visulima/storage@1.0.0-alpha.5) (2025-12-27)

### Bug Fixes

* **dependencies:** update hono and related packages to version 4.11.2 and update @hono/swagger-ui to version 0.5.3 ([5d3eed5](https://github.com/visulima/visulima/commit/5d3eed57d30d8216bf91484f35d39678938651fb))
* **storage:** update package files ([5ef0060](https://github.com/visulima/visulima/commit/5ef0060c39b4457395583a828eb2f72fc3949496))

### Miscellaneous Chores

* **dependencies:** update file-type to version 21.2.0, hono to version 4.11.3, and improve README for storage-client with detailed usage examples ([90bebfa](https://github.com/visulima/visulima/commit/90bebfa9b732afd8d80c133ca0636192b8496801))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.4
* **@visulima/fs:** upgraded to 5.0.0-alpha.3
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.5
* **@visulima/path:** upgraded to 3.0.0-alpha.4

## @visulima/storage [1.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.3...@visulima/storage@1.0.0-alpha.4) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))


### Dependencies

* **@visulima/pagination:** upgraded to 5.0.0-alpha.3
* **@visulima/fs:** upgraded to 5.0.0-alpha.2
* **@visulima/humanizer:** upgraded to 3.0.0-alpha.4
* **@visulima/path:** upgraded to 3.0.0-alpha.3

## @visulima/storage [1.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.2...@visulima/storage@1.0.0-alpha.3) (2025-12-10)


### Dependencies

* **@visulima/humanizer:** upgraded to 3.0.0-alpha.3

## @visulima/storage [1.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/storage@1.0.0-alpha.1...@visulima/storage@1.0.0-alpha.2) (2025-12-07)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))

### Miscellaneous Chores

* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update implicit dependencies in project.json for storage package ([2473f8a](https://github.com/visulima/visulima/commit/2473f8a2297df40425ba4eb4d9eb14d40db0b6ac))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.1

## @visulima/storage 1.0.0-alpha.1 (2025-12-02)

### Features

* new storage and storage-client package ([#574](https://github.com/visulima/visulima/issues/574)) ([33db3c1](https://github.com/visulima/visulima/commit/33db3c1ebb5718f4e2c1228b5a53d3b901bb1383))
* update disposable email domains package and enhance synchronization ([dd81823](https://github.com/visulima/visulima/commit/dd818230a2435568317fdb02728a96ec580962a3))

### Miscellaneous Chores

* added missing name ([c20fd28](https://github.com/visulima/visulima/commit/c20fd28c99a6c3886adc88745f29700603818468))
* update @visulima/packem version to 2.0.0-alpha.40 across multiple packages ([e5be373](https://github.com/visulima/visulima/commit/e5be373fef8f8dda20c1dee7a1ac30d9b7a7712e))
* update package dependencies and versions across multiple packages ([9a9ac80](https://github.com/visulima/visulima/commit/9a9ac8046f7138cf37bec9e2041bc2125e97f212))
