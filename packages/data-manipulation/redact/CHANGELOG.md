## @visulima/redact [5.0.4](https://github.com/visulima/visulima/compare/@visulima/redact@5.0.3...@visulima/redact@5.0.4) (2026-12-28)

### Bug Fixes

* **redact:** mask URL passwords, shared objects ([#1079](https://github.com/visulima/visulima/issues/1079)) ([ef203e2](https://github.com/visulima/visulima/commit/ef203e2bba04cb8b9ae1faaccd88089e5b496214))

## @visulima/redact [5.0.3](https://github.com/visulima/visulima/compare/@visulima/redact@5.0.2...@visulima/redact@5.0.3) (2026-12-27)

### Bug Fixes

* **redact:** mask Slack tokens up to their end ([#1073](https://github.com/visulima/visulima/issues/1073)) ([9fcf8c0](https://github.com/visulima/visulima/commit/9fcf8c0dcae584298e86a1846f3015cb4d8d09b9))

## @visulima/redact [5.0.2](https://github.com/visulima/visulima/compare/@visulima/redact@5.0.1...@visulima/redact@5.0.2) (2026-12-27)

### Bug Fixes

* **redact:** mask clear secrets in code locations ([#1069](https://github.com/visulima/visulima/issues/1069)) ([a9d01a7](https://github.com/visulima/visulima/commit/a9d01a7f471df1c538f5d6d346d3dcb1c2a30870))

## @visulima/redact [5.0.1](https://github.com/visulima/visulima/compare/@visulima/redact@5.0.0...@visulima/redact@5.0.1) (2026-12-26)

### Bug Fixes

* **redact:** mask values that slipped through ([#1065](https://github.com/visulima/visulima/issues/1065)) ([a0526e3](https://github.com/visulima/visulima/commit/a0526e3b171d400acd60467771e385aa5c31cb48))

### Miscellaneous Chores

* **deps:** update all dependencies and clear audit findings ([#1042](https://github.com/visulima/visulima/issues/1042)) ([3ae300c](https://github.com/visulima/visulima/commit/3ae300cc200bd8b57a9f4739ec0110347f42daa7))
* point every Discord link at the anolilab server ([#858](https://github.com/visulima/visulima/issues/858)) ([a1008ad](https://github.com/visulima/visulima/commit/a1008adea7b0be4a59ce545b143ee1cfb8b94ec9))

### Tests

* **bench:** use vitest 5 test-context bench ([424a875](https://github.com/visulima/visulima/commit/424a87567a935ae96d1b7d5c8af9f16e2b854fdc))

## @visulima/redact [5.0.0](https://github.com/visulima/visulima/compare/@visulima/redact@4.0.0...@visulima/redact@5.0.0) (2026-09-03)

### ⚠ BREAKING CHANGES

* **redact:** make nlp detection opt-in via injection (#852)

### Features

* **redact:** make nlp detection opt-in via injection ([#852](https://github.com/visulima/visulima/issues/852)) ([78e60fd](https://github.com/visulima/visulima/commit/78e60fd3821dbe8c267c6ec71d90659ab4e4b2e1))

## @visulima/redact [4.0.0](https://github.com/visulima/visulima/compare/%40visulima%2Fredact%403.1.0...%40visulima%2Fredact%404.0.0) (2026-08-08)

## @visulima/redact [3.1.0](https://github.com/visulima/visulima/compare/%40visulima%2Fredact%403.0.0...%40visulima%2Fredact%403.1.0) (2026-08-02)

## @visulima/redact [3.0.0](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.5...@visulima/redact@3.0.0) (2026-07-03)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* **data-manipulation:** repair broken bench imports ([79ddd8f](https://github.com/visulima/visulima/commit/79ddd8f6892cd34ae12018f98afb826bcaaffb3e))
* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))
* **redact:** 2 bug fixes + 1 perf ([3114fe2](https://github.com/visulima/visulima/commit/3114fe24ab406401d6339673a4df2eacb2924cb8))
* **redact:** always compile pattern modifiers to a fresh global regex ([3926805](https://github.com/visulima/visulima/commit/39268053f1b80299462deb976c36d7e775894f8c))
* **redact:** anonymize boxed String objects instead of char-indexing them ([255b353](https://github.com/visulima/visulima/commit/255b353f183936a2397fbc4af4ee0d4559bde707))
* **redact:** harden redact against redos and input mutation ([947feb1](https://github.com/visulima/visulima/commit/947feb109830f7d6978ba62339e62ce7786a175c))
* **redact:** properly fix eslint errors in code ([4bf52d3](https://github.com/visulima/visulima/commit/4bf52d39b0cca1ced0179d74e1e167b27f6a70ec))
* **redact:** remove remaining eslint suppressions with proper code fixes ([8054ca5](https://github.com/visulima/visulima/commit/8054ca5f670c4f84037f4fa7ed6808289d9a2717))
* **redact:** resolve eslint and formatting issues ([634f8cf](https://github.com/visulima/visulima/commit/634f8cf401d26694bdca735d0ff4c437fee8a811))
* **redact:** resolve eslint errors ([7463acb](https://github.com/visulima/visulima/commit/7463acb09f62d0d16057f11c7a7d4c9cef58bbc9))
* **redact:** update package files ([59139b1](https://github.com/visulima/visulima/commit/59139b186ca11b60a6c14a53684a190d4bdb2954))
* **redact:** update packem to 2.0.0-alpha.54 ([907513d](https://github.com/visulima/visulima/commit/907513de0e9de9432952e75963c8fe75dddad311))
* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))
* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))
* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))
* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))
* update package.json description and keywords ([#578](https://github.com/visulima/visulima/issues/578)) ([154709c](https://github.com/visulima/visulima/commit/154709c05e71d1ffd3e360b27e12febd817912f0))
* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Performance Improvements

* **redact:** single-pass attribute filtering ([4de6873](https://github.com/visulima/visulima/commit/4de6873033dca12f0048cf67c838acc15e952db6))

### Documentation

* **object,redact,colorize,path,fs:** add comprehensive Fumadocs documentation ([19c3840](https://github.com/visulima/visulima/commit/19c384041db855e1c2de41ce2067458b39737565))

### Styles

* cs fixes ([2a960bb](https://github.com/visulima/visulima/commit/2a960bb1772c9dc70080e2d75d3a0d827034e294))

### Miscellaneous Chores

* add fallow code-intelligence across all packages ([a3b4821](https://github.com/visulima/visulima/commit/a3b48215002e86fed20f2973038b5d4a0aa1ce04))
* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))
* apply safe prettier and eslint formatting ([05120af](https://github.com/visulima/visulima/commit/05120af8c898d18c495575680f01134681e29b65))
* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **data-manipulation:** remove empty dependency objects from package.json ([c0e8f76](https://github.com/visulima/visulima/commit/c0e8f7689a2da413f771494f6ecb07babc4b5e06))
* **data-manipulation:** update dependencies ([49458ab](https://github.com/visulima/visulima/commit/49458ab8f8e17d875840b1b4fe8b5efe12ff3513))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))
* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **redact:** add tsconfig.eslint.json for type-aware linting ([ca3a1bf](https://github.com/visulima/visulima/commit/ca3a1bfc733aed1ed86549b4bea2acdc0f339b31))
* **redact:** apply pending changes ([ed58775](https://github.com/visulima/visulima/commit/ed587756342e4906ff5afd4283f50c7619215e17))
* **redact:** apply pending lint and source updates ([ffad4c8](https://github.com/visulima/visulima/commit/ffad4c8f1c9623f5ec5010659307b7fef8759fc8))
* **redact:** apply prettier formatting ([bb74a79](https://github.com/visulima/visulima/commit/bb74a79fc06c12c11eb574fc84dd23d67e2988fb))
* **redact:** housekeeping cleanup ([025056d](https://github.com/visulima/visulima/commit/025056dd2781def823056a2a46b42114b9276792))
* **redact:** migrate .prettierrc.cjs to prettier.config.js ([6f2b7d1](https://github.com/visulima/visulima/commit/6f2b7d16eb26d8c45e96560458ba4786a06c41d8))
* **redact:** migrate deps to pnpm catalogs ([c40028e](https://github.com/visulima/visulima/commit/c40028ee7e3610f58aac2c0a91e6a2366bc044bc))
* **redact:** update dependencies ([5185bdb](https://github.com/visulima/visulima/commit/5185bdbb0c29456364e9fedb03443f38a89820ef))
* **redact:** update dependencies ([086ae76](https://github.com/visulima/visulima/commit/086ae76701847f1d844b1cc5d79307d5c5d5136e))
* **redact:** update dependencies ([4459c4c](https://github.com/visulima/visulima/commit/4459c4ca74e21beab42ce81b7c4928d542ccbcdc))
* **redact:** upgrade packem to 2.0.0-alpha.76 ([b8477f3](https://github.com/visulima/visulima/commit/b8477f3d0763e8b588b17159e7ebd3b521aea1d6))
* **release:** @visulima/redact@3.0.0-alpha.1 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.5...@visulima/redact@3.0.0-alpha.1) (2025-12-04) ([478df6a](https://github.com/visulima/visulima/commit/478df6a1b86a1c85b9f9e68446ee3a4319628644))
* **release:** @visulima/redact@3.0.0-alpha.10 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.9...@visulima/redact@3.0.0-alpha.10) (2026-04-22) ([dd6b476](https://github.com/visulima/visulima/commit/dd6b47677401b48a2f2567e8a09394eee98f75b4))
* **release:** @visulima/redact@3.0.0-alpha.11 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.10...@visulima/redact@3.0.0-alpha.11) (2026-05-07) ([cfd83a4](https://github.com/visulima/visulima/commit/cfd83a4ece315c26a54622a3e7ba4a1cd9bb59e5))
* **release:** @visulima/redact@3.0.0-alpha.12 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.11...@visulima/redact@3.0.0-alpha.12) (2026-05-27) ([489f4b3](https://github.com/visulima/visulima/commit/489f4b3b438f0860e364768067698980a3ac1d02))
* **release:** @visulima/redact@3.0.0-alpha.13 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.12...@visulima/redact@3.0.0-alpha.13) (2026-06-04) ([5be9daa](https://github.com/visulima/visulima/commit/5be9daadc9cfb181f85584e99d23e17735b1f854))
* **release:** @visulima/redact@3.0.0-alpha.14 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.13...@visulima/redact@3.0.0-alpha.14) (2026-06-13) ([7835e63](https://github.com/visulima/visulima/commit/7835e63153dc7e9e23b184f6ab16880be0776c4b))
* **release:** @visulima/redact@3.0.0-alpha.2 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.1...@visulima/redact@3.0.0-alpha.2) (2025-12-06) ([bcf53ee](https://github.com/visulima/visulima/commit/bcf53ee45d337e8b885e2de62eb0f3cd3aefc0c3))
* **release:** @visulima/redact@3.0.0-alpha.3 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.2...@visulima/redact@3.0.0-alpha.3) (2025-12-11) ([f9f5cbb](https://github.com/visulima/visulima/commit/f9f5cbb0a44cabc1fd6843982bf7784508f85788))
* **release:** @visulima/redact@3.0.0-alpha.4 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.3...@visulima/redact@3.0.0-alpha.4) (2025-12-27) ([306a4fd](https://github.com/visulima/visulima/commit/306a4fdf30af333c13f6b592f30caf878a34be46))
* **release:** @visulima/redact@3.0.0-alpha.5 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.4...@visulima/redact@3.0.0-alpha.5) (2026-03-06) ([1866262](https://github.com/visulima/visulima/commit/18662621aea540602ea2cecda15949117f6ee252))
* **release:** @visulima/redact@3.0.0-alpha.6 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.5...@visulima/redact@3.0.0-alpha.6) (2026-03-26) ([1c90ba7](https://github.com/visulima/visulima/commit/1c90ba761c1514552fb2dc090b23b9713b7744ce))
* **release:** @visulima/redact@3.0.0-alpha.7 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.6...@visulima/redact@3.0.0-alpha.7) (2026-03-26) ([35f4625](https://github.com/visulima/visulima/commit/35f4625de840cb1c7a8ffb661eb8aef99041d150))
* **release:** @visulima/redact@3.0.0-alpha.8 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.7...@visulima/redact@3.0.0-alpha.8) (2026-04-08) ([9d9559c](https://github.com/visulima/visulima/commit/9d9559cd815f93c5fe5a55dc9b1d603b5b748278))
* **release:** @visulima/redact@3.0.0-alpha.9 [skip ci]\n\n## @visulima/redact [3.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.8...@visulima/redact@3.0.0-alpha.9) (2026-04-15) ([4de7d56](https://github.com/visulima/visulima/commit/4de7d56376959d7b7f988bdaa2763933cdf73c22))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))
* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))
* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

### Code Refactoring

* **docs:** migrate Nextra components to fumadocs-ui, remove Nextra stripping ([484878f](https://github.com/visulima/visulima/commit/484878f01879363ef5e9a0282904dc4627d6060c))
* **redact:** apply prettier/eslint formatting cleanup ([8331559](https://github.com/visulima/visulima/commit/833155932b9f2303507ef1c53882b34617f65c68))

### Tests

* **redact:** cover primitive early-return, wildcard map/url params, numeric modifiers and rollback paths ([8105995](https://github.com/visulima/visulima/commit/810599579beb4845b84f49aefa572bde23440f59))
* **redact:** one compromise parse per string ([a372ba3](https://github.com/visulima/visulima/commit/a372ba32088de035dcf113be6533ee463603e48b))
* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))

### Build System

* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))

### Continuous Integration

* **fallow:** make fallow:health advisory (--report-only) ([d57148e](https://github.com/visulima/visulima/commit/d57148ea0e3556b4c24d8d336b9fa14987f5dc7d))
* integrate codspeed for benchmark tracking ([e758f3d](https://github.com/visulima/visulima/commit/e758f3da491cc00d3f8bbf10d7ba3fdf8deb5325))
* stabilize flaky tests and drop markdown lint ([91e110a](https://github.com/visulima/visulima/commit/91e110a30b1ef8ca16f0632253a9e4d13856d8f9))

## @visulima/redact [3.0.0-alpha.14](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.13...@visulima/redact@3.0.0-alpha.14) (2026-06-13)

### Bug Fixes

* **redact:** always compile pattern modifiers to a fresh global regex ([3926805](https://github.com/visulima/visulima/commit/39268053f1b80299462deb976c36d7e775894f8c))
* **redact:** anonymize boxed String objects instead of char-indexing them ([255b353](https://github.com/visulima/visulima/commit/255b353f183936a2397fbc4af4ee0d4559bde707))
* **redact:** harden redact against redos and input mutation ([947feb1](https://github.com/visulima/visulima/commit/947feb109830f7d6978ba62339e62ce7786a175c))

### Performance Improvements

* **redact:** single-pass attribute filtering ([4de6873](https://github.com/visulima/visulima/commit/4de6873033dca12f0048cf67c838acc15e952db6))

### Miscellaneous Chores

* apply safe prettier and eslint formatting ([05120af](https://github.com/visulima/visulima/commit/05120af8c898d18c495575680f01134681e29b65))

### Code Refactoring

* **redact:** apply prettier/eslint formatting cleanup ([8331559](https://github.com/visulima/visulima/commit/833155932b9f2303507ef1c53882b34617f65c68))

### Tests

* **redact:** one compromise parse per string ([a372ba3](https://github.com/visulima/visulima/commit/a372ba32088de035dcf113be6533ee463603e48b))

### Build System

* regenerate bundled-license manifests and types ordering ([af26588](https://github.com/visulima/visulima/commit/af26588d75aaa937fd4862800560bd4070a4878c))

### Continuous Integration

* stabilize flaky tests and drop markdown lint ([91e110a](https://github.com/visulima/visulima/commit/91e110a30b1ef8ca16f0632253a9e4d13856d8f9))

## @visulima/redact [3.0.0-alpha.13](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.12...@visulima/redact@3.0.0-alpha.13) (2026-06-04)

### Bug Fixes

* **lint:** clear pre-existing eslint rot across packages ([#674](https://github.com/visulima/visulima/issues/674)) ([5354253](https://github.com/visulima/visulima/commit/5354253b163bd50bcefaf8a3fddf831bdb5df32b))
* **redact:** 2 bug fixes + 1 perf ([3114fe2](https://github.com/visulima/visulima/commit/3114fe24ab406401d6339673a4df2eacb2924cb8))

### Miscellaneous Chores

* apply eslint + prettier autofixes across packages ([c1bb784](https://github.com/visulima/visulima/commit/c1bb7848a0d93d0dfe2960c77e3cda22239c79a0))

### Tests

* **redact:** cover primitive early-return, wildcard map/url params, numeric modifiers and rollback paths ([8105995](https://github.com/visulima/visulima/commit/810599579beb4845b84f49aefa572bde23440f59))

## @visulima/redact [3.0.0-alpha.12](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.11...@visulima/redact@3.0.0-alpha.12) (2026-05-27)

### Bug Fixes

* **storage-client:** percent-encode user fields in defaultFingerprint ([7c78a0f](https://github.com/visulima/visulima/commit/7c78a0f9512e2a673b941d80839e9f1e86b7b5d0))

### Miscellaneous Chores

* **ci-stability:** green CI across vis, native, lint, tests, attw ([#651](https://github.com/visulima/visulima/issues/651)) ([d4eb684](https://github.com/visulima/visulima/commit/d4eb684b5f75c818c9251048c605a0ed54a268e3))
* **repo:** sort package.json keys across all packages ([e1fd9ab](https://github.com/visulima/visulima/commit/e1fd9ab467ef96a98c777da1572ff6a50fcf7e71))
* sorted package.json ([b47c545](https://github.com/visulima/visulima/commit/b47c545591600fdab17d5cd3a3fbc68b61e199da))

### Tests

* **repo:** add dist runtime + types integration tests ([32ee300](https://github.com/visulima/visulima/commit/32ee300b7184117a0ddf9f9d390f75f8932d5ed9))

## @visulima/redact [3.0.0-alpha.11](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.10...@visulima/redact@3.0.0-alpha.11) (2026-05-07)

### Bug Fixes

* **data-manipulation:** repair broken bench imports ([79ddd8f](https://github.com/visulima/visulima/commit/79ddd8f6892cd34ae12018f98afb826bcaaffb3e))

### Miscellaneous Chores

* re-sort workspace package.json files via vis sort-package-json ([f625696](https://github.com/visulima/visulima/commit/f625696cfac974325774b3243e1a83c3d23acbd7))
* **redact:** housekeeping cleanup ([025056d](https://github.com/visulima/visulima/commit/025056dd2781def823056a2a46b42114b9276792))
* **redact:** upgrade packem to 2.0.0-alpha.76 ([b8477f3](https://github.com/visulima/visulima/commit/b8477f3d0763e8b588b17159e7ebd3b521aea1d6))
* simplify pnpm-workspace packages list ([7cab221](https://github.com/visulima/visulima/commit/7cab221163632d9b7aa044a6f88c49083103a869))

### Continuous Integration

* integrate codspeed for benchmark tracking ([e758f3d](https://github.com/visulima/visulima/commit/e758f3da491cc00d3f8bbf10d7ba3fdf8deb5325))

## @visulima/redact [3.0.0-alpha.10](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.9...@visulima/redact@3.0.0-alpha.10) (2026-04-22)

### Bug Fixes

* Remove JSR configuration generation script and generated jsr.json files ([#616](https://github.com/visulima/visulima/issues/616)) ([533744b](https://github.com/visulima/visulima/commit/533744b103b74896941db5b727173e617a27a63b))

### Miscellaneous Chores

* bump engines.node to ^22.14.0 || >=24.10.0 ([c3d0931](https://github.com/visulima/visulima/commit/c3d0931d1504e4f21ebf50ea680cfa7ce4ba15ce))
* fixed jsr.json ([5d85e51](https://github.com/visulima/visulima/commit/5d85e5179de38e284ec433b14d77c71a1619c8d6))
* **redact:** apply pending changes ([ed58775](https://github.com/visulima/visulima/commit/ed587756342e4906ff5afd4283f50c7619215e17))
* **redact:** apply pending lint and source updates ([ffad4c8](https://github.com/visulima/visulima/commit/ffad4c8f1c9623f5ec5010659307b7fef8759fc8))

## @visulima/redact [3.0.0-alpha.9](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.8...@visulima/redact@3.0.0-alpha.9) (2026-04-15)

### Bug Fixes

* **redact:** resolve eslint and formatting issues ([634f8cf](https://github.com/visulima/visulima/commit/634f8cf401d26694bdca735d0ff4c437fee8a811))

## @visulima/redact [3.0.0-alpha.8](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.7...@visulima/redact@3.0.0-alpha.8) (2026-04-08)

### Bug Fixes

* **redact:** properly fix eslint errors in code ([4bf52d3](https://github.com/visulima/visulima/commit/4bf52d39b0cca1ced0179d74e1e167b27f6a70ec))
* **redact:** remove remaining eslint suppressions with proper code fixes ([8054ca5](https://github.com/visulima/visulima/commit/8054ca5f670c4f84037f4fa7ed6808289d9a2717))
* **redact:** resolve eslint errors ([7463acb](https://github.com/visulima/visulima/commit/7463acb09f62d0d16057f11c7a7d4c9cef58bbc9))

### Miscellaneous Chores

* **data-manipulation:** remove empty dependency objects from package.json ([c0e8f76](https://github.com/visulima/visulima/commit/c0e8f7689a2da413f771494f6ecb07babc4b5e06))
* **redact:** add tsconfig.eslint.json for type-aware linting ([ca3a1bf](https://github.com/visulima/visulima/commit/ca3a1bfc733aed1ed86549b4bea2acdc0f339b31))
* **redact:** apply prettier formatting ([bb74a79](https://github.com/visulima/visulima/commit/bb74a79fc06c12c11eb574fc84dd23d67e2988fb))
* **redact:** migrate .prettierrc.cjs to prettier.config.js ([6f2b7d1](https://github.com/visulima/visulima/commit/6f2b7d16eb26d8c45e96560458ba4786a06c41d8))

## @visulima/redact [3.0.0-alpha.7](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.6...@visulima/redact@3.0.0-alpha.7) (2026-03-26)

### Features

* **web:** auto-generate packages page from workspace metadata ([623e520](https://github.com/visulima/visulima/commit/623e5207693a7fe720f5f2f179593a3654c880e3))

### Miscellaneous Chores

* update homepage URLs to visulima.com/packages/ format ([be42968](https://github.com/visulima/visulima/commit/be42968129df85fb074224435e33135ff44cab91))

## @visulima/redact [3.0.0-alpha.6](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.5...@visulima/redact@3.0.0-alpha.6) (2026-03-26)

### Bug Fixes

* **web:** improve build setup with incremental stats caching and prod install ([fe33e75](https://github.com/visulima/visulima/commit/fe33e75827586779b4b3a0c6d57b39f889ee6207))

### Miscellaneous Chores

* **redact:** migrate deps to pnpm catalogs ([c40028e](https://github.com/visulima/visulima/commit/c40028ee7e3610f58aac2c0a91e6a2366bc044bc))
* **redact:** update dependencies ([5185bdb](https://github.com/visulima/visulima/commit/5185bdbb0c29456364e9fedb03443f38a89820ef))
* visulima website ([#591](https://github.com/visulima/visulima/issues/591)) ([59ab2e2](https://github.com/visulima/visulima/commit/59ab2e2befb03e51cd2088956f83d9b87de6d033))

### Code Refactoring

* **docs:** migrate Nextra components to fumadocs-ui, remove Nextra stripping ([484878f](https://github.com/visulima/visulima/commit/484878f01879363ef5e9a0282904dc4627d6060c))

## @visulima/redact [3.0.0-alpha.5](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.4...@visulima/redact@3.0.0-alpha.5) (2026-03-06)

### Bug Fixes

* **redact:** update packem to 2.0.0-alpha.54 ([907513d](https://github.com/visulima/visulima/commit/907513de0e9de9432952e75963c8fe75dddad311))

### Documentation

* **object,redact,colorize,path,fs:** add comprehensive Fumadocs documentation ([19c3840](https://github.com/visulima/visulima/commit/19c384041db855e1c2de41ce2067458b39737565))

### Miscellaneous Chores

* **data-manipulation:** update dependencies ([49458ab](https://github.com/visulima/visulima/commit/49458ab8f8e17d875840b1b4fe8b5efe12ff3513))
* **redact:** update dependencies ([086ae76](https://github.com/visulima/visulima/commit/086ae76701847f1d844b1cc5d79307d5c5d5136e))
* **redact:** update dependencies ([4459c4c](https://github.com/visulima/visulima/commit/4459c4ca74e21beab42ce81b7c4928d542ccbcdc))
* update lock file maintenance ([d83e716](https://github.com/visulima/visulima/commit/d83e71697b75d24704185b66bb521a934d2db02d))
* year update ([47f4105](https://github.com/visulima/visulima/commit/47f410596ce7190cfea36a073db32e0cec50bbcd))

## @visulima/redact [3.0.0-alpha.4](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.3...@visulima/redact@3.0.0-alpha.4) (2025-12-27)

### Bug Fixes

* **redact:** update package files ([59139b1](https://github.com/visulima/visulima/commit/59139b186ca11b60a6c14a53684a190d4bdb2954))

### Miscellaneous Chores

* fixed project.json names and schema path ([964722f](https://github.com/visulima/visulima/commit/964722f691db205c7edb9aa6db29e849a647500b))

## @visulima/redact [3.0.0-alpha.3](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.2...@visulima/redact@3.0.0-alpha.3) (2025-12-11)

### Bug Fixes

* update package OG images across multiple packages ([f08e4dd](https://github.com/visulima/visulima/commit/f08e4dd2b105ccb29c8412020a9c2be36d6c1e9e))

## @visulima/redact [3.0.0-alpha.2](https://github.com/visulima/visulima/compare/@visulima/redact@3.0.0-alpha.1...@visulima/redact@3.0.0-alpha.2) (2025-12-06)

### Bug Fixes

* add new package image, fixed readme rendering on npm, fixed building of packages ([b790ba2](https://github.com/visulima/visulima/commit/b790ba253ea07fef83528fd822a678facf021b5f))
* update package.json description and keywords ([#578](https://github.com/visulima/visulima/issues/578)) ([154709c](https://github.com/visulima/visulima/commit/154709c05e71d1ffd3e360b27e12febd817912f0))

### Miscellaneous Chores

* update @anolilab/semantic-release-pnpm and @anolilab/semantic-release-preset to versions 3.2.2 and 12.1.2 across multiple package.json files for improved compatibility ([3921626](https://github.com/visulima/visulima/commit/3921626141fe5da398749bf0ba675f1596f18afb))

## @visulima/redact [3.0.0-alpha.1](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.5...@visulima/redact@3.0.0-alpha.1) (2025-12-04)

### ⚠ BREAKING CHANGES

* change min node version to 22.13

### Bug Fixes

* update Node.js engine version requirement to >=22.13 in multiple package.json files for improved compatibility ([b828e9a](https://github.com/visulima/visulima/commit/b828e9aeaebfc798eecddccd90e6ec7560c6d36a))

### Miscellaneous Chores

* moved all packages into groups ([0615e9d](https://github.com/visulima/visulima/commit/0615e9d14a8a886e11da529ce150cf31ca973c10))
* update dependencies across multiple packages to improve compatibility and performance, including upgrading `@anolilab/semantic-release-pnpm` and `@anolilab/semantic-release-preset` to versions 3.2.0 and 12.1.0 respectively, and updating `react`, `react-dom`, and `next` versions to 19.2.1 and 16.0.7 in various package.json files ([aee8fcd](https://github.com/visulima/visulima/commit/aee8fcd796ae9b8d055903260e7150996ea9f53d))

## @visulima/redact [2.0.5](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.4...@visulima/redact@2.0.5) (2025-11-13)

### Bug Fixes

* bump packem, to fix minified version of the code ([2a36ceb](https://github.com/visulima/visulima/commit/2a36ceb09251b0ca1178701a26547a871ed717a7))

## @visulima/redact [2.0.4](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.3...@visulima/redact@2.0.4) (2025-11-12)

### Bug Fixes

* update package configurations and TypeScript definitions ([b59aa59](https://github.com/visulima/visulima/commit/b59aa59dac1508216b944f4b917fb4a7ab1f70a4))

### Miscellaneous Chores

* Add jsr file to all packages for release ([#565](https://github.com/visulima/visulima/issues/565)) ([ec91652](https://github.com/visulima/visulima/commit/ec91652b4e4112adf14ba152c1239a7703ba425a))
* update license files and clean up TypeScript definitions ([fe668cc](https://github.com/visulima/visulima/commit/fe668cc26de23591d4df54a0954455ebbe31b22d))

## @visulima/redact [2.0.3](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.2...@visulima/redact@2.0.3) (2025-11-07)

### Bug Fixes

* update TypeScript configurations and improve linting across multiple packages ([6f25ec7](https://github.com/visulima/visulima/commit/6f25ec7841da7246f8f9166efc5292a7089d37ee))

### Miscellaneous Chores

* update npm and pnpm configurations for monorepo optimization ([#564](https://github.com/visulima/visulima/issues/564)) ([5512b42](https://github.com/visulima/visulima/commit/5512b42f672c216b6a3c9e39035199a4ebd9a4b8))
* update package.json files and pnpm-lock.yaml ([95d9f5b](https://github.com/visulima/visulima/commit/95d9f5b607105d05a006deadb4379e89f06dfe99))

## @visulima/redact [2.0.2](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.1...@visulima/redact@2.0.2) (2025-11-05)

### Bug Fixes

* update dependencies across multiple packages ([36a47f2](https://github.com/visulima/visulima/commit/36a47f26d65d25a7b4d8371186710e7d0ab61a2b))

### Miscellaneous Chores

* update dependencies across multiple packages ([c526462](https://github.com/visulima/visulima/commit/c52646260c2ae8bbf85692e642f305f47a158d4e))
* update package dependencies and configurations ([7bfe7e7](https://github.com/visulima/visulima/commit/7bfe7e71869580900aab50efb064b4293994ed9a))

## @visulima/redact [2.0.1](https://github.com/visulima/visulima/compare/@visulima/redact@2.0.0...@visulima/redact@2.0.1) (2025-10-21)

### Bug Fixes

* allow node v25 and updated dev deps ([8158cc5](https://github.com/visulima/visulima/commit/8158cc53ec92bd0331e8c6bd0fcbc8ab61b9320f))

### Miscellaneous Chores

* **deps:** update package versions and dependencies ([88d8d32](https://github.com/visulima/visulima/commit/88d8d32c4629a7a06c8770369191da2cc81087cc))
* update license years and add validation rules ([b97811e](https://github.com/visulima/visulima/commit/b97811ed2d253d908c0d86b4579a0a6bc33673a8))
* update package dependencies across multiple packages ([17e3f23](https://github.com/visulima/visulima/commit/17e3f2377c8a3f98e2eed2192c5adaf6e32558b5))

## @visulima/redact [2.0.0](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.15...@visulima/redact@2.0.0) (2025-10-15)

### ⚠ BREAKING CHANGES

* Adjusted the node engine requirement to support versions 20.19 and above

### Bug Fixes

* Adjusted the node engine requirement to support versions 20.19 and above ([af235d5](https://github.com/visulima/visulima/commit/af235d5ff0c0723d00acbebad806ea44c076f4f8))
* update @visulima/packem to 2.0.0-alpha.32 across multiple packages for improved compatibility ([27b346e](https://github.com/visulima/visulima/commit/27b346eaa1c0fb0e420d9a9824482028307f4249))
* update dependencies and enhance configuration ([ed11b39](https://github.com/visulima/visulima/commit/ed11b39aaf463b92e7a4e89b8c9f2ceec171829b))

### Miscellaneous Chores

* **deps:** update build scripts and remove cross-env dependency ([7510e82](https://github.com/visulima/visulima/commit/7510e826b9235a0013fe61c82a7eb333bc4cbb78))
* enhance ESLint configuration and update dependencies for improved performance ([21fa1a9](https://github.com/visulima/visulima/commit/21fa1a9f6ca85692be21f88ac5c62c252ca3237d))
* update dependencies and fix linting issues ([0e802fe](https://github.com/visulima/visulima/commit/0e802fe02bb9ed791659cb5f3c77605ae5b42ec8))
* update package dependencies across multiple packages for improved compatibility and performance ([9567591](https://github.com/visulima/visulima/commit/9567591c415da3002f3a4fe08f8caf7ce01ca5f7))
* update package.json and pnpm-lock.yaml to include publint@0.3.12 and adjust build/test commands to exclude shared-utils ([1f7b3c0](https://github.com/visulima/visulima/commit/1f7b3c0381d77edfeec80ea1bf57b3469e929414))

## @visulima/redact [1.0.15](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.14...@visulima/redact@1.0.15) (2025-05-30)

### Bug Fixes

* **redact:** update dependencies ([d4942d2](https://github.com/visulima/visulima/commit/d4942d2fcb1d3249f85524bf335b5191b7eab12f))

### Styles

* cs fixes ([6570d56](https://github.com/visulima/visulima/commit/6570d568a80bd3fd4bfd73c824dc78f7e3a372f8))

### Miscellaneous Chores

* **redact-bench:** update devDependencies ([54e7141](https://github.com/visulima/visulima/commit/54e714111de2f420d0fa6c39c9e3adb61f2c71e9))
* updated dev dependencies ([2433ed5](https://github.com/visulima/visulima/commit/2433ed5fb662e0303c37edee8ddc21b46c21263f))

## @visulima/redact [1.0.14](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.13...@visulima/redact@1.0.14) (2025-03-07)

### Bug Fixes

* updated @visulima/packem and other dev deps, for better bundling size ([e940581](https://github.com/visulima/visulima/commit/e9405812201594e54dd81d17ddb74177df5f3c24))

### Miscellaneous Chores

* fixed issue with pnpm audit, changed browser path ([67337cb](https://github.com/visulima/visulima/commit/67337cb0395442540e7701c4dc8a4fef8a3fe1a2))
* updated dev dependencies ([487a976](https://github.com/visulima/visulima/commit/487a976932dc7c39edfc19ffd3968960ff338066))

## @visulima/redact [1.0.13](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.12...@visulima/redact@1.0.13) (2025-01-25)

### Bug Fixes

* fixed wrong node version range in package.json ([4ae2929](https://github.com/visulima/visulima/commit/4ae292984681c71a770e4d4560432f7b7c5a141a))

### Miscellaneous Chores

* fixed typescript url ([fe65a8c](https://github.com/visulima/visulima/commit/fe65a8c0296ece7ee26474c70d065b06d4d0da89))
* updated all dev dependencies ([37fb298](https://github.com/visulima/visulima/commit/37fb298b2af7c63be64252024e54bb3af6ddabec))

## @visulima/redact [1.0.12](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.11...@visulima/redact@1.0.12) (2025-01-22)

### Bug Fixes

* **redact:** updated compromise to ^14.14.4 and all dev deps ([6f7ab76](https://github.com/visulima/visulima/commit/6f7ab7601d7f806e5bea167ccfeedcdbcb860733))

### Miscellaneous Chores

* updated all dev dependencies and all dependencies in the app folder ([87f4ccb](https://github.com/visulima/visulima/commit/87f4ccbf9f7900ec5b56f3c1477bc4a0ef571bcf))

## @visulima/redact [1.0.11](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.10...@visulima/redact@1.0.11) (2025-01-12)

### Bug Fixes

* updated @visulima/packem, and all other dev dependencies ([7797a1c](https://github.com/visulima/visulima/commit/7797a1c3e6f1fc532895247bd88285a8a9883c40))

### Miscellaneous Chores

* updated dev dependencies ([9de2eab](https://github.com/visulima/visulima/commit/9de2eab91e95c8b9289d12f863a5167218770650))

## @visulima/redact [1.0.10](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.9...@visulima/redact@1.0.10) (2024-12-12)

### Bug Fixes

* allow node v23 ([8ca929a](https://github.com/visulima/visulima/commit/8ca929af311ce8036cbbfde68b6db05381b860a5))
* **redact:** updated compromise to 14.14.3 ([4c37ad3](https://github.com/visulima/visulima/commit/4c37ad33ef0ab12c1e65f685408b62859703f1ac))
* **redact:** updated compromise to v14.14.2, updated dev-deps, add v23 node support ([c3aa851](https://github.com/visulima/visulima/commit/c3aa8510d6fecaa925dcc9aa1d8dd6039797ee4e))
* updated packem to v1.8.2 ([23f869b](https://github.com/visulima/visulima/commit/23f869b4120856cc97e2bffa6d508e2ae30420ea))
* updated packem to v1.9.2 ([47bdc2d](https://github.com/visulima/visulima/commit/47bdc2dfaeca4e7014dbe7772eae2fdf8c8b35bb))

### Styles

* cs fixes ([46d31e0](https://github.com/visulima/visulima/commit/46d31e082e1865262bf380859c14fabd28ff456d))

### Miscellaneous Chores

* updated dev dependencies ([a916944](https://github.com/visulima/visulima/commit/a916944b888bb34c34b0c54328b38d29e4399857))

## @visulima/redact [1.0.9](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.8...@visulima/redact@1.0.9) (2024-10-05)

### Bug Fixes

* updated dev dependencies, updated packem to v1.0.7, fixed naming of some lint config files ([c071a9c](https://github.com/visulima/visulima/commit/c071a9c8e129014a962ff654a16f302ca18a5c67))

## @visulima/redact [1.0.8](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.7...@visulima/redact@1.0.8) (2024-09-24)

### Bug Fixes

* update packem to v1 ([05f3bc9](https://github.com/visulima/visulima/commit/05f3bc960df10a1602e24f9066e2b0117951a877))
* updated esbuild from v0.23 to v0.24 ([3793010](https://github.com/visulima/visulima/commit/3793010d0d549c0d41f85dea04b8436251be5fe8))

### Miscellaneous Chores

* updated dev dependencies ([05edb67](https://github.com/visulima/visulima/commit/05edb671285b1cc42875223314b24212e6a12588))

## @visulima/redact [1.0.7](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.6...@visulima/redact@1.0.7) (2024-09-11)

### Bug Fixes

* fixed node10 support ([f5e78d9](https://github.com/visulima/visulima/commit/f5e78d9bff8fd603967666598b34f9338a8726b5))

### Miscellaneous Chores

* updated dev dependencies ([28b5ee5](https://github.com/visulima/visulima/commit/28b5ee5c805ca8868536418829cde7ba8c5bb8dd))

## @visulima/redact [1.0.6](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.5...@visulima/redact@1.0.6) (2024-09-07)

### Bug Fixes

* fixed broken chunk splitting from packem ([1aaf277](https://github.com/visulima/visulima/commit/1aaf27779292d637923c5f8a220e18606e78caa2))

## @visulima/redact [1.0.5](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.4...@visulima/redact@1.0.5) (2024-09-07)

### Bug Fixes

* added types support for node10 ([604583f](https://github.com/visulima/visulima/commit/604583fa3c24b950fafad45d17e7a1333040fd76))

### Styles

* cs fixes ([f5c4af7](https://github.com/visulima/visulima/commit/f5c4af7cfa9fc79b6d3fa60c1e48d88bffab5a08))

### Miscellaneous Chores

* update dev dependencies ([0738f98](https://github.com/visulima/visulima/commit/0738f9810478bb215ce4b2571dc8874c4c503089))

## @visulima/redact [1.0.4](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.3...@visulima/redact@1.0.4) (2024-08-30)

### Bug Fixes

* updated license content ([63e34b3](https://github.com/visulima/visulima/commit/63e34b3a173d0b05b4eea97f85d37f08559559dd))

### Miscellaneous Chores

* updated dev dependencies ([45c2a76](https://github.com/visulima/visulima/commit/45c2a76bc974ecb2c6b172c3af03373d4cc6a5ce))

## @visulima/redact [1.0.3](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.2...@visulima/redact@1.0.3) (2024-08-01)

### Bug Fixes

* **redact:** switched to packem from tsup and updated compromise dep to v14.14.0 ([94240f4](https://github.com/visulima/visulima/commit/94240f46158a830973f5d6eb2622d45a50a388af))

### Miscellaneous Chores

* added private true into fixture package.json files ([4a9494c](https://github.com/visulima/visulima/commit/4a9494c642fa98f224505a1d231b5af4e73d6c79))
* changed typescript version back to 5.4.5 ([55d28bb](https://github.com/visulima/visulima/commit/55d28bbdc103718d19f844034b38a0e8e5af798a))
* updated all dev deps ([ef143ce](https://github.com/visulima/visulima/commit/ef143ce2e15952a0910aa5c8bd78d25de9ebd7f3))
* updated dev dependencies ([ac67ec1](https://github.com/visulima/visulima/commit/ac67ec1bcba16175d225958e318199f60b10d179))
* updated dev dependencies and sorted the package.json ([9571572](https://github.com/visulima/visulima/commit/95715725a8ed053ca24fd1405a55205c79342ecb))

### Build System

* fixed found audit error, updated all dev package deps, updated deps in apps and examples ([4c51950](https://github.com/visulima/visulima/commit/4c519500dc5504579d35725572920658999885cb))

## @visulima/redact [1.0.2](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.1...@visulima/redact@1.0.2) (2024-06-06)


### Bug Fixes

* allow node v22 ([890d457](https://github.com/visulima/visulima/commit/890d4570f18428e2463944813c0c638b3f142803))


### Styles

* cs fixes ([ed993a1](https://github.com/visulima/visulima/commit/ed993a1a3b4c963c3c8e3400278b4dbca5993e13))


### Miscellaneous Chores

* changed semantic-release-npm to pnpm ([b6d100a](https://github.com/visulima/visulima/commit/b6d100a2bf3fd026577be48726a37754947f0973))
* fixed wrong named folders to integration, added TEST_PROD_BUILD ([1b826f5](https://github.com/visulima/visulima/commit/1b826f5baf8285847199de9ede8fbdbadf201ad6))
* updated dev dependencies ([a2e0504](https://github.com/visulima/visulima/commit/a2e0504dc239049434c2482756ff15bdbaac9b54))

## @visulima/redact [1.0.1](https://github.com/visulima/visulima/compare/@visulima/redact@1.0.0...@visulima/redact@1.0.1) (2024-05-13)


### Bug Fixes

* **redact:** updated the readme with more details ([0b057cf](https://github.com/visulima/visulima/commit/0b057cf17fce339242d70c389e0138a6810a9d16))

## @visulima/redact 1.0.0 (2024-05-12)


### Features

* new redact package ([#284](https://github.com/visulima/visulima/issues/284)) ([01b3d53](https://github.com/visulima/visulima/commit/01b3d53e9f00bec9c9c80259572a6a6ef0f5f314))
