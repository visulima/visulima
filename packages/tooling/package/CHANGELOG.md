## @visulima/package [6.0.7](https://github.com/visulima/visulima/compare/@visulima/package@6.0.6...@visulima/package@6.0.7) (2027-01-02)


### Dependencies

* **@visulima/fs:** upgraded to 7.0.7
* **@visulima/yaml:** upgraded to 2.0.2

## @visulima/package [6.0.6](https://github.com/visulima/visulima/compare/@visulima/package@6.0.5...@visulima/package@6.0.6) (2026-12-26)


### Dependencies

* **@visulima/fs:** upgraded to 7.0.6

## @visulima/package [6.0.5](https://github.com/visulima/visulima/compare/@visulima/package@6.0.4...@visulima/package@6.0.5) (2026-12-26)

### Bug Fixes

* **package:** read lockfiles with any dependency name ([#1053](https://github.com/visulima/visulima/issues/1053)) ([0d3b7a3](https://github.com/visulima/visulima/commit/0d3b7a32fe14b3deabc88d0ef754faf3d4f77cc7))


### Dependencies

* **@visulima/fs:** upgraded to 7.0.5

## @visulima/package [6.0.4](https://github.com/visulima/visulima/compare/@visulima/package@6.0.3...@visulima/package@6.0.4) (2026-12-26)


### Dependencies

* **@visulima/fs:** upgraded to 7.0.4
* **@visulima/yaml:** upgraded to 2.0.1

## @visulima/package [6.0.3](https://github.com/visulima/visulima/compare/@visulima/package@6.0.2...@visulima/package@6.0.3) (2026-12-09)


### Dependencies

* **@visulima/fs:** upgraded to 7.0.3

## @visulima/package [6.0.2](https://github.com/visulima/visulima/compare/@visulima/package@6.0.1...@visulima/package@6.0.2) (2026-12-09)


### Dependencies

* **@visulima/fs:** upgraded to 7.0.2

## @visulima/package [6.0.1](https://github.com/visulima/visulima/compare/@visulima/package@6.0.0...@visulima/package@6.0.1) (2026-11-11)

### Miscellaneous Chores

* improve npm search metadata ([#979](https://github.com/visulima/visulima/issues/979)) ([3f4ed10](https://github.com/visulima/visulima/commit/3f4ed1087286a57b5abbccbb481e352e8a9d4f58))


### Dependencies

* **@visulima/fs:** upgraded to 7.0.1
* **@antfu/install-pkg:** ^2.0.1 → ^2.1.0

## @visulima/package [6.0.0](https://github.com/visulima/visulima/compare/@visulima/package@5.0.43...@visulima/package@6.0.0) (2026-10-15)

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
* **@visulima/yaml:** upgraded to 2.0.0

## @visulima/package [5.0.43](https://github.com/visulima/visulima/compare/@visulima/package@5.0.42...@visulima/package@5.0.43) (2026-10-13)


### Dependencies

* **@visulima/fs:** upgraded to 6.1.0

## @visulima/package [5.0.42](https://github.com/visulima/visulima/compare/@visulima/package@5.0.41...@visulima/package@5.0.42) (2026-10-07)

### Bug Fixes

* **package:** depend on @visulima/yaml directly ([#932](https://github.com/visulima/visulima/issues/932)) ([852c6d3](https://github.com/visulima/visulima/commit/852c6d3298c59d2895c998c1f4ceb7db0be6bb6f)), closes [#931](https://github.com/visulima/visulima/issues/931)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.29

## @visulima/package [5.0.41](https://github.com/visulima/visulima/compare/@visulima/package@5.0.40...@visulima/package@5.0.41) (2026-10-04)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.28

## @visulima/package [5.0.40](https://github.com/visulima/visulima/compare/@visulima/package@5.0.39...@visulima/package@5.0.40) (2026-10-04)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.27

## @visulima/package [5.0.39](https://github.com/visulima/visulima/compare/@visulima/package@5.0.38...@visulima/package@5.0.39) (2026-10-04)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.26

## @visulima/package [5.0.38](https://github.com/visulima/visulima/compare/@visulima/package@5.0.37...@visulima/package@5.0.38) (2026-10-03)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.25

## @visulima/package [5.0.37](https://github.com/visulima/visulima/compare/@visulima/package@5.0.36...@visulima/package@5.0.37) (2026-10-03)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.24

## @visulima/package [5.0.36](https://github.com/visulima/visulima/compare/@visulima/package@5.0.35...@visulima/package@5.0.36) (2026-10-03)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.23

## @visulima/package [5.0.35](https://github.com/visulima/visulima/compare/@visulima/package@5.0.34...@visulima/package@5.0.35) (2026-10-03)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.22

## @visulima/package [5.0.34](https://github.com/visulima/visulima/compare/@visulima/package@5.0.33...@visulima/package@5.0.34) (2026-10-02)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.21

## @visulima/package [5.0.33](https://github.com/visulima/visulima/compare/@visulima/package@5.0.32...@visulima/package@5.0.33) (2026-10-01)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.20

## @visulima/package [5.0.32](https://github.com/visulima/visulima/compare/@visulima/package@5.0.31...@visulima/package@5.0.32) (2026-09-30)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.19

## @visulima/package [5.0.31](https://github.com/visulima/visulima/compare/@visulima/package@5.0.30...@visulima/package@5.0.31) (2026-09-29)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.18

## @visulima/package [5.0.30](https://github.com/visulima/visulima/compare/@visulima/package@5.0.29...@visulima/package@5.0.30) (2026-09-28)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.17

## @visulima/package [5.0.29](https://github.com/visulima/visulima/compare/@visulima/package@5.0.28...@visulima/package@5.0.29) (2026-09-27)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.16

## @visulima/package [5.0.28](https://github.com/visulima/visulima/compare/@visulima/package@5.0.27...@visulima/package@5.0.28) (2026-09-26)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.15

## @visulima/package [5.0.27](https://github.com/visulima/visulima/compare/@visulima/package@5.0.26...@visulima/package@5.0.27) (2026-09-25)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.14

## @visulima/package [5.0.26](https://github.com/visulima/visulima/compare/@visulima/package@5.0.25...@visulima/package@5.0.26) (2026-09-24)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.13

## @visulima/package [5.0.25](https://github.com/visulima/visulima/compare/@visulima/package@5.0.24...@visulima/package@5.0.25) (2026-09-23)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.12

## @visulima/package [5.0.24](https://github.com/visulima/visulima/compare/@visulima/package@5.0.23...@visulima/package@5.0.24) (2026-09-22)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.11

## @visulima/package [5.0.23](https://github.com/visulima/visulima/compare/@visulima/package@5.0.22...@visulima/package@5.0.23) (2026-09-21)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.10

## @visulima/package [5.0.22](https://github.com/visulima/visulima/compare/@visulima/package@5.0.21...@visulima/package@5.0.22) (2026-09-21)

### Miscellaneous Chores

* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([4002bfc](https://github.com/visulima/visulima/commit/4002bfcd8d3c748d7008efe208e6aaae7bd18753))


### Dependencies

* **@visulima/fs:** upgraded to 6.0.9

## @visulima/package [5.0.21](https://github.com/visulima/visulima/compare/@visulima/package@5.0.20...@visulima/package@5.0.21) (2026-09-07)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.8

## @visulima/package [5.0.20](https://github.com/visulima/visulima/compare/@visulima/package@5.0.19...@visulima/package@5.0.20) (2026-09-06)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.7

## @visulima/package [5.0.19](https://github.com/visulima/visulima/compare/@visulima/package@5.0.18...@visulima/package@5.0.19) (2026-09-03)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.6

## @visulima/package [5.0.18](https://github.com/visulima/visulima/compare/@visulima/package@5.0.17...@visulima/package@5.0.18) (2026-08-19)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.5

## @visulima/package [5.0.17](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.16...%40visulima%2Fpackage%405.0.17) (2026-08-19)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.4

## @visulima/package [5.0.16](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.15...%40visulima%2Fpackage%405.0.16) (2026-08-19)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.3

## @visulima/package [5.0.15](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.14...%40visulima%2Fpackage%405.0.15) (2026-08-18)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.2

## @visulima/package [5.0.14](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.13...%40visulima%2Fpackage%405.0.14) (2026-08-17)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.1

## @visulima/package [5.0.13](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.12...%40visulima%2Fpackage%405.0.13) (2026-08-17)

## @visulima/package [5.0.12](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.11...%40visulima%2Fpackage%405.0.12) (2026-08-08)


### Dependencies

* **@visulima/fs:** upgraded to 6.0.0
* **@visulima/path:** upgraded to 4.0.0

## @visulima/package [5.0.11](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.10...%40visulima%2Fpackage%405.0.11) (2026-08-02)


### Dependencies

* **@visulima/fs:** upgraded to 5.1.0
* **@visulima/path:** upgraded to 3.1.0

## @visulima/package [5.0.10](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.9...%40visulima%2Fpackage%405.0.10) (2026-07-27)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.11

## @visulima/package [5.0.9](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.8...%40visulima%2Fpackage%405.0.9) (2026-07-27)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.10

## @visulima/package [5.0.8](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.7...%40visulima%2Fpackage%405.0.8) (2026-07-27)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.8

## @visulima/package [5.0.7](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.6...%40visulima%2Fpackage%405.0.7) (2026-07-26)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.7

## @visulima/package [5.0.6](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.5...%40visulima%2Fpackage%405.0.6) (2026-07-26)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.6

## @visulima/package [5.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.4...%40visulima%2Fpackage%405.0.5) (2026-07-19)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.5

## @visulima/package [5.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.3...%40visulima%2Fpackage%405.0.4) (2026-07-17)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.4

## @visulima/package [5.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.2...%40visulima%2Fpackage%405.0.3) (2026-07-17)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.3

## @visulima/package [5.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.1...%40visulima%2Fpackage%405.0.2) (2026-07-15)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.2

## @visulima/package [5.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Fpackage%405.0.0...%40visulima%2Fpackage%405.0.1) (2026-07-15)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.1

## @visulima/package [5.0.0](https://github.com/visulima/visulima/compare/@visulima/package@4.1.7...@visulima/package@5.0.0) (2026-07-03)

### ⚠ BREAKING CHANGES

* **vis:** vis sbom now emits CycloneDX 1.7. Downstream consumers
pinned to a 1.6 validator must upgrade.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>
* change min node version to 22.13

### Features

* Add CycloneDX 1.6 SBOM generation with `vis sbom` command ([#611](https://github.com/visulima/visulima/issues/611)) ([1e95276](https://github.com/visulima/visulima/commit/1e9527630958722a0f0f7e79d18bb23b5a57e0df))
* **package:** add lockfile utilities ([12f9076](https://github.com/visulima/visulima/commit/12f9076ba1570bec2f2d43b58fcd31701634434e))
* **package:** recognise the modern bun.lock text lockfile ([8fec531](https://github.com/visulima/visulima/commit/8fec531a20c32857de93c801d4b42e0eff32c6a8))
* **vis:** bump sbom to cyclonedx 1.7 ([904075f](https://github.com/visulima/visulima/commit/904075fd9353e40b593d5a13f53307c584e31da7))
* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))
* **package:** 4 bug fixes ([1e2fba6](https://github.com/visulima/visulima/commit/1e2fba6b0d048f3b90f4e0b428fd984d66f1431e))
* **package:** hoist regexes, rewrite lockfile parser, resolve eslint issues ([585ed7f](https://github.com/visulima/visulima/commit/585ed7f16b3f42996bb030a8bae5f1f37a50c316))
* **package:** properly fix eslint errors in code ([56b1547](https://github.com/visulima/visulima/commit/56b15474d6edd8f33fb46cca81fa34d600df2023))
* **package:** remove remaining eslint suppressions with proper code fixes ([69efa7a](https://github.com/visulima/visulima/commit/69efa7a9c67977c491a1ec8eaded733478ed29a1))
* **package:** replace unsafe type cast with String() coercions ([4c85a5e](https://github.com/visulima/visulima/commit/4c85a5e3fdeb194a0a2bbcee24b85ee23697d3ea))
* **package:** resolve caching and ReDoS findings ([fb9e5cb](https://github.com/visulima/visulima/commit/fb9e5cb0fbb5fad2078750464845c6b223e0afc5))
* **package:** resolve eslint errors ([1ec4728](https://github.com/visulima/visulima/commit/1ec47286cfcec55ea50c51d51f198b119dd22e71))
* **package:** update package files ([586668e](https://github.com/visulima/visulima/commit/586668ee3a790163aca11ddc8f35b7bdfd740ac6))
* **package:** update packem to 2.0.0-alpha.54 ([e5b3249](https://github.com/visulima/visulima/commit/e5b3249026a425b7a42443f66a08f8f68c3d62e4))
* **package:** use intentionally malformed JSON in bad workspace fixture ([a6680e7](https://github.com/visulima/visulima/commit/a6680e7a97aeae643c26b69bc5eb6c64c28de278))
* **package:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([e409128](https://github.com/visulima/visulima/commit/e409128c02a6d801dd385ae845c1ab28ca5c09da))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* resolve failing tests across multiple packages ([2b4b6f0](https://github.com/visulima/visulima/commit/2b4b6f04169b60fdc4cf77b293015436a272c0fb))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Documentation

* **humanizer,html,iso-locale,package,tsconfig:** add comprehensive Fumadocs documentation ([19781ce](https://github.com/visulima/visulima/commit/19781ce5d27605971a9f2fdf0a99863effd98091))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* **api-platform:** apply pending lint and source updates ([3fb0043](https://github.com/visulima/visulima/commit/3fb0043a4cf35f752ca89a09a077100ae0142da8))
* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **fallow:** resolve dead-code findings ([c4125d5](https://github.com/visulima/visulima/commit/c4125d53e03ac9d90115399634535991927a96cc))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))
* jsr.json update and lock file ([73fce38](https://github.com/visulima/visulima/commit/73fce38c7cb4603f3fffb88609b1b18e2feb4937))
* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* **package:** add tsconfig.eslint.json for type-aware linting ([0355fea](https://github.com/visulima/visulima/commit/0355fea301fb7a8571da25bebd108830bc23ed04))
* **package:** apply formatter and lint fixes ([a0f4acf](https://github.com/visulima/visulima/commit/a0f4acfb15beb256edd3b62958b4e3db039757a9))
* **package:** apply pending changes ([919b214](https://github.com/visulima/visulima/commit/919b214f9659a5b4ff95ec8b35a70c10af3c4853))
* **package:** apply pending lint and source updates ([2fd1c04](https://github.com/visulima/visulima/commit/2fd1c044d9528500943368c01f9b24fd2280058c))
* **package:** apply prettier and eslint quote-style auto-fix ([0316bca](https://github.com/visulima/visulima/commit/0316bca0deca444ff12675bc760c7091ce243d31))
* **package:** apply prettier formatting ([ebb5bd1](https://github.com/visulima/visulima/commit/ebb5bd12c6b7d49811c68ea96bf62ce7e2a7d42d))
* **package:** enforce curly braces and apply lint fixes ([0df50ba](https://github.com/visulima/visulima/commit/0df50ba4f45bac67dabeb78ebfc3d555ba5aec56))
* **package:** housekeeping cleanup ([113978b](https://github.com/visulima/visulima/commit/113978b0babcfc7879514aec076f6e2d5e7afab0))
* **package:** migrate .prettierrc.cjs to prettier.config.js ([2b84ef0](https://github.com/visulima/visulima/commit/2b84ef0db67467e1360b2f1e6f9b6e96bf3dbbb0))
* **package:** migrate deps to pnpm catalogs ([301fac4](https://github.com/visulima/visulima/commit/301fac41be88df7469155649467921a72ca740a6))
* **package:** update dependencies ([fb1a43d](https://github.com/visulima/visulima/commit/fb1a43de0fd345806d76aec660d48c627d576083))
* **package:** update dependencies ([d89cde6](https://github.com/visulima/visulima/commit/d89cde6792e9036d0690cfaf9b771e26b24faac8))
* **package:** update dependencies ([4b62cf8](https://github.com/visulima/visulima/commit/4b62cf85e6ef4deac4ef01c8a7e15bcf49ecbe80))
* **package:** upgrade packem to 2.0.0-alpha.76 ([b2ef62b](https://github.com/visulima/visulima/commit/b2ef62b72a84545cb025a250cbe7e3e36b34330d))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **release:** @visulima/package@5.0.0-alpha.1 [skip ci]\n\n## @visulima/package [5.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/package@4.1.7...@visulima/package@5.0.0-alpha.1) (2025-12-07) ([b0bda06](https://github.com/visulima/visulima/commit/b0bda06f7c6b6e5bf1c909194c8501232cc6f255))
* **release:** @visulima/package@5.0.0-alpha.10 [skip ci]\n\n## @visulima/package [5.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.9...@visulima/package@5.0.0-alpha.10) (2026-04-21) ([5f618a5](https://github.com/visulima/visulima/commit/5f618a5e2b522538a086bc30a415573e7afc9c35))
* **release:** @visulima/package@5.0.0-alpha.11 [skip ci]\n\n## @visulima/package [5.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.10...@visulima/package@5.0.0-alpha.11) (2026-04-22) ([71b8477](https://github.com/visulima/visulima/commit/71b847710608a5f8f8b0047782a872b4d46c3bb6))
* **release:** @visulima/package@5.0.0-alpha.12 [skip ci]\n\n## @visulima/package [5.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.11...@visulima/package@5.0.0-alpha.12) (2026-05-04) ([2038492](https://github.com/visulima/visulima/commit/20384928affebb7be1469bd4eeb82a99514db2e7))
* **release:** @visulima/package@5.0.0-alpha.13 [skip ci]\n\n## @visulima/package [5.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.12...@visulima/package@5.0.0-alpha.13) (2026-05-06) ([77f4a8f](https://github.com/visulima/visulima/commit/77f4a8fa2f18f60999b3bf51eb977b6cecb50b0f))
* **release:** @visulima/package@5.0.0-alpha.14 [skip ci]\n\n## @visulima/package [5.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.13...@visulima/package@5.0.0-alpha.14) (2026-05-06) ([e4c2424](https://github.com/visulima/visulima/commit/e4c2424274d2293a8e18bdb3a223db1f90580f79))
* **release:** @visulima/package@5.0.0-alpha.15 [skip ci]\n\n## @visulima/package [5.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.14...@visulima/package@5.0.0-alpha.15) (2026-05-07) ([feab532](https://github.com/visulima/visulima/commit/feab5323c49b6bfa1d0c575f43d5395b06763aeb))
* **release:** @visulima/package@5.0.0-alpha.16 [skip ci]\n\n## @visulima/package [5.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.15...@visulima/package@5.0.0-alpha.16) (2026-05-07) ([f155eca](https://github.com/visulima/visulima/commit/f155eca8ebe8ab18a91040c945dd2f4d367a7088))
* **release:** @visulima/package@5.0.0-alpha.17 [skip ci]\n\n## @visulima/package [5.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.16...@visulima/package@5.0.0-alpha.17) (2026-05-10) ([4ed72b8](https://github.com/visulima/visulima/commit/4ed72b830e4775dd9e37fbd3059899d5091f8c0a))
* **release:** @visulima/package@5.0.0-alpha.18 [skip ci]\n\n## @visulima/package [5.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.17...@visulima/package@5.0.0-alpha.18) (2026-05-10) ([5e3c0d9](https://github.com/visulima/visulima/commit/5e3c0d9b2190dbf871e47e11ef9bab8c6f6888f6))
* **release:** @visulima/package@5.0.0-alpha.19 [skip ci]\n\n## @visulima/package [5.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.18...@visulima/package@5.0.0-alpha.19) (2026-05-11) ([b047ce6](https://github.com/visulima/visulima/commit/b047ce629254c3365ea6890c043b6d91510a93fc))
* **release:** @visulima/package@5.0.0-alpha.2 [skip ci]\n\n## @visulima/package [5.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.1...@visulima/package@5.0.0-alpha.2) (2025-12-11) ([288d07a](https://github.com/visulima/visulima/commit/288d07a1b806a91767eb4ccce964f937fa343272))
* **release:** @visulima/package@5.0.0-alpha.20 [skip ci]\n\n## @visulima/package [5.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.19...@visulima/package@5.0.0-alpha.20) (2026-05-11) ([a4ad900](https://github.com/visulima/visulima/commit/a4ad900b136fcd12370561bbca4a6b353c640d43))
* **release:** @visulima/package@5.0.0-alpha.21 [skip ci]\n\n## @visulima/package [5.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.20...@visulima/package@5.0.0-alpha.21) (2026-05-14) ([225dbee](https://github.com/visulima/visulima/commit/225dbeebbc56941baf6c377224eee524733287c4))
* **release:** @visulima/package@5.0.0-alpha.22 [skip ci]\n\n## @visulima/package [5.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.21...@visulima/package@5.0.0-alpha.22) (2026-05-16) ([701993e](https://github.com/visulima/visulima/commit/701993e11ab7667aa8efe50a17c3c9fb19907d18))
* **release:** @visulima/package@5.0.0-alpha.23 [skip ci]\n\n## @visulima/package [5.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.22...@visulima/package@5.0.0-alpha.23) (2026-05-19) ([c122ae5](https://github.com/visulima/visulima/commit/c122ae5fb47b6f0275472cedad6cb93a57c009f9))
* **release:** @visulima/package@5.0.0-alpha.24 [skip ci]\n\n## @visulima/package [5.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.23...@visulima/package@5.0.0-alpha.24) (2026-05-20) ([7332b29](https://github.com/visulima/visulima/commit/7332b29b8b387baab9f752e1a30375b50b151e7b))
* **release:** @visulima/package@5.0.0-alpha.25 [skip ci]\n\n## @visulima/package [5.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.24...@visulima/package@5.0.0-alpha.25) (2026-05-26) ([7e54b5c](https://github.com/visulima/visulima/commit/7e54b5cf21cb05f1924ed7eb94ea1575e6bb0d27))
* **release:** @visulima/package@5.0.0-alpha.26 [skip ci]\n\n## @visulima/package [5.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.25...@visulima/package@5.0.0-alpha.26) (2026-05-26) ([a67d180](https://github.com/visulima/visulima/commit/a67d1805caa538be86f70c47b7a2346ba7e51f74))
* **release:** @visulima/package@5.0.0-alpha.27 [skip ci]\n\n## @visulima/package [5.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.26...@visulima/package@5.0.0-alpha.27) (2026-05-27) ([4375371](https://github.com/visulima/visulima/commit/437537147321233f4831dcc2df359ccff4d49f7c))
* **release:** @visulima/package@5.0.0-alpha.28 [skip ci]\n\n## @visulima/package [5.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.27...@visulima/package@5.0.0-alpha.28) (2026-06-02) ([e801c9e](https://github.com/visulima/visulima/commit/e801c9efb4dcbde63b849ed65ee3ec25f7753954))
* **release:** @visulima/package@5.0.0-alpha.29 [skip ci]\n\n## @visulima/package [5.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.28...@visulima/package@5.0.0-alpha.29) (2026-06-04) ([829c6a2](https://github.com/visulima/visulima/commit/829c6a2491a674524bf96ea9029476348fed74db))
* **release:** @visulima/package@5.0.0-alpha.3 [skip ci]\n\n## @visulima/package [5.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.2...@visulima/package@5.0.0-alpha.3) (2025-12-27) ([e0f007f](https://github.com/visulima/visulima/commit/e0f007fc51886ef0eaf6e7e3511be1a861ae7fc5))
* **release:** @visulima/package@5.0.0-alpha.30 [skip ci]\n\n## @visulima/package [5.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.29...@visulima/package@5.0.0-alpha.30) (2026-06-04) ([372f194](https://github.com/visulima/visulima/commit/372f1948b28ef5019588eae99509326d4f1c4a25))
* **release:** @visulima/package@5.0.0-alpha.31 [skip ci]\n\n## @visulima/package [5.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.30...@visulima/package@5.0.0-alpha.31) (2026-06-13) ([c9978bd](https://github.com/visulima/visulima/commit/c9978bdb292cfa9d8783336e5dc7bd76a5ace635))
* **release:** @visulima/package@5.0.0-alpha.32 [skip ci]\n\n## @visulima/package [5.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.31...@visulima/package@5.0.0-alpha.32) (2026-06-30) ([d4e57c0](https://github.com/visulima/visulima/commit/d4e57c061b5ec9e7827580efad05181447d8b918))
* **release:** @visulima/package@5.0.0-alpha.4 [skip ci]\n\n## @visulima/package [5.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.3...@visulima/package@5.0.0-alpha.4) (2026-03-06) ([c6feda0](https://github.com/visulima/visulima/commit/c6feda06008d3880a341d8603d8b479b16930642))
* **release:** @visulima/package@5.0.0-alpha.5 [skip ci]\n\n## @visulima/package [5.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.4...@visulima/package@5.0.0-alpha.5) (2026-03-26) ([a3c2294](https://github.com/visulima/visulima/commit/a3c2294724b5661a1d90ecbbbad02b4dba0cc6c3))
* **release:** @visulima/package@5.0.0-alpha.6 [skip ci]\n\n## @visulima/package [5.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.5...@visulima/package@5.0.0-alpha.6) (2026-03-26) ([a621c5b](https://github.com/visulima/visulima/commit/a621c5bf472601fdbaa0ff300d2868742abb178a))
* **release:** @visulima/package@5.0.0-alpha.7 [skip ci]\n\n## @visulima/package [5.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.6...@visulima/package@5.0.0-alpha.7) (2026-04-08) ([340daab](https://github.com/visulima/visulima/commit/340daab55d048a6239b7d255c53b12325916f044))
* **release:** @visulima/package@5.0.0-alpha.8 [skip ci]\n\n## @visulima/package [5.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.7...@visulima/package@5.0.0-alpha.8) (2026-04-21) ([6ab8891](https://github.com/visulima/visulima/commit/6ab88912134594f9f57bdd5d41ec409d35cb96b6))
* **release:** @visulima/package@5.0.0-alpha.9 [skip ci]\n\n## @visulima/package [5.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.8...@visulima/package@5.0.0-alpha.9) (2026-04-21) ([110222d](https://github.com/visulima/visulima/commit/110222d05e230e230f4568085a3a48232ddc8a51))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))
* **tooling:** apply prettier and eslint formatting sweep ([c2c641d](https://github.com/visulima/visulima/commit/c2c641d40242e99030cb990fa01039db5e267667))
* **tooling:** remove empty dependency objects from package.json ([dc52a23](https://github.com/visulima/visulima/commit/dc52a23bc1e2d36f4ec71ca67506bf6861a02929))
* **tooling:** update dependencies ([7f6f9d3](https://github.com/visulima/visulima/commit/7f6f9d3c41b170c53659ab34b79ceb23e4e9660a))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* update the jsr.json ([864ab7e](https://github.com/visulima/visulima/commit/864ab7e71c4b5ae82f64792d1ae8debfea2c539b))
* upgrade `vitest` version to 4.0.15 in multiple package.json files and update lockfile for improved compatibility; adjust test cases for ESM package support in tooling tests ([0fba407](https://github.com/visulima/visulima/commit/0fba407e08283ba8c1c9488f99ca1f9ff676c4cf))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Code Refactoring

* replace execa with tinyexec ([56ec776](https://github.com/visulima/visulima/commit/56ec776908fe0c068c54542f3885cb29f061fea7))

### Tests

* fix cross-platform flakes in package + cerebro ([#676](https://github.com/visulima/visulima/issues/676)) ([d1afb4b](https://github.com/visulima/visulima/commit/d1afb4ba743cf18bdf9f02081539d70bdcda91e9))
* **package:** cover confirm prompt, lockfile parsers, package-json/manager, monorepo, and pnpm workspace branches ([7916131](https://github.com/visulima/visulima/commit/7916131a2206a8ebefb0817d7ae0a340fdee2ba0))
* **package:** fix broken JSON test fixture ([46141d6](https://github.com/visulima/visulima/commit/46141d6472d8de20512109200a12e79c48ddc33c))
* **package:** skip JSON-content-vs-file collision tests on Windows ([5c2d2f1](https://github.com/visulima/visulima/commit/5c2d2f15a4e0b8bf2dad70251c402d1b3fe19796))
* **package:** stop partial process stub leaking across ensurePackages tests ([7059537](https://github.com/visulima/visulima/commit/705953754fe0a64612de06ff1140a9e744b25bfe))
* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))

### Build System

* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0
* **@visulima/path:** upgraded to 3.0.0

## @visulima/package [5.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.31...@visulima/package@5.0.0-alpha.32) (2026-06-30)

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* **fallow:** resolve dead-code findings ([c4125d5](https://github.com/visulima/visulima/commit/c4125d53e03ac9d90115399634535991927a96cc))

### Tests

* **package:** skip JSON-content-vs-file collision tests on Windows ([5c2d2f1](https://github.com/visulima/visulima/commit/5c2d2f15a4e0b8bf2dad70251c402d1b3fe19796))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.33

## @visulima/package [5.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.30...@visulima/package@5.0.0-alpha.31) (2026-06-13)

### Features

* **package:** recognise the modern bun.lock text lockfile ([8fec531](https://github.com/visulima/visulima/commit/8fec531a20c32857de93c801d4b42e0eff32c6a8))

### Bug Fixes

* **package:** replace unsafe type cast with String() coercions ([4c85a5e](https://github.com/visulima/visulima/commit/4c85a5e3fdeb194a0a2bbcee24b85ee23697d3ea))
* **package:** resolve caching and ReDoS findings ([fb9e5cb](https://github.com/visulima/visulima/commit/fb9e5cb0fbb5fad2078750464845c6b223e0afc5))

### Tests

* **package:** stop partial process stub leaking across ensurePackages tests ([7059537](https://github.com/visulima/visulima/commit/705953754fe0a64612de06ff1140a9e744b25bfe))

### Build System

* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.32
* **@visulima/path:** upgraded to 3.0.0-alpha.13

## @visulima/package [5.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.29...@visulima/package@5.0.0-alpha.30) (2026-06-04)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.31

## @visulima/package [5.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.28...@visulima/package@5.0.0-alpha.29) (2026-06-04)

### Bug Fixes

* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))
* **package:** 4 bug fixes ([1e2fba6](https://github.com/visulima/visulima/commit/1e2fba6b0d048f3b90f4e0b428fd984d66f1431e))

### Tests

* fix cross-platform flakes in package + cerebro ([#676](https://github.com/visulima/visulima/issues/676)) ([d1afb4b](https://github.com/visulima/visulima/commit/d1afb4ba743cf18bdf9f02081539d70bdcda91e9))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.30
* **@visulima/path:** upgraded to 3.0.0-alpha.12

## @visulima/package [5.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.27...@visulima/package@5.0.0-alpha.28) (2026-06-02)

### Miscellaneous Chores

* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))

### Tests

* **package:** cover confirm prompt, lockfile parsers, package-json/manager, monorepo, and pnpm workspace branches ([7916131](https://github.com/visulima/visulima/commit/7916131a2206a8ebefb0817d7ae0a340fdee2ba0))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.29

## @visulima/package [5.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.26...@visulima/package@5.0.0-alpha.27) (2026-05-27)

### Bug Fixes

* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.28
* **@visulima/path:** upgraded to 3.0.0-alpha.11

## @visulima/package [5.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.25...@visulima/package@5.0.0-alpha.26) (2026-05-26)

### Miscellaneous Chores

* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.27

## @visulima/package [5.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.24...@visulima/package@5.0.0-alpha.25) (2026-05-26)

### Miscellaneous Chores

* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))

### Tests

* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.26

## @visulima/package [5.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.23...@visulima/package@5.0.0-alpha.24) (2026-05-20)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.25

## @visulima/package [5.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.22...@visulima/package@5.0.0-alpha.23) (2026-05-19)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.24

## @visulima/package [5.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.21...@visulima/package@5.0.0-alpha.22) (2026-05-16)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.23

## @visulima/package [5.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.20...@visulima/package@5.0.0-alpha.21) (2026-05-14)

### Miscellaneous Chores

* **tooling:** apply prettier and eslint formatting sweep ([c2c641d](https://github.com/visulima/visulima/commit/c2c641d40242e99030cb990fa01039db5e267667))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.22

## @visulima/package [5.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.19...@visulima/package@5.0.0-alpha.20) (2026-05-11)

### ⚠ BREAKING CHANGES

* **vis:** vis sbom now emits CycloneDX 1.7. Downstream consumers
pinned to a 1.6 validator must upgrade.

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>

### Features

* **vis:** bump sbom to cyclonedx 1.7 ([904075f](https://github.com/visulima/visulima/commit/904075fd9353e40b593d5a13f53307c584e31da7))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.21

## @visulima/package [5.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.18...@visulima/package@5.0.0-alpha.19) (2026-05-11)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.20

## @visulima/package [5.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.17...@visulima/package@5.0.0-alpha.18) (2026-05-10)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.19

## @visulima/package [5.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.16...@visulima/package@5.0.0-alpha.17) (2026-05-10)

### Code Refactoring

* replace execa with tinyexec ([56ec776](https://github.com/visulima/visulima/commit/56ec776908fe0c068c54542f3885cb29f061fea7))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.18

## @visulima/package [5.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.15...@visulima/package@5.0.0-alpha.16) (2026-05-07)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.17

## @visulima/package [5.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.14...@visulima/package@5.0.0-alpha.15) (2026-05-07)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.16

## @visulima/package [5.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.13...@visulima/package@5.0.0-alpha.14) (2026-05-06)


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.15

## @visulima/package [5.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.12...@visulima/package@5.0.0-alpha.13) (2026-05-06)

### Miscellaneous Chores

* **package:** apply prettier and eslint quote-style auto-fix ([0316bca](https://github.com/visulima/visulima/commit/0316bca0deca444ff12675bc760c7091ce243d31))
* **package:** housekeeping cleanup ([113978b](https://github.com/visulima/visulima/commit/113978b0babcfc7879514aec076f6e2d5e7afab0))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.14

## @visulima/package [5.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.11...@visulima/package@5.0.0-alpha.12) (2026-05-04)

### Miscellaneous Chores

* **package:** upgrade packem to 2.0.0-alpha.76 ([b2ef62b](https://github.com/visulima/visulima/commit/b2ef62b72a84545cb025a250cbe7e3e36b34330d))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.13

## @visulima/package [5.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.10...@visulima/package@5.0.0-alpha.11) (2026-04-22)

### Bug Fixes

* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.12
* **@visulima/path:** upgraded to 3.0.0-alpha.10

## @visulima/package [5.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.9...@visulima/package@5.0.0-alpha.10) (2026-04-21)

### Miscellaneous Chores

* jsr.json update and lock file ([73fce38](https://github.com/visulima/visulima/commit/73fce38c7cb4603f3fffb88609b1b18e2feb4937))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.11

## @visulima/package [5.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.8...@visulima/package@5.0.0-alpha.9) (2026-04-21)

### Miscellaneous Chores

* update the jsr.json ([864ab7e](https://github.com/visulima/visulima/commit/864ab7e71c4b5ae82f64792d1ae8debfea2c539b))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.10

## @visulima/package [5.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.7...@visulima/package@5.0.0-alpha.8) (2026-04-21)

### Features

* Add CycloneDX 1.6 SBOM generation with `vis sbom` command ([#611](https://github.com/visulima/visulima/issues/611)) ([1e95276](https://github.com/visulima/visulima/commit/1e9527630958722a0f0f7e79d18bb23b5a57e0df))
* **package:** add lockfile utilities ([12f9076](https://github.com/visulima/visulima/commit/12f9076ba1570bec2f2d43b58fcd31701634434e))

### Bug Fixes

* **package:** hoist regexes, rewrite lockfile parser, resolve eslint issues ([585ed7f](https://github.com/visulima/visulima/commit/585ed7f16b3f42996bb030a8bae5f1f37a50c316))

### Miscellaneous Chores

* **api-platform:** apply pending lint and source updates ([3fb0043](https://github.com/visulima/visulima/commit/3fb0043a4cf35f752ca89a09a077100ae0142da8))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* **package:** apply formatter and lint fixes ([a0f4acf](https://github.com/visulima/visulima/commit/a0f4acfb15beb256edd3b62958b4e3db039757a9))
* **package:** apply pending changes ([919b214](https://github.com/visulima/visulima/commit/919b214f9659a5b4ff95ec8b35a70c10af3c4853))
* **package:** apply pending lint and source updates ([2fd1c04](https://github.com/visulima/visulima/commit/2fd1c044d9528500943368c01f9b24fd2280058c))
* **package:** enforce curly braces and apply lint fixes ([0df50ba](https://github.com/visulima/visulima/commit/0df50ba4f45bac67dabeb78ebfc3d555ba5aec56))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.9

## @visulima/package [5.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.6...@visulima/package@5.0.0-alpha.7) (2026-04-08)

### Bug Fixes

* **package:** properly fix eslint errors in code ([56b1547](https://github.com/visulima/visulima/commit/56b15474d6edd8f33fb46cca81fa34d600df2023))
* **package:** remove remaining eslint suppressions with proper code fixes ([69efa7a](https://github.com/visulima/visulima/commit/69efa7a9c67977c491a1ec8eaded733478ed29a1))
* **package:** resolve eslint errors ([1ec4728](https://github.com/visulima/visulima/commit/1ec47286cfcec55ea50c51d51f198b119dd22e71))
* resolve failing tests across multiple packages ([2b4b6f0](https://github.com/visulima/visulima/commit/2b4b6f04169b60fdc4cf77b293015436a272c0fb))

### Miscellaneous Chores

* **package:** add tsconfig.eslint.json for type-aware linting ([0355fea](https://github.com/visulima/visulima/commit/0355fea301fb7a8571da25bebd108830bc23ed04))
* **package:** apply prettier formatting ([ebb5bd1](https://github.com/visulima/visulima/commit/ebb5bd12c6b7d49811c68ea96bf62ce7e2a7d42d))
* **package:** migrate .prettierrc.cjs to prettier.config.js ([2b84ef0](https://github.com/visulima/visulima/commit/2b84ef0db67467e1360b2f1e6f9b6e96bf3dbbb0))
* **tooling:** remove empty dependency objects from package.json ([dc52a23](https://github.com/visulima/visulima/commit/dc52a23bc1e2d36f4ec71ca67506bf6861a02929))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.7
* **@visulima/path:** upgraded to 3.0.0-alpha.8

## @visulima/package [5.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.5...@visulima/package@5.0.0-alpha.6) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Miscellaneous Chores

* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.6
* **@visulima/path:** upgraded to 3.0.0-alpha.7

## @visulima/package [5.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.4...@visulima/package@5.0.0-alpha.5) (2026-03-26)

### Bug Fixes

* **package:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([e409128](https://github.com/visulima/visulima/commit/e409128c02a6d801dd385ae845c1ab28ca5c09da))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Miscellaneous Chores

* **package:** migrate deps to pnpm catalogs ([301fac4](https://github.com/visulima/visulima/commit/301fac41be88df7469155649467921a72ca740a6))
* **package:** update dependencies ([fb1a43d](https://github.com/visulima/visulima/commit/fb1a43de0fd345806d76aec660d48c627d576083))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.5
* **@visulima/path:** upgraded to 3.0.0-alpha.6

## @visulima/package [5.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.3...@visulima/package@5.0.0-alpha.4) (2026-03-06)

### Bug Fixes

* **package:** update packem to 2.0.0-alpha.54 ([e5b3249](https://github.com/visulima/visulima/commit/e5b3249026a425b7a42443f66a08f8f68c3d62e4))
* **package:** use intentionally malformed JSON in bad workspace fixture ([a6680e7](https://github.com/visulima/visulima/commit/a6680e7a97aeae643c26b69bc5eb6c64c28de278))

### Documentation

* **humanizer,html,iso-locale,package,tsconfig:** add comprehensive Fumadocs documentation ([19781ce](https://github.com/visulima/visulima/commit/19781ce5d27605971a9f2fdf0a99863effd98091))

### Miscellaneous Chores

* **package:** update dependencies ([d89cde6](https://github.com/visulima/visulima/commit/d89cde6792e9036d0690cfaf9b771e26b24faac8))
* **package:** update dependencies ([4b62cf8](https://github.com/visulima/visulima/commit/4b62cf85e6ef4deac4ef01c8a7e15bcf49ecbe80))
* **tooling:** update dependencies ([7f6f9d3](https://github.com/visulima/visulima/commit/7f6f9d3c41b170c53659ab34b79ceb23e4e9660a))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Tests

* **package:** fix broken JSON test fixture ([46141d6](https://github.com/visulima/visulima/commit/46141d6472d8de20512109200a12e79c48ddc33c))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.4
* **@visulima/path:** upgraded to 3.0.0-alpha.5

## @visulima/package [5.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.2...@visulima/package@5.0.0-alpha.3) (2025-12-27)

### Bug Fixes

* **package:** update package files ([586668e](https://github.com/visulima/visulima/commit/586668ee3a790163aca11ddc8f35b7bdfd740ac6))

### Miscellaneous Chores

* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.3
* **@visulima/path:** upgraded to 3.0.0-alpha.4

## @visulima/package [5.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/package@5.0.0-alpha.1...@visulima/package@5.0.0-alpha.2) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.2
* **@visulima/path:** upgraded to 3.0.0-alpha.3

## @visulima/package [5.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/package@4.1.7...@visulima/package@5.0.0-alpha.1) (2025-12-07)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))

### Miscellaneous Chores

* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* upgrade `vitest` version to 4.0.15 in multiple package.json files and update lockfile for improved compatibility; adjust test cases for ESM package support in tooling tests ([0fba407](https://github.com/visulima/visulima/commit/0fba407e08283ba8c1c9488f99ca1f9ff676c4cf))


### Dependencies

* **@visulima/fs:** upgraded to 5.0.0-alpha.1

## @visulima/package [4.1.7](https://github.com/visulima/visulima/compare/@visulima/package@4.1.6...@visulima/package@4.1.7) (2025-11-19)

### Miscellaneous Chores

* **release:** update dependencies and versions across multiple packages ([39ad777](https://github.com/visulima/visulima/commit/39ad777e15aeb77d1ec4182763ab7473740ccbc4))


### Dependencies

* **@visulima/fs:** upgraded to 4.1.0

## @visulima/package [4.1.6](https://github.com/visulima/visulima/compare/@visulima/package@4.1.5...@visulima/package@4.1.6) (2025-11-13)

### Bug Fixes

* bump packem, to fix minified version of the code ([2a36ceb](https://github.com/visulima/visulima/commit/2a36ceb09251b0ca1178701a26547a871ed717a7))


### Dependencies

* **@visulima/fs:** upgraded to 4.0.6
* **@visulima/path:** upgraded to 2.0.5

## @visulima/package [4.1.5](https://github.com/visulima/visulima/compare/@visulima/package@4.1.4...@visulima/package@4.1.5) (2025-11-12)

### Bug Fixes

* **deps:** update type-fest dependency across multiple packages ([93e13be](https://github.com/visulima/visulima/commit/93e13be5248207968a96303710db2a0604d16b9b))
* update package configurations and TypeScript definitions ([b59aa59](https://github.com/visulima/visulima/commit/b59aa59dac1508216b944f4b917fb4a7ab1f70a4))

### Miscellaneous Chores

* Add jsr file to all packages for release ([#565](https://github.com/visulima/visulima/issues/565)) ([ec91652](https://github.com/visulima/visulima/commit/ec91652b4e4112adf14ba152c1239a7703ba425a))
* update license files and clean up TypeScript definitions ([fe668cc](https://github.com/visulima/visulima/commit/fe668cc26de23591d4df54a0954455ebbe31b22d))


### Dependencies

* **@visulima/fs:** upgraded to 4.0.5
* **@visulima/path:** upgraded to 2.0.4

## @visulima/package [4.1.4](https://github.com/visulima/visulima/compare/@visulima/package@4.1.3...@visulima/package@4.1.4) (2025-11-07)

### Bug Fixes

* update TypeScript configurations and improve linting across multiple packages ([6f25ec7](https://github.com/visulima/visulima/commit/6f25ec7841da7246f8f9166efc5292a7089d37ee))

### Miscellaneous Chores

* update npm and pnpm configurations for monorepo optimization ([#564](https://github.com/visulima/visulima/issues/564)) ([5512b42](https://github.com/visulima/visulima/commit/5512b42f672c216b6a3c9e39035199a4ebd9a4b8))


### Dependencies

* **@visulima/fs:** upgraded to 4.0.4
* **@visulima/path:** upgraded to 2.0.3

## @visulima/package [4.1.3](https://github.com/visulima/visulima/compare/@visulima/package@4.1.2...@visulima/package@4.1.3) (2025-11-05)

### Bug Fixes

* update dependencies across multiple packages ([36a47f2](https://github.com/visulima/visulima/commit/36a47f26d65d25a7b4d8371186710e7d0ab61a2b))
* Upgraded `type-fest` to version `5.2.0` ([bd6cd53](https://github.com/visulima/visulima/commit/bd6cd5367ff102a7487372dc1ca7742a41c69ea9))

### Miscellaneous Chores

* update package dependencies and configurations ([7bfe7e7](https://github.com/visulima/visulima/commit/7bfe7e71869580900aab50efb064b4293994ed9a))


### Dependencies

* **@visulima/fs:** upgraded to 4.0.3
* **@visulima/path:** upgraded to 2.0.2

## @visulima/package [4.1.2](https://github.com/visulima/visulima/compare/@visulima/package@4.1.1...@visulima/package@4.1.2) (2025-10-21)

### Bug Fixes

* allow node v25 and updated dev deps ([8158cc5](https://github.com/visulima/visulima/commit/8158cc53ec92bd0331e8c6bd0fcbc8ab61b9320f))

### Miscellaneous Chores

* update license years and add validation rules ([b97811e](https://github.com/visulima/visulima/commit/b97811ed2d253d908c0d86b4579a0a6bc33673a8))


### Dependencies

* **@visulima/fs:** upgraded to 4.0.2
* **@visulima/path:** upgraded to 2.0.1

## @visulima/package [4.1.1](https://github.com/visulima/visulima/compare/@visulima/package@4.1.0...@visulima/package@4.1.1) (2025-10-20)

### Documentation

* update migration guide for @visulima/package v4.0.0 ([695b8c3](https://github.com/visulima/visulima/commit/695b8c38c3291d4f060a22d4b53f0bf647c82cb8))

### Miscellaneous Chores

* **deps:** update package versions and dependencies ([88d8d32](https://github.com/visulima/visulima/commit/88d8d32c4629a7a06c8770369191da2cc81087cc))
* update package dependencies across multiple packages ([17e3f23](https://github.com/visulima/visulima/commit/17e3f2377c8a3f98e2eed2192c5adaf6e32558b5))


### Dependencies

* **@visulima/fs:** upgraded to 4.0.1

## @visulima/package [4.1.0](https://github.com/visulima/visulima/compare/@visulima/package@4.0.2...@visulima/package@4.1.0) (2025-10-15)

### Features

* Support pnpm package yaml and json5 ([#531](https://github.com/visulima/visulima/issues/531)) ([3b6591c](https://github.com/visulima/visulima/commit/3b6591c400be2ee435929f34f2560dac06b7cd3d))

### Bug Fixes

* update @visulima/packem to 2.0.0-alpha.32 across multiple packages for improved compatibility ([27b346e](https://github.com/visulima/visulima/commit/27b346eaa1c0fb0e420d9a9824482028307f4249))
* update LICENSE.md and package.json dependencies ([cea0533](https://github.com/visulima/visulima/commit/cea0533dda1161c2280a823d2ecaefb814818535))

### Miscellaneous Chores

* update linting commands and dependencies in package.json ([6a479b0](https://github.com/visulima/visulima/commit/6a479b04251d2bdde39ace13548b067b86d00c86))
* update package dependencies across multiple packages for improved compatibility and performance ([9567591](https://github.com/visulima/visulima/commit/9567591c415da3002f3a4fe08f8caf7ce01ca5f7))
* update type-fest dependency and adjust package configurations ([e8a1d89](https://github.com/visulima/visulima/commit/e8a1d8969f5e15f9323b1ca2a4bcff1beb8446fb))


### Dependencies

* **@visulima/fs:** upgraded to 4.0.0
* **@visulima/path:** upgraded to 2.0.0

## @visulima/package [4.0.2](https://github.com/visulima/visulima/compare/@visulima/package@4.0.1...@visulima/package@4.0.2) (2025-10-02)

### Bug Fixes

* enhance package JSON parsing with error handling for resolveCatalogs option ([c921937](https://github.com/visulima/visulima/commit/c9219378c6f561d35bb2dc9d6754356b4e46de77))

## @visulima/package [4.0.1](https://github.com/visulima/visulima/compare/@visulima/package@4.0.0...@visulima/package@4.0.1) (2025-10-02)

### Bug Fixes

* **package:** export additional pnpm types and functions ([f623d28](https://github.com/visulima/visulima/commit/f623d28b74d9e559995759646e51c1020b407d64))

## @visulima/package [4.0.0](https://github.com/visulima/visulima/compare/@visulima/package@3.6.1...@visulima/package@4.0.0) (2025-10-02)

### ⚠ BREAKING CHANGES

* **package:** - parsePackageJson is now async and returns Promise<NormalizedPackageJson>
- Removed CommonJS exports - package is now ESM-only
- All functions must be awaited when upgrading from v3.x

### Features

* **package:** add pnpm catalog protocol support with breaking changes ([#529](https://github.com/visulima/visulima/issues/529)) ([76e72bd](https://github.com/visulima/visulima/commit/76e72bdb40192f271837e90acca026ef1eb79907))

## @visulima/package [3.6.1](https://github.com/visulima/visulima/compare/@visulima/package@3.6.0...@visulima/package@3.6.1) (2025-10-01)

### Bug Fixes

* update package dependencies and remove ESLint configuration files ([f964ad7](https://github.com/visulima/visulima/commit/f964ad7d7e6e27da19b8b9b283552336192fd596))

### Miscellaneous Chores

* update LICENSE and package.json for consistency ([c2d6ad4](https://github.com/visulima/visulima/commit/c2d6ad41322581639f37c6c648919fba2986211e))

## @visulima/package [3.6.0](https://github.com/visulima/visulima/compare/@visulima/package@3.5.12...@visulima/package@3.6.0) (2025-09-30)

### Features

* **package:** enhance package installation warnings and options ([640aaf7](https://github.com/visulima/visulima/commit/640aaf76efb345565695165f8c46a95833c74b1e))

## @visulima/package [3.5.12](https://github.com/visulima/visulima/compare/@visulima/package@3.5.11...@visulima/package@3.5.12) (2025-09-23)

### Miscellaneous Chores

* update package.json and pnpm-lock.yaml to include publint@0.3.12 and adjust build/test commands to exclude shared-utils ([1f7b3c0](https://github.com/visulima/visulima/commit/1f7b3c0381d77edfeec80ea1bf57b3469e929414))


### Dependencies

* **@visulima/fs:** upgraded to 3.1.9

## @visulima/package [3.5.11](https://github.com/visulima/visulima/compare/@visulima/package@3.5.10...@visulima/package@3.5.11) (2025-09-19)

### Miscellaneous Chores

* **deps:** update build scripts and remove cross-env dependency ([7510e82](https://github.com/visulima/visulima/commit/7510e826b9235a0013fe61c82a7eb333bc4cbb78))


### Dependencies

* **@visulima/fs:** upgraded to 3.1.8

## @visulima/package [3.5.10](https://github.com/visulima/visulima/compare/@visulima/package@3.5.9...@visulima/package@3.5.10) (2025-09-12)

### Miscellaneous Chores

* update dependencies and fix linting issues ([0e802fe](https://github.com/visulima/visulima/commit/0e802fe02bb9ed791659cb5f3c77605ae5b42ec8))


### Dependencies

* **@visulima/fs:** upgraded to 3.1.7

## @visulima/package [3.5.9](https://github.com/visulima/visulima/compare/@visulima/package@3.5.8...@visulima/package@3.5.9) (2025-09-07)


### Dependencies

* **@visulima/fs:** upgraded to 3.1.6

## @visulima/package [3.5.8](https://github.com/visulima/visulima/compare/@visulima/package@3.5.7...@visulima/package@3.5.8) (2025-06-04)


### Dependencies

* **@visulima/fs:** upgraded to 3.1.5
* **@visulima/path:** upgraded to 1.4.0

## @visulima/package [3.5.7](https://github.com/visulima/visulima/compare/@visulima/package@3.5.6...@visulima/package@3.5.7) (2025-06-03)


### Dependencies

* **@visulima/fs:** upgraded to 3.1.4

## @visulima/package [3.5.6](https://github.com/visulima/visulima/compare/@visulima/package@3.5.5...@visulima/package@3.5.6) (2025-06-01)

### Bug Fixes

* **package-json:** add check to prevent installation of already installed packages ([8c0d9ff](https://github.com/visulima/visulima/commit/8c0d9ff20aaa598642ef3c6e6620dcd036770799))

## @visulima/package [3.5.5](https://github.com/visulima/visulima/compare/@visulima/package@3.5.4...@visulima/package@3.5.5) (2025-05-30)

### Bug Fixes

* **package-fixture-pkg-json:** update dependencies ([be59bd9](https://github.com/visulima/visulima/commit/be59bd979606f5ac5938e2d43d96e482e1a6ab04))
* **package:** @antfu/install-pkg is now bundled into the code ([67ee109](https://github.com/visulima/visulima/commit/67ee1090747caa99400adff0af66f1ddf7c9fd88))
* **package:** update dependencies ([ab398fe](https://github.com/visulima/visulima/commit/ab398fe3d891b91ea7c0a751c83a3d44bdb021c9))

### Styles

* cs fixes ([6570d56](https://github.com/visulima/visulima/commit/6570d568a80bd3fd4bfd73c824dc78f7e3a372f8))
* **package:** cs fix ([605d0fc](https://github.com/visulima/visulima/commit/605d0fc030334277c4a55eed06631ab95f470bdd))

### Miscellaneous Chores

* **package-fixture-ws-bad:** update fixture ([c10275b](https://github.com/visulima/visulima/commit/c10275bb3e02f2deab0c6897adbdfc192ef8d8e3))


### Dependencies

* **@visulima/fs:** upgraded to 3.1.3
* **@visulima/path:** upgraded to 1.3.6

## @visulima/package [3.5.4](https://github.com/visulima/visulima/compare/@visulima/package@3.5.3...@visulima/package@3.5.4) (2025-03-12)

### Bug Fixes

* **package:** update @inquirer/confirm, @babel/core, @inquirer/core, @inquirer/type, @pnpm/exe, @rushstack/eslint-plugin-security, and eslint-plugin-mdx to latest versions ([c6ce243](https://github.com/visulima/visulima/commit/c6ce2433e6c4fad6ebe5f8b34fc2662146ccd47a))

## @visulima/package [3.5.3](https://github.com/visulima/visulima/compare/@visulima/package@3.5.2...@visulima/package@3.5.3) (2025-03-07)

### Bug Fixes

* updated @visulima/packem and other dev deps, for better bundling size ([e940581](https://github.com/visulima/visulima/commit/e9405812201594e54dd81d17ddb74177df5f3c24))


### Dependencies

* **@visulima/fs:** upgraded to 3.1.2
* **@visulima/path:** upgraded to 1.3.5

## @visulima/package [3.5.2](https://github.com/visulima/visulima/compare/@visulima/package@3.5.1...@visulima/package@3.5.2) (2025-03-03)

### Miscellaneous Chores

* updated dev dependencies ([487a976](https://github.com/visulima/visulima/commit/487a976932dc7c39edfc19ffd3968960ff338066))


### Dependencies

* **@visulima/fs:** upgraded to 3.1.1

## @visulima/package [3.5.1](https://github.com/visulima/visulima/compare/@visulima/package@3.5.0...@visulima/package@3.5.1) (2025-01-29)


### Dependencies

* **@visulima/fs:** upgraded to 3.1.0

## @visulima/package [3.5.0](https://github.com/visulima/visulima/compare/@visulima/package@3.4.8...@visulima/package@3.5.0) (2025-01-26)

### Features

* **package:** adding strict parsing to findPackageJson, findPackageJsonSync and parsePackageJson ([#485](https://github.com/visulima/visulima/issues/485)) ([67636d2](https://github.com/visulima/visulima/commit/67636d2022bca95c60d92e5b7ccbdd9cbe0bd9e9))

## @visulima/package [3.4.8](https://github.com/visulima/visulima/compare/@visulima/package@3.4.7...@visulima/package@3.4.8) (2025-01-25)

### Bug Fixes

* fixed wrong node version range in package.json ([4ae2929](https://github.com/visulima/visulima/commit/4ae292984681c71a770e4d4560432f7b7c5a141a))

### Miscellaneous Chores

* fixed typescript url ([fe65a8c](https://github.com/visulima/visulima/commit/fe65a8c0296ece7ee26474c70d065b06d4d0da89))


### Dependencies

* **@visulima/fs:** upgraded to 3.0.1
* **@visulima/path:** upgraded to 1.3.4

## @visulima/package [3.4.7](https://github.com/visulima/visulima/compare/@visulima/package@3.4.6...@visulima/package@3.4.7) (2025-01-25)

### Miscellaneous Chores

* updated all dev dependencies ([37fb298](https://github.com/visulima/visulima/commit/37fb298b2af7c63be64252024e54bb3af6ddabec))


### Dependencies

* **@visulima/fs:** upgraded to 3.0.0

## @visulima/package [3.4.6](https://github.com/visulima/visulima/compare/@visulima/package@3.4.5...@visulima/package@3.4.6) (2025-01-22)

### Bug Fixes

* **package:** updated @inquirer/confirm to ^5.1.3 and all dev deps ([c8affca](https://github.com/visulima/visulima/commit/c8affca010f813d6690df281efa646b5c06c1b48))

### Miscellaneous Chores

* lock file update, added dedupe lint command ([5ba7093](https://github.com/visulima/visulima/commit/5ba7093fefaca7ed2fce6b0cf6069a53c300456a))


### Dependencies

* **@visulima/fs:** upgraded to 2.3.8

## @visulima/package [3.4.5](https://github.com/visulima/visulima/compare/@visulima/package@3.4.4...@visulima/package@3.4.5) (2025-01-16)

### Bug Fixes

* **package:** exported FindPackageJsonCache for findPackageJson and findPackageJsonSync ([36e241c](https://github.com/visulima/visulima/commit/36e241c70f6b9cfeca09e00ece699e79d792e778))

## @visulima/package [3.4.4](https://github.com/visulima/visulima/compare/@visulima/package@3.4.3...@visulima/package@3.4.4) (2025-01-13)


### Dependencies

* **@visulima/fs:** upgraded to 2.3.7
* **@visulima/path:** upgraded to 1.3.3

## @visulima/package [3.4.3](https://github.com/visulima/visulima/compare/@visulima/package@3.4.2...@visulima/package@3.4.3) (2025-01-12)

### Bug Fixes

* **package:** updated @antfu/install-pkg to v1, @inquirer/confirm 5.1.2 and all dev deps ([a30e052](https://github.com/visulima/visulima/commit/a30e05260417546889d3ff32bba33075a337472f))


### Dependencies

* **@visulima/fs:** upgraded to 2.3.6
* **@visulima/path:** upgraded to 1.3.2

## @visulima/package [3.4.2](https://github.com/visulima/visulima/compare/@visulima/package@3.4.1...@visulima/package@3.4.2) (2025-01-08)


### Dependencies

* **@visulima/fs:** upgraded to 2.3.5
* **@visulima/path:** upgraded to 1.3.1

## @visulima/package [3.4.1](https://github.com/visulima/visulima/compare/@visulima/package@3.4.0...@visulima/package@3.4.1) (2025-01-08)


### Dependencies

* **@visulima/fs:** upgraded to 2.3.4
* **@visulima/path:** upgraded to 1.3.0

## @visulima/package [3.4.0](https://github.com/visulima/visulima/compare/@visulima/package@3.3.0...@visulima/package@3.4.0) (2025-01-03)

### Features

* **package:** ensurePackages confirm message key support now a function call ([aa8d64c](https://github.com/visulima/visulima/commit/aa8d64c72103d13996f922ec7aa4de74dafe0f1d))

## @visulima/package [3.3.0](https://github.com/visulima/visulima/compare/@visulima/package@3.2.2...@visulima/package@3.3.0) (2025-01-02)

### Features

* added new ensurePackages function to install missing packages ([20c05c0](https://github.com/visulima/visulima/commit/20c05c02e32b7c601f42e46bb2d49fe5db87e117))

## @visulima/package [3.2.2](https://github.com/visulima/visulima/compare/@visulima/package@3.2.1...@visulima/package@3.2.2) (2024-12-31)


### Dependencies

* **@visulima/fs:** upgraded to 2.3.3
* **@visulima/path:** upgraded to 1.2.0

## @visulima/package [3.2.1](https://github.com/visulima/visulima/compare/@visulima/package@3.2.0...@visulima/package@3.2.1) (2024-12-27)

### Bug Fixes

* **fs:** added missing yaml to dependencies ([210b995](https://github.com/visulima/visulima/commit/210b99503da7a30ceb3aa01019ae7d3f8bed6807))

### Miscellaneous Chores

* updated dev dependencies ([9de2eab](https://github.com/visulima/visulima/commit/9de2eab91e95c8b9289d12f863a5167218770650))


### Dependencies

* **@visulima/fs:** upgraded to 2.3.2

## @visulima/package [3.2.0](https://github.com/visulima/visulima/compare/@visulima/package@3.1.6...@visulima/package@3.2.0) (2024-12-16)

### Features

* **package:** added new generateMissingPackagesInstallMessage function ([4503cd8](https://github.com/visulima/visulima/commit/4503cd8db2c09f705d8261a73dc47bc10fa24b31))

## @visulima/package [3.1.6](https://github.com/visulima/visulima/compare/@visulima/package@3.1.5...@visulima/package@3.1.6) (2024-12-12)

### Bug Fixes

* allow node v23 ([8ca929a](https://github.com/visulima/visulima/commit/8ca929af311ce8036cbbfde68b6db05381b860a5))
* allowed node 23, updated dev dependencies ([f99d34e](https://github.com/visulima/visulima/commit/f99d34e01f6b13be8586a1b5d37dc8b8df0a5817))
* updated packem to v1.8.2 ([23f869b](https://github.com/visulima/visulima/commit/23f869b4120856cc97e2bffa6d508e2ae30420ea))
* updated packem to v1.9.2 ([47bdc2d](https://github.com/visulima/visulima/commit/47bdc2dfaeca4e7014dbe7772eae2fdf8c8b35bb))

### Styles

* cs fixes ([46d31e0](https://github.com/visulima/visulima/commit/46d31e082e1865262bf380859c14fabd28ff456d))

### Miscellaneous Chores

* **package:** removed old dev dependency ([827e535](https://github.com/visulima/visulima/commit/827e535ac360b05b34503f0ef143bf9ee3d4b4ef))
* updated dev dependencies ([a916944](https://github.com/visulima/visulima/commit/a916944b888bb34c34b0c54328b38d29e4399857))


### Dependencies

* **@visulima/fs:** upgraded to 2.3.1
* **@visulima/path:** upgraded to 1.1.2

## @visulima/package [3.1.5](https://github.com/visulima/visulima/compare/@visulima/package@3.1.4...@visulima/package@3.1.5) (2024-10-25)


### Dependencies

* **@visulima/fs:** upgraded to 2.3.0

## @visulima/package [3.1.4](https://github.com/visulima/visulima/compare/@visulima/package@3.1.3...@visulima/package@3.1.4) (2024-10-05)


### Dependencies

* **@visulima/fs:** upgraded to 2.2.2
* **@visulima/path:** upgraded to 1.1.1

## @visulima/package [3.1.3](https://github.com/visulima/visulima/compare/@visulima/package@3.1.2...@visulima/package@3.1.3) (2024-10-05)

### Bug Fixes

* **package:** fixed typing of findup fn, update dev dependencies ([6f15edc](https://github.com/visulima/visulima/commit/6f15edceaade689df3eebc9b87dd12fd09d3bdfb))


### Dependencies

* **@visulima/fs:** upgraded to 2.2.1
* **@visulima/path:** upgraded to 1.1.0

## @visulima/package [3.1.2](https://github.com/visulima/visulima/compare/@visulima/package@3.1.1...@visulima/package@3.1.2) (2024-09-29)


### Dependencies

* **@visulima/fs:** upgraded to 2.2.0

## @visulima/package [3.1.1](https://github.com/visulima/visulima/compare/@visulima/package@3.1.0...@visulima/package@3.1.1) (2024-09-24)

### Bug Fixes

* update packem to v1 ([05f3bc9](https://github.com/visulima/visulima/commit/05f3bc960df10a1602e24f9066e2b0117951a877))
* updated esbuild from v0.23 to v0.24 ([3793010](https://github.com/visulima/visulima/commit/3793010d0d549c0d41f85dea04b8436251be5fe8))

### Miscellaneous Chores

* updated dev dependencies ([05edb67](https://github.com/visulima/visulima/commit/05edb671285b1cc42875223314b24212e6a12588))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.18
* **@visulima/path:** upgraded to 1.0.9

## @visulima/package [3.1.0](https://github.com/visulima/visulima/compare/@visulima/package@3.0.11...@visulima/package@3.1.0) (2024-09-12)

### Features

* added new getPackageJsonProperty, hasPackageJsonProperty, hasPackageJsonAnyDependency helper function for pacakge.json ([d8f5375](https://github.com/visulima/visulima/commit/d8f5375227d9f0e70cdd0ae14b0eb9b2d2e135c5))

### Miscellaneous Chores

* **health-check:** improved tests for health-check ([4d24572](https://github.com/visulima/visulima/commit/4d24572ea3a4ad026ca3965002f29871282c6747))

## @visulima/package [3.0.11](https://github.com/visulima/visulima/compare/@visulima/package@3.0.10...@visulima/package@3.0.11) (2024-09-11)

### Bug Fixes

* fixed node10 support ([f5e78d9](https://github.com/visulima/visulima/commit/f5e78d9bff8fd603967666598b34f9338a8726b5))

### Miscellaneous Chores

* updated dev dependencies ([28b5ee5](https://github.com/visulima/visulima/commit/28b5ee5c805ca8868536418829cde7ba8c5bb8dd))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.17
* **@visulima/path:** upgraded to 1.0.8

## @visulima/package [3.0.10](https://github.com/visulima/visulima/compare/@visulima/package@3.0.9...@visulima/package@3.0.10) (2024-09-07)

### Bug Fixes

* fixed broken chunk splitting from packem ([1aaf277](https://github.com/visulima/visulima/commit/1aaf27779292d637923c5f8a220e18606e78caa2))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.16
* **@visulima/path:** upgraded to 1.0.7

## @visulima/package [3.0.9](https://github.com/visulima/visulima/compare/@visulima/package@3.0.8...@visulima/package@3.0.9) (2024-09-07)

### Bug Fixes

* added types support for node10 ([604583f](https://github.com/visulima/visulima/commit/604583fa3c24b950fafad45d17e7a1333040fd76))

### Styles

* cs fixes ([f5c4af7](https://github.com/visulima/visulima/commit/f5c4af7cfa9fc79b6d3fa60c1e48d88bffab5a08))

### Miscellaneous Chores

* update dev dependencies ([0738f98](https://github.com/visulima/visulima/commit/0738f9810478bb215ce4b2571dc8874c4c503089))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.15
* **@visulima/path:** upgraded to 1.0.6

## @visulima/package [3.0.8](https://github.com/visulima/visulima/compare/@visulima/package@3.0.7...@visulima/package@3.0.8) (2024-08-30)

### Miscellaneous Chores

* updated dev dependencies ([45c2a76](https://github.com/visulima/visulima/commit/45c2a76bc974ecb2c6b172c3af03373d4cc6a5ce))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.14
* **@visulima/path:** upgraded to 1.0.5

## @visulima/package [3.0.7](https://github.com/visulima/visulima/compare/@visulima/package@3.0.6...@visulima/package@3.0.7) (2024-08-08)

### Miscellaneous Chores

* updated dev dependencies ([da46d8e](https://github.com/visulima/visulima/commit/da46d8ef8a964c086060944172f1bd931b7bde9a))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.13

## @visulima/package [3.0.6](https://github.com/visulima/visulima/compare/@visulima/package@3.0.5...@visulima/package@3.0.6) (2024-08-04)


### Dependencies

* **@visulima/fs:** upgraded to 2.1.12
* **@visulima/path:** upgraded to 1.0.4

## @visulima/package [3.0.5](https://github.com/visulima/visulima/compare/@visulima/package@3.0.4...@visulima/package@3.0.5) (2024-08-01)

### Bug Fixes

* upgraded @visulima/packem ([dc0cb57](https://github.com/visulima/visulima/commit/dc0cb5701b30f3f81404346c909fd4daf891b894))

### Styles

* cs fixes ([ee5ed6f](https://github.com/visulima/visulima/commit/ee5ed6f31bdabcfacdb0d1abd1eff2cc6207cefc))

### Miscellaneous Chores

* added private true into fixture package.json files ([4a9494c](https://github.com/visulima/visulima/commit/4a9494c642fa98f224505a1d231b5af4e73d6c79))
* updated dev dependencies ([ac67ec1](https://github.com/visulima/visulima/commit/ac67ec1bcba16175d225958e318199f60b10d179))
* updated dev dependencies and sorted the package.json ([9571572](https://github.com/visulima/visulima/commit/95715725a8ed053ca24fd1405a55205c79342ecb))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.11
* **@visulima/path:** upgraded to 1.0.3

## @visulima/package [3.0.4](https://github.com/visulima/visulima/compare/@visulima/package@3.0.3...@visulima/package@3.0.4) (2024-07-02)

### Miscellaneous Chores

* changed typescript version back to 5.4.5 ([55d28bb](https://github.com/visulima/visulima/commit/55d28bbdc103718d19f844034b38a0e8e5af798a))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.10

## @visulima/package [3.0.3](https://github.com/visulima/visulima/compare/@visulima/package@3.0.2...@visulima/package@3.0.3) (2024-07-02)


### Dependencies

* **@visulima/fs:** upgraded to 2.1.9

## @visulima/package [3.0.2](https://github.com/visulima/visulima/compare/@visulima/package@3.0.1...@visulima/package@3.0.2) (2024-07-01)

### Bug Fixes

* update dependency normalize-package-data to 6.0.2 ([d70f125](https://github.com/visulima/visulima/commit/d70f12511ee7adeb7b50f4f1de024b3e0df106e6))

### Miscellaneous Chores

* updated dev dependencies ([34df456](https://github.com/visulima/visulima/commit/34df4569f2fc074823a406c44a131c8fbae2b147))

## @visulima/package [3.0.1](https://github.com/visulima/visulima/compare/@visulima/package@3.0.0...@visulima/package@3.0.1) (2024-07-01)

### Styles

* cs fixes ([cf19938](https://github.com/visulima/visulima/commit/cf199384f25cd6e97d4041317b35b6a3cc586f88))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.8

## @visulima/package [3.0.0](https://github.com/visulima/visulima/compare/@visulima/package@2.0.1...@visulima/package@3.0.0) (2024-06-20)

### ⚠ BREAKING CHANGES

* moved findCacheDirectory, findCacheDirectorySync into a new package
Signed-off-by: prisis <d.bannert@anolilab.de>

### Features

* **find-cache-dir:** a new package out of package find-cache functions ([b9a2728](https://github.com/visulima/visulima/commit/b9a27280216a2230ca84605fe4226763b0ba5e2a))
* removed findCacheDirectory, findCacheDirectorySync from this package ([a84fa91](https://github.com/visulima/visulima/commit/a84fa9136c554ca2ee40ac2c4c8ed57a8a935ab2))

### Miscellaneous Chores

* **package:** added removed files back ([753c10c](https://github.com/visulima/visulima/commit/753c10c7d9f1bbd51bb6623b09de9d42e5f54d24))

## @visulima/package [2.0.1](https://github.com/visulima/visulima/compare/@visulima/package@2.0.0...@visulima/package@2.0.1) (2024-06-19)

### Bug Fixes

* **package:** removed TsConfigJson export ([efbdf58](https://github.com/visulima/visulima/commit/efbdf58b7faaa3c1927d45f0a8cfd13fed6662e6))

### Miscellaneous Chores

* updated dev dependencies ([de0f8a6](https://github.com/visulima/visulima/commit/de0f8a6b9030acbc044e5bc0f78091fb1ec89a28))

## @visulima/package [2.0.0](https://github.com/visulima/visulima/compare/@visulima/package@1.10.3...@visulima/package@2.0.0) (2024-06-17)

### ⚠ BREAKING CHANGES

* **package:** You can find all ts-config function inside the new @visulima/tsconfig package
Signed-off-by: prisis <d.bannert@anolilab.de>

### Features

* **package:** moved all ts-config helpers into a new package ([17871de](https://github.com/visulima/visulima/commit/17871de99ca3e70a558141af78031f3f15c2186b))
* **tsconfig:** new package for tsconfig out of @visulima/package ([98f5e12](https://github.com/visulima/visulima/commit/98f5e12c43430a03f783e2e44692e431c9a1915a))

### Miscellaneous Chores

* **package:** removed not used package ([52b0cc2](https://github.com/visulima/visulima/commit/52b0cc2b142c0ce1b75debdff536fe196c7eb603))

## @visulima/package [1.10.3](https://github.com/visulima/visulima/compare/@visulima/package@1.10.2...@visulima/package@1.10.3) (2024-06-17)

### Miscellaneous Chores

* updated dev dependencies ([c889486](https://github.com/visulima/visulima/commit/c889486f8980741f459b993648c1b6d0815e3d66))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.7

## @visulima/package [1.10.2](https://github.com/visulima/visulima/compare/@visulima/package@1.10.1...@visulima/package@1.10.2) (2024-06-16)

### Styles

* fixed found code style issue with eslint and prettier ([114e9c9](https://github.com/visulima/visulima/commit/114e9c9f23518cbfa3814af6cee868233431f312))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.6

## @visulima/package [1.10.1](https://github.com/visulima/visulima/compare/@visulima/package@1.10.0...@visulima/package@1.10.1) (2024-06-11)

### Miscellaneous Chores

* updated all dev deps ([ef143ce](https://github.com/visulima/visulima/commit/ef143ce2e15952a0910aa5c8bd78d25de9ebd7f3))


### Dependencies

* **@visulima/fs:** upgraded to 2.1.5

## @visulima/package [1.10.0](https://github.com/visulima/visulima/compare/@visulima/package@1.9.2...@visulima/package@1.10.0) (2024-06-11)


### Features

* **inspector:** new inspector package ([#419](https://github.com/visulima/visulima/issues/419)) ([1dc58dd](https://github.com/visulima/visulima/commit/1dc58dd97aabb8e45795274a3fc1a460c005ebbb))


### Styles

* cs fixes ([253af1e](https://github.com/visulima/visulima/commit/253af1e788c9544a2286dc0018c6549f62ca6c7b))


### Build System

* fixed found audit error, updated all dev package deps, updated deps in apps and examples ([4c51950](https://github.com/visulima/visulima/commit/4c519500dc5504579d35725572920658999885cb))

## @visulima/package [1.9.2](https://github.com/visulima/visulima/compare/@visulima/package@1.9.1...@visulima/package@1.9.2) (2024-06-06)


### Bug Fixes

* allow node v22 ([890d457](https://github.com/visulima/visulima/commit/890d4570f18428e2463944813c0c638b3f142803))



### Dependencies

* **@visulima/fs:** upgraded to 2.1.4
* **@visulima/path:** upgraded to 1.0.2

## @visulima/package [1.9.1](https://github.com/visulima/visulima/compare/@visulima/package@1.9.0...@visulima/package@1.9.1) (2024-06-05)


### Miscellaneous Chores

* updated dev dependencies ([a2e0504](https://github.com/visulima/visulima/commit/a2e0504dc239049434c2482756ff15bdbaac9b54))



### Dependencies

* **@visulima/fs:** upgraded to 2.1.3

## @visulima/package [1.9.0](https://github.com/visulima/visulima/compare/@visulima/package@1.8.4...@visulima/package@1.9.0) (2024-05-31)


### Features

* **package:** added new findMonorepoRootSync func, improved find-cache-dir, added new exports entry ([15cbed5](https://github.com/visulima/visulima/commit/15cbed586279dfe5a8388eee255a783570a18a0c))

## @visulima/package [1.8.4](https://github.com/visulima/visulima/compare/@visulima/package@1.8.3...@visulima/package@1.8.4) (2024-05-31)


### Bug Fixes

* **package:** fixed finding of cache folder in a monorepo ([ccec0b7](https://github.com/visulima/visulima/commit/ccec0b7fa74fe0e6c01e88f0bc91dc81e0a56870))

## @visulima/package [1.8.3](https://github.com/visulima/visulima/compare/@visulima/package@1.8.2...@visulima/package@1.8.3) (2024-05-28)


### Bug Fixes

* **package:** exposed missing implicitBaseUrlSymbol, readTsConfig, wr… ([#416](https://github.com/visulima/visulima/issues/416)) ([6e3d431](https://github.com/visulima/visulima/commit/6e3d431611850ae1bab2305f1112d2ece6f239f3))

## @visulima/package [1.8.2](https://github.com/visulima/visulima/compare/@visulima/package@1.8.1...@visulima/package@1.8.2) (2024-05-24)


### Bug Fixes

* changed pathe to @visulima/path ([#410](https://github.com/visulima/visulima/issues/410)) ([bfe1287](https://github.com/visulima/visulima/commit/bfe1287aff6d28d5dca302fd4d58c1f6234ce0bb))


### Miscellaneous Chores

* changed semantic-release-npm to pnpm ([b6d100a](https://github.com/visulima/visulima/commit/b6d100a2bf3fd026577be48726a37754947f0973))
* fixed wrong named folders to integration, added TEST_PROD_BUILD ([1b826f5](https://github.com/visulima/visulima/commit/1b826f5baf8285847199de9ede8fbdbadf201ad6))



### Dependencies

* **@visulima/fs:** upgraded to 2.1.2
* **@visulima/path:** upgraded to 1.0.1

## @visulima/package [1.8.1](https://github.com/visulima/visulima/compare/@visulima/package@1.8.0...@visulima/package@1.8.1) (2024-05-15)


### Reverts

* **package:** revert wrong bump of version ([e41910f](https://github.com/visulima/visulima/commit/e41910fe96c22851649a6a8c1f30c0cfc70ba35c))



### Dependencies

* **@visulima/fs:** upgraded to 2.1.1

## @visulima/package [1.7.6](https://github.com/visulima/visulima/compare/@visulima/package@1.7.5...@visulima/package@1.7.6) (2024-05-07)


### Bug Fixes

* **package:** symlinks shouldn't be resolved to a real path ([#394](https://github.com/visulima/visulima/issues/394)) ([c504321](https://github.com/visulima/visulima/commit/c504321a05de761eda2c310eaf2e9b272fa0832e))

## @visulima/package [1.7.5](https://github.com/visulima/visulima/compare/@visulima/package@1.7.4...@visulima/package@1.7.5) (2024-05-06)



### Dependencies

* **@visulima/fs:** upgraded to 2.1.0

## @visulima/package [1.7.4](https://github.com/visulima/visulima/compare/@visulima/package@1.7.3...@visulima/package@1.7.4) (2024-05-03)


### Bug Fixes

* updated type-fest to version ^4.18.1 ([ab96053](https://github.com/visulima/visulima/commit/ab9605355b6d84d1662fa19ef919682c33e68b5b))



### Dependencies

* **@visulima/fs:** upgraded to 2.0.9

## @visulima/package [1.7.3](https://github.com/visulima/visulima/compare/@visulima/package@1.7.2...@visulima/package@1.7.3) (2024-04-27)


### Bug Fixes

* **deps:** updated type-fest dep ([93445aa](https://github.com/visulima/visulima/commit/93445aaa7c8a5431b3ecffe5bfb90a54f635d68d))



### Dependencies

* **@visulima/fs:** upgraded to 2.0.8

## @visulima/package [1.7.2](https://github.com/visulima/visulima/compare/@visulima/package@1.7.1...@visulima/package@1.7.2) (2024-04-17)



### Dependencies

* **@visulima/fs:** upgraded to 2.0.7

## @visulima/package [1.7.1](https://github.com/visulima/visulima/compare/@visulima/package@1.7.0...@visulima/package@1.7.1) (2024-04-09)



### Dependencies

* **@visulima/fs:** upgraded to 2.0.6

## @visulima/package [1.7.0](https://github.com/visulima/visulima/compare/@visulima/package@1.6.2...@visulima/package@1.7.0) (2024-04-06)


### Features

* **package:** added new implicitBaseUrlSymbol export ([#388](https://github.com/visulima/visulima/issues/388)) ([6a14166](https://github.com/visulima/visulima/commit/6a14166508ce34ac4f5e6ab202d3a881f9ed4860))

## @visulima/package [1.6.2](https://github.com/visulima/visulima/compare/@visulima/package@1.6.1...@visulima/package@1.6.2) (2024-04-05)


### Bug Fixes

* updated type-fest and dev deps ([d7f648d](https://github.com/visulima/visulima/commit/d7f648debdb10eeeb4b8942c45b2e6f6ead560e2))



### Dependencies

* **@visulima/fs:** upgraded to 2.0.5

## @visulima/package [1.6.1](https://github.com/visulima/visulima/compare/@visulima/package@1.6.0...@visulima/package@1.6.1) (2024-04-02)



### Dependencies

* **@visulima/fs:** upgraded to 2.0.4

## @visulima/package [1.6.0](https://github.com/visulima/visulima/compare/@visulima/package@1.5.3...@visulima/package@1.6.0) (2024-04-02)


### Features

* **package:** added new findPackageManagerSync and NotFoundPackageError ([8648de4](https://github.com/visulima/visulima/commit/8648de4f4ce1fa4b083646eb1245821a7465e55b))


### Bug Fixes

* extended PackageNotFoundError, added missing tests ([63223c2](https://github.com/visulima/visulima/commit/63223c2cae1e6cefece97c8988c27da3d259a6ec))
* fixed broken commit ([8917816](https://github.com/visulima/visulima/commit/89178166ff5d18717fd2afb3c1c5d6c2bfb09602))

## @visulima/package [1.5.3](https://github.com/visulima/visulima/compare/@visulima/package@1.5.2...@visulima/package@1.5.3) (2024-04-01)


### Bug Fixes

* **package:** added missing export ([fa6a9f2](https://github.com/visulima/visulima/commit/fa6a9f2d0d2c4eead9389f937d36efab7d5263fd))

## @visulima/package [1.5.2](https://github.com/visulima/visulima/compare/@visulima/package@1.5.1...@visulima/package@1.5.2) (2024-03-30)


### Bug Fixes

* updated dev dependencies and type-fest ([1df1a35](https://github.com/visulima/visulima/commit/1df1a353f0bc7968087d5c68e0712c262837535b))



### Dependencies

* **@visulima/fs:** upgraded to 2.0.3

## @visulima/package [1.5.1](https://github.com/visulima/visulima/compare/@visulima/package@1.5.0...@visulima/package@1.5.1) (2024-03-27)


### Bug Fixes

* added missing os key to package.json ([4ad1268](https://github.com/visulima/visulima/commit/4ad1268ed12cbdcf60aeb46d4c052ed1696bc150))



### Dependencies

* **@visulima/fs:** upgraded to 2.0.2

## @visulima/package [1.5.0](https://github.com/visulima/visulima/compare/@visulima/package@1.4.3...@visulima/package@1.5.0) (2024-03-25)


### Features

* **package:** added findCacheDirectory, findCacheDirectorySync and findPackageRootSync ([#366](https://github.com/visulima/visulima/issues/366)) ([b96f8bf](https://github.com/visulima/visulima/commit/b96f8bf66540dc88b4479dae9e9dfbd1e21296ca))

## @visulima/package [1.4.3](https://github.com/visulima/visulima/compare/@visulima/package@1.4.2...@visulima/package@1.4.3) (2024-03-24)



### Dependencies

* **@visulima/fs:** upgraded to 2.0.1

## @visulima/package [1.4.2](https://github.com/visulima/visulima/compare/@visulima/package@1.4.1...@visulima/package@1.4.2) (2024-03-23)


### Bug Fixes

* **package:** adjusted error message ([a9a38b6](https://github.com/visulima/visulima/commit/a9a38b602c56b87d2cef700d5d55e46e873f0ef6))



### Dependencies

* **@visulima/fs:** upgraded to 2.0.0

## @visulima/package [1.4.1](https://github.com/visulima/visulima/compare/@visulima/package@1.4.0...@visulima/package@1.4.1) (2024-03-22)


### Bug Fixes

* **package:** updated type-fest ([1c63351](https://github.com/visulima/visulima/commit/1c63351b019265f9ea85356c543945c48f5e641e))



### Dependencies

* **@visulima/fs:** upgraded to 1.11.1

## @visulima/package [1.4.0](https://github.com/visulima/visulima/compare/@visulima/package@1.3.5...@visulima/package@1.4.0) (2024-03-22)


### Features

* switched get-tsconfig with internal code, add cache ([#360](https://github.com/visulima/visulima/issues/360)) ([3cdd387](https://github.com/visulima/visulima/commit/3cdd38793f6413edfbbc1af48a5a27fc8d4a9172))

## @visulima/package [1.3.5](https://github.com/visulima/visulima/compare/@visulima/package@1.3.4...@visulima/package@1.3.5) (2024-03-20)



### Dependencies

* **@visulima/fs:** upgraded to 1.11.0

## @visulima/package [1.3.4](https://github.com/visulima/visulima/compare/@visulima/package@1.3.3...@visulima/package@1.3.4) (2024-03-19)



### Dependencies

* **@visulima/fs:** upgraded to 1.10.0

## @visulima/package [1.3.3](https://github.com/visulima/visulima/compare/@visulima/package@1.3.2...@visulima/package@1.3.3) (2024-03-19)



### Dependencies

* **@visulima/fs:** upgraded to 1.9.0

## @visulima/package [1.3.2](https://github.com/visulima/visulima/compare/@visulima/package@1.3.1...@visulima/package@1.3.2) (2024-03-17)



### Dependencies

* **@visulima/fs:** upgraded to 1.8.0

## @visulima/package [1.3.1](https://github.com/visulima/visulima/compare/@visulima/package@1.3.0...@visulima/package@1.3.1) (2024-03-16)



### Dependencies

* **@visulima/fs:** upgraded to 1.7.1

## @visulima/package [1.3.0](https://github.com/visulima/visulima/compare/@visulima/package@1.2.10...@visulima/package@1.3.0) (2024-03-16)


### Features

* **package:** added cjs and esm export ([#335](https://github.com/visulima/visulima/issues/335)) ([62b873a](https://github.com/visulima/visulima/commit/62b873a76d2a5356e7596d3a7e299d8e51eb2fcd))



### Dependencies

* **@visulima/fs:** upgraded to 1.7.0

## @visulima/package [1.2.10](https://github.com/visulima/visulima/compare/@visulima/package@1.2.9...@visulima/package@1.2.10) (2024-03-11)


### Bug Fixes

* **package:** updated get-tsconfig ([d8d3169](https://github.com/visulima/visulima/commit/d8d31691d16b1640019ec20176560f44f903c4cf))

## @visulima/package [1.2.9](https://github.com/visulima/visulima/compare/@visulima/package@1.2.8...@visulima/package@1.2.9) (2024-03-07)


### Bug Fixes

* **package:** added missing PackageJson type export ([06e1c50](https://github.com/visulima/visulima/commit/06e1c50c269ba034df7ab319e30b33342a1a810f))

## @visulima/package [1.2.8](https://github.com/visulima/visulima/compare/@visulima/package@1.2.7...@visulima/package@1.2.8) (2024-03-04)


### Bug Fixes

* fixed all found type issues ([eaa40d1](https://github.com/visulima/visulima/commit/eaa40d11f3fc056dfddcc25404bf109587ef2862))
* minifyWhitespace on prod build, removed @tsconfig/* configs ([410cb73](https://github.com/visulima/visulima/commit/410cb737c44c445a0479bdd49b4100d5daf2d83d))

## @visulima/package [1.2.7](https://github.com/visulima/visulima/compare/@visulima/package@1.2.6...@visulima/package@1.2.7) (2024-01-19)


### Bug Fixes

* updated all deps, updated test based on eslint errors ([909f8f3](https://github.com/visulima/visulima/commit/909f8f384804d7ef140354ab44f867532dbc9847))

## @visulima/package [1.2.6](https://github.com/visulima/visulima/compare/@visulima/package@1.2.5...@visulima/package@1.2.6) (2023-11-30)


### Bug Fixes

* updated dep versions ([ed70375](https://github.com/visulima/visulima/commit/ed7037584477dbda4a8a6405a1104876e8a6c703))

## @visulima/package [1.2.5](https://github.com/visulima/visulima/compare/@visulima/package@1.2.4...@visulima/package@1.2.5) (2023-11-30)


### Bug Fixes

* **deps:** updated package deps ([b4f4ede](https://github.com/visulima/visulima/commit/b4f4eded7bbded62b341ade0017ab357336f3af2))
* update packages deps ([51113c8](https://github.com/visulima/visulima/commit/51113c88f608c517ebecee8f63086636722d2de2))

## @visulima/package [1.2.4](https://github.com/visulima/visulima/compare/@visulima/package@1.2.3...@visulima/package@1.2.4) (2023-11-07)


### Bug Fixes

* fixed the homepage url of the package ([02075ce](https://github.com/visulima/visulima/commit/02075ce997d62c1caf79690b32dd2f931e64bebe))

## @visulima/package [1.2.3](https://github.com/visulima/visulima/compare/@visulima/package@1.2.2...@visulima/package@1.2.3) (2023-11-02)


### Bug Fixes

* added node 21 support ([#226](https://github.com/visulima/visulima/issues/226)) ([bc2e6f2](https://github.com/visulima/visulima/commit/bc2e6f2ca6652c11c9fde8d52912492b5fcc502e))

## @visulima/package [1.2.2](https://github.com/visulima/visulima/compare/@visulima/package@1.2.1...@visulima/package@1.2.2) (2023-11-02)


### Bug Fixes

* update dependencies ([519d734](https://github.com/visulima/visulima/commit/519d734feccf3cf9266ceaa0f5576a53184bbc18))

## @visulima/package [1.2.1](https://github.com/visulima/visulima/compare/@visulima/package@1.2.0...@visulima/package@1.2.1) (2023-10-30)


### Bug Fixes

* update dependencies in pnpm-lock.yaml ([d3a5626](https://github.com/visulima/visulima/commit/d3a5626d2c751c3e14f592db62b583b28046dcc7))

## @visulima/package [1.2.0](https://github.com/visulima/visulima/compare/@visulima/package@1.1.0...@visulima/package@1.2.0) (2023-10-24)


### Features

* extended findTSConfig with jsconfig.json search ([13902fd](https://github.com/visulima/visulima/commit/13902fdc8d3e08719ad52dd89fcc183d9bd9d042))


### Bug Fixes

* updated deps ([4eedb60](https://github.com/visulima/visulima/commit/4eedb604c4f78cf331195e2c053dc72e1c6cf9ad))

## @visulima/package [1.1.0](https://github.com/visulima/visulima/compare/@visulima/package@1.0.0...@visulima/package@1.1.0) (2023-10-17)


### Features

* added new function that identify the initiating package-manager ([0c89c6a](https://github.com/visulima/visulima/commit/0c89c6ae32641f13ad8ac818f69ebc18d6d17f0e))


### Bug Fixes

* removed bun from the dev deps of the package lib ([95c790f](https://github.com/visulima/visulima/commit/95c790f15bc66d6ff0d4b559f4890bb896ff018e))

## @visulima/package 1.0.0 (2023-10-15)


### Features

* added new package with helper for package.json, monorepo and ts-config ([#217](https://github.com/visulima/visulima/issues/217)) ([c7946c8](https://github.com/visulima/visulima/commit/c7946c8a23c0dd715cea396251ba3d88211ce0f3))
