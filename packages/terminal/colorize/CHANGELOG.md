## @visulima/colorize [3.0.2](https://github.com/visulima/visulima/compare/@visulima/colorize@3.0.1...@visulima/colorize@3.0.2) (2027-01-02)

### Bug Fixes

* limit yaml aliases, TUS parts, style time ([#1101](https://github.com/visulima/visulima/issues/1101)) ([99abbb2](https://github.com/visulima/visulima/commit/99abbb26bb45ddc004772f2b1d43c874ac07b81a))

## @visulima/colorize [3.0.1](https://github.com/visulima/visulima/compare/@visulima/colorize@3.0.0...@visulima/colorize@3.0.1) (2026-12-26)

### Bug Fixes

* **colorize:** accept only own style names ([#1046](https://github.com/visulima/visulima/issues/1046)) ([14f727f](https://github.com/visulima/visulima/commit/14f727f2ea350962f2b172283edc8f0780b7e7f1))

### Miscellaneous Chores

* **deps:** update all dependencies and clear audit findings ([#1042](https://github.com/visulima/visulima/issues/1042)) ([3ae300c](https://github.com/visulima/visulima/commit/3ae300cc200bd8b57a9f4739ec0110347f42daa7))
* improve npm search metadata ([#979](https://github.com/visulima/visulima/issues/979)) ([3f4ed10](https://github.com/visulima/visulima/commit/3f4ed1087286a57b5abbccbb481e352e8a9d4f58))

### Tests

* **bench:** use vitest 5 test-context bench ([424a875](https://github.com/visulima/visulima/commit/424a87567a935ae96d1b7d5c8af9f16e2b854fdc))

## @visulima/colorize [3.0.0](https://github.com/visulima/visulima/compare/@visulima/colorize@2.2.0...@visulima/colorize@3.0.0) (2026-10-15)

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

* **@visulima/is-ansi-color-supported:** upgraded to 5.0.0

## @visulima/colorize [2.2.0](https://github.com/visulima/visulima/compare/@visulima/colorize@2.1.1...@visulima/colorize@2.2.0) (2026-10-13)

### Features

* **vis:** release, task, audit and SBOM support for all languages ([#954](https://github.com/visulima/visulima/issues/954)) ([3bbd816](https://github.com/visulima/visulima/commit/3bbd816777b409d841bb6a2501ebc96db9bf0233)), closes [#947](https://github.com/visulima/visulima/issues/947)

### Miscellaneous Chores

* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([4002bfc](https://github.com/visulima/visulima/commit/4002bfcd8d3c748d7008efe208e6aaae7bd18753))

### Build System

* **deps:** refresh catalog and package manifests ([#832](https://github.com/visulima/visulima/issues/832)) ([9b7590d](https://github.com/visulima/visulima/commit/9b7590d6496e633ba2c0681484ae4497eeb824c9))

## @visulima/colorize [2.1.1](https://github.com/visulima/visulima/compare/%40visulima%2Fcolorize%402.1.0...%40visulima%2Fcolorize%402.1.1) (2026-08-08)


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 4.0.0

## @visulima/colorize [2.1.0](https://github.com/visulima/visulima/compare/%40visulima%2Fcolorize%402.0.1...%40visulima%2Fcolorize%402.1.0) (2026-08-02)


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.1.0

## @visulima/colorize [2.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Fcolorize%402.0.0...%40visulima%2Fcolorize%402.0.1) (2026-07-26)


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.1

## @visulima/colorize [2.0.0](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.29...@visulima/colorize@2.0.0) (2026-07-03)

### ⚠ BREAKING CHANGES

* the listed packages no longer publish a CommonJS build —
consumers must use ESM (import) or dynamic import(). @visulima/connect,
@visulima/crud, @visulima/prisma-dmmf-transformer and @visulima/api-platform
are removed and deprecated.

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
* change min node version to 22.13

### Features

* **colorize:** add per-instance color level and fix exports/gradient hot path ([f38cfba](https://github.com/visulima/visulima/commit/f38cfbaf0fe0db716e125d457c195d88a67d8dad))
* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* **colorize:** 1 bug fix + 1 perf ([e5a53ed](https://github.com/visulima/visulima/commit/e5a53ed2e6761a40853afcbd0c939a558b4f1680))
* **colorize:** make dist-runtime test tolerant of minified function names ([6657dec](https://github.com/visulima/visulima/commit/6657decbbfd6b8fbd58b17077a679a27298906cd))
* **colorize:** properly fix eslint errors in code ([c9941a4](https://github.com/visulima/visulima/commit/c9941a42e04570c7a4f39e4f65424b507a58352d))
* **colorize:** resolve eslint and formatting issues ([edc292a](https://github.com/visulima/visulima/commit/edc292a567fb3a97e6428e6fee86b47137e00952))
* **colorize:** rewrite ternary as if/else to satisfy operator-linebreak ([999c115](https://github.com/visulima/visulima/commit/999c115ee078a601167c972404c6e625813fea1b))
* **colorize:** satisfy isolatedDeclarations for re-exported codes ([3756b45](https://github.com/visulima/visulima/commit/3756b454b15480479d3b48ac347bd287808a8bed))
* **colorize:** strip ambient FORCE_COLOR from test helper env ([414d237](https://github.com/visulima/visulima/commit/414d237d0836222766e1ad6c85897a99c29aafe2))
* **colorize:** update package files ([84c87a3](https://github.com/visulima/visulima/commit/84c87a3383cf370c94280319ac79ac106aaca3ec))
* **colorize:** update packem to 2.0.0-alpha.54 ([61e248b](https://github.com/visulima/visulima/commit/61e248be63d5e3ad069aae06d5f0a76e5ca58600))
* **colorize:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([65da9d0](https://github.com/visulima/visulima/commit/65da9d038280a836a925fc264186506841b89add))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* resolve failing tests across multiple packages ([2b4b6f0](https://github.com/visulima/visulima/commit/2b4b6f04169b60fdc4cf77b293015436a272c0fb))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* **terminal:** resolve eslint and formatting issues ([8f30389](https://github.com/visulima/visulima/commit/8f30389deb9ff81e7afce0aa064ef11fcb179f23))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Documentation

* **object,redact,colorize,path,fs:** add comprehensive Fumadocs documentation ([19c3840](https://github.com/visulima/visulima/commit/19c384041db855e1c2de41ce2067458b39737565))

### Styles

* cs fix ([3ec237b](https://github.com/visulima/visulima/commit/3ec237b85eb4f83801d2c3f73a19e7107778dd5d))
* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* apply linting and formatting fixes across packages ([5d150a5](https://github.com/visulima/visulima/commit/5d150a578f9ce861c791843c683deeb849b774a9))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **colorize:** add tsconfig.eslint.json for type-aware linting ([0a2b596](https://github.com/visulima/visulima/commit/0a2b596b74df932cf492400029ecdaf572b8f474))
* **colorize:** apply pending changes ([2ef0ef0](https://github.com/visulima/visulima/commit/2ef0ef0f05183a62a442f2390947b955da33a23a))
* **colorize:** apply prettier formatting ([f572dc4](https://github.com/visulima/visulima/commit/f572dc47f1398070adc5d4879d9f99870fe71760))
* **colorize:** enforce curly braces and apply lint fixes ([aaa9abb](https://github.com/visulima/visulima/commit/aaa9abbf7216ecc6526a40104ad9088235978142))
* **colorize:** fix lint conflict between eslint and prettier ([b0a316d](https://github.com/visulima/visulima/commit/b0a316d0ba7f6b7969fe14ce0fee9aae55206453))
* **colorize:** fix lint errors ([7aac22d](https://github.com/visulima/visulima/commit/7aac22d80dffe22a75881bc89460493381cda317))
* **colorize:** housekeeping cleanup ([69a01ec](https://github.com/visulima/visulima/commit/69a01ec038aa738b1f4a2504c85ea56f5786edc5))
* **colorize:** migrate .prettierrc.cjs to prettier.config.js ([6d84ecc](https://github.com/visulima/visulima/commit/6d84eccbfba7ff59fd7463ef973b80d50d85f464))
* **colorize:** migrate deps to pnpm catalogs ([72117a7](https://github.com/visulima/visulima/commit/72117a7e915e99b81517a67a61bce44bf58bc23e))
* **colorize:** update dependencies ([ec10901](https://github.com/visulima/visulima/commit/ec109011e995724aaff2276344c18619c4c96ad9))
* **colorize:** update dependencies ([9da1353](https://github.com/visulima/visulima/commit/9da1353fc7c6c61b511ceb2988f5ae2a6a598d45))
* **colorize:** update dependencies ([1d995c9](https://github.com/visulima/visulima/commit/1d995c97607a5c95ac208758e957a62180e27072))
* **colorize:** upgrade packem to 2.0.0-alpha.76 ([d912a81](https://github.com/visulima/visulima/commit/d912a81321bdb96047b483deea693375030e63a3))
* cs fixes ([#659](https://github.com/visulima/visulima/issues/659)) ([61f8912](https://github.com/visulima/visulima/commit/61f891274c1de22a36af256fc981b585b9ec6a6a))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))
* move top-level examples into their respective packages ([3bf7105](https://github.com/visulima/visulima/commit/3bf7105a56db6383ae65d5e28dea9a2c18af791a))
* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* moved examples ([bb07290](https://github.com/visulima/visulima/commit/bb07290fba65a83aaad8f0ef62d1c244d1610002))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **release:** @visulima/colorize@2.0.0-alpha.1 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.29...@visulima/colorize@2.0.0-alpha.1) (2025-12-05) ([79cf8b0](https://github.com/visulima/visulima/commit/79cf8b0fd9302359d9308e68befaa30fb4214ba4))
* **release:** @visulima/colorize@2.0.0-alpha.10 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.9...@visulima/colorize@2.0.0-alpha.10) (2026-04-22) ([c84d5b4](https://github.com/visulima/visulima/commit/c84d5b438e1a26c85a39be56b007af0dbc6da7fd))
* **release:** @visulima/colorize@2.0.0-alpha.11 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.10...@visulima/colorize@2.0.0-alpha.11) (2026-05-14) ([a9fe7a4](https://github.com/visulima/visulima/commit/a9fe7a4eede08c90dbba6d9f07a33cd8c4a615b2))
* **release:** @visulima/colorize@2.0.0-alpha.12 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.11...@visulima/colorize@2.0.0-alpha.12) (2026-05-27) ([bbdbeae](https://github.com/visulima/visulima/commit/bbdbeae6d5c6bf5bd02894bcf988183e90a21c80))
* **release:** @visulima/colorize@2.0.0-alpha.13 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.12...@visulima/colorize@2.0.0-alpha.13) (2026-06-04) ([69ea2cb](https://github.com/visulima/visulima/commit/69ea2cb5f07aab059c8c2172532c9bbe71551ab5))
* **release:** @visulima/colorize@2.0.0-alpha.14 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.13...@visulima/colorize@2.0.0-alpha.14) (2026-06-13) ([060b7df](https://github.com/visulima/visulima/commit/060b7df7c285edb15d574acf764fee00274f8cbb))
* **release:** @visulima/colorize@2.0.0-alpha.15 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.14...@visulima/colorize@2.0.0-alpha.15) (2026-06-30) ([9ad1ad6](https://github.com/visulima/visulima/commit/9ad1ad60cfe5d1b5eb3a22ea7e15579ddf8fa21c))
* **release:** @visulima/colorize@2.0.0-alpha.2 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.1...@visulima/colorize@2.0.0-alpha.2) (2025-12-06) ([cc9095e](https://github.com/visulima/visulima/commit/cc9095e9dc8c393a6ccad8429d0833a35dc81f41))
* **release:** @visulima/colorize@2.0.0-alpha.3 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.2...@visulima/colorize@2.0.0-alpha.3) (2025-12-11) ([07e054a](https://github.com/visulima/visulima/commit/07e054a038b227233bc3199f263244c640963b66))
* **release:** @visulima/colorize@2.0.0-alpha.4 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.3...@visulima/colorize@2.0.0-alpha.4) (2025-12-27) ([551a302](https://github.com/visulima/visulima/commit/551a302633a7c0e7cacf88234561c68031c7a0ea))
* **release:** @visulima/colorize@2.0.0-alpha.5 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.4...@visulima/colorize@2.0.0-alpha.5) (2026-03-06) ([faed09a](https://github.com/visulima/visulima/commit/faed09ad6a8ae6ecabdcef5335cc7fc485902d90))
* **release:** @visulima/colorize@2.0.0-alpha.6 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.5...@visulima/colorize@2.0.0-alpha.6) (2026-03-26) ([d2f13da](https://github.com/visulima/visulima/commit/d2f13da1acb92d9c90c255eabad878f36ea81ffe))
* **release:** @visulima/colorize@2.0.0-alpha.7 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.6...@visulima/colorize@2.0.0-alpha.7) (2026-03-26) ([cd801f1](https://github.com/visulima/visulima/commit/cd801f1b9bb6757d6a9c26fb274557edfab0d0d9))
* **release:** @visulima/colorize@2.0.0-alpha.8 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.7...@visulima/colorize@2.0.0-alpha.8) (2026-04-08) ([48db5b0](https://github.com/visulima/visulima/commit/48db5b0f81e111b6b5585ce5640179d1550ddf73))
* **release:** @visulima/colorize@2.0.0-alpha.9 [skip ci]\n\n## @visulima/colorize [2.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.8...@visulima/colorize@2.0.0-alpha.9) (2026-04-15) ([fb89580](https://github.com/visulima/visulima/commit/fb895805ab333ba9818303507cc6fe5fc091d094))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))
* **terminal:** remove empty dependency objects from package.json ([562c704](https://github.com/visulima/visulima/commit/562c704e5d90aa2d13eae942ebbdcfeb787c2b46))
* **terminal:** update dependencies ([a5bb91a](https://github.com/visulima/visulima/commit/a5bb91a66f2be2ade485d586156a54c347a23cc9))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* upgrade `vitest` version to 4.0.15 in multiple package.json files and update lockfile for improved compatibility; adjust test cases for ESM package support in tooling tests ([0fba407](https://github.com/visulima/visulima/commit/0fba407e08283ba8c1c9488f99ca1f9ff676c4cf))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Code Refactoring

* address thermos code-quality findings ([392ed96](https://github.com/visulima/visulima/commit/392ed96b489b1c4df30157ad2f33fc9b3fd82fef))
* **colorize,tabular:** resolve fallow dead-code findings ([28e41ec](https://github.com/visulima/visulima/commit/28e41ecffa073614f783d8527f4dceed772f2e20))
* **colorize:** decompose GradientBuilder constructor (complexity) ([ae00682](https://github.com/visulima/visulima/commit/ae006822e366814ba63d0893c203d65c70f9b725))
* ship esm-only; remove deprecated api packages ([6e58351](https://github.com/visulima/visulima/commit/6e58351e73ac7d8f8ec88be4d77871e4de5d5405))

### Tests

* **colorize:** cover ansi-code downsampling, gradient utils, css/unescape/template and browser paths ([70d84af](https://github.com/visulima/visulima/commit/70d84af748296eb718b527da9a25cd079b3b5138))
* **colorize:** use packages.colors key in bench ([e87c2db](https://github.com/visulima/visulima/commit/e87c2db66eec4883cb22201982d0820461babd6f))
* repair cerebro, fs, colorize bench CI runs ([03b530e](https://github.com/visulima/visulima/commit/03b530edc678ca6f5c2869ae283f0f3ca6e86c5e))
* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))

### Build System

* emit .js instead of .mjs for esm output ([c8a6026](https://github.com/visulima/visulima/commit/c8a602665a59f0441a61a5a510cdfed9353101e6))
* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0

## @visulima/colorize [2.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.14...@visulima/colorize@2.0.0-alpha.15) (2026-06-30)

### ⚠ BREAKING CHANGES

* the listed packages no longer publish a CommonJS build —
consumers must use ESM (import) or dynamic import(). @visulima/connect,
@visulima/crud, @visulima/prisma-dmmf-transformer and @visulima/api-platform
are removed and deprecated.

Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))

### Code Refactoring

* address thermos code-quality findings ([392ed96](https://github.com/visulima/visulima/commit/392ed96b489b1c4df30157ad2f33fc9b3fd82fef))
* **colorize,tabular:** resolve fallow dead-code findings ([28e41ec](https://github.com/visulima/visulima/commit/28e41ecffa073614f783d8527f4dceed772f2e20))
* **colorize:** decompose GradientBuilder constructor (complexity) ([ae00682](https://github.com/visulima/visulima/commit/ae006822e366814ba63d0893c203d65c70f9b725))
* ship esm-only; remove deprecated api packages ([6e58351](https://github.com/visulima/visulima/commit/6e58351e73ac7d8f8ec88be4d77871e4de5d5405))

### Build System

* emit .js instead of .mjs for esm output ([c8a6026](https://github.com/visulima/visulima/commit/c8a602665a59f0441a61a5a510cdfed9353101e6))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.14

## @visulima/colorize [2.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.13...@visulima/colorize@2.0.0-alpha.14) (2026-06-13)

### Features

* **colorize:** add per-instance color level and fix exports/gradient hot path ([f38cfba](https://github.com/visulima/visulima/commit/f38cfbaf0fe0db716e125d457c195d88a67d8dad))

### Bug Fixes

* **colorize:** make dist-runtime test tolerant of minified function names ([6657dec](https://github.com/visulima/visulima/commit/6657decbbfd6b8fbd58b17077a679a27298906cd))
* **colorize:** satisfy isolatedDeclarations for re-exported codes ([3756b45](https://github.com/visulima/visulima/commit/3756b454b15480479d3b48ac347bd287808a8bed))
* **colorize:** strip ambient FORCE_COLOR from test helper env ([414d237](https://github.com/visulima/visulima/commit/414d237d0836222766e1ad6c85897a99c29aafe2))

### Build System

* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.13

## @visulima/colorize [2.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.12...@visulima/colorize@2.0.0-alpha.13) (2026-06-04)

### Bug Fixes

* **colorize:** 1 bug fix + 1 perf ([e5a53ed](https://github.com/visulima/visulima/commit/e5a53ed2e6761a40853afcbd0c939a558b4f1680))

### Miscellaneous Chores

* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* cs fixes ([#659](https://github.com/visulima/visulima/issues/659)) ([61f8912](https://github.com/visulima/visulima/commit/61f891274c1de22a36af256fc981b585b9ec6a6a))

### Tests

* **colorize:** cover ansi-code downsampling, gradient utils, css/unescape/template and browser paths ([70d84af](https://github.com/visulima/visulima/commit/70d84af748296eb718b527da9a25cd079b3b5138))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.12

## @visulima/colorize [2.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.11...@visulima/colorize@2.0.0-alpha.12) (2026-05-27)

### Bug Fixes

* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))

### Miscellaneous Chores

* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))

### Tests

* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))

## @visulima/colorize [2.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.10...@visulima/colorize@2.0.0-alpha.11) (2026-05-14)

### Bug Fixes

* **colorize:** rewrite ternary as if/else to satisfy operator-linebreak ([999c115](https://github.com/visulima/visulima/commit/999c115ee078a601167c972404c6e625813fea1b))

### Miscellaneous Chores

* **colorize:** fix lint conflict between eslint and prettier ([b0a316d](https://github.com/visulima/visulima/commit/b0a316d0ba7f6b7969fe14ce0fee9aae55206453))
* **colorize:** fix lint errors ([7aac22d](https://github.com/visulima/visulima/commit/7aac22d80dffe22a75881bc89460493381cda317))
* **colorize:** housekeeping cleanup ([69a01ec](https://github.com/visulima/visulima/commit/69a01ec038aa738b1f4a2504c85ea56f5786edc5))
* **colorize:** upgrade packem to 2.0.0-alpha.76 ([d912a81](https://github.com/visulima/visulima/commit/d912a81321bdb96047b483deea693375030e63a3))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))

### Tests

* **colorize:** use packages.colors key in bench ([e87c2db](https://github.com/visulima/visulima/commit/e87c2db66eec4883cb22201982d0820461babd6f))
* repair cerebro, fs, colorize bench CI runs ([03b530e](https://github.com/visulima/visulima/commit/03b530edc678ca6f5c2869ae283f0f3ca6e86c5e))

## @visulima/colorize [2.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.9...@visulima/colorize@2.0.0-alpha.10) (2026-04-22)

### Bug Fixes

* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))

### Miscellaneous Chores

* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **colorize:** apply pending changes ([2ef0ef0](https://github.com/visulima/visulima/commit/2ef0ef0f05183a62a442f2390947b955da33a23a))
* **colorize:** enforce curly braces and apply lint fixes ([aaa9abb](https://github.com/visulima/visulima/commit/aaa9abbf7216ecc6526a40104ad9088235978142))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.10

## @visulima/colorize [2.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.8...@visulima/colorize@2.0.0-alpha.9) (2026-04-15)

### Bug Fixes

* **colorize:** resolve eslint and formatting issues ([edc292a](https://github.com/visulima/visulima/commit/edc292a567fb3a97e6428e6fee86b47137e00952))
* **terminal:** resolve eslint and formatting issues ([8f30389](https://github.com/visulima/visulima/commit/8f30389deb9ff81e7afce0aa064ef11fcb179f23))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.9

## @visulima/colorize [2.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.7...@visulima/colorize@2.0.0-alpha.8) (2026-04-08)

### Bug Fixes

* **colorize:** properly fix eslint errors in code ([c9941a4](https://github.com/visulima/visulima/commit/c9941a42e04570c7a4f39e4f65424b507a58352d))
* resolve failing tests across multiple packages ([2b4b6f0](https://github.com/visulima/visulima/commit/2b4b6f04169b60fdc4cf77b293015436a272c0fb))

### Miscellaneous Chores

* apply linting and formatting fixes across packages ([5d150a5](https://github.com/visulima/visulima/commit/5d150a578f9ce861c791843c683deeb849b774a9))
* **colorize:** add tsconfig.eslint.json for type-aware linting ([0a2b596](https://github.com/visulima/visulima/commit/0a2b596b74df932cf492400029ecdaf572b8f474))
* **colorize:** apply prettier formatting ([f572dc4](https://github.com/visulima/visulima/commit/f572dc47f1398070adc5d4879d9f99870fe71760))
* **colorize:** migrate .prettierrc.cjs to prettier.config.js ([6d84ecc](https://github.com/visulima/visulima/commit/6d84eccbfba7ff59fd7463ef973b80d50d85f464))
* **terminal:** remove empty dependency objects from package.json ([562c704](https://github.com/visulima/visulima/commit/562c704e5d90aa2d13eae942ebbdcfeb787c2b46))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.8

## @visulima/colorize [2.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.6...@visulima/colorize@2.0.0-alpha.7) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Miscellaneous Chores

* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.7

## @visulima/colorize [2.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.5...@visulima/colorize@2.0.0-alpha.6) (2026-03-26)

### Bug Fixes

* **colorize:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([65da9d0](https://github.com/visulima/visulima/commit/65da9d038280a836a925fc264186506841b89add))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Miscellaneous Chores

* **colorize:** migrate deps to pnpm catalogs ([72117a7](https://github.com/visulima/visulima/commit/72117a7e915e99b81517a67a61bce44bf58bc23e))
* **colorize:** update dependencies ([ec10901](https://github.com/visulima/visulima/commit/ec109011e995724aaff2276344c18619c4c96ad9))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.6

## @visulima/colorize [2.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.4...@visulima/colorize@2.0.0-alpha.5) (2026-03-06)

### Bug Fixes

* **colorize:** update packem to 2.0.0-alpha.54 ([61e248b](https://github.com/visulima/visulima/commit/61e248be63d5e3ad069aae06d5f0a76e5ca58600))

### Documentation

* **object,redact,colorize,path,fs:** add comprehensive Fumadocs documentation ([19c3840](https://github.com/visulima/visulima/commit/19c384041db855e1c2de41ce2067458b39737565))

### Miscellaneous Chores

* **colorize:** update dependencies ([9da1353](https://github.com/visulima/visulima/commit/9da1353fc7c6c61b511ceb2988f5ae2a6a598d45))
* **colorize:** update dependencies ([1d995c9](https://github.com/visulima/visulima/commit/1d995c97607a5c95ac208758e957a62180e27072))
* move top-level examples into their respective packages ([3bf7105](https://github.com/visulima/visulima/commit/3bf7105a56db6383ae65d5e28dea9a2c18af791a))
* moved examples ([bb07290](https://github.com/visulima/visulima/commit/bb07290fba65a83aaad8f0ef62d1c244d1610002))
* **terminal:** update dependencies ([a5bb91a](https://github.com/visulima/visulima/commit/a5bb91a66f2be2ade485d586156a54c347a23cc9))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.5

## @visulima/colorize [2.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.3...@visulima/colorize@2.0.0-alpha.4) (2025-12-27)

### Bug Fixes

* **colorize:** update package files ([84c87a3](https://github.com/visulima/visulima/commit/84c87a3383cf370c94280319ac79ac106aaca3ec))

### Miscellaneous Chores

* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.4

## @visulima/colorize [2.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.2...@visulima/colorize@2.0.0-alpha.3) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.3

## @visulima/colorize [2.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/colorize@2.0.0-alpha.1...@visulima/colorize@2.0.0-alpha.2) (2025-12-06)

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))

### Miscellaneous Chores

* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 3.0.0-alpha.2

## @visulima/colorize [2.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.29...@visulima/colorize@2.0.0-alpha.1) (2025-12-05)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Bug Fixes

* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))

### Styles

* cs fix ([3ec237b](https://github.com/visulima/visulima/commit/3ec237b85eb4f83801d2c3f73a19e7107778dd5d))

### Miscellaneous Chores

* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* upgrade `vitest` version to 4.0.15 in multiple package.json files and update lockfile for improved compatibility; adjust test cases for ESM package support in tooling tests ([0fba407](https://github.com/visulima/visulima/commit/0fba407e08283ba8c1c9488f99ca1f9ff676c4cf))

## @visulima/colorize [1.4.29](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.28...@visulima/colorize@1.4.29) (2025-11-13)

### Bug Fixes

* bump packem, to fix minified version of the code ([2a36ceb](https://github.com/visulima/visulima/commit/2a36ceb09251b0ca1178701a26547a871ed717a7))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.3.5

## @visulima/colorize [1.4.28](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.27...@visulima/colorize@1.4.28) (2025-11-12)

### Bug Fixes

* update package configurations and TypeScript definitions ([b59aa59](https://github.com/visulima/visulima/commit/b59aa59dac1508216b944f4b917fb4a7ab1f70a4))

### Miscellaneous Chores

* Add jsr file to all packages for release ([#565](https://github.com/visulima/visulima/issues/565)) ([ec91652](https://github.com/visulima/visulima/commit/ec91652b4e4112adf14ba152c1239a7703ba425a))
* update license files and clean up TypeScript definitions ([fe668cc](https://github.com/visulima/visulima/commit/fe668cc26de23591d4df54a0954455ebbe31b22d))

### Code Refactoring

* **colorize:** simplify TypeScript definitions and remove unused plugin configuration ([fcc0649](https://github.com/visulima/visulima/commit/fcc0649fbedaead34eb090ffb2d3afb2ad3b2fe7))

### Tests

* **colorize:** correct Colorize function name in test output ([ffee5b4](https://github.com/visulima/visulima/commit/ffee5b4cda5eba7d0f6b116a25e5c5d5d0ed460b))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.3.4

## @visulima/colorize [1.4.27](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.26...@visulima/colorize@1.4.27) (2025-11-07)

### Bug Fixes

* update TypeScript configurations and improve linting across multiple packages ([6f25ec7](https://github.com/visulima/visulima/commit/6f25ec7841da7246f8f9166efc5292a7089d37ee))

### Documentation

* enhance README with browser compatibility, edge case handling, and performance comparisons for Colorize ([432193f](https://github.com/visulima/visulima/commit/432193f455918ce51e0e2ec6aab7ac357c337736))

### Miscellaneous Chores

* update npm and pnpm configurations for monorepo optimization ([#564](https://github.com/visulima/visulima/issues/564)) ([5512b42](https://github.com/visulima/visulima/commit/5512b42f672c216b6a3c9e39035199a4ebd9a4b8))
* update package.json files and pnpm-lock.yaml ([95d9f5b](https://github.com/visulima/visulima/commit/95d9f5b607105d05a006deadb4379e89f06dfe99))

### Tests

* update expected output for Colorize function in integration test ([1e316e9](https://github.com/visulima/visulima/commit/1e316e96e591d69d5c8d45513b32bb572dc2c438))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.3.3

## @visulima/colorize [1.4.26](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.25...@visulima/colorize@1.4.26) (2025-11-05)

### Bug Fixes

* update dependencies across multiple packages ([36a47f2](https://github.com/visulima/visulima/commit/36a47f26d65d25a7b4d8371186710e7d0ab61a2b))

### Miscellaneous Chores

* update dependencies across multiple packages ([c526462](https://github.com/visulima/visulima/commit/c52646260c2ae8bbf85692e642f305f47a158d4e))
* update package dependencies and configurations ([7bfe7e7](https://github.com/visulima/visulima/commit/7bfe7e71869580900aab50efb064b4293994ed9a))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.3.2

## @visulima/colorize [1.4.25](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.24...@visulima/colorize@1.4.25) (2025-10-21)

### Bug Fixes

* allow node v25 and updated dev deps ([8158cc5](https://github.com/visulima/visulima/commit/8158cc53ec92bd0331e8c6bd0fcbc8ab61b9320f))

### Miscellaneous Chores

* **deps:** update package versions and dependencies ([88d8d32](https://github.com/visulima/visulima/commit/88d8d32c4629a7a06c8770369191da2cc81087cc))
* update license years and add validation rules ([b97811e](https://github.com/visulima/visulima/commit/b97811ed2d253d908c0d86b4579a0a6bc33673a8))
* update package dependencies across multiple packages ([17e3f23](https://github.com/visulima/visulima/commit/17e3f2377c8a3f98e2eed2192c5adaf6e32558b5))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.3.1

## @visulima/colorize [1.4.24](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.23...@visulima/colorize@1.4.24) (2025-10-15)

### Bug Fixes

* enhance ESLint configuration and improve code readability ([adc640b](https://github.com/visulima/visulima/commit/adc640b2abddd73a4a961914b1eb44b1c2f07183))
* update @visulima/packem to 2.0.0-alpha.32 across multiple packages for improved compatibility ([27b346e](https://github.com/visulima/visulima/commit/27b346eaa1c0fb0e420d9a9824482028307f4249))
* upgrade @visulima/packem to 2.0.0-alpha.29 and refine packem.config.ts settings ([bef233d](https://github.com/visulima/visulima/commit/bef233d98baeee325ccd84ceb9cf6e5bcbd10110))

### Miscellaneous Chores

* correct formatting in packem.config.ts for requireCJS settings ([6413894](https://github.com/visulima/visulima/commit/6413894c15554a3415a81b7dfd285ed04b410e3d))
* **deps:** update build scripts and remove cross-env dependency ([7510e82](https://github.com/visulima/visulima/commit/7510e826b9235a0013fe61c82a7eb333bc4cbb78))
* refactor ESLint configuration and update dependencies in colorize package ([3e5a30c](https://github.com/visulima/visulima/commit/3e5a30c487cee5bc3f96af9679c285fcab3c1db9))
* update dependencies and fix linting issues ([0e802fe](https://github.com/visulima/visulima/commit/0e802fe02bb9ed791659cb5f3c77605ae5b42ec8))
* update dependencies and improve linting commands ([478843d](https://github.com/visulima/visulima/commit/478843d9652962813c4b3fdd1c9ea7e1735376f6))
* update package dependencies across multiple packages for improved compatibility and performance ([9567591](https://github.com/visulima/visulima/commit/9567591c415da3002f3a4fe08f8caf7ce01ca5f7))
* update package.json and pnpm-lock.yaml to include publint@0.3.12 and adjust build/test commands to exclude shared-utils ([1f7b3c0](https://github.com/visulima/visulima/commit/1f7b3c0381d77edfeec80ea1bf57b3469e929414))

### Tests

* enhance color output in integration tests for colorize package ([e7975f8](https://github.com/visulima/visulima/commit/e7975f8da48e3f006330fb46e095e0c0bcce4476))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.3.0

## @visulima/colorize [1.4.23](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.22...@visulima/colorize@1.4.23) (2025-06-04)


### Dependencies

* **@visulima/path:** upgraded to 1.4.0

## @visulima/colorize [1.4.22](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.21...@visulima/colorize@1.4.22) (2025-05-30)

### Bug Fixes

* **colorize:** update dependencies ([3b5af21](https://github.com/visulima/visulima/commit/3b5af2167c3cfd1b1492b6583e4528498c39c47a))

### Miscellaneous Chores

* **colorize-bench:** update devDependencies ([f52523a](https://github.com/visulima/visulima/commit/f52523aa4ffe376634f49d04880338b03f0918a2))
* updated dev dependencies ([2433ed5](https://github.com/visulima/visulima/commit/2433ed5fb662e0303c37edee8ddc21b46c21263f))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.14
* **@visulima/path:** upgraded to 1.3.6

## @visulima/colorize [1.4.21](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.20...@visulima/colorize@1.4.21) (2025-03-07)

### Bug Fixes

* updated @visulima/packem and other dev deps, for better bundling size ([e940581](https://github.com/visulima/visulima/commit/e9405812201594e54dd81d17ddb74177df5f3c24))

### Miscellaneous Chores

* **colorize:** add type assertions for better type safety ([2ad0425](https://github.com/visulima/visulima/commit/2ad0425b1e4bcb7e1a86458159be4f452b100ff9))
* fixed issue with pnpm audit, changed browser path ([67337cb](https://github.com/visulima/visulima/commit/67337cb0395442540e7701c4dc8a4fef8a3fe1a2))
* updated dev dependencies ([487a976](https://github.com/visulima/visulima/commit/487a976932dc7c39edfc19ffd3968960ff338066))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.13
* **@visulima/path:** upgraded to 1.3.5

## @visulima/colorize [1.4.20](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.19...@visulima/colorize@1.4.20) (2025-01-25)

### Bug Fixes

* fixed wrong node version range in package.json ([4ae2929](https://github.com/visulima/visulima/commit/4ae292984681c71a770e4d4560432f7b7c5a141a))

### Miscellaneous Chores

* fixed typescript url ([fe65a8c](https://github.com/visulima/visulima/commit/fe65a8c0296ece7ee26474c70d065b06d4d0da89))
* updated all dev dependencies ([37fb298](https://github.com/visulima/visulima/commit/37fb298b2af7c63be64252024e54bb3af6ddabec))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.12
* **@visulima/path:** upgraded to 1.3.4

## @visulima/colorize [1.4.19](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.18...@visulima/colorize@1.4.19) (2025-01-22)

### Bug Fixes

* **colorize:** fixed the typesVersions exports ([47d60fe](https://github.com/visulima/visulima/commit/47d60fee140168fe46830a778ed874fb7a1a34a8))
* fixed support for edge-light runtime ([40e9ea3](https://github.com/visulima/visulima/commit/40e9ea38d442c5aed4f8660596d4ef63c79bdf35))

### Miscellaneous Chores

* updated all dev dependencies and all dependencies in the app folder ([87f4ccb](https://github.com/visulima/visulima/commit/87f4ccbf9f7900ec5b56f3c1477bc4a0ef571bcf))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.11

## @visulima/colorize [1.4.18](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.17...@visulima/colorize@1.4.18) (2025-01-13)


### Dependencies

* **@visulima/path:** upgraded to 1.3.3

## @visulima/colorize [1.4.17](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.16...@visulima/colorize@1.4.17) (2025-01-12)

### Bug Fixes

* updated @visulima/packem, and all other dev dependencies ([7797a1c](https://github.com/visulima/visulima/commit/7797a1c3e6f1fc532895247bd88285a8a9883c40))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.10
* **@visulima/path:** upgraded to 1.3.2

## @visulima/colorize [1.4.16](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.15...@visulima/colorize@1.4.16) (2025-01-08)


### Dependencies

* **@visulima/path:** upgraded to 1.3.1

## @visulima/colorize [1.4.15](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.14...@visulima/colorize@1.4.15) (2025-01-08)


### Dependencies

* **@visulima/path:** upgraded to 1.3.0

## @visulima/colorize [1.4.14](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.13...@visulima/colorize@1.4.14) (2024-12-31)

### Styles

* cs fixes ([12d0b20](https://github.com/visulima/visulima/commit/12d0b20814c6b97f48dffbdfbdb9f458222dc64b))

### Miscellaneous Chores

* updated dev dependencies ([9de2eab](https://github.com/visulima/visulima/commit/9de2eab91e95c8b9289d12f863a5167218770650))


### Dependencies

* **@visulima/path:** upgraded to 1.2.0

## @visulima/colorize [1.4.13](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.12...@visulima/colorize@1.4.13) (2024-12-12)

### Bug Fixes

* allow node v23 ([8ca929a](https://github.com/visulima/visulima/commit/8ca929af311ce8036cbbfde68b6db05381b860a5))
* allowed node 23, updated dev dependencies ([f99d34e](https://github.com/visulima/visulima/commit/f99d34e01f6b13be8586a1b5d37dc8b8df0a5817))
* **colorize:** migrated from tsup to packem ([d9356e5](https://github.com/visulima/visulima/commit/d9356e57ddb8f915b412b3351b77e4b7471a30fe))
* updated packem to v1.9.2 ([47bdc2d](https://github.com/visulima/visulima/commit/47bdc2dfaeca4e7014dbe7772eae2fdf8c8b35bb))

### Styles

* cs fixes ([46d31e0](https://github.com/visulima/visulima/commit/46d31e082e1865262bf380859c14fabd28ff456d))

### Miscellaneous Chores

* **colorize:** fixed test on prod build ([be87894](https://github.com/visulima/visulima/commit/be87894d8ca2c33da6dda012c704a2a2413d4e54))
* updated dev dependencies ([a916944](https://github.com/visulima/visulima/commit/a916944b888bb34c34b0c54328b38d29e4399857))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.9
* **@visulima/path:** upgraded to 1.1.2

## @visulima/colorize [1.4.12](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.11...@visulima/colorize@1.4.12) (2024-10-05)


### Dependencies

* **@visulima/path:** upgraded to 1.1.1

## @visulima/colorize [1.4.11](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.10...@visulima/colorize@1.4.11) (2024-10-05)

### Bug Fixes

* updated dev dependencies, updated packem to v1.0.7, fixed naming of some lint config files ([c071a9c](https://github.com/visulima/visulima/commit/c071a9c8e129014a962ff654a16f302ca18a5c67))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.8
* **@visulima/path:** upgraded to 1.1.0

## @visulima/colorize [1.4.10](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.9...@visulima/colorize@1.4.10) (2024-09-24)

### Miscellaneous Chores

* updated dev dependencies ([05edb67](https://github.com/visulima/visulima/commit/05edb671285b1cc42875223314b24212e6a12588))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.7
* **@visulima/path:** upgraded to 1.0.9

## @visulima/colorize [1.4.9](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.8...@visulima/colorize@1.4.9) (2024-09-11)

### Miscellaneous Chores

* updated dev dependencies ([28b5ee5](https://github.com/visulima/visulima/commit/28b5ee5c805ca8868536418829cde7ba8c5bb8dd))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.6
* **@visulima/path:** upgraded to 1.0.8

## @visulima/colorize [1.4.8](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.7...@visulima/colorize@1.4.8) (2024-09-07)


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.5
* **@visulima/path:** upgraded to 1.0.7

## @visulima/colorize [1.4.7](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.6...@visulima/colorize@1.4.7) (2024-09-07)

### Miscellaneous Chores

* update dev dependencies ([0738f98](https://github.com/visulima/visulima/commit/0738f9810478bb215ce4b2571dc8874c4c503089))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.4
* **@visulima/path:** upgraded to 1.0.6

## @visulima/colorize [1.4.6](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.5...@visulima/colorize@1.4.6) (2024-08-30)

### Miscellaneous Chores

* updated dev dependencies ([45c2a76](https://github.com/visulima/visulima/commit/45c2a76bc974ecb2c6b172c3af03373d4cc6a5ce))
* updated dev dependencies ([da46d8e](https://github.com/visulima/visulima/commit/da46d8ef8a964c086060944172f1bd931b7bde9a))


### Dependencies

* **@visulima/path:** upgraded to 1.0.5

## @visulima/colorize [1.4.5](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.4...@visulima/colorize@1.4.5) (2024-08-04)


### Dependencies

* **@visulima/path:** upgraded to 1.0.4

## @visulima/colorize [1.4.4](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.3...@visulima/colorize@1.4.4) (2024-08-01)

### Styles

* cs fixes ([6f727ec](https://github.com/visulima/visulima/commit/6f727ec36437384883ca4b764d920cf03ffe44df))

### Miscellaneous Chores

* added private true into fixture package.json files ([4a9494c](https://github.com/visulima/visulima/commit/4a9494c642fa98f224505a1d231b5af4e73d6c79))
* changed typescript version back to 5.4.5 ([55d28bb](https://github.com/visulima/visulima/commit/55d28bbdc103718d19f844034b38a0e8e5af798a))
* **colorize:** fixed test for ci cjs output test ([b0b30a8](https://github.com/visulima/visulima/commit/b0b30a8b042aee526c6afc96b942e19c46f0eaa4))
* **colorize:** updated benchmark and deps for benchmark ([95448ce](https://github.com/visulima/visulima/commit/95448ce06f2776d41fd8ed7deb7a5df506126698))
* updated dev dependencies ([ac67ec1](https://github.com/visulima/visulima/commit/ac67ec1bcba16175d225958e318199f60b10d179))
* updated dev dependencies ([34df456](https://github.com/visulima/visulima/commit/34df4569f2fc074823a406c44a131c8fbae2b147))
* updated dev dependencies and sorted the package.json ([9571572](https://github.com/visulima/visulima/commit/95715725a8ed053ca24fd1405a55205c79342ecb))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.3
* **@visulima/path:** upgraded to 1.0.3

## @visulima/colorize [1.4.3](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.2...@visulima/colorize@1.4.3) (2024-06-13)

### Miscellaneous Chores

* updated all dev deps ([ef143ce](https://github.com/visulima/visulima/commit/ef143ce2e15952a0910aa5c8bd78d25de9ebd7f3))

### Build System

* fixed found audit error, updated all dev package deps, updated deps in apps and examples ([4c51950](https://github.com/visulima/visulima/commit/4c519500dc5504579d35725572920658999885cb))


### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.2

## @visulima/colorize [1.4.2](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.1...@visulima/colorize@1.4.2) (2024-06-06)


### Bug Fixes

* allow node v22 ([890d457](https://github.com/visulima/visulima/commit/890d4570f18428e2463944813c0c638b3f142803))


### Miscellaneous Chores

* updated dev dependencies ([a2e0504](https://github.com/visulima/visulima/commit/a2e0504dc239049434c2482756ff15bdbaac9b54))



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.1
* **@visulima/path:** upgraded to 1.0.2

## @visulima/colorize [1.4.1](https://github.com/visulima/visulima/compare/@visulima/colorize@1.4.0...@visulima/colorize@1.4.1) (2024-05-24)


### Bug Fixes

* changed pathe to @visulima/path ([#410](https://github.com/visulima/visulima/issues/410)) ([bfe1287](https://github.com/visulima/visulima/commit/bfe1287aff6d28d5dca302fd4d58c1f6234ce0bb))


### Styles

* cs fixes ([7bf5b91](https://github.com/visulima/visulima/commit/7bf5b91383b612598d955fe23505c94f22a8d277))


### Miscellaneous Chores

* changed semantic-release-npm to pnpm ([b6d100a](https://github.com/visulima/visulima/commit/b6d100a2bf3fd026577be48726a37754947f0973))
* **deps:** updated dev deps ([d91ac38](https://github.com/visulima/visulima/commit/d91ac389cea85a6c6bdc8de97905252a6c467abc))
* fixed wrong named folders to integration, added TEST_PROD_BUILD ([1b826f5](https://github.com/visulima/visulima/commit/1b826f5baf8285847199de9ede8fbdbadf201ad6))
* update bench dependencies ([d03bf14](https://github.com/visulima/visulima/commit/d03bf14a137074d980e3e56c72d12662751a4ec6))
* update dev dependencies ([068bdbf](https://github.com/visulima/visulima/commit/068bdbfe0b371b5cc7e5ac071dc3310a3b8cea98))
* update dev dependencies ([09c4854](https://github.com/visulima/visulima/commit/09c4854e221fa8b808dfe66d7196d8db2a39b366))
* updated dev dependencies ([2e08f23](https://github.com/visulima/visulima/commit/2e08f23ba4f23ff4c64a36807b53242e9497c073))
* updated dev dependencies ([abd319c](https://github.com/visulima/visulima/commit/abd319c23576aa1dc751ac874e806bddbc977d51))
* updated dev dependencies ([0767afe](https://github.com/visulima/visulima/commit/0767afe9be83da6698c1343724400171f952599e))
* updated dev dependencies ([d7791e3](https://github.com/visulima/visulima/commit/d7791e327917e438757636573b1e5549a97bba7b))
* updated dev dependencies ([6005345](https://github.com/visulima/visulima/commit/60053456717a3889fc77b4fb5b05d50a662475b2))
* updated devDependencies ([e5f936c](https://github.com/visulima/visulima/commit/e5f936c24ce8dd1f04f7ea53736f53165f6bb780))



### Dependencies

* **@visulima/path:** upgraded to 1.0.1

## @visulima/colorize [1.4.0](https://github.com/visulima/visulima/compare/@visulima/colorize@1.3.3...@visulima/colorize@1.4.0) (2024-04-10)


### Features

* add detection of color spaces support: TrueColor, 256 colors, 16 colors, no color ([#391](https://github.com/visulima/visulima/issues/391)) ([f35525c](https://github.com/visulima/visulima/commit/f35525c2a23558405408977745dd59aba9c58a3f))

## @visulima/colorize [1.3.3](https://github.com/visulima/visulima/compare/@visulima/colorize@1.3.2...@visulima/colorize@1.3.3) (2024-04-09)



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.2.0

## @visulima/colorize [1.3.2](https://github.com/visulima/visulima/compare/@visulima/colorize@1.3.1...@visulima/colorize@1.3.2) (2024-04-09)



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.1.0

## @visulima/colorize [1.3.1](https://github.com/visulima/visulima/compare/@visulima/colorize@1.3.0...@visulima/colorize@1.3.1) (2024-03-27)


### Bug Fixes

* added missing os key to package.json ([4ad1268](https://github.com/visulima/visulima/commit/4ad1268ed12cbdcf60aeb46d4c052ed1696bc150))



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.0.2

## @visulima/colorize [1.3.0](https://github.com/visulima/visulima/compare/@visulima/colorize@1.2.2...@visulima/colorize@1.3.0) (2024-03-04)


### Features

* adding new gradient helper ([#324](https://github.com/visulima/visulima/issues/324)) ([49b1ab0](https://github.com/visulima/visulima/commit/49b1ab0c94b1e6c272ae41e2477b064150c9ec49))
* adding tagged template literals support ([#323](https://github.com/visulima/visulima/issues/323)) ([492e66b](https://github.com/visulima/visulima/commit/492e66b0c9eff631fdedef12cf92f9f258218c56))


### Bug Fixes

* fixed all found type issues ([eaa40d1](https://github.com/visulima/visulima/commit/eaa40d11f3fc056dfddcc25404bf109587ef2862))
* minifyWhitespace on prod build, removed @tsconfig/* configs ([410cb73](https://github.com/visulima/visulima/commit/410cb737c44c445a0479bdd49b4100d5daf2d83d))



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.0.1

## @visulima/colorize [1.2.2](https://github.com/visulima/visulima/compare/@visulima/colorize@1.2.1...@visulima/colorize@1.2.2) (2024-02-28)


### Bug Fixes

* migrated to @visulima/is-ansi-color-supported v2 ([66b5877](https://github.com/visulima/visulima/commit/66b58774c851658636f32a02f2b2fc2f73fe6118))



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 2.0.0

## @visulima/colorize [1.2.1](https://github.com/visulima/visulima/compare/@visulima/colorize@1.2.0...@visulima/colorize@1.2.1) (2024-02-20)



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 1.2.0

## @visulima/colorize [1.2.0](https://github.com/visulima/visulima/compare/@visulima/colorize@1.1.0...@visulima/colorize@1.2.0) (2024-02-18)


### Features

* added css support for the browser ([00bed6a](https://github.com/visulima/visulima/commit/00bed6a4d6ff6a6de8e72c63e19f5b6fb6ce1fa9))
* added full support for no ansi supported browser ([2c08071](https://github.com/visulima/visulima/commit/2c080719ce5f82d1d3a804d495f456714ce1af81))
* added full support for no ansi supported browser ([e53065f](https://github.com/visulima/visulima/commit/e53065fd252247e00553980cbea13fd79d2c4ac4))


### Bug Fixes

* added 99% of the feature ([d9ebe51](https://github.com/visulima/visulima/commit/d9ebe51d19511f4dc91d4c7743b45d423020be1d))

## @visulima/colorize [1.1.0](https://github.com/visulima/visulima/compare/@visulima/colorize@1.0.1...@visulima/colorize@1.1.0) (2024-02-13)


### Features

* add supports the argument as number and tests for it ([47cff3e](https://github.com/visulima/visulima/commit/47cff3e579f664cf11230cfcc5315b71bdc9fb2e))

## @visulima/colorize [1.0.1](https://github.com/visulima/visulima/compare/@visulima/colorize@1.0.0...@visulima/colorize@1.0.1) (2024-01-31)



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 1.1.0

## @visulima/colorize 1.0.0 (2024-01-28)


### Features

* added colorize and is-ansi-color-supported ([e2d9945](https://github.com/visulima/visulima/commit/e2d9945a5666bc8f3be0aea9b5aca45f2ba44284))


### Bug Fixes

* added cross-env to test ([a7efeec](https://github.com/visulima/visulima/commit/a7efeece3c29bba85549c57a3e5efcfd3417f781))
* fixed wrong package.json ([43dd507](https://github.com/visulima/visulima/commit/43dd507419c7020251396bfc26854a360e72d605))



### Dependencies

* **@visulima/is-ansi-color-supported:** upgraded to 1.0.0
