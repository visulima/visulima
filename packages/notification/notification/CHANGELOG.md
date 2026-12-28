## @visulima/notification [2.0.13](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.12...@visulima/notification@2.0.13) (2026-12-28)


### Dependencies

* **@visulima/email:** upgraded to 4.2.10

## @visulima/notification [2.0.12](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.11...@visulima/notification@2.0.12) (2026-12-27)


### Dependencies

* **@visulima/email:** upgraded to 4.2.9

## @visulima/notification [2.0.11](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.10...@visulima/notification@2.0.11) (2026-12-26)

### Bug Fixes

* release fixes for hostile input ([#1070](https://github.com/visulima/visulima/issues/1070)) ([fd2dd34](https://github.com/visulima/visulima/commit/fd2dd344ac5c33cdf63a70842d11fbd0f34c4b7b))


### Dependencies

* **@visulima/email:** upgraded to 4.2.8

## @visulima/notification [2.0.10](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.9...@visulima/notification@2.0.10) (2026-12-26)


### Dependencies

* **@visulima/email:** upgraded to 4.2.7

## @visulima/notification [2.0.9](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.8...@visulima/notification@2.0.9) (2026-12-26)

### Bug Fixes

* **notification:** check push endpoints and SNS ([#1062](https://github.com/visulima/visulima/issues/1062)) ([e6fdb9c](https://github.com/visulima/visulima/commit/e6fdb9c33c8ac0666f3e70151008eeb90f0de742))

## @visulima/notification [2.0.8](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.7...@visulima/notification@2.0.8) (2026-12-26)


### Dependencies

* **@visulima/email:** upgraded to 4.2.6

## @visulima/notification [2.0.7](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.6...@visulima/notification@2.0.7) (2026-12-24)


### Dependencies

* **@visulima/email:** upgraded to 4.2.5

## @visulima/notification [2.0.6](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.5...@visulima/notification@2.0.6) (2026-12-22)

### Miscellaneous Chores

* **deps:** update all dependencies and clear audit findings ([#1042](https://github.com/visulima/visulima/issues/1042)) ([3ae300c](https://github.com/visulima/visulima/commit/3ae300cc200bd8b57a9f4739ec0110347f42daa7))


### Dependencies

* **@visulima/email:** upgraded to 4.2.4

## @visulima/notification [2.0.5](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.4...@visulima/notification@2.0.5) (2026-12-16)


### Dependencies

* **@visulima/email:** upgraded to 4.2.3

## @visulima/notification [2.0.4](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.3...@visulima/notification@2.0.4) (2026-12-15)


### Dependencies

* **@visulima/email:** upgraded to 4.2.2

## @visulima/notification [2.0.3](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.2...@visulima/notification@2.0.3) (2026-11-11)


### Dependencies

* **@visulima/email:** upgraded to 4.2.1
* **@visulima/error:** upgraded to 6.1.1

## @visulima/notification [2.0.2](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.1...@visulima/notification@2.0.2) (2026-10-23)


### Dependencies

* **@visulima/email:** upgraded to 4.2.0

## @visulima/notification [2.0.1](https://github.com/visulima/visulima/compare/@visulima/notification@2.0.0...@visulima/notification@2.0.1) (2026-10-23)


### Dependencies

* **@visulima/email:** upgraded to 4.1.0

## @visulima/notification [2.0.0](https://github.com/visulima/visulima/compare/@visulima/notification@1.2.0...@visulima/notification@2.0.0) (2026-10-15)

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

* **@visulima/email:** upgraded to 4.0.0
* **@visulima/workflow:** upgraded to 4.0.0

## @visulima/notification [1.2.0](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.23...@visulima/notification@1.2.0) (2026-10-08)

### Features

* **notification:** per-message ttl and urgency for push ([#936](https://github.com/visulima/visulima/issues/936)) ([0452040](https://github.com/visulima/visulima/commit/04520405eab63a5eadf6d7af1931cc3813686a01))


### Dependencies

* **@visulima/email:** upgraded to 3.0.28

## @visulima/notification [1.1.23](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.22...@visulima/notification@1.1.23) (2026-10-05)


### Dependencies

* **@visulima/email:** upgraded to 3.0.27

## @visulima/notification [1.1.22](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.21...@visulima/notification@1.1.22) (2026-10-04)


### Dependencies

* **@visulima/email:** upgraded to 3.0.26

## @visulima/notification [1.1.21](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.20...@visulima/notification@1.1.21) (2026-10-04)


### Dependencies

* **@visulima/email:** upgraded to 3.0.25

## @visulima/notification [1.1.20](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.19...@visulima/notification@1.1.20) (2026-10-04)


### Dependencies

* **@visulima/email:** upgraded to 3.0.24

## @visulima/notification [1.1.19](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.18...@visulima/notification@1.1.19) (2026-10-03)


### Dependencies

* **@visulima/email:** upgraded to 3.0.23

## @visulima/notification [1.1.18](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.17...@visulima/notification@1.1.18) (2026-10-03)


### Dependencies

* **@visulima/email:** upgraded to 3.0.22

## @visulima/notification [1.1.17](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.16...@visulima/notification@1.1.17) (2026-10-03)


### Dependencies

* **@visulima/email:** upgraded to 3.0.21

## @visulima/notification [1.1.16](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.15...@visulima/notification@1.1.16) (2026-10-03)


### Dependencies

* **@visulima/email:** upgraded to 3.0.20

## @visulima/notification [1.1.15](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.14...@visulima/notification@1.1.15) (2026-10-02)


### Dependencies

* **@visulima/email:** upgraded to 3.0.19

## @visulima/notification [1.1.14](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.13...@visulima/notification@1.1.14) (2026-10-01)


### Dependencies

* **@visulima/email:** upgraded to 3.0.18

## @visulima/notification [1.1.13](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.12...@visulima/notification@1.1.13) (2026-09-30)


### Dependencies

* **@visulima/email:** upgraded to 3.0.17

## @visulima/notification [1.1.12](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.11...@visulima/notification@1.1.12) (2026-09-29)


### Dependencies

* **@visulima/email:** upgraded to 3.0.16

## @visulima/notification [1.1.11](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.10...@visulima/notification@1.1.11) (2026-09-28)


### Dependencies

* **@visulima/email:** upgraded to 3.0.15

## @visulima/notification [1.1.10](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.9...@visulima/notification@1.1.10) (2026-09-27)


### Dependencies

* **@visulima/email:** upgraded to 3.0.14

## @visulima/notification [1.1.9](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.8...@visulima/notification@1.1.9) (2026-09-26)


### Dependencies

* **@visulima/email:** upgraded to 3.0.13

## @visulima/notification [1.1.8](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.7...@visulima/notification@1.1.8) (2026-09-25)


### Dependencies

* **@visulima/email:** upgraded to 3.0.12

## @visulima/notification [1.1.7](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.6...@visulima/notification@1.1.7) (2026-09-24)


### Dependencies

* **@visulima/email:** upgraded to 3.0.11

## @visulima/notification [1.1.6](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.5...@visulima/notification@1.1.6) (2026-09-23)


### Dependencies

* **@visulima/email:** upgraded to 3.0.10

## @visulima/notification [1.1.5](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.4...@visulima/notification@1.1.5) (2026-09-22)


### Dependencies

* **@visulima/email:** upgraded to 3.0.9

## @visulima/notification [1.1.4](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.3...@visulima/notification@1.1.4) (2026-09-21)


### Dependencies

* **@visulima/email:** upgraded to 3.0.8

## @visulima/notification [1.1.3](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.2...@visulima/notification@1.1.3) (2026-09-21)

### Miscellaneous Chores

* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([4002bfc](https://github.com/visulima/visulima/commit/4002bfcd8d3c748d7008efe208e6aaae7bd18753))


### Dependencies

* **@visulima/email:** upgraded to 3.0.7

## @visulima/notification [1.1.2](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.1...@visulima/notification@1.1.2) (2026-09-07)


### Dependencies

* **@visulima/email:** upgraded to 3.0.6

## @visulima/notification [1.1.1](https://github.com/visulima/visulima/compare/@visulima/notification@1.1.0...@visulima/notification@1.1.1) (2026-09-06)


### Dependencies

* **@visulima/email:** upgraded to 3.0.5

## @visulima/notification [1.1.0](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.17...@visulima/notification@1.1.0) (2026-09-03)

### Features

* **notification:** add inbound channel receivers with one-call replies ([#826](https://github.com/visulima/visulima/issues/826)) ([3bd0c6f](https://github.com/visulima/visulima/commit/3bd0c6fffd8b23067fbd5a5356c74e5da4af834c))


### Dependencies

* **@visulima/email:** upgraded to 3.0.4

## @visulima/notification [1.0.17](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.16...@visulima/notification@1.0.17) (2026-08-19)


### Dependencies

* **@visulima/email:** upgraded to 3.0.3

## @visulima/notification [1.0.16](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.15...%40visulima%2Fnotification%401.0.16) (2026-08-19)


### Dependencies

* **@visulima/email:** upgraded to 3.0.2

## @visulima/notification [1.0.15](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.14...%40visulima%2Fnotification%401.0.15) (2026-08-19)


### Dependencies

* **@visulima/email:** upgraded to 3.0.1

## @visulima/notification [1.0.14](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.13...%40visulima%2Fnotification%401.0.14) (2026-08-18)


### Dependencies

* **@visulima/email:** upgraded to 3.0.0

## @visulima/notification [1.0.13](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.12...%40visulima%2Fnotification%401.0.13) (2026-08-17)


### Dependencies

* **@visulima/email:** upgraded to 2.1.9

## @visulima/notification [1.0.12](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.11...%40visulima%2Fnotification%401.0.12) (2026-08-08)


### Dependencies

* **@visulima/workflow:** upgraded to 3.0.0

## @visulima/notification [1.0.11](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.10...%40visulima%2Fnotification%401.0.11) (2026-08-02)


### Dependencies

* **@visulima/email:** upgraded to 2.1.8
* **@visulima/error:** upgraded to 6.1.0
* **@visulima/workflow:** upgraded to 2.0.0

## @visulima/notification [1.0.10](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.9...%40visulima%2Fnotification%401.0.10) (2026-07-27)


### Dependencies

* **@visulima/email:** upgraded to 2.1.7

## @visulima/notification [1.0.9](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.8...%40visulima%2Fnotification%401.0.9) (2026-07-27)


### Dependencies

* **@visulima/email:** upgraded to 2.1.6

## @visulima/notification [1.0.8](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.7...%40visulima%2Fnotification%401.0.8) (2026-07-27)


### Dependencies

* **@visulima/email:** upgraded to 2.1.5

## @visulima/notification [1.0.7](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.6...%40visulima%2Fnotification%401.0.7) (2026-07-26)


### Dependencies

* **@visulima/email:** upgraded to 2.1.4

## @visulima/notification [1.0.6](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.5...%40visulima%2Fnotification%401.0.6) (2026-07-26)


### Dependencies

* **@visulima/email:** upgraded to 2.1.3

## @visulima/notification [1.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.4...%40visulima%2Fnotification%401.0.5) (2026-07-19)


### Dependencies

* **@visulima/email:** upgraded to 2.1.2

## @visulima/notification [1.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.3...%40visulima%2Fnotification%401.0.4) (2026-07-17)


### Dependencies

* **@visulima/email:** upgraded to 2.1.1

## @visulima/notification [1.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.2...%40visulima%2Fnotification%401.0.3) (2026-07-17)


### Dependencies

* **@visulima/email:** upgraded to 2.1.0

## @visulima/notification [1.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.1...%40visulima%2Fnotification%401.0.2) (2026-07-15)


### Dependencies

* **@visulima/email:** upgraded to 2.0.0

## @visulima/notification [1.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Fnotification%401.0.0...%40visulima%2Fnotification%401.0.1) (2026-07-15)


### Dependencies

* **@visulima/email:** upgraded to 1.0.1

## @visulima/notification 1.0.0 (2026-07-03)

### Features

- **notification:** add multi-channel notification package ([88fe816](https://github.com/visulima/visulima/commit/88fe81690763e334aa403b4baa455a77557f5880))
- **notification:** add workflow steps and digest subsystems ([#698](https://github.com/visulima/visulima/issues/698)) ([81e2551](https://github.com/visulima/visulima/commit/81e2551b00508e1b5b50e96cb2aec248d938f8fc))

### Bug Fixes

- fixed hoisted package ([45d4062](https://github.com/visulima/visulima/commit/45d40626dc6930fcd457ae90d6d4293cfad92595))
- **notification:** harden webhook verifiers + dedupe crypto helpers ([22a7b74](https://github.com/visulima/visulima/commit/22a7b74504619d2c513ef3e5954a0c92d4aea972))

### Styles

- cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

- add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
- **release:** @visulima/notification@1.0.0-alpha.1 [skip ci]\n\n## @visulima/notification 1.0.0-alpha.1 (2026-06-20) ([b84e411](https://github.com/visulima/visulima/commit/b84e411424f4129bee3b9e7f15387d0a4b92d895))
- **release:** @visulima/notification@1.0.0-alpha.2 [skip ci]\n\n## @visulima/notification [1.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.1...@visulima/notification@1.0.0-alpha.2) (2026-06-23) ([7130c87](https://github.com/visulima/visulima/commit/7130c87490b0ece58713323d4791a0067b08c046))
- **release:** @visulima/notification@1.0.0-alpha.3 [skip ci]\n\n## @visulima/notification [1.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.2...@visulima/notification@1.0.0-alpha.3) (2026-06-23) ([ccf4133](https://github.com/visulima/visulima/commit/ccf41334f3162ef3cd00e654083cd338a4f70742))
- **release:** @visulima/notification@1.0.0-alpha.4 [skip ci]\n\n## @visulima/notification [1.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.3...@visulima/notification@1.0.0-alpha.4) (2026-06-30) ([da594c0](https://github.com/visulima/visulima/commit/da594c008b10319e8dae525fe19201bf36c55b28))
- **release:** @visulima/notification@1.0.0-alpha.5 [skip ci]\n\n## @visulima/notification [1.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.4...@visulima/notification@1.0.0-alpha.5) (2026-07-01) ([5bcc6dc](https://github.com/visulima/visulima/commit/5bcc6dccb58c43cbd39c3380bcbcd132c0e4fda3))
- **release:** @visulima/notification@1.0.0-alpha.6 [skip ci]\n\n## @visulima/notification [1.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.5...@visulima/notification@1.0.0-alpha.6) (2026-07-03) ([929290c](https://github.com/visulima/visulima/commit/929290c862ab215b94d0b34633998731235ab76a))
- **release:** @visulima/notification@1.0.0-alpha.7 [skip ci]\n\n## @visulima/notification [1.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.6...@visulima/notification@1.0.0-alpha.7) (2026-07-03) ([d66d5d1](https://github.com/visulima/visulima/commit/d66d5d19a44c4f59e393bf448eb02c2a743f01f2))

### Code Refactoring

- resolve fallow dead-code across 13 packages ([8c458d2](https://github.com/visulima/visulima/commit/8c458d2eb17225ed48fc4bee4569e522912e8c3d))

### Tests

- **notification:** cover provider + middleware error/guard branches ([9eff3fb](https://github.com/visulima/visulima/commit/9eff3fbf6c72f1154ec942280622f5cb9fc5f8f5))
- **notification:** cover webhook provider, unstorage queue, worker, middleware ([6a4bbb5](https://github.com/visulima/visulima/commit/6a4bbb569787f0f4a3138ed854ba89a4c7df04dd))

### Continuous Integration

- **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))
- **lint:** raise eslint job timeout and cache slow per-package eslint runs ([#717](https://github.com/visulima/visulima/issues/717)) ([c93878d](https://github.com/visulima/visulima/commit/c93878dbfa1888cc834704448ae6eefd3098597e)), closes [#713](https://github.com/visulima/visulima/issues/713)

### Dependencies

- **@visulima/email:** upgraded to 1.0.0
- **@visulima/error:** upgraded to 6.0.0
- **@visulima/workflow:** upgraded to 1.0.0

## @visulima/notification [1.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.6...@visulima/notification@1.0.0-alpha.7) (2026-07-03)

### Dependencies

- **@visulima/email:** upgraded to 1.0.0-alpha.47

## @visulima/notification [1.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.5...@visulima/notification@1.0.0-alpha.6) (2026-07-03)

### Dependencies

- **@visulima/email:** upgraded to 1.0.0-alpha.46

## @visulima/notification [1.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.4...@visulima/notification@1.0.0-alpha.5) (2026-07-01)

### Dependencies

- **@visulima/email:** upgraded to 1.0.0-alpha.45

## @visulima/notification [1.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.3...@visulima/notification@1.0.0-alpha.4) (2026-06-30)

### Styles

- cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

- add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))

### Code Refactoring

- resolve fallow dead-code across 13 packages ([8c458d2](https://github.com/visulima/visulima/commit/8c458d2eb17225ed48fc4bee4569e522912e8c3d))

### Continuous Integration

- **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))
- **lint:** raise eslint job timeout and cache slow per-package eslint runs ([#717](https://github.com/visulima/visulima/issues/717)) ([c93878d](https://github.com/visulima/visulima/commit/c93878dbfa1888cc834704448ae6eefd3098597e)), closes [#713](https://github.com/visulima/visulima/issues/713)

### Dependencies

- **@visulima/email:** upgraded to 1.0.0-alpha.44
- **@visulima/error:** upgraded to 6.0.0-alpha.35
- **@visulima/workflow:** upgraded to 1.0.0-alpha.2

## @visulima/notification [1.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.2...@visulima/notification@1.0.0-alpha.3) (2026-06-23)

### Dependencies

- **@visulima/email:** upgraded to 1.0.0-alpha.43

## @visulima/notification [1.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/notification@1.0.0-alpha.1...@visulima/notification@1.0.0-alpha.2) (2026-06-23)

### Features

- **notification:** add workflow steps and digest subsystems ([#698](https://github.com/visulima/visulima/issues/698)) ([81e2551](https://github.com/visulima/visulima/commit/81e2551b00508e1b5b50e96cb2aec248d938f8fc))

### Bug Fixes

- fixed hoisted package ([45d4062](https://github.com/visulima/visulima/commit/45d40626dc6930fcd457ae90d6d4293cfad92595))

### Dependencies

- **@visulima/email:** upgraded to 1.0.0-alpha.42
- **@visulima/workflow:** upgraded to 1.0.0-alpha.1

## @visulima/notification 1.0.0-alpha.1 (2026-06-20)

### Features

- **notification:** add multi-channel notification package ([88fe816](https://github.com/visulima/visulima/commit/88fe81690763e334aa403b4baa455a77557f5880))

### Bug Fixes

- **notification:** harden webhook verifiers + dedupe crypto helpers ([22a7b74](https://github.com/visulima/visulima/commit/22a7b74504619d2c513ef3e5954a0c92d4aea972))

### Tests

- **notification:** cover provider + middleware error/guard branches ([9eff3fb](https://github.com/visulima/visulima/commit/9eff3fbf6c72f1154ec942280622f5cb9fc5f8f5))
- **notification:** cover webhook provider, unstorage queue, worker, middleware ([6a4bbb5](https://github.com/visulima/visulima/commit/6a4bbb569787f0f4a3138ed854ba89a4c7df04dd))

### Dependencies

- **@visulima/email:** upgraded to 1.0.0-alpha.41
