## @visulima/error-handler [3.0.3](https://github.com/visulima/visulima/compare/@visulima/error-handler@3.0.2...@visulima/error-handler@3.0.3) (2026-12-22)


### Dependencies

* **@tinyhttp/accepts:** ^2.3.1 → ^2.3.3

## @visulima/error-handler [3.0.2](https://github.com/visulima/visulima/compare/@visulima/error-handler@3.0.1...@visulima/error-handler@3.0.2) (2026-11-11)


### Dependencies

* **@visulima/error:** upgraded to 6.1.1
* **ts-japi:** ^1.12.3 → ^1.12.8

## @visulima/error-handler [3.0.1](https://github.com/visulima/visulima/compare/@visulima/error-handler@3.0.0...@visulima/error-handler@3.0.1) (2026-10-16)

### Bug Fixes

* **deps:** patch critical tanstack router xss ([#977](https://github.com/visulima/visulima/issues/977)) ([9a56da4](https://github.com/visulima/visulima/commit/9a56da4873ac61d40c52c6d2bbf600d30d2d8f71))

## @visulima/error-handler [3.0.0](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.29...@visulima/error-handler@3.0.0) (2026-10-15)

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

## @visulima/error-handler [2.0.29](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.28...@visulima/error-handler@2.0.29) (2026-10-04)

## @visulima/error-handler [2.0.28](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.27...@visulima/error-handler@2.0.28) (2026-10-04)

## @visulima/error-handler [2.0.27](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.26...@visulima/error-handler@2.0.27) (2026-10-04)

## @visulima/error-handler [2.0.26](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.25...@visulima/error-handler@2.0.26) (2026-10-03)

## @visulima/error-handler [2.0.25](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.24...@visulima/error-handler@2.0.25) (2026-10-03)

## @visulima/error-handler [2.0.24](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.23...@visulima/error-handler@2.0.24) (2026-10-03)

## @visulima/error-handler [2.0.23](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.22...@visulima/error-handler@2.0.23) (2026-10-03)

## @visulima/error-handler [2.0.22](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.21...@visulima/error-handler@2.0.22) (2026-10-02)

## @visulima/error-handler [2.0.21](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.20...@visulima/error-handler@2.0.21) (2026-10-01)

## @visulima/error-handler [2.0.20](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.19...@visulima/error-handler@2.0.20) (2026-09-30)

## @visulima/error-handler [2.0.19](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.18...@visulima/error-handler@2.0.19) (2026-09-29)

## @visulima/error-handler [2.0.18](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.17...@visulima/error-handler@2.0.18) (2026-09-28)

## @visulima/error-handler [2.0.17](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.16...@visulima/error-handler@2.0.17) (2026-09-27)

## @visulima/error-handler [2.0.16](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.15...@visulima/error-handler@2.0.16) (2026-09-26)

## @visulima/error-handler [2.0.15](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.14...@visulima/error-handler@2.0.15) (2026-09-25)

## @visulima/error-handler [2.0.14](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.13...@visulima/error-handler@2.0.14) (2026-09-24)

## @visulima/error-handler [2.0.13](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.12...@visulima/error-handler@2.0.13) (2026-09-23)

## @visulima/error-handler [2.0.12](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.11...@visulima/error-handler@2.0.12) (2026-09-22)

## @visulima/error-handler [2.0.11](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.10...@visulima/error-handler@2.0.11) (2026-09-21)

## @visulima/error-handler [2.0.10](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.9...@visulima/error-handler@2.0.10) (2026-09-21)

### Miscellaneous Chores

* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([4002bfc](https://github.com/visulima/visulima/commit/4002bfcd8d3c748d7008efe208e6aaae7bd18753))

## @visulima/error-handler [2.0.9](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.8...@visulima/error-handler@2.0.9) (2026-09-07)

## @visulima/error-handler [2.0.8](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.7...@visulima/error-handler@2.0.8) (2026-09-06)

## @visulima/error-handler [2.0.7](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.6...@visulima/error-handler@2.0.7) (2026-09-03)

## @visulima/error-handler [2.0.6](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.5...@visulima/error-handler@2.0.6) (2026-08-19)

## @visulima/error-handler [2.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Ferror-handler%402.0.4...%40visulima%2Ferror-handler%402.0.5) (2026-08-19)

## @visulima/error-handler [2.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Ferror-handler%402.0.3...%40visulima%2Ferror-handler%402.0.4) (2026-08-19)

## @visulima/error-handler [2.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Ferror-handler%402.0.2...%40visulima%2Ferror-handler%402.0.3) (2026-08-18)

## @visulima/error-handler [2.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Ferror-handler%402.0.1...%40visulima%2Ferror-handler%402.0.2) (2026-08-17)

## @visulima/error-handler [2.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Ferror-handler%402.0.0...%40visulima%2Ferror-handler%402.0.1) (2026-08-02)


### Dependencies

* **@visulima/error:** upgraded to 6.1.0

## @visulima/error-handler [2.0.0](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.13...@visulima/error-handler@2.0.0) (2026-07-03)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Features

* **error-handler:** add youch-style dev HTML error inspector ([a06ff59](https://github.com/visulima/visulima/commit/a06ff59c919cf72bc70f5a60a8b7346a3ab68d76))
* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* address pr 713 code-scanning findings ([66ab1fd](https://github.com/visulima/visulima/commit/66ab1fd4f5065014dd98cea9a014ae659cea2fb0))
* **dependencies:** update hono and related packages to version 4.11.2 and update @hono/swagger-ui to version 0.5.3 ([5d3eed5](https://github.com/visulima/visulima/commit/5d3eed57d30d8216bf91484f35d39678938651fb))
* **error-debugging:** resolve eslint and formatting issues ([7d0ada8](https://github.com/visulima/visulima/commit/7d0ada8787bf624df5a7d504448a4d1b69165aba))
* **error-debugging:** resolve eslint and type-safety issues ([886dbff](https://github.com/visulima/visulima/commit/886dbffe3f744c9493fcc54e781de3fd21eebf78))
* **error-handler:** 3 bug fixes ([550c3f1](https://github.com/visulima/visulima/commit/550c3f16fb702d01c24192c434ea190e83d2a21b))
* **error-handler:** escape line separators in JSONP body regex ([3e9c4ab](https://github.com/visulima/visulima/commit/3e9c4ab05ba7e66c16c088a534a3303ba8b8f7e2))
* **error-handler:** harden jsonp output and stop leaking stack traces ([4559aa8](https://github.com/visulima/visulima/commit/4559aa89bc102f5e2be13f9b61e77f9e1f42b5ca))
* **error-handler:** harden optional-chain on NODE_ENV read for edge ([4883d90](https://github.com/visulima/visulima/commit/4883d907da3edfc93d1f4b151fe415f57dc606b4))
* **error-handler:** properly fix eslint errors in code ([591179f](https://github.com/visulima/visulima/commit/591179fb1b56587986449878a95abfc18f6d735b))
* **error-handler:** remove remaining eslint suppressions with proper code fixes ([58b05d6](https://github.com/visulima/visulima/commit/58b05d6cb5d98c29e0abe57af35120696504b22b))
* **error-handler:** remove unused [@ts-expect-error](https://github.com/ts-expect-error) on end() overload ([a8eb6a6](https://github.com/visulima/visulima/commit/a8eb6a6ab8d42c1a6881dda5c605a4d20dde069f))
* **error-handler:** resolve eslint and formatting issues ([324f5d8](https://github.com/visulima/visulima/commit/324f5d89f1bcceac4fbe44c6002040aa63be1ec9))
* **error-handler:** resolve eslint errors ([ab613b8](https://github.com/visulima/visulima/commit/ab613b8683677fd0ca7e09b06b3fe94e59df9bd0))
* **error-handler:** update package files ([a059109](https://github.com/visulima/visulima/commit/a059109774f5b961326ab917083db91cff641667))
* **error-handler:** update packem to 2.0.0-alpha.54 ([03aad29](https://github.com/visulima/visulima/commit/03aad29df5527fa431ad01b561ea296d6f1cf622))
* **error-handler:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([d453330](https://github.com/visulima/visulima/commit/d4533305f56a3e6f06e7381f639aa89ce4ae477b))
* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* resolve 5 audit vulnerabilities (simple-git, express-rate-limit, tar, file-type, hono) ([2986d77](https://github.com/visulima/visulima/commit/2986d770746afd3223a074dc1a1a0040cca56e61))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* **tests:** revert unsafe vitest autofixes from the lint sweep ([378f27c](https://github.com/visulima/visulima/commit/378f27caa370f1d3188aef2ed36d46839abc88c4))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Performance Improvements

* **error-handler:** lazy-load jsonapi and xml deps ([ecd4fa6](https://github.com/visulima/visulima/commit/ecd4fa6478ee360e4e7a4229bcb56b36f0dd4a8b))

### Documentation

* **error,error-handler,ono,inspector,source-map,vite-overlay:** add comprehensive Fumadocs documentation ([a0c8c92](https://github.com/visulima/visulima/commit/a0c8c92949cff2730fc6122f717fe344c030f366))
* prettier-format agent instructions ([71b6414](https://github.com/visulima/visulima/commit/71b6414528780ac82c4e0bb25b5f4f11faba5549))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* apply linting and formatting fixes across packages ([5d150a5](https://github.com/visulima/visulima/commit/5d150a578f9ce861c791843c683deeb849b774a9))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **dependencies:** update msw to version 2.12.6, jsdom to version 27.4.0, and [@tanstack](https://github.com/tanstack) packages to version 1.144.0 in package.json files ([1aa0236](https://github.com/visulima/visulima/commit/1aa0236e1f8190eecf7526cf2dc0f369cac02d87))
* **error-debugging:** remove empty dependency objects from package.json ([7eb7c8e](https://github.com/visulima/visulima/commit/7eb7c8eba1394e515fa77c0f56baf41c0810de2e))
* **error-debugging:** update dependencies ([6002ece](https://github.com/visulima/visulima/commit/6002ece1803b2ba8261cff42a362dd6e8ddcc3ee))
* **error-handler:** add tsconfig.eslint.json for type-aware linting ([8e52a91](https://github.com/visulima/visulima/commit/8e52a916c1b7a0262b5ef097985be5ccaa735401))
* **error-handler:** apply formatter and lint fixes ([9ab7d48](https://github.com/visulima/visulima/commit/9ab7d48758f89b434e8c463c45f94eedc4619ab9))
* **error-handler:** apply prettier and eslint quote-style auto-fix ([27f45d8](https://github.com/visulima/visulima/commit/27f45d8686fefcf9a6ca8519d4199150617dbd9a))
* **error-handler:** apply prettier formatting ([eeb50dd](https://github.com/visulima/visulima/commit/eeb50ddf301722cb7f1439001d2b1c06e88797ae))
* **error-handler:** enforce curly braces and apply lint fixes ([ced1569](https://github.com/visulima/visulima/commit/ced1569c34fde28975eda76e5e84db6d87059865))
* **error-handler:** housekeeping cleanup ([ea3f457](https://github.com/visulima/visulima/commit/ea3f457736922835b42e3b46aa83c575e76c4864))
* **error-handler:** migrate .prettierrc.cjs to prettier.config.js ([6fb8eb8](https://github.com/visulima/visulima/commit/6fb8eb8832335f8b249cded58fe78c3ee5edc000))
* **error-handler:** migrate deps to pnpm catalogs ([cc75436](https://github.com/visulima/visulima/commit/cc75436984973d46084af7aa592cb5bf45736b30))
* **error-handler:** update dependencies ([7423461](https://github.com/visulima/visulima/commit/742346112111d015094b7db7e759e422acaf52d5))
* **error-handler:** update dependencies ([306a3b8](https://github.com/visulima/visulima/commit/306a3b89dedbe6e50ff1978e3635ddea99e527e4))
* **error-handler:** update dependencies ([e84d234](https://github.com/visulima/visulima/commit/e84d234a98400af596aecc265b7121ef607237dd))
* **error-handler:** upgrade packem to 2.0.0-alpha.76 ([33bd1ff](https://github.com/visulima/visulima/commit/33bd1ffe927a6637444696b4acfd7a9052b26a8f))
* **error:** apply prettier and eslint formatting sweep ([25c5eaf](https://github.com/visulima/visulima/commit/25c5eaf4989bddfe860b52aea113b3e229fea84f))
* **fallow:** resolve dead-code findings ([c4125d5](https://github.com/visulima/visulima/commit/c4125d53e03ac9d90115399634535991927a96cc))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))
* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **release:** @visulima/error-handler@2.0.0-alpha.1 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.13...@visulima/error-handler@2.0.0-alpha.1) (2025-12-07) ([f90918d](https://github.com/visulima/visulima/commit/f90918d2eb3f7d9a707101765b0166f710756fc7))
* **release:** @visulima/error-handler@2.0.0-alpha.10 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.9...@visulima/error-handler@2.0.0-alpha.10) (2026-03-26) ([1435ae6](https://github.com/visulima/visulima/commit/1435ae67ab8b445ab2f53074f794dcb0ed55af01))
* **release:** @visulima/error-handler@2.0.0-alpha.11 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.10...@visulima/error-handler@2.0.0-alpha.11) (2026-04-08) ([8a664af](https://github.com/visulima/visulima/commit/8a664af8bd773c15b04472edb746e939e2ac5822))
* **release:** @visulima/error-handler@2.0.0-alpha.12 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.11...@visulima/error-handler@2.0.0-alpha.12) (2026-04-22) ([75bab19](https://github.com/visulima/visulima/commit/75bab19c1ef194f7b9f6ec1c0bafeae289ffbabd))
* **release:** @visulima/error-handler@2.0.0-alpha.13 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.12...@visulima/error-handler@2.0.0-alpha.13) (2026-04-30) ([e3e4be2](https://github.com/visulima/visulima/commit/e3e4be200c6b6376f64425f09bf3bb21c4138e47))
* **release:** @visulima/error-handler@2.0.0-alpha.14 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.13...@visulima/error-handler@2.0.0-alpha.14) (2026-05-04) ([49ca796](https://github.com/visulima/visulima/commit/49ca796b500aa00dee56f5e32300f04d8dfa167a))
* **release:** @visulima/error-handler@2.0.0-alpha.15 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.14...@visulima/error-handler@2.0.0-alpha.15) (2026-05-06) ([ca49985](https://github.com/visulima/visulima/commit/ca4998521f4fb37e557f43df77d0d1c0c7ab40cc))
* **release:** @visulima/error-handler@2.0.0-alpha.16 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.15...@visulima/error-handler@2.0.0-alpha.16) (2026-05-06) ([a38d4e7](https://github.com/visulima/visulima/commit/a38d4e7924e50ffcf04b0187ae8e2a130e5342a3))
* **release:** @visulima/error-handler@2.0.0-alpha.17 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.16...@visulima/error-handler@2.0.0-alpha.17) (2026-05-07) ([e8b25c5](https://github.com/visulima/visulima/commit/e8b25c596cfc128a4767b06370dcfa84f71b8d2e))
* **release:** @visulima/error-handler@2.0.0-alpha.18 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.17...@visulima/error-handler@2.0.0-alpha.18) (2026-05-07) ([d5ab746](https://github.com/visulima/visulima/commit/d5ab746ad5d753c2f17d9586dcd3c5c923b8ced5))
* **release:** @visulima/error-handler@2.0.0-alpha.19 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.18...@visulima/error-handler@2.0.0-alpha.19) (2026-05-10) ([845b713](https://github.com/visulima/visulima/commit/845b71319b473b876561521814552f69d2bfc444))
* **release:** @visulima/error-handler@2.0.0-alpha.2 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.1...@visulima/error-handler@2.0.0-alpha.2) (2025-12-08) ([a6e46a9](https://github.com/visulima/visulima/commit/a6e46a913d8ae9bf9c3543c97e171c04c1b6b8b1))
* **release:** @visulima/error-handler@2.0.0-alpha.20 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.19...@visulima/error-handler@2.0.0-alpha.20) (2026-05-10) ([124b456](https://github.com/visulima/visulima/commit/124b4560655135ca5e4e70cef6bb86997b7d5be0))
* **release:** @visulima/error-handler@2.0.0-alpha.21 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.20...@visulima/error-handler@2.0.0-alpha.21) (2026-05-11) ([34b1e70](https://github.com/visulima/visulima/commit/34b1e70d4517ce673dd5003602a5b5e883785f87))
* **release:** @visulima/error-handler@2.0.0-alpha.22 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.21...@visulima/error-handler@2.0.0-alpha.22) (2026-05-11) ([a11d7f9](https://github.com/visulima/visulima/commit/a11d7f9777125620fc712103b872b72e0adacd88))
* **release:** @visulima/error-handler@2.0.0-alpha.23 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.22...@visulima/error-handler@2.0.0-alpha.23) (2026-05-14) ([62764e4](https://github.com/visulima/visulima/commit/62764e498f864e57f0077cb6721a4be395a74620))
* **release:** @visulima/error-handler@2.0.0-alpha.24 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.23...@visulima/error-handler@2.0.0-alpha.24) (2026-05-16) ([dee5b08](https://github.com/visulima/visulima/commit/dee5b086c64fdeee0c3fd146d73c5de9b44a3a38))
* **release:** @visulima/error-handler@2.0.0-alpha.25 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.24...@visulima/error-handler@2.0.0-alpha.25) (2026-05-19) ([7c463f1](https://github.com/visulima/visulima/commit/7c463f10eb26fd0338e34efe7ddc670c065a06b7))
* **release:** @visulima/error-handler@2.0.0-alpha.26 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.25...@visulima/error-handler@2.0.0-alpha.26) (2026-05-20) ([ac8332e](https://github.com/visulima/visulima/commit/ac8332ed4b6758403e1e68b18ad4c2cf46ee8aaf))
* **release:** @visulima/error-handler@2.0.0-alpha.27 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.26...@visulima/error-handler@2.0.0-alpha.27) (2026-05-26) ([e3f379e](https://github.com/visulima/visulima/commit/e3f379ec288cbb1aa451337d2def838f9ecc6c68))
* **release:** @visulima/error-handler@2.0.0-alpha.28 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.27...@visulima/error-handler@2.0.0-alpha.28) (2026-05-27) ([252a375](https://github.com/visulima/visulima/commit/252a3756189602734d0fea517fb8d333322a90dd))
* **release:** @visulima/error-handler@2.0.0-alpha.29 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.28...@visulima/error-handler@2.0.0-alpha.29) (2026-06-02) ([3b7d10c](https://github.com/visulima/visulima/commit/3b7d10cea473ea65a254117b28dd486a4c532b54))
* **release:** @visulima/error-handler@2.0.0-alpha.3 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.2...@visulima/error-handler@2.0.0-alpha.3) (2025-12-11) ([61f1d9f](https://github.com/visulima/visulima/commit/61f1d9fc859e4b22244890d8c00be4ed91f54cf3))
* **release:** @visulima/error-handler@2.0.0-alpha.30 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.29...@visulima/error-handler@2.0.0-alpha.30) (2026-06-04) ([543c150](https://github.com/visulima/visulima/commit/543c150b3502db749bcf998253ca0fa541d334de))
* **release:** @visulima/error-handler@2.0.0-alpha.31 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.30...@visulima/error-handler@2.0.0-alpha.31) (2026-06-04) ([7244752](https://github.com/visulima/visulima/commit/7244752ceb6616aaac9b61f30072cae50c300520))
* **release:** @visulima/error-handler@2.0.0-alpha.32 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.31...@visulima/error-handler@2.0.0-alpha.32) (2026-06-13) ([3dc096e](https://github.com/visulima/visulima/commit/3dc096e6cd5a9da3c2a06bdd2a0e9473ba65528c))
* **release:** @visulima/error-handler@2.0.0-alpha.33 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.32...@visulima/error-handler@2.0.0-alpha.33) (2026-06-19) ([86ae0c3](https://github.com/visulima/visulima/commit/86ae0c344ab40492766a21e4ed4657f80a96986f))
* **release:** @visulima/error-handler@2.0.0-alpha.34 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.34](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.33...@visulima/error-handler@2.0.0-alpha.34) (2026-06-30) ([1f9bfef](https://github.com/visulima/visulima/commit/1f9bfef2e37def661ef27ed13b762761122a1a25))
* **release:** @visulima/error-handler@2.0.0-alpha.4 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.3...@visulima/error-handler@2.0.0-alpha.4) (2025-12-13) ([111afe7](https://github.com/visulima/visulima/commit/111afe701ec6beb68b46bb497003b5cb75dc20f5))
* **release:** @visulima/error-handler@2.0.0-alpha.5 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.4...@visulima/error-handler@2.0.0-alpha.5) (2025-12-27) ([0fc0dc3](https://github.com/visulima/visulima/commit/0fc0dc35f3e9debbd1e53de005924f8f2f4f1d58))
* **release:** @visulima/error-handler@2.0.0-alpha.6 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.5...@visulima/error-handler@2.0.0-alpha.6) (2026-01-17) ([db6a1a1](https://github.com/visulima/visulima/commit/db6a1a1582fa3a6dce43ad8fcda0374b054a56bd))
* **release:** @visulima/error-handler@2.0.0-alpha.7 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.6...@visulima/error-handler@2.0.0-alpha.7) (2026-03-06) ([7f7f1df](https://github.com/visulima/visulima/commit/7f7f1dfee7622c1d34e25e9c0ca91509bdb26efa))
* **release:** @visulima/error-handler@2.0.0-alpha.8 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.7...@visulima/error-handler@2.0.0-alpha.8) (2026-03-16) ([794762a](https://github.com/visulima/visulima/commit/794762af74f59418e8742ea827952d9ebdaa3fe4))
* **release:** @visulima/error-handler@2.0.0-alpha.9 [skip ci]\n\n## @visulima/error-handler [2.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.8...@visulima/error-handler@2.0.0-alpha.9) (2026-03-26) ([c5476a2](https://github.com/visulima/visulima/commit/c5476a2cb3bbc6f1cca5dbee4832c10960f5d41a))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Tests

* **error-handler:** cover negotiation, formatters, and onError paths ([9826de9](https://github.com/visulima/visulima/commit/9826de9093bf5a08c3e073390d6fc0da22ab93b1))
* **error-handler:** cover negotiator, reason-phrase and status branches ([3ad3ed0](https://github.com/visulima/visulima/commit/3ad3ed0bfac60a441091212bbc907f2440d364b3))
* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))
* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))
* tighten error-handler and tabular assertions ([cb72e51](https://github.com/visulima/visulima/commit/cb72e51e9d579fef5c4aef01af8622493bfe30f6))

### Continuous Integration

* disable isolatedDeclarationTransformer ([d5845d8](https://github.com/visulima/visulima/commit/d5845d888012fbe20a020cb2c02ec57269356e56))
* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0

## @visulima/error-handler [2.0.0-alpha.34](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.33...@visulima/error-handler@2.0.0-alpha.34) (2026-06-30)

### Bug Fixes

* address pr 713 code-scanning findings ([66ab1fd](https://github.com/visulima/visulima/commit/66ab1fd4f5065014dd98cea9a014ae659cea2fb0))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* **fallow:** resolve dead-code findings ([c4125d5](https://github.com/visulima/visulima/commit/c4125d53e03ac9d90115399634535991927a96cc))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.35

## @visulima/error-handler [2.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.32...@visulima/error-handler@2.0.0-alpha.33) (2026-06-19)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.34

## @visulima/error-handler [2.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.31...@visulima/error-handler@2.0.0-alpha.32) (2026-06-13)

### Features

* **error-handler:** add youch-style dev HTML error inspector ([a06ff59](https://github.com/visulima/visulima/commit/a06ff59c919cf72bc70f5a60a8b7346a3ab68d76))

### Bug Fixes

* **error-handler:** escape line separators in JSONP body regex ([3e9c4ab](https://github.com/visulima/visulima/commit/3e9c4ab05ba7e66c16c088a534a3303ba8b8f7e2))
* **error-handler:** harden jsonp output and stop leaking stack traces ([4559aa8](https://github.com/visulima/visulima/commit/4559aa89bc102f5e2be13f9b61e77f9e1f42b5ca))
* **error-handler:** harden optional-chain on NODE_ENV read for edge ([4883d90](https://github.com/visulima/visulima/commit/4883d907da3edfc93d1f4b151fe415f57dc606b4))

### Performance Improvements

* **error-handler:** lazy-load jsonapi and xml deps ([ecd4fa6](https://github.com/visulima/visulima/commit/ecd4fa6478ee360e4e7a4229bcb56b36f0dd4a8b))

### Tests

* tighten error-handler and tabular assertions ([cb72e51](https://github.com/visulima/visulima/commit/cb72e51e9d579fef5c4aef01af8622493bfe30f6))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.14
* **@visulima/error:** upgraded to 6.0.0-alpha.33

## @visulima/error-handler [2.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.30...@visulima/error-handler@2.0.0-alpha.31) (2026-06-04)


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.13

## @visulima/error-handler [2.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.29...@visulima/error-handler@2.0.0-alpha.30) (2026-06-04)

### Bug Fixes

* **error-handler:** 3 bug fixes ([550c3f1](https://github.com/visulima/visulima/commit/550c3f16fb702d01c24192c434ea190e83d2a21b))
* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.12
* **@visulima/error:** upgraded to 6.0.0-alpha.32

## @visulima/error-handler [2.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.28...@visulima/error-handler@2.0.0-alpha.29) (2026-06-02)

### Bug Fixes

* **tests:** revert unsafe vitest autofixes from the lint sweep ([378f27c](https://github.com/visulima/visulima/commit/378f27caa370f1d3188aef2ed36d46839abc88c4))

### Miscellaneous Chores

* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))

### Tests

* **error-handler:** cover negotiation, formatters, and onError paths ([9826de9](https://github.com/visulima/visulima/commit/9826de9093bf5a08c3e073390d6fc0da22ab93b1))
* **error-handler:** cover negotiator, reason-phrase and status branches ([3ad3ed0](https://github.com/visulima/visulima/commit/3ad3ed0bfac60a441091212bbc907f2440d364b3))
* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.31

## @visulima/error-handler [2.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.27...@visulima/error-handler@2.0.0-alpha.28) (2026-05-27)

### Bug Fixes

* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))

### Documentation

* prettier-format agent instructions ([71b6414](https://github.com/visulima/visulima/commit/71b6414528780ac82c4e0bb25b5f4f11faba5549))

### Miscellaneous Chores

* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.11
* **@visulima/error:** upgraded to 6.0.0-alpha.30

## @visulima/error-handler [2.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.26...@visulima/error-handler@2.0.0-alpha.27) (2026-05-26)

### Miscellaneous Chores

* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))

### Tests

* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.28

## @visulima/error-handler [2.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.25...@visulima/error-handler@2.0.0-alpha.26) (2026-05-20)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.27

## @visulima/error-handler [2.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.24...@visulima/error-handler@2.0.0-alpha.25) (2026-05-19)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.26

## @visulima/error-handler [2.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.23...@visulima/error-handler@2.0.0-alpha.24) (2026-05-16)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.25

## @visulima/error-handler [2.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.22...@visulima/error-handler@2.0.0-alpha.23) (2026-05-14)

### Miscellaneous Chores

* **error:** apply prettier and eslint formatting sweep ([25c5eaf](https://github.com/visulima/visulima/commit/25c5eaf4989bddfe860b52aea113b3e229fea84f))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.24

## @visulima/error-handler [2.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.21...@visulima/error-handler@2.0.0-alpha.22) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.23

## @visulima/error-handler [2.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.20...@visulima/error-handler@2.0.0-alpha.21) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.22

## @visulima/error-handler [2.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.19...@visulima/error-handler@2.0.0-alpha.20) (2026-05-10)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.21

## @visulima/error-handler [2.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.18...@visulima/error-handler@2.0.0-alpha.19) (2026-05-10)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.20

## @visulima/error-handler [2.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.17...@visulima/error-handler@2.0.0-alpha.18) (2026-05-07)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.19

## @visulima/error-handler [2.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.16...@visulima/error-handler@2.0.0-alpha.17) (2026-05-07)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.18

## @visulima/error-handler [2.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.15...@visulima/error-handler@2.0.0-alpha.16) (2026-05-06)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.17

## @visulima/error-handler [2.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.14...@visulima/error-handler@2.0.0-alpha.15) (2026-05-06)

### Miscellaneous Chores

* **error-handler:** apply prettier and eslint quote-style auto-fix ([27f45d8](https://github.com/visulima/visulima/commit/27f45d8686fefcf9a6ca8519d4199150617dbd9a))
* **error-handler:** housekeeping cleanup ([ea3f457](https://github.com/visulima/visulima/commit/ea3f457736922835b42e3b46aa83c575e76c4864))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.16

## @visulima/error-handler [2.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.13...@visulima/error-handler@2.0.0-alpha.14) (2026-05-04)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.15

## @visulima/error-handler [2.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.12...@visulima/error-handler@2.0.0-alpha.13) (2026-04-30)

### Miscellaneous Chores

* **error-handler:** upgrade packem to 2.0.0-alpha.76 ([33bd1ff](https://github.com/visulima/visulima/commit/33bd1ffe927a6637444696b4acfd7a9052b26a8f))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.14

## @visulima/error-handler [2.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.11...@visulima/error-handler@2.0.0-alpha.12) (2026-04-22)

### Bug Fixes

* **error-debugging:** resolve eslint and formatting issues ([7d0ada8](https://github.com/visulima/visulima/commit/7d0ada8787bf624df5a7d504448a4d1b69165aba))
* **error-debugging:** resolve eslint and type-safety issues ([886dbff](https://github.com/visulima/visulima/commit/886dbffe3f744c9493fcc54e781de3fd21eebf78))
* **error-handler:** remove unused [@ts-expect-error](https://github.com/ts-expect-error) on end() overload ([a8eb6a6](https://github.com/visulima/visulima/commit/a8eb6a6ab8d42c1a6881dda5c605a4d20dde069f))
* **error-handler:** resolve eslint and formatting issues ([324f5d8](https://github.com/visulima/visulima/commit/324f5d89f1bcceac4fbe44c6002040aa63be1ec9))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))

### Miscellaneous Chores

* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **error-handler:** apply formatter and lint fixes ([9ab7d48](https://github.com/visulima/visulima/commit/9ab7d48758f89b434e8c463c45f94eedc4619ab9))
* **error-handler:** enforce curly braces and apply lint fixes ([ced1569](https://github.com/visulima/visulima/commit/ced1569c34fde28975eda76e5e84db6d87059865))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))

### Continuous Integration

* disable isolatedDeclarationTransformer ([d5845d8](https://github.com/visulima/visulima/commit/d5845d888012fbe20a020cb2c02ec57269356e56))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.10

## @visulima/error-handler [2.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.10...@visulima/error-handler@2.0.0-alpha.11) (2026-04-08)

### Bug Fixes

* **error-handler:** properly fix eslint errors in code ([591179f](https://github.com/visulima/visulima/commit/591179fb1b56587986449878a95abfc18f6d735b))
* **error-handler:** remove remaining eslint suppressions with proper code fixes ([58b05d6](https://github.com/visulima/visulima/commit/58b05d6cb5d98c29e0abe57af35120696504b22b))
* **error-handler:** resolve eslint errors ([ab613b8](https://github.com/visulima/visulima/commit/ab613b8683677fd0ca7e09b06b3fe94e59df9bd0))

### Miscellaneous Chores

* apply linting and formatting fixes across packages ([5d150a5](https://github.com/visulima/visulima/commit/5d150a578f9ce861c791843c683deeb849b774a9))
* **error-debugging:** remove empty dependency objects from package.json ([7eb7c8e](https://github.com/visulima/visulima/commit/7eb7c8eba1394e515fa77c0f56baf41c0810de2e))
* **error-handler:** add tsconfig.eslint.json for type-aware linting ([8e52a91](https://github.com/visulima/visulima/commit/8e52a916c1b7a0262b5ef097985be5ccaa735401))
* **error-handler:** apply prettier formatting ([eeb50dd](https://github.com/visulima/visulima/commit/eeb50ddf301722cb7f1439001d2b1c06e88797ae))
* **error-handler:** migrate .prettierrc.cjs to prettier.config.js ([6fb8eb8](https://github.com/visulima/visulima/commit/6fb8eb8832335f8b249cded58fe78c3ee5edc000))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.9
* **@visulima/error:** upgraded to 6.0.0-alpha.8

## @visulima/error-handler [2.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.9...@visulima/error-handler@2.0.0-alpha.10) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.8
* **@visulima/error:** upgraded to 6.0.0-alpha.7

## @visulima/error-handler [2.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.8...@visulima/error-handler@2.0.0-alpha.9) (2026-03-26)

### Bug Fixes

* **error-handler:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([d453330](https://github.com/visulima/visulima/commit/d4533305f56a3e6f06e7381f639aa89ce4ae477b))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Miscellaneous Chores

* **error-handler:** migrate deps to pnpm catalogs ([cc75436](https://github.com/visulima/visulima/commit/cc75436984973d46084af7aa592cb5bf45736b30))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.7
* **@visulima/error:** upgraded to 6.0.0-alpha.6

## @visulima/error-handler [2.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.7...@visulima/error-handler@2.0.0-alpha.8) (2026-03-16)

### Bug Fixes

* resolve 5 audit vulnerabilities (simple-git, express-rate-limit, tar, file-type, hono) ([2986d77](https://github.com/visulima/visulima/commit/2986d770746afd3223a074dc1a1a0040cca56e61))

### Miscellaneous Chores

* **error-handler:** update dependencies ([7423461](https://github.com/visulima/visulima/commit/742346112111d015094b7db7e759e422acaf52d5))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))

## @visulima/error-handler [2.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.6...@visulima/error-handler@2.0.0-alpha.7) (2026-03-06)

### Bug Fixes

* **error-handler:** update packem to 2.0.0-alpha.54 ([03aad29](https://github.com/visulima/visulima/commit/03aad29df5527fa431ad01b561ea296d6f1cf622))

### Documentation

* **error,error-handler,ono,inspector,source-map,vite-overlay:** add comprehensive Fumadocs documentation ([a0c8c92](https://github.com/visulima/visulima/commit/a0c8c92949cff2730fc6122f717fe344c030f366))

### Miscellaneous Chores

* **error-debugging:** update dependencies ([6002ece](https://github.com/visulima/visulima/commit/6002ece1803b2ba8261cff42a362dd6e8ddcc3ee))
* **error-handler:** update dependencies ([306a3b8](https://github.com/visulima/visulima/commit/306a3b89dedbe6e50ff1978e3635ddea99e527e4))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.6
* **@visulima/error:** upgraded to 6.0.0-alpha.5

## @visulima/error-handler [2.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.5...@visulima/error-handler@2.0.0-alpha.6) (2026-01-17)

### Miscellaneous Chores

* **error-handler:** update dependencies ([e84d234](https://github.com/visulima/visulima/commit/e84d234a98400af596aecc265b7121ef607237dd))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.4

## @visulima/error-handler [2.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.4...@visulima/error-handler@2.0.0-alpha.5) (2025-12-27)

### Bug Fixes

* **dependencies:** update hono and related packages to version 4.11.2 and update @hono/swagger-ui to version 0.5.3 ([5d3eed5](https://github.com/visulima/visulima/commit/5d3eed57d30d8216bf91484f35d39678938651fb))
* **error-handler:** update package files ([a059109](https://github.com/visulima/visulima/commit/a059109774f5b961326ab917083db91cff641667))

### Miscellaneous Chores

* **dependencies:** update msw to version 2.12.6, jsdom to version 27.4.0, and [@tanstack](https://github.com/tanstack) packages to version 1.144.0 in package.json files ([1aa0236](https://github.com/visulima/visulima/commit/1aa0236e1f8190eecf7526cf2dc0f369cac02d87))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.5
* **@visulima/error:** upgraded to 6.0.0-alpha.3

## @visulima/error-handler [2.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.3...@visulima/error-handler@2.0.0-alpha.4) (2025-12-13)

### Miscellaneous Chores

* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.4

## @visulima/error-handler [2.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.2...@visulima/error-handler@2.0.0-alpha.3) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.3
* **@visulima/error:** upgraded to 6.0.0-alpha.2

## @visulima/error-handler [2.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/error-handler@2.0.0-alpha.1...@visulima/error-handler@2.0.0-alpha.2) (2025-12-08)


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.2

## @visulima/error-handler [2.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.13...@visulima/error-handler@2.0.0-alpha.1) (2025-12-07)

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

* **@visulima/boxen:** upgraded to 3.0.0-alpha.1
* **@visulima/error:** upgraded to 6.0.0-alpha.1

## @visulima/error-handler [1.0.13](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.12...@visulima/error-handler@1.0.13) (2025-11-13)

### Bug Fixes

* bump packem, to fix minified version of the code ([2a36ceb](https://github.com/visulima/visulima/commit/2a36ceb09251b0ca1178701a26547a871ed717a7))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.10
* **@visulima/error:** upgraded to 5.0.6

## @visulima/error-handler [1.0.12](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.11...@visulima/error-handler@1.0.12) (2025-11-12)

### Bug Fixes

* update package configurations and TypeScript definitions ([b59aa59](https://github.com/visulima/visulima/commit/b59aa59dac1508216b944f4b917fb4a7ab1f70a4))

### Miscellaneous Chores

* Add jsr file to all packages for release ([#565](https://github.com/visulima/visulima/issues/565)) ([ec91652](https://github.com/visulima/visulima/commit/ec91652b4e4112adf14ba152c1239a7703ba425a))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.9
* **@visulima/error:** upgraded to 5.0.5

## @visulima/error-handler [1.0.11](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.10...@visulima/error-handler@1.0.11) (2025-11-07)

### Bug Fixes

* update TypeScript configurations and improve linting across multiple packages ([6f25ec7](https://github.com/visulima/visulima/commit/6f25ec7841da7246f8f9166efc5292a7089d37ee))

### Miscellaneous Chores

* update npm and pnpm configurations for monorepo optimization ([#564](https://github.com/visulima/visulima/issues/564)) ([5512b42](https://github.com/visulima/visulima/commit/5512b42f672c216b6a3c9e39035199a4ebd9a4b8))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.8
* **@visulima/error:** upgraded to 5.0.4

## @visulima/error-handler [1.0.10](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.9...@visulima/error-handler@1.0.10) (2025-11-05)

### Bug Fixes

* update dependencies across multiple packages ([36a47f2](https://github.com/visulima/visulima/commit/36a47f26d65d25a7b4d8371186710e7d0ab61a2b))
* Updated `ts-japi` to version `1.12.1` ([a4d8b72](https://github.com/visulima/visulima/commit/a4d8b728ccab8ce5b0a97ac9c11105fc6a7ce765))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.7
* **@visulima/error:** upgraded to 5.0.3

## @visulima/error-handler [1.0.9](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.8...@visulima/error-handler@1.0.9) (2025-10-22)

### Miscellaneous Chores

* update package dependencies and configurations ([7bfe7e7](https://github.com/visulima/visulima/commit/7bfe7e71869580900aab50efb064b4293994ed9a))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.6

## @visulima/error-handler [1.0.8](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.7...@visulima/error-handler@1.0.8) (2025-10-21)

### Bug Fixes

* allow node v25 and updated dev deps ([8158cc5](https://github.com/visulima/visulima/commit/8158cc53ec92bd0331e8c6bd0fcbc8ab61b9320f))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.5
* **@visulima/error:** upgraded to 5.0.2

## @visulima/error-handler [1.0.7](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.6...@visulima/error-handler@1.0.7) (2025-10-20)

### Miscellaneous Chores

* **deps:** update package versions and dependencies ([88d8d32](https://github.com/visulima/visulima/commit/88d8d32c4629a7a06c8770369191da2cc81087cc))
* update package dependencies across multiple packages ([17e3f23](https://github.com/visulima/visulima/commit/17e3f2377c8a3f98e2eed2192c5adaf6e32558b5))


### Dependencies

* **@visulima/error:** upgraded to 5.0.1

## @visulima/error-handler [1.0.6](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.5...@visulima/error-handler@1.0.6) (2025-10-15)

### Bug Fixes

* update @visulima/packem dependency and modify packem configuration ([fe6c29b](https://github.com/visulima/visulima/commit/fe6c29bc3ac7e9ef7d484d3998b2e1adb75164ea))
* update @visulima/packem to 2.0.0-alpha.32 across multiple packages for improved compatibility ([27b346e](https://github.com/visulima/visulima/commit/27b346eaa1c0fb0e420d9a9824482028307f4249))
* update package dependencies and enhance ESLint configuration for improved performance ([1a20ead](https://github.com/visulima/visulima/commit/1a20eadaf0a563ed5e6f621eb7649b5629f44164))

### Miscellaneous Chores

* restore lint:types command in package.json and remove deprecated @babel/core dependency ([7bffd47](https://github.com/visulima/visulima/commit/7bffd473b40705b7f27b863521fbd21351e464b5))
* update package dependencies across multiple packages for improved compatibility and performance ([9567591](https://github.com/visulima/visulima/commit/9567591c415da3002f3a4fe08f8caf7ce01ca5f7))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.4
* **@visulima/error:** upgraded to 5.0.0

## @visulima/error-handler [1.0.5](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.4...@visulima/error-handler@1.0.5) (2025-09-23)


### Dependencies

* **@visulima/error:** upgraded to 4.6.2

## @visulima/error-handler [1.0.4](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.3...@visulima/error-handler@1.0.4) (2025-09-20)

### Bug Fixes

* update error-handler configuration and improve code formatting ([0e9717c](https://github.com/visulima/visulima/commit/0e9717c6a642dde4c6d02974143d94597ed72dbd))

### Miscellaneous Chores

* update package.json and pnpm-lock.yaml to include publint@0.3.12 and adjust build/test commands to exclude shared-utils ([1f7b3c0](https://github.com/visulima/visulima/commit/1f7b3c0381d77edfeec80ea1bf57b3469e929414))

## @visulima/error-handler [1.0.3](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.2...@visulima/error-handler@1.0.3) (2025-09-19)

### Miscellaneous Chores

* **deps:** update dependencies and improve build scripts ([1979067](https://github.com/visulima/visulima/commit/197906796481aeaad4c57f7bb207ea6d8a9e227b))


### Dependencies

* **@visulima/error:** upgraded to 4.6.1

## @visulima/error-handler [1.0.2](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.1...@visulima/error-handler@1.0.2) (2025-09-12)


### Dependencies

* **@visulima/error:** upgraded to 4.6.0

## @visulima/error-handler [1.0.1](https://github.com/visulima/visulima/compare/@visulima/error-handler@1.0.0...@visulima/error-handler@1.0.1) (2025-09-12)

### Miscellaneous Chores

* update package.json scripts and vitest configuration ([6006ddf](https://github.com/visulima/visulima/commit/6006ddf468a500abb3f13223ea6e3a9876c0c31b))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.3

## @visulima/error-handler 1.0.0 (2025-09-10)

### Features

* **error-handler:** Added new error-handler package with various error handling utilities. ([585cae3](https://github.com/visulima/visulima/commit/585cae3f680cce87117936dafbbe0b0dad328725))

### Miscellaneous Chores

* **error-handler:** add Prettier configuration and ignore file, remove outdated test file ([a715d18](https://github.com/visulima/visulima/commit/a715d18d39b95eab51b69908e323ff332f78160d))
