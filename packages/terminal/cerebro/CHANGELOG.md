## @visulima/cerebro [4.0.9](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.8...@visulima/cerebro@4.0.9) (2027-01-02)


### Dependencies

* **@visulima/colorize:** upgraded to 3.0.2
* **@visulima/pail:** upgraded to 6.0.7

## @visulima/cerebro [4.0.8](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.7...@visulima/cerebro@4.0.8) (2026-12-28)


### Dependencies

* **@visulima/pail:** upgraded to 6.0.6

## @visulima/cerebro [4.0.7](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.6...@visulima/cerebro@4.0.7) (2026-12-27)


### Dependencies

* **@visulima/pail:** upgraded to 6.0.5

## @visulima/cerebro [4.0.6](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.5...@visulima/cerebro@4.0.6) (2026-12-27)


### Dependencies

* **@visulima/pail:** upgraded to 6.0.4

## @visulima/cerebro [4.0.5](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.4...@visulima/cerebro@4.0.5) (2026-12-26)


### Dependencies

* **@visulima/pail:** upgraded to 6.0.3

## @visulima/cerebro [4.0.4](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.3...@visulima/cerebro@4.0.4) (2026-12-26)

### Miscellaneous Chores

* **deps:** update all dependencies and clear audit findings ([#1042](https://github.com/visulima/visulima/issues/1042)) ([3ae300c](https://github.com/visulima/visulima/commit/3ae300cc200bd8b57a9f4739ec0110347f42daa7))


### Dependencies

* **@visulima/colorize:** upgraded to 3.0.1
* **@visulima/pail:** upgraded to 6.0.2

## @visulima/cerebro [4.0.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.2...@visulima/cerebro@4.0.3) (2026-12-08)


### Dependencies

* **@visulima/boxen:** upgraded to 6.0.1
* **@visulima/string:** upgraded to 3.1.4

## @visulima/cerebro [4.0.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.1...@visulima/cerebro@4.0.2) (2026-11-11)

### Tests

* **bench:** use vitest 5 test-context bench ([424a875](https://github.com/visulima/visulima/commit/424a87567a935ae96d1b7d5c8af9f16e2b854fdc))


### Dependencies

* **@visulima/command-line-args:** upgraded to 2.0.2
* **@visulima/error:** upgraded to 6.1.1
* **@visulima/pail:** upgraded to 6.0.1
* **@visulima/string:** upgraded to 3.1.3

## @visulima/cerebro [4.0.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@4.0.0...@visulima/cerebro@4.0.1) (2026-10-24)

### Bug Fixes

* **cerebro:** stop heap tuning from re-spawning in a loop ([#980](https://github.com/visulima/visulima/issues/980)) ([cce5555](https://github.com/visulima/visulima/commit/cce555505c57abd110a70a5b047f7f46dfd24800))

### Miscellaneous Chores

* move the vis packages out to visulima/vis ([#975](https://github.com/visulima/visulima/issues/975)) ([558c24d](https://github.com/visulima/visulima/commit/558c24d2556e7773472d6adafc4908d68e932b35))

## @visulima/cerebro [4.0.0](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.1.3...@visulima/cerebro@4.0.0) (2026-10-15)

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

* **@visulima/colorize:** upgraded to 3.0.0
* **@visulima/boxen:** upgraded to 6.0.0
* **@visulima/find-cache-dir:** upgraded to 4.0.0
* **@visulima/pail:** upgraded to 6.0.0
* **@visulima/path:** upgraded to 5.0.0

## @visulima/cerebro [3.1.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.1.2...@visulima/cerebro@3.1.3) (2026-10-13)


### Dependencies

* **@visulima/colorize:** upgraded to 2.2.0
* **@visulima/pail:** upgraded to 5.0.1

## @visulima/cerebro [3.1.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.1.1...@visulima/cerebro@3.1.2) (2026-09-21)

### Bug Fixes

* **vis:** surface release in help and fix doctor cause ([#868](https://github.com/visulima/visulima/issues/868)) ([e826ef9](https://github.com/visulima/visulima/commit/e826ef96162a6d59443f1174f4ca75240cf6e917)), closes [#863](https://github.com/visulima/visulima/issues/863)

### Miscellaneous Chores

* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([4002bfc](https://github.com/visulima/visulima/commit/4002bfcd8d3c748d7008efe208e6aaae7bd18753))

## @visulima/cerebro [3.1.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.1.0...@visulima/cerebro@3.1.1) (2026-09-03)

### Bug Fixes

* stop vis ci, cache, preflight and inference failing silently ([#854](https://github.com/visulima/visulima/issues/854)) ([45a97b0](https://github.com/visulima/visulima/commit/45a97b02684c8336662f23a3f2cd2f7227c14692))


### Dependencies

* **@visulima/boxen:** upgraded to 5.0.0
* **@visulima/pail:** upgraded to 5.0.0

## @visulima/cerebro [3.1.0](https://github.com/visulima/visulima/compare/%40visulima%2Fcerebro%403.0.6...%40visulima%2Fcerebro%403.1.0) (2026-08-19)

## @visulima/cerebro [3.0.6](https://github.com/visulima/visulima/compare/%40visulima%2Fcerebro%403.0.5...%40visulima%2Fcerebro%403.0.6) (2026-08-08)


### Dependencies

* **@visulima/colorize:** upgraded to 2.1.1
* **@visulima/boxen:** upgraded to 4.0.0
* **@visulima/pail:** upgraded to 4.1.1
* **@visulima/path:** upgraded to 4.0.0

## @visulima/cerebro [3.0.5](https://github.com/visulima/visulima/compare/%40visulima%2Fcerebro%403.0.4...%40visulima%2Fcerebro%403.0.5) (2026-08-02)


### Dependencies

* **@visulima/colorize:** upgraded to 2.1.0
* **@visulima/tabular:** upgraded to 4.1.0
* **@visulima/boxen:** upgraded to 3.1.0
* **@visulima/command-line-args:** upgraded to 2.0.1
* **@visulima/error:** upgraded to 6.1.0
* **@visulima/find-cache-dir:** upgraded to 3.0.1
* **@visulima/pail:** upgraded to 4.1.0
* **@visulima/path:** upgraded to 3.1.0
* **@visulima/string:** upgraded to 3.1.0

## @visulima/cerebro [3.0.4](https://github.com/visulima/visulima/compare/%40visulima%2Fcerebro%403.0.3...%40visulima%2Fcerebro%403.0.4) (2026-07-27)

## @visulima/cerebro [3.0.3](https://github.com/visulima/visulima/compare/%40visulima%2Fcerebro%403.0.2...%40visulima%2Fcerebro%403.0.3) (2026-07-27)


### Dependencies

* **@visulima/pail:** upgraded to 4.0.2

## @visulima/cerebro [3.0.2](https://github.com/visulima/visulima/compare/%40visulima%2Fcerebro%403.0.1...%40visulima%2Fcerebro%403.0.2) (2026-07-26)


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.1
* **@visulima/pail:** upgraded to 4.0.1

## @visulima/cerebro [3.0.1](https://github.com/visulima/visulima/compare/%40visulima%2Fcerebro%403.0.0...%40visulima%2Fcerebro%403.0.1) (2026-07-26)

## @visulima/cerebro [3.0.0](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.5...@visulima/cerebro@3.0.0) (2026-07-03)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Features

* **cerebro:** add addGlobalOption API for CLI-wide options ([ccc1cc0](https://github.com/visulima/visulima/commit/ccc1cc085ed0189be49ab8da7d9dbbc69ba07c72))
* **cerebro:** add heap-tuning and compile-cache performance helpers ([aebd564](https://github.com/visulima/visulima/commit/aebd56425b8e0e3fac0e5c6cec3697cdfe376881))
* **cerebro:** add lazy command loading via loader field ([5e10e4a](https://github.com/visulima/visulima/commit/5e10e4ac1bcdb3a0203395f43f760c8fc3b12741))
* **cerebro:** clear lint findings and resolve help command collisions ([b75f269](https://github.com/visulima/visulima/commit/b75f2693426e35c3866f7cb501a1a25ad92e6e83))
* **cerebro:** expose rawUnknown on the Toolbox ([0d92cdf](https://github.com/visulima/visulima/commit/0d92cdf22270db5420af8b639b135b75e043de08))
* **cerebro:** harden argv caps, add choices + strict options, bound update check ([4082ec2](https://github.com/visulima/visulima/commit/4082ec2e80eb0ced5c8843d9d3e5d6bd0f798485))
* **cerebro:** inject fs/console/process into toolbox + clone/getAction ([7d8ab0a](https://github.com/visulima/visulima/commit/7d8ab0a3ef88ac2c8da054984cf36162e8a61530))
* **cerebro:** longest-prefix parser with option-stop and parent help ([ef1d244](https://github.com/visulima/visulima/commit/ef1d24446462cd5b34598f70715d4987c31b4eff))
* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* **cerebro:** 6 bug fixes ([717f07e](https://github.com/visulima/visulima/commit/717f07ef9ffcc1c28a01250fe1534fa45f5d11cf))
* **cerebro:** add blank line before re-keying nested namesake ([ad40fec](https://github.com/visulima/visulima/commit/ad40fec43b255673fbf09399b6a99c6d596c0d23))
* **cerebro:** cast positionals argument to string array ([432ac5d](https://github.com/visulima/visulima/commit/432ac5dab63a71583e3d170dc1c014dc735d6a1d))
* **cerebro:** catch and report errors thrown from [#execute](https://github.com/visulima/visulima/issues/execute)CommandInternal ([1580aa0](https://github.com/visulima/visulima/commit/1580aa081152052010e0458f6c38bbc0cf6bfa57)), closes [#executeCommandInternal](https://github.com/visulima/visulima/issues/executeCommandInternal)
* **cerebro:** disambiguate flat/nested commands sharing a leaf name ([fdfe641](https://github.com/visulima/visulima/commit/fdfe64188e4d4f280d1466df6fcbcbbc6e3a891b))
* **cerebro:** properly fix eslint errors in code ([2ba0003](https://github.com/visulima/visulima/commit/2ba00034172b33072af1ae09109652b6571f4474))
* **cerebro:** remove remaining eslint suppressions with proper code fixes ([a872fb4](https://github.com/visulima/visulima/commit/a872fb477866b921a79a42eb4645fda97f1b83d3))
* **cerebro:** resolve eslint and formatting issues ([d362f80](https://github.com/visulima/visulima/commit/d362f8011afa2fdf7195544a05468ad425904c27))
* **cerebro:** resolve eslint errors ([7159a69](https://github.com/visulima/visulima/commit/7159a6910d94042b834bdda4b6929d529532d272))
* **cerebro:** rewrite formatRow as if/else to satisfy lint rules ([43140b3](https://github.com/visulima/visulima/commit/43140b391c6282f3ff335b51713e77335c46cd31))
* **cerebro:** silence packem hoist warning blocking prod build ([608aa67](https://github.com/visulima/visulima/commit/608aa676b615473e9e7860b72f788d6c58b96bd7))
* **cerebro:** silence unused-condition lint on resolved help command ([02b0695](https://github.com/visulima/visulima/commit/02b06957e6db41c9fdc3ff47ad5d3c9941f77214))
* **cerebro:** suppress no-confusing-arrow on content section formatRow ([847b679](https://github.com/visulima/visulima/commit/847b67932150e07e111b77e908b5bd4ee074837d))
* **cerebro:** update package files ([5161bbd](https://github.com/visulima/visulima/commit/5161bbd0abf7f5feb71c1d01b06ba48ec31545b4))
* **cerebro:** update packem to 2.0.0-alpha.54 ([bcc08fd](https://github.com/visulima/visulima/commit/bcc08fdf6eed77b84bdff0fe40dd4fe7dd74a463))
* **cerebro:** use default colorize import ([c8f5997](https://github.com/visulima/visulima/commit/c8f599775bf3a5c9f92e570c80970b439f4a44c9))
* **cerebro:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([6647854](https://github.com/visulima/visulima/commit/6647854b69a518466318af623938c0435f3a2579))
* **dependencies:** update [@bomb](https://github.com/bomb).sh/tab to version 0.0.11 in package.json files ([9d50ce3](https://github.com/visulima/visulima/commit/9d50ce3bb1ae8209ce56173edbf7bd86837438ce))
* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* **terminal:** resolve eslint and formatting issues ([12ef283](https://github.com/visulima/visulima/commit/12ef283684d1808fbcfe44077a0cfe8324801485))
* **terminal:** resolve eslint and formatting issues ([8f30389](https://github.com/visulima/visulima/commit/8f30389deb9ff81e7afce0aa064ef11fcb179f23))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* update package.json description and keywords ([#578](https://github.com/visulima/visulima/issues/578)) ([154709c](https://github.com/visulima/visulima/commit/154709c05e71d1ffd3e360b27e12febd817912f0))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Performance Improvements

* **cerebro:** disable esbuild keepNames in prod build ([18e4db0](https://github.com/visulima/visulima/commit/18e4db065acd5d83f65e1f56e3923ebda7bb86b6))

### Documentation

* **cerebro,prisma-dmmf-transformer,jsdoc-open-api:** add comprehensive Fumadocs documentation ([891b308](https://github.com/visulima/visulima/commit/891b308a34bca2765a4a97ea450648d20d90e0cf))
* **cerebro:** document addGlobalOption and getGlobalOptions APIs ([92b38bf](https://github.com/visulima/visulima/commit/92b38bf19115b1469b7e3cbe439305f4d27342e8))
* **cerebro:** document lazy command loading ([3feb2e1](https://github.com/visulima/visulima/commit/3feb2e149ad5a93725539096d6f389d1b1f72875))
* **cerebro:** fix markdown formatting in migration guide ([66aaab6](https://github.com/visulima/visulima/commit/66aaab6e25ba2ffca707decaacc3a899850e91f5))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* apply linting and formatting fixes across packages ([5d150a5](https://github.com/visulima/visulima/commit/5d150a578f9ce861c791843c683deeb849b774a9))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **cerebro:** add tsconfig.eslint.json for type-aware linting ([f14bd4c](https://github.com/visulima/visulima/commit/f14bd4ccef02397a97abf60b0be91e58faf4f5e8))
* **cerebro:** apply formatter and lint fixes ([25aedfa](https://github.com/visulima/visulima/commit/25aedfa32a9476e8a127580e2a4154bca512342d))
* **cerebro:** apply formatter and lint fixes ([f2d19a1](https://github.com/visulima/visulima/commit/f2d19a167b8ebef07e2c2cce241673a6c34a8112))
* **cerebro:** apply linter fixes and prior session changes ([f50c294](https://github.com/visulima/visulima/commit/f50c294aa41c4c5bbbf8c1c1e3f4d4dcdb5be07f))
* **cerebro:** apply pending changes ([5502fd8](https://github.com/visulima/visulima/commit/5502fd8399ef704bf9d5c192642aef35b73275ef))
* **cerebro:** apply pending lint and source updates ([727956c](https://github.com/visulima/visulima/commit/727956c737b9a1f811bc71c5343bcc56f91e5097))
* **cerebro:** apply prettier and eslint quote-style auto-fix ([31132ae](https://github.com/visulima/visulima/commit/31132aeab40b3f6fa920a37635813e14d7e8b17e))
* **cerebro:** apply prettier formatting ([2649ac5](https://github.com/visulima/visulima/commit/2649ac5e3dfda9b816087f34e0feab28a4496cbb))
* **cerebro:** enforce curly braces and apply lint fixes ([79f5b19](https://github.com/visulima/visulima/commit/79f5b19bf8f1c6e6f4d2c47f4a160bfcf44b6bb4))
* **cerebro:** fix lint errors ([87649b0](https://github.com/visulima/visulima/commit/87649b0408ce3667bf1be9be795321851e6e8f15))
* **cerebro:** housekeeping cleanup ([643b7d9](https://github.com/visulima/visulima/commit/643b7d9e268dca11544f0b9476b011a8620c04c8))
* **cerebro:** migrate .prettierrc.cjs to prettier.config.js ([133284e](https://github.com/visulima/visulima/commit/133284ef72efd7639dd147a2c5552c514cb84bff))
* **cerebro:** migrate deps to pnpm catalogs ([75cfac0](https://github.com/visulima/visulima/commit/75cfac01080464cc07279164520177472aff3b13))
* **cerebro:** update dependencies ([401f0bf](https://github.com/visulima/visulima/commit/401f0bf2bab395ac191e48cded78fa354970b245))
* **cerebro:** update dependencies ([a276082](https://github.com/visulima/visulima/commit/a27608237e7dd33bed639101147f7ee36f1cdaec))
* **cerebro:** update dependencies ([60f2a71](https://github.com/visulima/visulima/commit/60f2a717e23220c394a31fde456291e42348fddd))
* **cerebro:** upgrade packem to 2.0.0-alpha.76 ([657c11e](https://github.com/visulima/visulima/commit/657c11ec325b49abec1f9a6e4bac72f482942758))
* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))
* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* refresh generated license bundles and disposable-domain stats ([a389f38](https://github.com/visulima/visulima/commit/a389f38484788aafa8ba9b698e2dd5805a982d98))
* **release:** @visulima/cerebro@3.0.0-alpha.1 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.5...@visulima/cerebro@3.0.0-alpha.1) (2025-12-07) ([4c5329f](https://github.com/visulima/visulima/commit/4c5329fb28afb47f4c1adab0c18bddcd8e3e8882))
* **release:** @visulima/cerebro@3.0.0-alpha.10 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.9...@visulima/cerebro@3.0.0-alpha.10) (2026-04-08) ([b462497](https://github.com/visulima/visulima/commit/b4624973e96bf75bfe2d3a3f46617a7115cba1a1))
* **release:** @visulima/cerebro@3.0.0-alpha.11 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.10...@visulima/cerebro@3.0.0-alpha.11) (2026-04-22) ([232c653](https://github.com/visulima/visulima/commit/232c653ca0b038a00df6e6bc4a4beed52c512a3a))
* **release:** @visulima/cerebro@3.0.0-alpha.12 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.11...@visulima/cerebro@3.0.0-alpha.12) (2026-04-28) ([2976a5a](https://github.com/visulima/visulima/commit/2976a5afcf94f0c5a5f7f94e927148b68fb9e07c))
* **release:** @visulima/cerebro@3.0.0-alpha.13 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.12...@visulima/cerebro@3.0.0-alpha.13) (2026-04-30) ([34c90b1](https://github.com/visulima/visulima/commit/34c90b171bf58b3105483c3e7335b695858d2d09))
* **release:** @visulima/cerebro@3.0.0-alpha.14 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.13...@visulima/cerebro@3.0.0-alpha.14) (2026-05-04) ([6887d18](https://github.com/visulima/visulima/commit/6887d183d4b95a8cef21075021fe893432b1038d))
* **release:** @visulima/cerebro@3.0.0-alpha.15 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.14...@visulima/cerebro@3.0.0-alpha.15) (2026-05-06) ([87000d5](https://github.com/visulima/visulima/commit/87000d569b36b67454fa52591acc9ae9990a9b5f))
* **release:** @visulima/cerebro@3.0.0-alpha.16 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.15...@visulima/cerebro@3.0.0-alpha.16) (2026-05-06) ([33ac60a](https://github.com/visulima/visulima/commit/33ac60a19af326e5543dc19788dff3a15df17d11))
* **release:** @visulima/cerebro@3.0.0-alpha.17 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.16...@visulima/cerebro@3.0.0-alpha.17) (2026-05-07) ([ee749d8](https://github.com/visulima/visulima/commit/ee749d8730e29130e4bee37812704592bd502651))
* **release:** @visulima/cerebro@3.0.0-alpha.18 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.17...@visulima/cerebro@3.0.0-alpha.18) (2026-05-07) ([eb9c91c](https://github.com/visulima/visulima/commit/eb9c91c80776146696fa382b2cb1ec7bf3e54830))
* **release:** @visulima/cerebro@3.0.0-alpha.19 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.18...@visulima/cerebro@3.0.0-alpha.19) (2026-05-10) ([ac35797](https://github.com/visulima/visulima/commit/ac3579726cfc302004e124120bc50c286a06ac11))
* **release:** @visulima/cerebro@3.0.0-alpha.2 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.1...@visulima/cerebro@3.0.0-alpha.2) (2025-12-08) ([b0109cc](https://github.com/visulima/visulima/commit/b0109cc5d4a1094b341ef9a7c4e6b93f2092adfd))
* **release:** @visulima/cerebro@3.0.0-alpha.20 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.19...@visulima/cerebro@3.0.0-alpha.20) (2026-05-10) ([4df2086](https://github.com/visulima/visulima/commit/4df208651d0c7c4c52757be3440624e1cb01e93e))
* **release:** @visulima/cerebro@3.0.0-alpha.21 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.20...@visulima/cerebro@3.0.0-alpha.21) (2026-05-11) ([c707213](https://github.com/visulima/visulima/commit/c707213f81b9589cb0e17aafe5b830fbad7ce29b))
* **release:** @visulima/cerebro@3.0.0-alpha.22 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.21...@visulima/cerebro@3.0.0-alpha.22) (2026-05-11) ([9f80bc3](https://github.com/visulima/visulima/commit/9f80bc3a717b602a6fb067ea6f17f1accc6e2815))
* **release:** @visulima/cerebro@3.0.0-alpha.23 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.22...@visulima/cerebro@3.0.0-alpha.23) (2026-05-14) ([13afd74](https://github.com/visulima/visulima/commit/13afd74a7ae51cccc00b18ec857365a0b1fe13ae))
* **release:** @visulima/cerebro@3.0.0-alpha.24 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.23...@visulima/cerebro@3.0.0-alpha.24) (2026-05-16) ([b57cc42](https://github.com/visulima/visulima/commit/b57cc42feeb90aae783c7737e1a832ae8b208848))
* **release:** @visulima/cerebro@3.0.0-alpha.25 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.24...@visulima/cerebro@3.0.0-alpha.25) (2026-05-19) ([cf4cafb](https://github.com/visulima/visulima/commit/cf4cafb1a0be95a696339113f9f5013022e077ea))
* **release:** @visulima/cerebro@3.0.0-alpha.26 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.25...@visulima/cerebro@3.0.0-alpha.26) (2026-05-20) ([dade446](https://github.com/visulima/visulima/commit/dade446b6d4a054a37e2a97b3018700445b7a7cc))
* **release:** @visulima/cerebro@3.0.0-alpha.27 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.26...@visulima/cerebro@3.0.0-alpha.27) (2026-05-26) ([2c00124](https://github.com/visulima/visulima/commit/2c00124477fbe4d4e1c4a6f9ec1cc29a85148db9))
* **release:** @visulima/cerebro@3.0.0-alpha.28 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.27...@visulima/cerebro@3.0.0-alpha.28) (2026-05-27) ([dc52b96](https://github.com/visulima/visulima/commit/dc52b96370af675d44755ee11dc6495119244aa0))
* **release:** @visulima/cerebro@3.0.0-alpha.29 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.28...@visulima/cerebro@3.0.0-alpha.29) (2026-05-29) ([b00e325](https://github.com/visulima/visulima/commit/b00e325ac75d9fd003a0605310a8685f279831ec))
* **release:** @visulima/cerebro@3.0.0-alpha.3 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.2...@visulima/cerebro@3.0.0-alpha.3) (2025-12-11) ([679ba8a](https://github.com/visulima/visulima/commit/679ba8a80a6b4abf23e049dfde7570bd7ce248ab))
* **release:** @visulima/cerebro@3.0.0-alpha.30 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.29...@visulima/cerebro@3.0.0-alpha.30) (2026-06-04) ([140098b](https://github.com/visulima/visulima/commit/140098b1d5dd9f8b82569dea2815a67f3728aa26))
* **release:** @visulima/cerebro@3.0.0-alpha.31 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.30...@visulima/cerebro@3.0.0-alpha.31) (2026-06-04) ([cf90503](https://github.com/visulima/visulima/commit/cf90503f22c8f0f02d85aed12d2828208f9899a0))
* **release:** @visulima/cerebro@3.0.0-alpha.32 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.31...@visulima/cerebro@3.0.0-alpha.32) (2026-06-13) ([f2c1000](https://github.com/visulima/visulima/commit/f2c10006ef7852ef6462b32b507de62d6caf370e))
* **release:** @visulima/cerebro@3.0.0-alpha.33 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.32...@visulima/cerebro@3.0.0-alpha.33) (2026-06-30) ([d3fd75d](https://github.com/visulima/visulima/commit/d3fd75d83ab4d4bc73c37b8193d106a0205508b5))
* **release:** @visulima/cerebro@3.0.0-alpha.4 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.3...@visulima/cerebro@3.0.0-alpha.4) (2025-12-13) ([3c0405c](https://github.com/visulima/visulima/commit/3c0405c681793184596e9fcf0276b21cb2e25d24))
* **release:** @visulima/cerebro@3.0.0-alpha.5 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.4...@visulima/cerebro@3.0.0-alpha.5) (2025-12-27) ([a4271df](https://github.com/visulima/visulima/commit/a4271dffc0ec68cac142401eda5b578bfc93a330))
* **release:** @visulima/cerebro@3.0.0-alpha.6 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.5...@visulima/cerebro@3.0.0-alpha.6) (2026-03-06) ([a120f6c](https://github.com/visulima/visulima/commit/a120f6c31b382b16e3ea2247ccdce844a03c948f))
* **release:** @visulima/cerebro@3.0.0-alpha.7 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.6...@visulima/cerebro@3.0.0-alpha.7) (2026-03-16) ([51b0ee1](https://github.com/visulima/visulima/commit/51b0ee1e467943a59be16e52d72ef95c60b43b2c))
* **release:** @visulima/cerebro@3.0.0-alpha.8 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.7...@visulima/cerebro@3.0.0-alpha.8) (2026-03-26) ([8953f36](https://github.com/visulima/visulima/commit/8953f36290c2c48128bc99d3c8a701d635acc9c0))
* **release:** @visulima/cerebro@3.0.0-alpha.9 [skip ci]\n\n## @visulima/cerebro [3.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.8...@visulima/cerebro@3.0.0-alpha.9) (2026-03-26) ([69bfe1b](https://github.com/visulima/visulima/commit/69bfe1b1ca2a09fea3736343b2fad8680896501c))
* **repo:** apply eslint --fix and prettier --fix across packages ([#650](https://github.com/visulima/visulima/issues/650)) ([2e26a84](https://github.com/visulima/visulima/commit/2e26a84774f218f21345e9a8ecd68236b6542743)), closes [#620](https://github.com/visulima/visulima/issues/620)
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))
* **terminal:** remove empty dependency objects from package.json ([562c704](https://github.com/visulima/visulima/commit/562c704e5d90aa2d13eae942ebbdcfeb787c2b46))
* **terminal:** update dependencies ([a5bb91a](https://github.com/visulima/visulima/commit/a5bb91a66f2be2ade485d586156a54c347a23cc9))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update bundled dependency licenses ([6ace4c6](https://github.com/visulima/visulima/commit/6ace4c69d41fc1fd0a744fbca8ca219ba631b4ab))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update docs ([8eb4d08](https://github.com/visulima/visulima/commit/8eb4d085de9315b63328286b42b8ce5e9f424579))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Code Refactoring

* **cerebro:** async fs in update-notifier ([d8c0a27](https://github.com/visulima/visulima/commit/d8c0a272dc1195345c4b52077f58e437c27e7b8e))
* **cerebro:** hoist regex and apply lint fixes ([46a8aac](https://github.com/visulima/visulima/commit/46a8aac8776fbc38634394b3097659e717ef01af))
* **cerebro:** lazy-load optional peer deps in built-in commands ([d499fe6](https://github.com/visulima/visulima/commit/d499fe60e903eb4322e8fb449d2592b88b7039cd))
* **docs:** migrate Nextra components to fumadocs-ui, remove Nextra stripping ([484878f](https://github.com/visulima/visulima/commit/484878f01879363ef5e9a0282904dc4627d6060c))
* resolve fallow dead-code across 13 packages ([8c458d2](https://github.com/visulima/visulima/commit/8c458d2eb17225ed48fc4bee4569e522912e8c3d))

### Tests

* **cerebro:** add tests for options after positional arguments ([f321be8](https://github.com/visulima/visulima/commit/f321be8b56aa79fcf49b98f19d4a2620ae52dc34))
* **cerebro:** cover plugins, error/validation utils, update-notifier, and command processing branches ([6e40a11](https://github.com/visulima/visulima/commit/6e40a11ec1dd7204083a7d4d1b52a85cb66533e6))
* **cerebro:** update ESM/CJS integration snapshot for -v alias ([897bb2f](https://github.com/visulima/visulima/commit/897bb2f97d0279801d8d87cf94c0373922550477))
* fix cross-platform flakes in package + cerebro ([#676](https://github.com/visulima/visulima/issues/676)) ([d1afb4b](https://github.com/visulima/visulima/commit/d1afb4ba743cf18bdf9f02081539d70bdcda91e9))
* fix failing and flaky package tests ([3f2894e](https://github.com/visulima/visulima/commit/3f2894e816e99f465abb0d3b7d5161af69bbb4ec))
* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))
* repair cerebro, fs, colorize bench CI runs ([03b530e](https://github.com/visulima/visulima/commit/03b530edc678ca6f5c2869ae283f0f3ca6e86c5e))
* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))

### Build System

* **cerebro:** move @visulima/string and terminal-size to devDependencies ([27924b4](https://github.com/visulima/visulima/commit/27924b4716de5631e43e7b7485e6b44a232f27ee))
* **deps:** update cerebro dependencies ([2bd6590](https://github.com/visulima/visulima/commit/2bd65902460b2531c7d7e6264cbb7348273774b8))
* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))
* integrate codspeed for benchmark tracking ([e758f3d](https://github.com/visulima/visulima/commit/e758f3da491cc00d3f8bbf10d7ba3fdf8deb5325))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0
* **@visulima/tabular:** upgraded to 4.0.0
* **@visulima/boxen:** upgraded to 3.0.0
* **@visulima/command-line-args:** upgraded to 2.0.0
* **@visulima/error:** upgraded to 6.0.0
* **@visulima/find-cache-dir:** upgraded to 3.0.0
* **@visulima/pail:** upgraded to 4.0.0
* **@visulima/path:** upgraded to 3.0.0
* **@visulima/string:** upgraded to 3.0.0

## @visulima/cerebro [3.0.0-alpha.33](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.32...@visulima/cerebro@3.0.0-alpha.33) (2026-06-30)

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))

### Code Refactoring

* **cerebro:** lazy-load optional peer deps in built-in commands ([d499fe6](https://github.com/visulima/visulima/commit/d499fe60e903eb4322e8fb449d2592b88b7039cd))
* resolve fallow dead-code across 13 packages ([8c458d2](https://github.com/visulima/visulima/commit/8c458d2eb17225ed48fc4bee4569e522912e8c3d))

### Tests

* fix failing and flaky package tests ([3f2894e](https://github.com/visulima/visulima/commit/3f2894e816e99f465abb0d3b7d5161af69bbb4ec))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.15
* **@visulima/boxen:** upgraded to 3.0.0-alpha.15
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.14
* **@visulima/error:** upgraded to 6.0.0-alpha.35
* **@visulima/pail:** upgraded to 4.0.0-alpha.23
* **@visulima/string:** upgraded to 3.0.0-alpha.18

## @visulima/cerebro [3.0.0-alpha.32](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.31...@visulima/cerebro@3.0.0-alpha.32) (2026-06-13)

### Features

* **cerebro:** harden argv caps, add choices + strict options, bound update check ([4082ec2](https://github.com/visulima/visulima/commit/4082ec2e80eb0ced5c8843d9d3e5d6bd0f798485))

### Code Refactoring

* **cerebro:** async fs in update-notifier ([d8c0a27](https://github.com/visulima/visulima/commit/d8c0a272dc1195345c4b52077f58e437c27e7b8e))
* **cerebro:** hoist regex and apply lint fixes ([46a8aac](https://github.com/visulima/visulima/commit/46a8aac8776fbc38634394b3097659e717ef01af))

### Build System

* **deps:** update cerebro dependencies ([2bd6590](https://github.com/visulima/visulima/commit/2bd65902460b2531c7d7e6264cbb7348273774b8))
* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.14
* **@visulima/tabular:** upgraded to 4.0.0-alpha.14
* **@visulima/boxen:** upgraded to 3.0.0-alpha.14
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.12
* **@visulima/error:** upgraded to 6.0.0-alpha.33
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.12
* **@visulima/pail:** upgraded to 4.0.0-alpha.22
* **@visulima/path:** upgraded to 3.0.0-alpha.13
* **@visulima/string:** upgraded to 3.0.0-alpha.17

## @visulima/cerebro [3.0.0-alpha.31](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.30...@visulima/cerebro@3.0.0-alpha.31) (2026-06-04)

### Performance Improvements

* **cerebro:** disable esbuild keepNames in prod build ([18e4db0](https://github.com/visulima/visulima/commit/18e4db065acd5d83f65e1f56e3923ebda7bb86b6))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.13
* **@visulima/pail:** upgraded to 4.0.0-alpha.21
* **@visulima/string:** upgraded to 3.0.0-alpha.16

## @visulima/cerebro [3.0.0-alpha.30](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.29...@visulima/cerebro@3.0.0-alpha.30) (2026-06-04)

### Bug Fixes

* **cerebro:** 6 bug fixes ([717f07e](https://github.com/visulima/visulima/commit/717f07ef9ffcc1c28a01250fe1534fa45f5d11cf))
* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))

### Miscellaneous Chores

* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))

### Tests

* **cerebro:** cover plugins, error/validation utils, update-notifier, and command processing branches ([6e40a11](https://github.com/visulima/visulima/commit/6e40a11ec1dd7204083a7d4d1b52a85cb66533e6))
* **cerebro:** update ESM/CJS integration snapshot for -v alias ([897bb2f](https://github.com/visulima/visulima/commit/897bb2f97d0279801d8d87cf94c0373922550477))
* fix cross-platform flakes in package + cerebro ([#676](https://github.com/visulima/visulima/issues/676)) ([d1afb4b](https://github.com/visulima/visulima/commit/d1afb4ba743cf18bdf9f02081539d70bdcda91e9))

### Build System

* **cerebro:** move @visulima/string and terminal-size to devDependencies ([27924b4](https://github.com/visulima/visulima/commit/27924b4716de5631e43e7b7485e6b44a232f27ee))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.13
* **@visulima/tabular:** upgraded to 4.0.0-alpha.13
* **@visulima/string:** upgraded to 3.0.0-alpha.15
* **@visulima/boxen:** upgraded to 3.0.0-alpha.12
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.11
* **@visulima/error:** upgraded to 6.0.0-alpha.32
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.11
* **@visulima/pail:** upgraded to 4.0.0-alpha.20
* **@visulima/path:** upgraded to 3.0.0-alpha.12

## @visulima/cerebro [3.0.0-alpha.29](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.28...@visulima/cerebro@3.0.0-alpha.29) (2026-05-29)

### Tests

* improve coverage across packages ([91bd6d3](https://github.com/visulima/visulima/commit/91bd6d3b61736e3c8bd1fc59b0b5955f76a5d323))


### Dependencies

* **@visulima/pail:** upgraded to 4.0.0-alpha.19

## @visulima/cerebro [3.0.0-alpha.28](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.27...@visulima/cerebro@3.0.0-alpha.28) (2026-05-27)

### Features

* **cerebro:** inject fs/console/process into toolbox + clone/getAction ([7d8ab0a](https://github.com/visulima/visulima/commit/7d8ab0a3ef88ac2c8da054984cf36162e8a61530))

### Bug Fixes

* **cerebro:** silence packem hoist warning blocking prod build ([608aa67](https://github.com/visulima/visulima/commit/608aa676b615473e9e7860b72f788d6c58b96bd7))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))

### Miscellaneous Chores

* refresh generated license bundles and disposable-domain stats ([a389f38](https://github.com/visulima/visulima/commit/a389f38484788aafa8ba9b698e2dd5805a982d98))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.12
* **@visulima/tabular:** upgraded to 4.0.0-alpha.12
* **@visulima/boxen:** upgraded to 3.0.0-alpha.11
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.10
* **@visulima/error:** upgraded to 6.0.0-alpha.30
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.10
* **@visulima/pail:** upgraded to 4.0.0-alpha.18
* **@visulima/path:** upgraded to 3.0.0-alpha.11
* **@visulima/string:** upgraded to 3.0.0-alpha.14

## @visulima/cerebro [3.0.0-alpha.27](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.26...@visulima/cerebro@3.0.0-alpha.27) (2026-05-26)

### Miscellaneous Chores

* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **repo:** apply eslint --fix and prettier --fix across packages ([#650](https://github.com/visulima/visulima/issues/650)) ([2e26a84](https://github.com/visulima/visulima/commit/2e26a84774f218f21345e9a8ecd68236b6542743)), closes [#620](https://github.com/visulima/visulima/issues/620)

### Tests

* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.28
* **@visulima/pail:** upgraded to 4.0.0-alpha.17

## @visulima/cerebro [3.0.0-alpha.26](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.25...@visulima/cerebro@3.0.0-alpha.26) (2026-05-20)

### Bug Fixes

* **cerebro:** add blank line before re-keying nested namesake ([ad40fec](https://github.com/visulima/visulima/commit/ad40fec43b255673fbf09399b6a99c6d596c0d23))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.27

## @visulima/cerebro [3.0.0-alpha.25](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.24...@visulima/cerebro@3.0.0-alpha.25) (2026-05-19)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.26

## @visulima/cerebro [3.0.0-alpha.24](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.23...@visulima/cerebro@3.0.0-alpha.24) (2026-05-16)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.25

## @visulima/cerebro [3.0.0-alpha.23](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.22...@visulima/cerebro@3.0.0-alpha.23) (2026-05-14)

### Features

* **cerebro:** clear lint findings and resolve help command collisions ([b75f269](https://github.com/visulima/visulima/commit/b75f2693426e35c3866f7cb501a1a25ad92e6e83))

### Bug Fixes

* **cerebro:** disambiguate flat/nested commands sharing a leaf name ([fdfe641](https://github.com/visulima/visulima/commit/fdfe64188e4d4f280d1466df6fcbcbbc6e3a891b))
* **cerebro:** rewrite formatRow as if/else to satisfy lint rules ([43140b3](https://github.com/visulima/visulima/commit/43140b391c6282f3ff335b51713e77335c46cd31))
* **cerebro:** silence unused-condition lint on resolved help command ([02b0695](https://github.com/visulima/visulima/commit/02b06957e6db41c9fdc3ff47ad5d3c9941f77214))
* **cerebro:** suppress no-confusing-arrow on content section formatRow ([847b679](https://github.com/visulima/visulima/commit/847b67932150e07e111b77e908b5bd4ee074837d))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.11
* **@visulima/error:** upgraded to 6.0.0-alpha.24
* **@visulima/pail:** upgraded to 4.0.0-alpha.16

## @visulima/cerebro [3.0.0-alpha.22](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.21...@visulima/cerebro@3.0.0-alpha.22) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.23

## @visulima/cerebro [3.0.0-alpha.21](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.20...@visulima/cerebro@3.0.0-alpha.21) (2026-05-11)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.22

## @visulima/cerebro [3.0.0-alpha.20](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.19...@visulima/cerebro@3.0.0-alpha.20) (2026-05-10)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.21

## @visulima/cerebro [3.0.0-alpha.19](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.18...@visulima/cerebro@3.0.0-alpha.19) (2026-05-10)

### Tests

* repair cerebro, fs, colorize bench CI runs ([03b530e](https://github.com/visulima/visulima/commit/03b530edc678ca6f5c2869ae283f0f3ca6e86c5e))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.20
* **@visulima/string:** upgraded to 3.0.0-alpha.13

## @visulima/cerebro [3.0.0-alpha.18](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.17...@visulima/cerebro@3.0.0-alpha.18) (2026-05-07)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.19
* **@visulima/pail:** upgraded to 4.0.0-alpha.15
* **@visulima/string:** upgraded to 3.0.0-alpha.12

## @visulima/cerebro [3.0.0-alpha.17](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.16...@visulima/cerebro@3.0.0-alpha.17) (2026-05-07)

### Bug Fixes

* **cerebro:** catch and report errors thrown from [#execute](https://github.com/visulima/visulima/issues/execute)CommandInternal ([1580aa0](https://github.com/visulima/visulima/commit/1580aa081152052010e0458f6c38bbc0cf6bfa57)), closes [#executeCommandInternal](https://github.com/visulima/visulima/issues/executeCommandInternal)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.18

## @visulima/cerebro [3.0.0-alpha.16](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.15...@visulima/cerebro@3.0.0-alpha.16) (2026-05-06)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.17
* **@visulima/pail:** upgraded to 4.0.0-alpha.14

## @visulima/cerebro [3.0.0-alpha.15](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.14...@visulima/cerebro@3.0.0-alpha.15) (2026-05-06)

### Miscellaneous Chores

* **cerebro:** apply prettier and eslint quote-style auto-fix ([31132ae](https://github.com/visulima/visulima/commit/31132aeab40b3f6fa920a37635813e14d7e8b17e))
* **cerebro:** fix lint errors ([87649b0](https://github.com/visulima/visulima/commit/87649b0408ce3667bf1be9be795321851e6e8f15))
* **cerebro:** housekeeping cleanup ([643b7d9](https://github.com/visulima/visulima/commit/643b7d9e268dca11544f0b9476b011a8620c04c8))

### Continuous Integration

* integrate codspeed for benchmark tracking ([e758f3d](https://github.com/visulima/visulima/commit/e758f3da491cc00d3f8bbf10d7ba3fdf8deb5325))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.16
* **@visulima/pail:** upgraded to 4.0.0-alpha.13

## @visulima/cerebro [3.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.13...@visulima/cerebro@3.0.0-alpha.14) (2026-05-04)


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.15

## @visulima/cerebro [3.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.12...@visulima/cerebro@3.0.0-alpha.13) (2026-04-30)

### Features

* **cerebro:** longest-prefix parser with option-stop and parent help ([ef1d244](https://github.com/visulima/visulima/commit/ef1d24446462cd5b34598f70715d4987c31b4eff))


### Dependencies

* **@visulima/error:** upgraded to 6.0.0-alpha.14

## @visulima/cerebro [3.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.11...@visulima/cerebro@3.0.0-alpha.12) (2026-04-28)

### Features

* **cerebro:** add lazy command loading via loader field ([5e10e4a](https://github.com/visulima/visulima/commit/5e10e4ac1bcdb3a0203395f43f760c8fc3b12741))

### Bug Fixes

* **cerebro:** use default colorize import ([c8f5997](https://github.com/visulima/visulima/commit/c8f599775bf3a5c9f92e570c80970b439f4a44c9))

### Documentation

* **cerebro:** document lazy command loading ([3feb2e1](https://github.com/visulima/visulima/commit/3feb2e149ad5a93725539096d6f389d1b1f72875))

### Miscellaneous Chores

* **cerebro:** upgrade packem to 2.0.0-alpha.76 ([657c11e](https://github.com/visulima/visulima/commit/657c11ec325b49abec1f9a6e4bac72f482942758))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))


### Dependencies

* **@visulima/pail:** upgraded to 4.0.0-alpha.12

## @visulima/cerebro [3.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.10...@visulima/cerebro@3.0.0-alpha.11) (2026-04-22)

### Features

* **cerebro:** expose rawUnknown on the Toolbox ([0d92cdf](https://github.com/visulima/visulima/commit/0d92cdf22270db5420af8b639b135b75e043de08))

### Bug Fixes

* **cerebro:** cast positionals argument to string array ([432ac5d](https://github.com/visulima/visulima/commit/432ac5dab63a71583e3d170dc1c014dc735d6a1d))
* **cerebro:** resolve eslint and formatting issues ([d362f80](https://github.com/visulima/visulima/commit/d362f8011afa2fdf7195544a05468ad425904c27))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* **terminal:** resolve eslint and formatting issues ([12ef283](https://github.com/visulima/visulima/commit/12ef283684d1808fbcfe44077a0cfe8324801485))
* **terminal:** resolve eslint and formatting issues ([8f30389](https://github.com/visulima/visulima/commit/8f30389deb9ff81e7afce0aa064ef11fcb179f23))

### Miscellaneous Chores

* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **cerebro:** apply formatter and lint fixes ([25aedfa](https://github.com/visulima/visulima/commit/25aedfa32a9476e8a127580e2a4154bca512342d))
* **cerebro:** apply formatter and lint fixes ([f2d19a1](https://github.com/visulima/visulima/commit/f2d19a167b8ebef07e2c2cce241673a6c34a8112))
* **cerebro:** apply pending changes ([5502fd8](https://github.com/visulima/visulima/commit/5502fd8399ef704bf9d5c192642aef35b73275ef))
* **cerebro:** apply pending lint and source updates ([727956c](https://github.com/visulima/visulima/commit/727956c737b9a1f811bc71c5343bcc56f91e5097))
* **cerebro:** enforce curly braces and apply lint fixes ([79f5b19](https://github.com/visulima/visulima/commit/79f5b19bf8f1c6e6f4d2c47f4a160bfcf44b6bb4))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))


### Dependencies

* **@visulima/boxen:** upgraded to 3.0.0-alpha.10
* **@visulima/pail:** upgraded to 4.0.0-alpha.11

## @visulima/cerebro [3.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.9...@visulima/cerebro@3.0.0-alpha.10) (2026-04-08)

### Features

* **cerebro:** add addGlobalOption API for CLI-wide options ([ccc1cc0](https://github.com/visulima/visulima/commit/ccc1cc085ed0189be49ab8da7d9dbbc69ba07c72))
* **cerebro:** add heap-tuning and compile-cache performance helpers ([aebd564](https://github.com/visulima/visulima/commit/aebd56425b8e0e3fac0e5c6cec3697cdfe376881))

### Bug Fixes

* **cerebro:** properly fix eslint errors in code ([2ba0003](https://github.com/visulima/visulima/commit/2ba00034172b33072af1ae09109652b6571f4474))
* **cerebro:** remove remaining eslint suppressions with proper code fixes ([a872fb4](https://github.com/visulima/visulima/commit/a872fb477866b921a79a42eb4645fda97f1b83d3))
* **cerebro:** resolve eslint errors ([7159a69](https://github.com/visulima/visulima/commit/7159a6910d94042b834bdda4b6929d529532d272))

### Documentation

* **cerebro:** document addGlobalOption and getGlobalOptions APIs ([92b38bf](https://github.com/visulima/visulima/commit/92b38bf19115b1469b7e3cbe439305f4d27342e8))
* **cerebro:** fix markdown formatting in migration guide ([66aaab6](https://github.com/visulima/visulima/commit/66aaab6e25ba2ffca707decaacc3a899850e91f5))

### Miscellaneous Chores

* apply linting and formatting fixes across packages ([5d150a5](https://github.com/visulima/visulima/commit/5d150a578f9ce861c791843c683deeb849b774a9))
* **cerebro:** add tsconfig.eslint.json for type-aware linting ([f14bd4c](https://github.com/visulima/visulima/commit/f14bd4ccef02397a97abf60b0be91e58faf4f5e8))
* **cerebro:** apply linter fixes and prior session changes ([f50c294](https://github.com/visulima/visulima/commit/f50c294aa41c4c5bbbf8c1c1e3f4d4dcdb5be07f))
* **cerebro:** apply prettier formatting ([2649ac5](https://github.com/visulima/visulima/commit/2649ac5e3dfda9b816087f34e0feab28a4496cbb))
* **cerebro:** migrate .prettierrc.cjs to prettier.config.js ([133284e](https://github.com/visulima/visulima/commit/133284ef72efd7639dd147a2c5552c514cb84bff))
* **terminal:** remove empty dependency objects from package.json ([562c704](https://github.com/visulima/visulima/commit/562c704e5d90aa2d13eae942ebbdcfeb787c2b46))
* update bundled dependency licenses ([6ace4c6](https://github.com/visulima/visulima/commit/6ace4c69d41fc1fd0a744fbca8ca219ba631b4ab))
* update docs ([8eb4d08](https://github.com/visulima/visulima/commit/8eb4d085de9315b63328286b42b8ce5e9f424579))

### Tests

* **cerebro:** add tests for options after positional arguments ([f321be8](https://github.com/visulima/visulima/commit/f321be8b56aa79fcf49b98f19d4a2620ae52dc34))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.8
* **@visulima/tabular:** upgraded to 4.0.0-alpha.9
* **@visulima/boxen:** upgraded to 3.0.0-alpha.9
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.7
* **@visulima/error:** upgraded to 6.0.0-alpha.8
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.7
* **@visulima/pail:** upgraded to 4.0.0-alpha.10
* **@visulima/path:** upgraded to 3.0.0-alpha.8
* **@visulima/string:** upgraded to 3.0.0-alpha.9

## @visulima/cerebro [3.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.8...@visulima/cerebro@3.0.0-alpha.9) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.7
* **@visulima/tabular:** upgraded to 4.0.0-alpha.8
* **@visulima/boxen:** upgraded to 3.0.0-alpha.8
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.6
* **@visulima/error:** upgraded to 6.0.0-alpha.7
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.6
* **@visulima/pail:** upgraded to 4.0.0-alpha.9
* **@visulima/path:** upgraded to 3.0.0-alpha.7
* **@visulima/string:** upgraded to 3.0.0-alpha.8

## @visulima/cerebro [3.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.7...@visulima/cerebro@3.0.0-alpha.8) (2026-03-26)

### Bug Fixes

* **cerebro:** use workspace:* for internal [@visulima](https://github.com/visulima) deps ([6647854](https://github.com/visulima/visulima/commit/6647854b69a518466318af623938c0435f3a2579))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Miscellaneous Chores

* **cerebro:** migrate deps to pnpm catalogs ([75cfac0](https://github.com/visulima/visulima/commit/75cfac01080464cc07279164520177472aff3b13))

### Code Refactoring

* **docs:** migrate Nextra components to fumadocs-ui, remove Nextra stripping ([484878f](https://github.com/visulima/visulima/commit/484878f01879363ef5e9a0282904dc4627d6060c))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.6
* **@visulima/tabular:** upgraded to 4.0.0-alpha.7
* **@visulima/boxen:** upgraded to 3.0.0-alpha.7
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.5
* **@visulima/error:** upgraded to 6.0.0-alpha.6
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.5
* **@visulima/pail:** upgraded to 4.0.0-alpha.8
* **@visulima/path:** upgraded to 3.0.0-alpha.6
* **@visulima/string:** upgraded to 3.0.0-alpha.7

## @visulima/cerebro [3.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.6...@visulima/cerebro@3.0.0-alpha.7) (2026-03-16)

### Miscellaneous Chores

* **cerebro:** update dependencies ([401f0bf](https://github.com/visulima/visulima/commit/401f0bf2bab395ac191e48cded78fa354970b245))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))


### Dependencies

* **@visulima/pail:** upgraded to 4.0.0-alpha.7

## @visulima/cerebro [3.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.5...@visulima/cerebro@3.0.0-alpha.6) (2026-03-06)

### Bug Fixes

* **cerebro:** update packem to 2.0.0-alpha.54 ([bcc08fd](https://github.com/visulima/visulima/commit/bcc08fdf6eed77b84bdff0fe40dd4fe7dd74a463))

### Documentation

* **cerebro,prisma-dmmf-transformer,jsdoc-open-api:** add comprehensive Fumadocs documentation ([891b308](https://github.com/visulima/visulima/commit/891b308a34bca2765a4a97ea450648d20d90e0cf))

### Miscellaneous Chores

* **cerebro:** update dependencies ([a276082](https://github.com/visulima/visulima/commit/a27608237e7dd33bed639101147f7ee36f1cdaec))
* **cerebro:** update dependencies ([60f2a71](https://github.com/visulima/visulima/commit/60f2a717e23220c394a31fde456291e42348fddd))
* **terminal:** update dependencies ([a5bb91a](https://github.com/visulima/visulima/commit/a5bb91a66f2be2ade485d586156a54c347a23cc9))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.5
* **@visulima/tabular:** upgraded to 4.0.0-alpha.6
* **@visulima/boxen:** upgraded to 3.0.0-alpha.6
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.4
* **@visulima/error:** upgraded to 6.0.0-alpha.5
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.4
* **@visulima/pail:** upgraded to 4.0.0-alpha.6
* **@visulima/path:** upgraded to 3.0.0-alpha.5
* **@visulima/string:** upgraded to 3.0.0-alpha.6

## @visulima/cerebro [3.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.4...@visulima/cerebro@3.0.0-alpha.5) (2025-12-27)

### Bug Fixes

* **cerebro:** update package files ([5161bbd](https://github.com/visulima/visulima/commit/5161bbd0abf7f5feb71c1d01b06ba48ec31545b4))
* **dependencies:** update [@bomb](https://github.com/bomb).sh/tab to version 0.0.11 in package.json files ([9d50ce3](https://github.com/visulima/visulima/commit/9d50ce3bb1ae8209ce56173edbf7bd86837438ce))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.4
* **@visulima/tabular:** upgraded to 4.0.0-alpha.5
* **@visulima/boxen:** upgraded to 3.0.0-alpha.5
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.3
* **@visulima/error:** upgraded to 6.0.0-alpha.3
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.3
* **@visulima/pail:** upgraded to 4.0.0-alpha.5
* **@visulima/path:** upgraded to 3.0.0-alpha.4
* **@visulima/string:** upgraded to 3.0.0-alpha.5

## @visulima/cerebro [3.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.3...@visulima/cerebro@3.0.0-alpha.4) (2025-12-13)

### Miscellaneous Chores

* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))


### Dependencies

* **@visulima/tabular:** upgraded to 4.0.0-alpha.4
* **@visulima/boxen:** upgraded to 3.0.0-alpha.4
* **@visulima/pail:** upgraded to 4.0.0-alpha.4
* **@visulima/string:** upgraded to 3.0.0-alpha.4

## @visulima/cerebro [3.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.2...@visulima/cerebro@3.0.0-alpha.3) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))


### Dependencies

* **@visulima/colorize:** upgraded to 2.0.0-alpha.3
* **@visulima/tabular:** upgraded to 4.0.0-alpha.3
* **@visulima/boxen:** upgraded to 3.0.0-alpha.3
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.2
* **@visulima/error:** upgraded to 6.0.0-alpha.2
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.2
* **@visulima/pail:** upgraded to 4.0.0-alpha.3
* **@visulima/path:** upgraded to 3.0.0-alpha.3
* **@visulima/string:** upgraded to 3.0.0-alpha.3

## @visulima/cerebro [3.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@3.0.0-alpha.1...@visulima/cerebro@3.0.0-alpha.2) (2025-12-08)


### Dependencies

* **@visulima/tabular:** upgraded to 4.0.0-alpha.2
* **@visulima/boxen:** upgraded to 3.0.0-alpha.2
* **@visulima/pail:** upgraded to 4.0.0-alpha.2
* **@visulima/string:** upgraded to 3.0.0-alpha.2

## @visulima/cerebro [3.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.5...@visulima/cerebro@3.0.0-alpha.1) (2025-12-07)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package.json description and keywords ([#578](https://github.com/visulima/visulima/issues/578)) ([154709c](https://github.com/visulima/visulima/commit/154709c05e71d1ffd3e360b27e12febd817912f0))

### Miscellaneous Chores

* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))


### Dependencies

* **@visulima/tabular:** upgraded to 4.0.0-alpha.1
* **@visulima/boxen:** upgraded to 3.0.0-alpha.1
* **@visulima/command-line-args:** upgraded to 2.0.0-alpha.1
* **@visulima/error:** upgraded to 6.0.0-alpha.1
* **@visulima/find-cache-dir:** upgraded to 3.0.0-alpha.1
* **@visulima/pail:** upgraded to 4.0.0-alpha.1
* **@visulima/string:** upgraded to 3.0.0-alpha.1

## @visulima/cerebro [2.1.5](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.4...@visulima/cerebro@2.1.5) (2025-11-19)

### Miscellaneous Chores

* **release:** update dependencies and versions across multiple packages ([39ad777](https://github.com/visulima/visulima/commit/39ad777e15aeb77d1ec4182763ab7473740ccbc4))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 2.0.7

## @visulima/cerebro [2.1.4](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.3...@visulima/cerebro@2.1.4) (2025-11-13)

### Bug Fixes

* bump packem, to fix minified version of the code ([2a36ceb](https://github.com/visulima/visulima/commit/2a36ceb09251b0ca1178701a26547a871ed717a7))


### Dependencies

* **@visulima/colorize:** upgraded to 1.4.29
* **@visulima/tabular:** upgraded to 3.1.3
* **@visulima/boxen:** upgraded to 2.0.10
* **@visulima/command-line-args:** upgraded to 1.0.4
* **@visulima/error:** upgraded to 5.0.6
* **@visulima/find-cache-dir:** upgraded to 2.0.6
* **@visulima/pail:** upgraded to 3.2.2
* **@visulima/path:** upgraded to 2.0.5
* **@visulima/string:** upgraded to 2.0.6

## @visulima/cerebro [2.1.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.2...@visulima/cerebro@2.1.3) (2025-11-13)

### Bug Fixes

* add support for conflicting options in CLI commands ([258b360](https://github.com/visulima/visulima/commit/258b360714f9341a3807da78b6f74d5cb61f3bc6))

## @visulima/cerebro [2.1.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.1...@visulima/cerebro@2.1.2) (2025-11-13)

### Bug Fixes

* update CLI and plugin manager types to use Console instead of ExtendedLogger ([ff6d2cb](https://github.com/visulima/visulima/commit/ff6d2cbaceccfbde47b6bfb6e957a6077fa1db0d))

## @visulima/cerebro [2.1.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.1.0...@visulima/cerebro@2.1.1) (2025-11-12)

### Bug Fixes

* **cerebro:** bump version to 2.1.0 ([86fbddd](https://github.com/visulima/visulima/commit/86fbddd56ac8ecf25f75266cb0e685b6c702263c))
* **cerebro:** enhance documentation ([390dc3d](https://github.com/visulima/visulima/commit/390dc3d0198c427c8f43f687ad6250667c5b2491))
* update package configurations and TypeScript definitions ([b59aa59](https://github.com/visulima/visulima/commit/b59aa59dac1508216b944f4b917fb4a7ab1f70a4))

### Miscellaneous Chores

* update license files and clean up TypeScript definitions ([fe668cc](https://github.com/visulima/visulima/commit/fe668cc26de23591d4df54a0954455ebbe31b22d))


### Dependencies

* **@visulima/colorize:** upgraded to 1.4.28
* **@visulima/tabular:** upgraded to 3.1.2
* **@visulima/boxen:** upgraded to 2.0.9
* **@visulima/command-line-args:** upgraded to 1.0.3
* **@visulima/error:** upgraded to 5.0.5
* **@visulima/find-cache-dir:** upgraded to 2.0.5
* **@visulima/pail:** upgraded to 3.2.1
* **@visulima/path:** upgraded to 2.0.4
* **@visulima/string:** upgraded to 2.0.5

## @visulima/cerebro [2.1.0](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.0.3...@visulima/cerebro@2.1.0) (2025-11-07)

### Features

* **cli:** enhance logger validation in CLI constructor ([a327472](https://github.com/visulima/visulima/commit/a327472c6f9ff9ff87221aa0c8ead4c79749c0f7))

### Miscellaneous Chores

* Add jsr file to all packages for release ([#565](https://github.com/visulima/visulima/issues/565)) ([ec91652](https://github.com/visulima/visulima/commit/ec91652b4e4112adf14ba152c1239a7703ba425a))

### Code Refactoring

* **logger:** update createPailLogger to return PailServerType ([7c4208f](https://github.com/visulima/visulima/commit/7c4208ffcc68ed0c6bbeb457a5ff3411d31c203c))

## @visulima/cerebro [2.0.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.0.2...@visulima/cerebro@2.0.3) (2025-11-07)

### Bug Fixes

* update TypeScript configurations and improve linting across multiple packages ([6f25ec7](https://github.com/visulima/visulima/commit/6f25ec7841da7246f8f9166efc5292a7089d37ee))

### Miscellaneous Chores

* update npm and pnpm configurations for monorepo optimization ([#564](https://github.com/visulima/visulima/issues/564)) ([5512b42](https://github.com/visulima/visulima/commit/5512b42f672c216b6a3c9e39035199a4ebd9a4b8))
* update package.json files and pnpm-lock.yaml ([95d9f5b](https://github.com/visulima/visulima/commit/95d9f5b607105d05a006deadb4379e89f06dfe99))


### Dependencies

* **@visulima/colorize:** upgraded to 1.4.27
* **@visulima/tabular:** upgraded to 3.1.1
* **@visulima/boxen:** upgraded to 2.0.8
* **@visulima/command-line-args:** upgraded to 1.0.2
* **@visulima/error:** upgraded to 5.0.4
* **@visulima/find-cache-dir:** upgraded to 2.0.4
* **@visulima/pail:** upgraded to 3.2.0
* **@visulima/path:** upgraded to 2.0.3
* **@visulima/string:** upgraded to 2.0.4

## @visulima/cerebro [2.0.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.0.1...@visulima/cerebro@2.0.2) (2025-11-05)

### Miscellaneous Chores

* update dependencies in package.json for cerebro and pail ([4ff6e98](https://github.com/visulima/visulima/commit/4ff6e984e4e2707095bbdff76c1362fa7d30c8ec))


### Dependencies

* **@visulima/pail:** upgraded to 3.1.0

## @visulima/cerebro [2.0.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@2.0.0...@visulima/cerebro@2.0.1) (2025-11-05)


### Dependencies

* **@visulima/tabular:** upgraded to 3.1.0

## @visulima/cerebro [2.0.0](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.58...@visulima/cerebro@2.0.0) (2025-11-05)

### ⚠ BREAKING CHANGES

* **cerebro:** This release introduces significant breaking changes:

- **ESM-only**: CommonJS exports removed, now requires ESM (Node.js 20.19+, Deno 1.0+, Bun 1.0+)
- **Granular exports**: Plugins and commands must be imported from specific paths (e.g., `@visulima/cerebro/plugins/error-handler`)
- **Enhanced error types**: New error classes with improved validation and error codes
- **Runtime requirements**: Minimum Node.js version is now 20.19

## Features

- **Cross-runtime support**: Full support for Node.js, Deno, and Bun with runtime-agnostic utilities
- **Nested commands**: Hierarchical command structure with parent-child relationships
- **Plugin system**: Extensible plugin architecture with built-in plugins:
  - Error handler plugin for custom error formatting
  - Runtime version check plugin
  - Update notifier plugin for package version checks
- **Shell completion**: New completion command for bash/zsh/fish autocompletion
- **README generation**: Command to automatically generate CLI documentation
- **Environment variables**: Support for environment variable definitions in command options
- **Enhanced logging**: Integration with Pail logger for structured logging
- **Performance benchmarks**: Comprehensive benchmark suite for performance monitoring
- **Enhanced error handling**: Improved error types, validation, and error codes
- **Security enhancements**: Input validation and security utilities

## Improvements

- **Type safety**: Replaced 'any' types with 'unknown' for better type safety
- **Code organization**: Restructured types from `@types` to `types` directory
- **Documentation**: Extensive API documentation, migration guide, and enhanced guides
- **Examples**: Reorganized and expanded examples covering all major features
- **Testing**: Comprehensive unit tests, integration tests, and improved test coverage
- **Performance**: Optimized command processing and enhanced performance

## Documentation

- Added migration guide (MIGRATION-GUIDE.md) with detailed breaking change information
- Enhanced API documentation with complete type definitions
- Added guides for advanced usage, commands, options, and plugins
- Expanded examples with README files and comprehensive use cases

See MIGRATION-GUIDE.md for detailed migration instructions.

### Features

* **cerebro:** major upgrade with cross-runtime support, plugin system, and nested commands ([6e2c930](https://github.com/visulima/visulima/commit/6e2c930322ae263ecf8c1b44e63e53094b26631b))

### Bug Fixes

* update dependencies across multiple packages ([36a47f2](https://github.com/visulima/visulima/commit/36a47f26d65d25a7b4d8371186710e7d0ab61a2b))
* update dependencies and add terminal width support ([c50fc05](https://github.com/visulima/visulima/commit/c50fc05f0b6c2ec925ca3483e05a6db08a6d6be7))

### Tests

* add CEREBRO_TERMINAL_WIDTH environment variable for terminal output ([88ce74e](https://github.com/visulima/visulima/commit/88ce74eb7f16646de9e515676d5aed904a9b0132))


### Dependencies

* **@visulima/colorize:** upgraded to 1.4.26
* **@visulima/tabular:** upgraded to 3.0.0
* **@visulima/error:** upgraded to 5.0.3
* **@visulima/find-cache-dir:** upgraded to 2.0.3
* **@visulima/boxen:** upgraded to 2.0.7
* **@visulima/command-line-args:** upgraded to 1.0.1
* **@visulima/pail:** upgraded to 3.0.3
* **@visulima/path:** upgraded to 2.0.2
* **@visulima/string:** upgraded to 2.0.3

## @visulima/cerebro [1.1.58](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.57...@visulima/cerebro@1.1.58) (2025-10-22)

### Bug Fixes

* Downgraded '@visulima/pail' from 3.0.2 to 2.1.31 in package.json ([e910dcd](https://github.com/visulima/visulima/commit/e910dcd29eec9b451d3ec2c6d19ffd04082b0b7b))

## @visulima/cerebro [1.1.57](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.56...@visulima/cerebro@1.1.57) (2025-10-22)

### Bug Fixes

* Downgraded @visulima/pail dependency from version 3.0.1 to 2.1.31 in package.json. ([ef8ca71](https://github.com/visulima/visulima/commit/ef8ca714f6e64d6a00b57c120bbb88fd13573997))

### Miscellaneous Chores

* update package dependencies and configurations ([7bfe7e7](https://github.com/visulima/visulima/commit/7bfe7e71869580900aab50efb064b4293994ed9a))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.6
* **@visulima/pail:** upgraded to 3.0.2

## @visulima/cerebro [1.1.56](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.55...@visulima/cerebro@1.1.56) (2025-10-21)

### Bug Fixes

* allow node v25 and updated dev deps ([8158cc5](https://github.com/visulima/visulima/commit/8158cc53ec92bd0331e8c6bd0fcbc8ab61b9320f))

### Miscellaneous Chores

* update copyright year in LICENSE.md files ([c46a28d](https://github.com/visulima/visulima/commit/c46a28d2afb4cc7d73a7edde9a271a7156f87eae))
* update license years and add validation rules ([b97811e](https://github.com/visulima/visulima/commit/b97811ed2d253d908c0d86b4579a0a6bc33673a8))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.5
* **@visulima/colorize:** upgraded to 1.4.25
* **@visulima/find-cache-dir:** upgraded to 2.0.2
* **@visulima/pail:** upgraded to 3.0.1
* **@visulima/path:** upgraded to 2.0.1

## @visulima/cerebro [1.1.55](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.54...@visulima/cerebro@1.1.55) (2025-10-20)

### Bug Fixes

* downgrade @visulima/pail to version 2.1.31 in cerebro package.json ([3518bd4](https://github.com/visulima/visulima/commit/3518bd4b0f7a6cc7a6bf862ebf9dcf129798c1e2))

## @visulima/cerebro [1.1.54](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.53...@visulima/cerebro@1.1.54) (2025-10-20)

### Miscellaneous Chores

* **deps:** update package versions and dependencies ([88d8d32](https://github.com/visulima/visulima/commit/88d8d32c4629a7a06c8770369191da2cc81087cc))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 2.0.1
* **@visulima/pail:** upgraded to 3.0.0

## @visulima/cerebro [1.1.53](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.52...@visulima/cerebro@1.1.53) (2025-10-15)

### Bug Fixes

* downgraded `@visulima/find-cache-dir` to version 1.0.35 ([8f21f66](https://github.com/visulima/visulima/commit/8f21f66ead00c7bc35e7c775d8a18280f8863c0b))


### Dependencies

* **@visulima/pail:** upgraded to 2.1.31

## @visulima/cerebro [1.1.52](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.51...@visulima/cerebro@1.1.52) (2025-10-15)

### Bug Fixes

* update @visulima/packem to 2.0.0-alpha.29 and refine packem.config.ts settings ([63f14a1](https://github.com/visulima/visulima/commit/63f14a1c11bd7c004e76874ed0b3938ad4740da6))
* update @visulima/packem to 2.0.0-alpha.32 across multiple packages for improved compatibility ([27b346e](https://github.com/visulima/visulima/commit/27b346eaa1c0fb0e420d9a9824482028307f4249))

### Miscellaneous Chores

* update package dependencies across multiple packages for improved compatibility and performance ([9567591](https://github.com/visulima/visulima/commit/9567591c415da3002f3a4fe08f8caf7ce01ca5f7))

### Code Refactoring

* consolidate ESLint configuration and remove obsolete files for improved maintainability ([76d27af](https://github.com/visulima/visulima/commit/76d27afba1dd1946820dc28ae8add2aa1b0ec288))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.4
* **@visulima/colorize:** upgraded to 1.4.24
* **@visulima/find-cache-dir:** upgraded to 2.0.0
* **@visulima/pail:** upgraded to 2.1.30
* **@visulima/path:** upgraded to 2.0.0

## @visulima/cerebro [1.1.51](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.50...@visulima/cerebro@1.1.51) (2025-09-23)

### Miscellaneous Chores

* update package.json and pnpm-lock.yaml to include publint@0.3.12 and adjust build/test commands to exclude shared-utils ([1f7b3c0](https://github.com/visulima/visulima/commit/1f7b3c0381d77edfeec80ea1bf57b3469e929414))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.35
* **@visulima/pail:** upgraded to 2.1.29

## @visulima/cerebro [1.1.50](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.49...@visulima/cerebro@1.1.50) (2025-09-19)

### Miscellaneous Chores

* **deps:** update build scripts and remove cross-env dependency ([7510e82](https://github.com/visulima/visulima/commit/7510e826b9235a0013fe61c82a7eb333bc4cbb78))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.34
* **@visulima/pail:** upgraded to 2.1.28

## @visulima/cerebro [1.1.49](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.48...@visulima/cerebro@1.1.49) (2025-09-12)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.33
* **@visulima/pail:** upgraded to 2.1.27

## @visulima/cerebro [1.1.48](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.47...@visulima/cerebro@1.1.48) (2025-09-12)

### Miscellaneous Chores

* update dependencies and fix linting issues ([0e802fe](https://github.com/visulima/visulima/commit/0e802fe02bb9ed791659cb5f3c77605ae5b42ec8))


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.3

## @visulima/cerebro [1.1.47](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.46...@visulima/cerebro@1.1.47) (2025-09-07)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.32
* **@visulima/pail:** upgraded to 2.1.26

## @visulima/cerebro [1.1.46](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.45...@visulima/cerebro@1.1.46) (2025-06-04)


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.2
* **@visulima/colorize:** upgraded to 1.4.23
* **@visulima/find-cache-dir:** upgraded to 1.0.31
* **@visulima/pail:** upgraded to 2.1.25
* **@visulima/path:** upgraded to 1.4.0

## @visulima/cerebro [1.1.45](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.44...@visulima/cerebro@1.1.45) (2025-06-03)


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.1

## @visulima/cerebro [1.1.44](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.43...@visulima/cerebro@1.1.44) (2025-06-03)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.30

## @visulima/cerebro [1.1.43](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.42...@visulima/cerebro@1.1.43) (2025-06-01)


### Dependencies

* **@visulima/boxen:** upgraded to 2.0.0

## @visulima/cerebro [1.1.42](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.41...@visulima/cerebro@1.1.42) (2025-05-31)


### Dependencies

* **@visulima/pail:** upgraded to 2.1.24

## @visulima/cerebro [1.1.41](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.40...@visulima/cerebro@1.1.41) (2025-05-30)

### Bug Fixes

* **cerebro:** update dependencies ([0c120e1](https://github.com/visulima/visulima/commit/0c120e1f363dc97e2d33cd94249e08a5da30f7f1))

### Styles

* cs fixes ([6570d56](https://github.com/visulima/visulima/commit/6570d568a80bd3fd4bfd73c824dc78f7e3a372f8))

### Miscellaneous Chores

* updated dev dependencies ([2433ed5](https://github.com/visulima/visulima/commit/2433ed5fb662e0303c37edee8ddc21b46c21263f))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.31
* **@visulima/colorize:** upgraded to 1.4.22
* **@visulima/find-cache-dir:** upgraded to 1.0.29
* **@visulima/pail:** upgraded to 2.1.23
* **@visulima/path:** upgraded to 1.3.6

## @visulima/cerebro [1.1.40](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.39...@visulima/cerebro@1.1.40) (2025-03-07)

### Bug Fixes

* updated @visulima/packem and other dev deps, for better bundling size ([e940581](https://github.com/visulima/visulima/commit/e9405812201594e54dd81d17ddb74177df5f3c24))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.30
* **@visulima/colorize:** upgraded to 1.4.21
* **@visulima/find-cache-dir:** upgraded to 1.0.28
* **@visulima/pail:** upgraded to 2.1.22
* **@visulima/path:** upgraded to 1.3.5

## @visulima/cerebro [1.1.39](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.38...@visulima/cerebro@1.1.39) (2025-03-03)

### Bug Fixes

* **cerebro:** add type assertion for cell in row processing ([4516f4c](https://github.com/visulima/visulima/commit/4516f4cd8700f06f641c86bf1c9a0d0d5b5c69bb))

### Miscellaneous Chores

* updated dev dependencies ([487a976](https://github.com/visulima/visulima/commit/487a976932dc7c39edfc19ffd3968960ff338066))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.27

## @visulima/cerebro [1.1.38](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.37...@visulima/cerebro@1.1.38) (2025-01-29)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.26

## @visulima/cerebro [1.1.37](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.36...@visulima/cerebro@1.1.37) (2025-01-26)


### Dependencies

* **@visulima/pail:** upgraded to 2.1.21

## @visulima/cerebro [1.1.36](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.35...@visulima/cerebro@1.1.36) (2025-01-25)

### Bug Fixes

* fixed wrong node version range in package.json ([4ae2929](https://github.com/visulima/visulima/commit/4ae292984681c71a770e4d4560432f7b7c5a141a))

### Miscellaneous Chores

* fixed typescript url ([fe65a8c](https://github.com/visulima/visulima/commit/fe65a8c0296ece7ee26474c70d065b06d4d0da89))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.29
* **@visulima/colorize:** upgraded to 1.4.20
* **@visulima/find-cache-dir:** upgraded to 1.0.25
* **@visulima/pail:** upgraded to 2.1.20
* **@visulima/path:** upgraded to 1.3.4

## @visulima/cerebro [1.1.35](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.34...@visulima/cerebro@1.1.35) (2025-01-25)

### Miscellaneous Chores

* updated all dev dependencies ([37fb298](https://github.com/visulima/visulima/commit/37fb298b2af7c63be64252024e54bb3af6ddabec))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.24

## @visulima/cerebro [1.1.34](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.33...@visulima/cerebro@1.1.34) (2025-01-22)

### Styles

* cs fixes ([f615a6a](https://github.com/visulima/visulima/commit/f615a6af4c0d4fb9ec054565fe5c93e88df487e9))

### Miscellaneous Chores

* updated all dev dependencies and all dependencies in the app folder ([87f4ccb](https://github.com/visulima/visulima/commit/87f4ccbf9f7900ec5b56f3c1477bc4a0ef571bcf))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.28
* **@visulima/colorize:** upgraded to 1.4.19
* **@visulima/find-cache-dir:** upgraded to 1.0.23
* **@visulima/pail:** upgraded to 2.1.19

## @visulima/cerebro [1.1.33](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.32...@visulima/cerebro@1.1.33) (2025-01-13)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.27
* **@visulima/colorize:** upgraded to 1.4.18
* **@visulima/find-cache-dir:** upgraded to 1.0.22
* **@visulima/pail:** upgraded to 2.1.18
* **@visulima/path:** upgraded to 1.3.3

## @visulima/cerebro [1.1.32](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.31...@visulima/cerebro@1.1.32) (2025-01-12)

### Bug Fixes

* updated @visulima/packem, and all other dev dependencies ([7797a1c](https://github.com/visulima/visulima/commit/7797a1c3e6f1fc532895247bd88285a8a9883c40))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.26
* **@visulima/colorize:** upgraded to 1.4.17
* **@visulima/find-cache-dir:** upgraded to 1.0.21
* **@visulima/pail:** upgraded to 2.1.17
* **@visulima/path:** upgraded to 1.3.2

## @visulima/cerebro [1.1.31](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.30...@visulima/cerebro@1.1.31) (2025-01-09)


### Dependencies

* **@visulima/pail:** upgraded to 2.1.16

## @visulima/cerebro [1.1.30](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.29...@visulima/cerebro@1.1.30) (2025-01-08)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.25
* **@visulima/colorize:** upgraded to 1.4.16
* **@visulima/find-cache-dir:** upgraded to 1.0.20
* **@visulima/pail:** upgraded to 2.1.15
* **@visulima/path:** upgraded to 1.3.1

## @visulima/cerebro [1.1.29](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.28...@visulima/cerebro@1.1.29) (2025-01-08)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.24
* **@visulima/colorize:** upgraded to 1.4.15
* **@visulima/find-cache-dir:** upgraded to 1.0.19
* **@visulima/pail:** upgraded to 2.1.14
* **@visulima/path:** upgraded to 1.3.0

## @visulima/cerebro [1.1.28](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.27...@visulima/cerebro@1.1.28) (2024-12-31)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.23
* **@visulima/colorize:** upgraded to 1.4.14
* **@visulima/find-cache-dir:** upgraded to 1.0.18
* **@visulima/pail:** upgraded to 2.1.13
* **@visulima/path:** upgraded to 1.2.0

## @visulima/cerebro [1.1.27](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.26...@visulima/cerebro@1.1.27) (2024-12-27)

### Miscellaneous Chores

* updated dev dependencies ([9de2eab](https://github.com/visulima/visulima/commit/9de2eab91e95c8b9289d12f863a5167218770650))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.17

## @visulima/cerebro [1.1.26](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.25...@visulima/cerebro@1.1.26) (2024-12-12)

### Bug Fixes

* allow node v23 ([8ca929a](https://github.com/visulima/visulima/commit/8ca929af311ce8036cbbfde68b6db05381b860a5))
* allowed node 23, updated dev dependencies ([f99d34e](https://github.com/visulima/visulima/commit/f99d34e01f6b13be8586a1b5d37dc8b8df0a5817))
* updated packem to v1.8.2 ([23f869b](https://github.com/visulima/visulima/commit/23f869b4120856cc97e2bffa6d508e2ae30420ea))
* updated packem to v1.9.2 ([47bdc2d](https://github.com/visulima/visulima/commit/47bdc2dfaeca4e7014dbe7772eae2fdf8c8b35bb))

### Styles

* cs fixes ([46d31e0](https://github.com/visulima/visulima/commit/46d31e082e1865262bf380859c14fabd28ff456d))

### Miscellaneous Chores

* updated dev dependencies ([a916944](https://github.com/visulima/visulima/commit/a916944b888bb34c34b0c54328b38d29e4399857))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.22
* **@visulima/colorize:** upgraded to 1.4.13
* **@visulima/find-cache-dir:** upgraded to 1.0.16
* **@visulima/pail:** upgraded to 2.1.12
* **@visulima/path:** upgraded to 1.1.2

## @visulima/cerebro [1.1.25](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.24...@visulima/cerebro@1.1.25) (2024-10-25)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.15

## @visulima/cerebro [1.1.24](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.23...@visulima/cerebro@1.1.24) (2024-10-05)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.21
* **@visulima/colorize:** upgraded to 1.4.12
* **@visulima/find-cache-dir:** upgraded to 1.0.14
* **@visulima/pail:** upgraded to 2.1.11
* **@visulima/path:** upgraded to 1.1.1

## @visulima/cerebro [1.1.23](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.22...@visulima/cerebro@1.1.23) (2024-10-05)

### Bug Fixes

* updated dev dependencies, updated packem to v1.0.7, fixed naming of some lint config files ([c071a9c](https://github.com/visulima/visulima/commit/c071a9c8e129014a962ff654a16f302ca18a5c67))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.20
* **@visulima/colorize:** upgraded to 1.4.11
* **@visulima/find-cache-dir:** upgraded to 1.0.13
* **@visulima/pail:** upgraded to 2.1.10
* **@visulima/path:** upgraded to 1.1.0

## @visulima/cerebro [1.1.22](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.21...@visulima/cerebro@1.1.22) (2024-09-29)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.12

## @visulima/cerebro [1.1.21](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.20...@visulima/cerebro@1.1.21) (2024-09-24)

### Bug Fixes

* update packem to v1 ([05f3bc9](https://github.com/visulima/visulima/commit/05f3bc960df10a1602e24f9066e2b0117951a877))
* updated esbuild from v0.23 to v0.24 ([3793010](https://github.com/visulima/visulima/commit/3793010d0d549c0d41f85dea04b8436251be5fe8))

### Miscellaneous Chores

* updated dev dependencies ([05edb67](https://github.com/visulima/visulima/commit/05edb671285b1cc42875223314b24212e6a12588))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.19
* **@visulima/colorize:** upgraded to 1.4.10
* **@visulima/find-cache-dir:** upgraded to 1.0.11
* **@visulima/pail:** upgraded to 2.1.9
* **@visulima/path:** upgraded to 1.0.9

## @visulima/cerebro [1.1.20](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.19...@visulima/cerebro@1.1.20) (2024-09-12)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.18

## @visulima/cerebro [1.1.19](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.18...@visulima/cerebro@1.1.19) (2024-09-11)

### Bug Fixes

* fixed node10 support ([f5e78d9](https://github.com/visulima/visulima/commit/f5e78d9bff8fd603967666598b34f9338a8726b5))

### Miscellaneous Chores

* updated dev dependencies ([28b5ee5](https://github.com/visulima/visulima/commit/28b5ee5c805ca8868536418829cde7ba8c5bb8dd))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.17
* **@visulima/colorize:** upgraded to 1.4.9
* **@visulima/find-cache-dir:** upgraded to 1.0.10
* **@visulima/pail:** upgraded to 2.1.8
* **@visulima/path:** upgraded to 1.0.8

## @visulima/cerebro [1.1.18](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.17...@visulima/cerebro@1.1.18) (2024-09-07)

### Bug Fixes

* fixed broken chunk splitting from packem ([1aaf277](https://github.com/visulima/visulima/commit/1aaf27779292d637923c5f8a220e18606e78caa2))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.16
* **@visulima/colorize:** upgraded to 1.4.8
* **@visulima/find-cache-dir:** upgraded to 1.0.9
* **@visulima/pail:** upgraded to 2.1.7
* **@visulima/path:** upgraded to 1.0.7

## @visulima/cerebro [1.1.17](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.16...@visulima/cerebro@1.1.17) (2024-09-07)

### Bug Fixes

* added types support for node10 ([604583f](https://github.com/visulima/visulima/commit/604583fa3c24b950fafad45d17e7a1333040fd76))

### Styles

* cs fixes ([f5c4af7](https://github.com/visulima/visulima/commit/f5c4af7cfa9fc79b6d3fa60c1e48d88bffab5a08))

### Miscellaneous Chores

* update dev dependencies ([0738f98](https://github.com/visulima/visulima/commit/0738f9810478bb215ce4b2571dc8874c4c503089))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.15
* **@visulima/colorize:** upgraded to 1.4.7
* **@visulima/find-cache-dir:** upgraded to 1.0.8
* **@visulima/pail:** upgraded to 2.1.6
* **@visulima/path:** upgraded to 1.0.6

## @visulima/cerebro [1.1.16](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.15...@visulima/cerebro@1.1.16) (2024-08-30)

### Bug Fixes

* updated license content ([63e34b3](https://github.com/visulima/visulima/commit/63e34b3a173d0b05b4eea97f85d37f08559559dd))

### Styles

* **cerebro:** cs fix ([3965a47](https://github.com/visulima/visulima/commit/3965a4782ef59832b12832dd42962cf2fb4cc524))

### Miscellaneous Chores

* updated dev dependencies ([45c2a76](https://github.com/visulima/visulima/commit/45c2a76bc974ecb2c6b172c3af03373d4cc6a5ce))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.14
* **@visulima/colorize:** upgraded to 1.4.6
* **@visulima/find-cache-dir:** upgraded to 1.0.7
* **@visulima/pail:** upgraded to 2.1.5
* **@visulima/path:** upgraded to 1.0.5

## @visulima/cerebro [1.1.15](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.14...@visulima/cerebro@1.1.15) (2024-08-08)

### Bug Fixes

* **cerebro:** fixed conflict handling on commands ([#471](https://github.com/visulima/visulima/issues/471)) ([5a19ebc](https://github.com/visulima/visulima/commit/5a19ebc91e35fcb502bd17c7282c609e498b95e6))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.6
* **@visulima/pail:** upgraded to 2.1.4

## @visulima/cerebro [1.1.14](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.13...@visulima/cerebro@1.1.14) (2024-08-04)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.13
* **@visulima/colorize:** upgraded to 1.4.5
* **@visulima/find-cache-dir:** upgraded to 1.0.5
* **@visulima/pail:** upgraded to 2.1.3
* **@visulima/path:** upgraded to 1.0.4

## @visulima/cerebro [1.1.13](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.12...@visulima/cerebro@1.1.13) (2024-08-01)

### Bug Fixes

* upgraded @visulima/packem ([dc0cb57](https://github.com/visulima/visulima/commit/dc0cb5701b30f3f81404346c909fd4daf891b894))

### Styles

* cs fixes ([6f727ec](https://github.com/visulima/visulima/commit/6f727ec36437384883ca4b764d920cf03ffe44df))

### Miscellaneous Chores

* updated dev dependencies ([ac67ec1](https://github.com/visulima/visulima/commit/ac67ec1bcba16175d225958e318199f60b10d179))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.12
* **@visulima/colorize:** upgraded to 1.4.4
* **@visulima/find-cache-dir:** upgraded to 1.0.4
* **@visulima/pail:** upgraded to 2.1.2
* **@visulima/path:** upgraded to 1.0.3

## @visulima/cerebro [1.1.12](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.11...@visulima/cerebro@1.1.12) (2024-07-22)


### Dependencies

* **@visulima/pail:** upgraded to 2.1.1

## @visulima/cerebro [1.1.11](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.10...@visulima/cerebro@1.1.11) (2024-07-16)

### Bug Fixes

* **cerebro:** updated dev deps and command-line-args to v6 ([3458108](https://github.com/visulima/visulima/commit/3458108ada809e851a1e5b0168a0463041d6cf4e))

## @visulima/cerebro [1.1.10](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.9...@visulima/cerebro@1.1.10) (2024-07-10)


### Dependencies

* **@visulima/pail:** upgraded to 2.1.0

## @visulima/cerebro [1.1.9](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.8...@visulima/cerebro@1.1.9) (2024-07-09)


### Dependencies

* **@visulima/pail:** upgraded to 2.0.1

## @visulima/cerebro [1.1.8](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.7...@visulima/cerebro@1.1.8) (2024-07-09)

### Bug Fixes

* **cerebro:** removed the pail ErrorProcessor ([668a290](https://github.com/visulima/visulima/commit/668a290afb0303a430803d738d6a0d0916892d32))

## @visulima/cerebro [1.1.7](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.6...@visulima/cerebro@1.1.7) (2024-07-09)


### Dependencies

* **@visulima/pail:** upgraded to 2.0.0

## @visulima/cerebro [1.1.6](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.5...@visulima/cerebro@1.1.6) (2024-07-09)

### Styles

* cs fixes ([ee5ed6f](https://github.com/visulima/visulima/commit/ee5ed6f31bdabcfacdb0d1abd1eff2cc6207cefc))

### Miscellaneous Chores

* added private true into fixture package.json files ([4a9494c](https://github.com/visulima/visulima/commit/4a9494c642fa98f224505a1d231b5af4e73d6c79))


### Dependencies

* **@visulima/pail:** upgraded to 1.4.4

## @visulima/cerebro [1.1.5](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.4...@visulima/cerebro@1.1.5) (2024-07-02)

### Miscellaneous Chores

* changed typescript version back to 5.4.5 ([55d28bb](https://github.com/visulima/visulima/commit/55d28bbdc103718d19f844034b38a0e8e5af798a))


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.3

## @visulima/cerebro [1.1.4](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.3...@visulima/cerebro@1.1.4) (2024-07-02)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.2

## @visulima/cerebro [1.1.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.2...@visulima/cerebro@1.1.3) (2024-07-01)

### Styles

* cs fixes ([66b9583](https://github.com/visulima/visulima/commit/66b9583f7ee8591b92955e65bc2dc7cbba7d03be))

### Miscellaneous Chores

* updated dev dependencies ([34df456](https://github.com/visulima/visulima/commit/34df4569f2fc074823a406c44a131c8fbae2b147))


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.11

## @visulima/cerebro [1.1.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.1...@visulima/cerebro@1.1.2) (2024-07-01)


### Dependencies

* **@visulima/find-cache-dir:** upgraded to 1.0.1

## @visulima/cerebro [1.1.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.1.0...@visulima/cerebro@1.1.1) (2024-06-26)

### Bug Fixes

* **cerebro:** fixed typing of command options ([6eca24b](https://github.com/visulima/visulima/commit/6eca24b95528842d898a69415c86abfbf2fab871))

## @visulima/cerebro [1.1.0](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.51...@visulima/cerebro@1.1.0) (2024-06-25)

### Features

* **cerebro:** added caller processor for pail when debug mode is used, fixed some typing issues ([db6cac5](https://github.com/visulima/visulima/commit/db6cac52abb216148bddca93f421119c4f56bbd3))

### Bug Fixes

* **cerebro:** fixed wrong variable call for options ([4748502](https://github.com/visulima/visulima/commit/47485029110ee743e57cb93a584903904937160d))

### Miscellaneous Chores

* **cerebro:** fixed issues with new cli test ([2ee88cd](https://github.com/visulima/visulima/commit/2ee88cde7737097331ccf5cd23262c450109a069))
* **cerebro:** removed old dev dependency ([6e96425](https://github.com/visulima/visulima/commit/6e96425717d53e06ba9297b2f20dda67cccfe4da))

## @visulima/cerebro [1.0.51](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.50...@visulima/cerebro@1.0.51) (2024-06-20)

### Bug Fixes

* **cerebro:** fixed handling of option conflicts ([#425](https://github.com/visulima/visulima/issues/425)) ([97856a3](https://github.com/visulima/visulima/commit/97856a32030ffd5382f9c84a9f479db2dc7034f6))

## @visulima/cerebro [1.0.50](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.49...@visulima/cerebro@1.0.50) (2024-06-20)


### Dependencies

* **@visulima/package:** upgraded to 3.0.0

## @visulima/cerebro [1.0.49](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.48...@visulima/cerebro@1.0.49) (2024-06-19)


### Dependencies

* **@visulima/package:** upgraded to 2.0.1

## @visulima/cerebro [1.0.48](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.47...@visulima/cerebro@1.0.48) (2024-06-17)


### Dependencies

* **@visulima/package:** upgraded to 2.0.0

## @visulima/cerebro [1.0.47](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.46...@visulima/cerebro@1.0.47) (2024-06-17)


### Dependencies

* **@visulima/package:** upgraded to 1.10.3

## @visulima/cerebro [1.0.46](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.45...@visulima/cerebro@1.0.46) (2024-06-16)


### Dependencies

* **@visulima/package:** upgraded to 1.10.2

## @visulima/cerebro [1.0.45](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.44...@visulima/cerebro@1.0.45) (2024-06-14)


### Dependencies

* **@visulima/pail:** upgraded to 1.4.3

## @visulima/cerebro [1.0.44](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.43...@visulima/cerebro@1.0.44) (2024-06-14)


### Dependencies

* **@visulima/pail:** upgraded to 1.4.2

## @visulima/cerebro [1.0.43](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.42...@visulima/cerebro@1.0.43) (2024-06-14)


### Dependencies

* **@visulima/pail:** upgraded to 1.4.1

## @visulima/cerebro [1.0.42](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.41...@visulima/cerebro@1.0.42) (2024-06-14)


### Dependencies

* **@visulima/pail:** upgraded to 1.4.0

## @visulima/cerebro [1.0.41](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.40...@visulima/cerebro@1.0.41) (2024-06-14)


### Dependencies

* **@visulima/pail:** upgraded to 1.3.1

## @visulima/cerebro [1.0.40](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.39...@visulima/cerebro@1.0.40) (2024-06-14)


### Dependencies

* **@visulima/pail:** upgraded to 1.3.0

## @visulima/cerebro [1.0.39](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.38...@visulima/cerebro@1.0.39) (2024-06-14)

### Bug Fixes

* **cerebro:** fixed wrong typing of error log ([2aee6e4](https://github.com/visulima/visulima/commit/2aee6e4b8aa8d20f252aba52c7d73d83e4979163))


### Dependencies

* **@visulima/pail:** upgraded to 1.2.2

## @visulima/cerebro [1.0.38](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.37...@visulima/cerebro@1.0.38) (2024-06-13)


### Dependencies

* **@visulima/pail:** upgraded to 1.2.1

## @visulima/cerebro [1.0.37](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.36...@visulima/cerebro@1.0.37) (2024-06-13)


### Dependencies

* **@visulima/pail:** upgraded to 1.2.0

## @visulima/cerebro [1.0.36](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.35...@visulima/cerebro@1.0.36) (2024-06-13)


### Dependencies

* **@visulima/boxen:** upgraded to 1.0.10
* **@visulima/colorize:** upgraded to 1.4.3
* **@visulima/pail:** upgraded to 1.1.13

## @visulima/cerebro [1.0.35](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.34...@visulima/cerebro@1.0.35) (2024-06-11)

### Miscellaneous Chores

* updated all dev deps ([ef143ce](https://github.com/visulima/visulima/commit/ef143ce2e15952a0910aa5c8bd78d25de9ebd7f3))


### Dependencies

* **@visulima/package:** upgraded to 1.10.1

## @visulima/cerebro [1.0.34](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.33...@visulima/cerebro@1.0.34) (2024-06-11)


### Build System

* fixed found audit error, updated all dev package deps, updated deps in apps and examples ([4c51950](https://github.com/visulima/visulima/commit/4c519500dc5504579d35725572920658999885cb))



### Dependencies

* **@visulima/package:** upgraded to 1.10.0

## @visulima/cerebro [1.0.33](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.32...@visulima/cerebro@1.0.33) (2024-06-06)


### Bug Fixes

* allow node v22 ([890d457](https://github.com/visulima/visulima/commit/890d4570f18428e2463944813c0c638b3f142803))



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.9
* **@visulima/colorize:** upgraded to 1.4.2
* **@visulima/pail:** upgraded to 1.1.12
* **@visulima/nextra-theme-docs:** upgraded to 4.0.26
* **@visulima/package:** upgraded to 1.9.2
* **@visulima/path:** upgraded to 1.0.2

## @visulima/cerebro [1.0.32](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.31...@visulima/cerebro@1.0.32) (2024-06-05)


### Miscellaneous Chores

* updated dev dependencies ([a2e0504](https://github.com/visulima/visulima/commit/a2e0504dc239049434c2482756ff15bdbaac9b54))



### Dependencies

* **@visulima/nextra-theme-docs:** upgraded to 4.0.25
* **@visulima/package:** upgraded to 1.9.1

## @visulima/cerebro [1.0.31](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.30...@visulima/cerebro@1.0.31) (2024-05-31)



### Dependencies

* **@visulima/package:** upgraded to 1.9.0

## @visulima/cerebro [1.0.30](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.29...@visulima/cerebro@1.0.30) (2024-05-31)



### Dependencies

* **@visulima/package:** upgraded to 1.8.4

## @visulima/cerebro [1.0.29](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.28...@visulima/cerebro@1.0.29) (2024-05-28)



### Dependencies

* **@visulima/package:** upgraded to 1.8.3

## @visulima/cerebro [1.0.28](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.27...@visulima/cerebro@1.0.28) (2024-05-24)


### Bug Fixes

* changed pathe to @visulima/path ([#410](https://github.com/visulima/visulima/issues/410)) ([bfe1287](https://github.com/visulima/visulima/commit/bfe1287aff6d28d5dca302fd4d58c1f6234ce0bb))


### Miscellaneous Chores

* changed semantic-release-npm to pnpm ([b6d100a](https://github.com/visulima/visulima/commit/b6d100a2bf3fd026577be48726a37754947f0973))



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.8
* **@visulima/colorize:** upgraded to 1.4.1
* **@visulima/pail:** upgraded to 1.1.11
* **@visulima/package:** upgraded to 1.8.2
* **@visulima/path:** upgraded to 1.0.1

## @visulima/cerebro [1.0.27](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.26...@visulima/cerebro@1.0.27) (2024-05-13)


### Bug Fixes

* **cerebro:** updated cli-table3 to version 0.6.5 ([5b0aae1](https://github.com/visulima/visulima/commit/5b0aae1d4a80489a238595ac11bf2293b584400e))

## @visulima/cerebro [1.0.26](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.25...@visulima/cerebro@1.0.26) (2024-04-10)



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.6
* **@visulima/colorize:** upgraded to 1.4.0
* **@visulima/pail:** upgraded to 1.1.8

## @visulima/cerebro [1.0.25](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.24...@visulima/cerebro@1.0.25) (2024-04-09)



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.5
* **@visulima/colorize:** upgraded to 1.3.3
* **@visulima/pail:** upgraded to 1.1.7

## @visulima/cerebro [1.0.24](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.23...@visulima/cerebro@1.0.24) (2024-04-09)



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.4
* **@visulima/colorize:** upgraded to 1.3.2
* **@visulima/pail:** upgraded to 1.1.6

## @visulima/cerebro [1.0.23](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.22...@visulima/cerebro@1.0.23) (2024-04-09)



### Dependencies

* **@visulima/package:** upgraded to 1.7.1
* **@visulima/nextra-theme-docs:** upgraded to 4.0.21

## @visulima/cerebro [1.0.22](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.21...@visulima/cerebro@1.0.22) (2024-04-07)



### Dependencies

* **@visulima/pail:** upgraded to 1.1.5

## @visulima/cerebro [1.0.21](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.20...@visulima/cerebro@1.0.21) (2024-04-06)



### Dependencies

* **@visulima/package:** upgraded to 1.7.0

## @visulima/cerebro [1.0.20](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.19...@visulima/cerebro@1.0.20) (2024-04-05)


### Bug Fixes

* **cerebro:** fixed exit handling on cli run ([e3f86a9](https://github.com/visulima/visulima/commit/e3f86a91074d0bcc452e821eecacc78d2f580dca))



### Dependencies

* **@visulima/package:** upgraded to 1.6.2

## @visulima/cerebro [1.0.19](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.18...@visulima/cerebro@1.0.19) (2024-04-02)



### Dependencies

* **@visulima/package:** upgraded to 1.6.1

## @visulima/cerebro [1.0.18](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.17...@visulima/cerebro@1.0.18) (2024-04-02)



### Dependencies

* **@visulima/package:** upgraded to 1.6.0

## @visulima/cerebro [1.0.17](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.16...@visulima/cerebro@1.0.17) (2024-04-01)



### Dependencies

* **@visulima/package:** upgraded to 1.5.3

## @visulima/cerebro [1.0.16](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.15...@visulima/cerebro@1.0.16) (2024-03-30)



### Dependencies

* **@visulima/package:** upgraded to 1.5.2
* **@visulima/nextra-theme-docs:** upgraded to 4.0.20

## @visulima/cerebro [1.0.15](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.14...@visulima/cerebro@1.0.15) (2024-03-30)



### Dependencies

* **@visulima/pail:** upgraded to 1.1.4

## @visulima/cerebro [1.0.14](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.13...@visulima/cerebro@1.0.14) (2024-03-27)


### Bug Fixes

* added missing os key to package.json ([4ad1268](https://github.com/visulima/visulima/commit/4ad1268ed12cbdcf60aeb46d4c052ed1696bc150))



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.3
* **@visulima/colorize:** upgraded to 1.3.1
* **@visulima/package:** upgraded to 1.5.1
* **@visulima/pail:** upgraded to 1.1.3

## @visulima/cerebro [1.0.13](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.12...@visulima/cerebro@1.0.13) (2024-03-26)


### Bug Fixes

* **cerebro:** fixed cjs version of cerebro ([#383](https://github.com/visulima/visulima/issues/383)) ([8ac3c88](https://github.com/visulima/visulima/commit/8ac3c88a14b27bf108296a051907ff0ba156f3b2))

## @visulima/cerebro [1.0.12](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.11...@visulima/cerebro@1.0.12) (2024-03-26)



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.2

## @visulima/cerebro [1.0.11](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.10...@visulima/cerebro@1.0.11) (2024-03-23)


### Bug Fixes

* **cerebro:** updated cli-table3 ([b626292](https://github.com/visulima/visulima/commit/b626292dbda362a96870ef62ba2fe6166cca9268))

## @visulima/cerebro [1.0.10](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.9...@visulima/cerebro@1.0.10) (2024-03-22)



### Dependencies

* **@visulima/nextra-theme-docs:** upgraded to 4.0.19

## @visulima/cerebro [1.0.9](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.8...@visulima/cerebro@1.0.9) (2024-03-19)



### Dependencies

* **@visulima/pail:** upgraded to 1.1.2

## @visulima/cerebro [1.0.8](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.7...@visulima/cerebro@1.0.8) (2024-03-16)



### Dependencies

* **@visulima/nextra-theme-docs:** upgraded to 4.0.18

## @visulima/cerebro [1.0.7](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.6...@visulima/cerebro@1.0.7) (2024-03-10)



### Dependencies

* **@visulima/nextra-theme-docs:** upgraded to 4.0.17

## @visulima/cerebro [1.0.6](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.5...@visulima/cerebro@1.0.6) (2024-03-09)



### Dependencies

* **@visulima/boxen:** upgraded to 1.0.1

## @visulima/cerebro [1.0.5](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.4...@visulima/cerebro@1.0.5) (2024-03-07)



### Dependencies

* **@visulima/pail:** upgraded to 1.1.1

## @visulima/cerebro [1.0.4](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.3...@visulima/cerebro@1.0.4) (2024-03-06)


### Bug Fixes

* removed lodash.set ([387d110](https://github.com/visulima/visulima/commit/387d110f715d295457d8cb34f6cbd900856e92a3))



### Dependencies

* **@visulima/nextra-theme-docs:** upgraded to 4.0.16

## @visulima/cerebro [1.0.3](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.2...@visulima/cerebro@1.0.3) (2024-03-06)


### Bug Fixes

* updated camelcase to 8 ([9c0ab52](https://github.com/visulima/visulima/commit/9c0ab523ec5234e1bf1b958a1204414fdafed5cd))

## @visulima/cerebro [1.0.2](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.1...@visulima/cerebro@1.0.2) (2024-03-06)


### Bug Fixes

* **cerebro:** allow to overwrite the logger settings ([3437a08](https://github.com/visulima/visulima/commit/3437a081cf5d304cf9bd79b62b159bb10242c92f))

## @visulima/cerebro [1.0.1](https://github.com/visulima/visulima/compare/@visulima/cerebro@1.0.0...@visulima/cerebro@1.0.1) (2024-03-06)


### Bug Fixes

* **cerebro:** changed package to commonjs and esm, removed hard-rejection ([4c2dffb](https://github.com/visulima/visulima/commit/4c2dffba479b3c29eef833f9535b98e4c1bf9c44))

## @visulima/cerebro 1.0.0 (2024-03-06)


### Features

* adding a new cli lib to rule them all ([#241](https://github.com/visulima/visulima/issues/241)) ([0c3ff31](https://github.com/visulima/visulima/commit/0c3ff31ab351c39cb3b2653b5f1a7aa3b417ff2c))
