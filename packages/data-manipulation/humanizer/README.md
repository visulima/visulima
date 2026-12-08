<!-- START_PACKAGE_OG_IMAGE_PLACEHOLDER -->

<a href="https://www.anolilab.com/open-source" align="center">

  <img src="__assets__/package-og.svg" alt="humanizer" />

</a>

<h3 align="center">Humanizer is a library for humanizing data in a human-readable form.</h3>

<!-- END_PACKAGE_OG_IMAGE_PLACEHOLDER -->

<br />

<div align="center">

[![typescript-image][typescript-badge]][typescript-url]
[![mit licence][license-badge]][license]
[![npm downloads][npm-downloads-badge]][npm-downloads]
[![Chat][chat-badge]][chat]
[![PRs Welcome][prs-welcome-badge]][prs-welcome]

</div>

---

<div align="center">
    <p>
        <sup>
            Daniel Bannert's open source work is supported by the community on <a href="https://github.com/sponsors/prisis">GitHub Sponsors</a>
        </sup>
    </p>
</div>

---

## Install

```sh
npm install @visulima/humanizer
```

```sh
yarn add @visulima/humanizer
```

```sh
pnpm add @visulima/humanizer
```

## Usage

### Bytes

Convert bytes to human-readable strings and vice versa: 1024 → 1KB and 1KB → 1024

```ts
import { formatBytes, parseBytes } from "@visulima/humanizer";

console.log(formatBytes(123412341, { decimals: 2 })); // "117.70 MB"
console.log(parseBytes("117.70 MB")); // 123417395.2

// Localization support in both directions
console.log(formatBytes(123412341, { decimals: 2, locale: "de" })); // "117,70 MB"
console.log(parseBytes("117,70 MB", { locale: "de" })); // 123417395.2

// Use a specified unit
console.log(formatBytes(123412341, { decimals: 2, unit: "KB" })); // "120,519.86 KB"

// Use a long unit
console.log(formatBytes(123412341, { decimals: 2, unit: "GB", long: true })); // "0.11 Gigabytes"

// Use a different base
console.log(formatBytes(123412341, { decimals: 2, base: 10 })); // "123.41 MB"

// Format network throughput in bits (1 byte = 8 bits)
console.log(formatBytes(1_500_000, { bits: true, base: 10, decimals: 1 })); // "12.0 Mbit"

// Always show the sign for deltas/diff UIs (zero is never signed)
console.log(formatBytes(1_200_000, { signed: true, base: 10, decimals: 1 })); // "+1.2 MB"

// IEC suffixes parse under any `units` table and always scale by 1024
console.log(parseBytes("1KiB")); // 1024
console.log(parseBytes("1KiB", { units: "iec" })); // 1024
console.log(parseBytes("1KiB", { base: 10 })); // 1024
```

> **Why does `KB` mean `1024`?** The default `base` is `2` (binary), so the SI
> short units (`KB`, `MB`, …) are scaled by 1024 rather than 1000 — i.e.
> `parseBytes("1 KB")` returns `1024`. Pass `base: 10` for strict SI (1000), or
> use the IEC units (`units: "iec"`, e.g. `KiB`) for unambiguous binary prefixes.
>
> **How `parseBytes` resolves a suffix.** The `units` table is consulted first
> and the remaining tables afterwards, so an explicitly spelled suffix parses
> whatever `units` is set to: `parseBytes("1KiB", { units: "iec" })`,
> `parseBytes("1KiB")` and `parseBytes("1KB", { units: "iec" })` all return
> `1024`. An IEC prefix (`KiB`, `Kibibytes`, `Kio`, …) is a power of 1024 by
> definition, so it pins the multiplier and ignores `base`; only the ambiguous SI
> prefixes follow `base`. A bare prefix with no byte/octet indicator (`"1K"`) is
> not a unit in any table and returns `NaN`.
>
> Note on the `parseBytes` error contract: it **throws** a `TypeError` for
> non-string input or strings longer than 100 characters, but **returns `NaN`**
> for strings it cannot parse (malformed numbers or unknown units).

#### Supported locales

> Default: "en".

`formatBytes` and `parseBytes` supports the following locales:

<details>
    <summary><strong>Supported locales</strong></summary>
    <ul>
        <li>af-NA"</li>
        <li>af"</li>
        <li>agq"</li>
        <li>ak"</li>
        <li>am"</li>
        <li>ar-AE"</li>
        <li>ar-BH"</li>
        <li>ar-DJ"</li>
        <li>ar-DZ"</li>
        <li>ar-EG"</li>
        <li>ar-EH"</li>
        <li>ar-ER"</li>
        <li>ar-IL"</li>
        <li>ar-IQ"</li>
        <li>ar-JO"</li>
        <li>ar-KM"</li>
        <li>ar-KW"</li>
        <li>ar-LB"</li>
        <li>ar-LY"</li>
        <li>ar-MA"</li>
        <li>ar-MR"</li>
        <li>ar-OM"</li>
        <li>ar-PS"</li>
        <li>ar-QA"</li>
        <li>ar-SA"</li>
        <li>ar-SD"</li>
        <li>ar-SO"</li>
        <li>ar-SS"</li>
        <li>ar-SY"</li>
        <li>ar-TD"</li>
        <li>ar-TN"</li>
        <li>ar-YE"</li>
        <li>ar"</li>
        <li>as"</li>
        <li>asa"</li>
        <li>ast"</li>
        <li>az-Cyrl"</li>
        <li>az-Latn"</li>
        <li>az"</li>
        <li>bas"</li>
        <li>be-tarask"</li>
        <li>be"</li>
        <li>bem"</li>
        <li>bez"</li>
        <li>bg"</li>
        <li>bm"</li>
        <li>bn-IN"</li>
        <li>bn"</li>
        <li>bo-IN"</li>
        <li>bo"</li>
        <li>br"</li>
        <li>brx"</li>
        <li>bs-Cyrl"</li>
        <li>bs-Latn"</li>
        <li>bs"</li>
        <li>ca-AD"</li>
        <li>ca-ES-valencia"</li>
        <li>ca-FR"</li>
        <li>ca-IT"</li>
        <li>ca"</li>
        <li>ccp-IN"</li>
        <li>ccp"</li>
        <li>ce"</li>
        <li>ceb"</li>
        <li>cgg"</li>
        <li>chr"</li>
        <li>ckb-IR"</li>
        <li>ckb"</li>
        <li>cs"</li>
        <li>cy"</li>
        <li>da-GL"</li>
        <li>da"</li>
        <li>dav"</li>
        <li>de-AT"</li>
        <li>de-BE"</li>
        <li>de-CH"</li>
        <li>de-IT"</li>
        <li>de-LI"</li>
        <li>de-LU"</li>
        <li>de"</li>
        <li>dje"</li>
        <li>doi"</li>
        <li>dsb"</li>
        <li>dua"</li>
        <li>dyo"</li>
        <li>dz"</li>
        <li>ebu"</li>
        <li>ee-TG"</li>
        <li>ee"</li>
        <li>el-CY"</li>
        <li>el"</li>
        <li>en-001"</li>
        <li>en-150"</li>
        <li>en-AE"</li>
        <li>en-AG"</li>
        <li>en-AI"</li>
        <li>en-AS"</li>
        <li>en-AT"</li>
        <li>en-AU"</li>
        <li>en-BB"</li>
        <li>en-BE"</li>
        <li>en-BI"</li>
        <li>en-BM"</li>
        <li>en-BS"</li>
        <li>en-BW"</li>
        <li>en-BZ"</li>
        <li>en-CA"</li>
        <li>en-CC"</li>
        <li>en-CH"</li>
        <li>en-CK"</li>
        <li>en-CM"</li>
        <li>en-CX"</li>
        <li>en-CY"</li>
        <li>en-DE"</li>
        <li>en-DG"</li>
        <li>en-DK"</li>
        <li>en-DM"</li>
        <li>en-ER"</li>
        <li>en-FI"</li>
        <li>en-FJ"</li>
        <li>en-FK"</li>
        <li>en-FM"</li>
        <li>en-GB"</li>
        <li>en-GD"</li>
        <li>en-GG"</li>
        <li>en-GH"</li>
        <li>en-GI"</li>
        <li>en-GM"</li>
        <li>en-GU"</li>
        <li>en-GY"</li>
        <li>en-HK"</li>
        <li>en-IE"</li>
        <li>en-IL"</li>
        <li>en-IM"</li>
        <li>en-IN"</li>
        <li>en-IO"</li>
        <li>en-JE"</li>
        <li>en-JM"</li>
        <li>en-KE"</li>
        <li>en-KI"</li>
        <li>en-KN"</li>
        <li>en-KY"</li>
        <li>en-LC"</li>
        <li>en-LR"</li>
        <li>en-LS"</li>
        <li>en-MG"</li>
        <li>en-MH"</li>
        <li>en-MO"</li>
        <li>en-MP"</li>
        <li>en-MS"</li>
        <li>en-MT"</li>
        <li>en-MU"</li>
        <li>en-MW"</li>
        <li>en-MY"</li>
        <li>en-NA"</li>
        <li>en-NF"</li>
        <li>en-NG"</li>
        <li>en-NL"</li>
        <li>en-NR"</li>
        <li>en-NU"</li>
        <li>en-NZ"</li>
        <li>en-PG"</li>
        <li>en-PH"</li>
        <li>en-PK"</li>
        <li>en-PN"</li>
        <li>en-PR"</li>
        <li>en-PW"</li>
        <li>en-RW"</li>
        <li>en-SB"</li>
        <li>en-SC"</li>
        <li>en-SD"</li>
        <li>en-SE"</li>
        <li>en-SG"</li>
        <li>en-SH"</li>
        <li>en-SI"</li>
        <li>en-SL"</li>
        <li>en-SS"</li>
        <li>en-SX"</li>
        <li>en-SZ"</li>
        <li>en-TC"</li>
        <li>en-TK"</li>
        <li>en-TO"</li>
        <li>en-TT"</li>
        <li>en-TV"</li>
        <li>en-TZ"</li>
        <li>en-UG"</li>
        <li>en-UM"</li>
        <li>en-VC"</li>
        <li>en-VG"</li>
        <li>en-VI"</li>
        <li>en-VU"</li>
        <li>en-WS"</li>
        <li>en-ZA"</li>
        <li>en-ZM"</li>
        <li>en-ZW"</li>
        <li>en"</li>
        <li>eo"</li>
        <li>es-419"</li>
        <li>es-AR"</li>
        <li>es-BO"</li>
        <li>es-BR"</li>
        <li>es-BZ"</li>
        <li>es-CL"</li>
        <li>es-CO"</li>
        <li>es-CR"</li>
        <li>es-CU"</li>
        <li>es-DO"</li>
        <li>es-EA"</li>
        <li>es-EC"</li>
        <li>es-GQ"</li>
        <li>es-GT"</li>
        <li>es-HN"</li>
        <li>es-IC"</li>
        <li>es-MX"</li>
        <li>es-NI"</li>
        <li>es-PA"</li>
        <li>es-PE"</li>
        <li>es-PH"</li>
        <li>es-PR"</li>
        <li>es-PY"</li>
        <li>es-SV"</li>
        <li>es-US"</li>
        <li>es-UY"</li>
        <li>es-VE"</li>
        <li>es"</li>
        <li>et"</li>
        <li>eu"</li>
        <li>ewo"</li>
        <li>fa-AF"</li>
        <li>fa"</li>
        <li>ff-Adlm-BF"</li>
        <li>ff-Adlm-CM"</li>
        <li>ff-Adlm-GH"</li>
        <li>ff-Adlm-GM"</li>
        <li>ff-Adlm-GW"</li>
        <li>ff-Adlm-LR"</li>
        <li>ff-Adlm-MR"</li>
        <li>ff-Adlm-NE"</li>
        <li>ff-Adlm-NG"</li>
        <li>ff-Adlm-SL"</li>
        <li>ff-Adlm-SN"</li>
        <li>ff-Adlm"</li>
        <li>ff-Latn-BF"</li>
        <li>ff-Latn-CM"</li>
        <li>ff-Latn-GH"</li>
        <li>ff-Latn-GM"</li>
        <li>ff-Latn-GN"</li>
        <li>ff-Latn-GW"</li>
        <li>ff-Latn-LR"</li>
        <li>ff-Latn-MR"</li>
        <li>ff-Latn-NE"</li>
        <li>ff-Latn-NG"</li>
        <li>ff-Latn-SL"</li>
        <li>ff-Latn"</li>
        <li>ff"</li>
        <li>fi"</li>
        <li>fil"</li>
        <li>fo-DK"</li>
        <li>fo"</li>
        <li>fr-BE"</li>
        <li>fr-BF"</li>
        <li>fr-BI"</li>
        <li>fr-BJ"</li>
        <li>fr-BL"</li>
        <li>fr-CA"</li>
        <li>fr-CD"</li>
        <li>fr-CF"</li>
        <li>fr-CG"</li>
        <li>fr-CH"</li>
        <li>fr-CI"</li>
        <li>fr-CM"</li>
        <li>fr-DJ"</li>
        <li>fr-DZ"</li>
        <li>fr-GA"</li>
        <li>fr-GF"</li>
        <li>fr-GN"</li>
        <li>fr-GP"</li>
        <li>fr-GQ"</li>
        <li>fr-HT"</li>
        <li>fr-KM"</li>
        <li>fr-LU"</li>
        <li>fr-MA"</li>
        <li>fr-MC"</li>
        <li>fr-MF"</li>
        <li>fr-MG"</li>
        <li>fr-ML"</li>
        <li>fr-MQ"</li>
        <li>fr-MR"</li>
        <li>fr-MU"</li>
        <li>fr-NC"</li>
        <li>fr-NE"</li>
        <li>fr-PF"</li>
        <li>fr-PM"</li>
        <li>fr-RE"</li>
        <li>fr-RW"</li>
        <li>fr-SC"</li>
        <li>fr-SN"</li>
        <li>fr-SY"</li>
        <li>fr-TD"</li>
        <li>fr-TG"</li>
        <li>fr-TN"</li>
        <li>fr-VU"</li>
        <li>fr-WF"</li>
        <li>fr-YT"</li>
        <li>fr"</li>
        <li>fur"</li>
        <li>fy"</li>
        <li>ga-GB"</li>
        <li>ga"</li>
        <li>gd"</li>
        <li>gl"</li>
        <li>gsw-FR"</li>
        <li>gsw-LI"</li>
        <li>gsw"</li>
        <li>gu"</li>
        <li>guz"</li>
        <li>gv"</li>
        <li>ha-GH"</li>
        <li>ha-NE"</li>
        <li>ha"</li>
        <li>haw"</li>
        <li>he"</li>
        <li>hi"</li>
        <li>hr-BA"</li>
        <li>hr"</li>
        <li>hsb"</li>
        <li>hu"</li>
        <li>hy"</li>
        <li>ia"</li>
        <li>id"</li>
        <li>ig"</li>
        <li>ii"</li>
        <li>is"</li>
        <li>it-CH"</li>
        <li>it-SM"</li>
        <li>it-VA"</li>
        <li>it"</li>
        <li>ja"</li>
        <li>jgo"</li>
        <li>jmc"</li>
        <li>jv"</li>
        <li>ka"</li>
        <li>kab"</li>
        <li>kam"</li>
        <li>kde"</li>
        <li>kea"</li>
        <li>kgp"</li>
        <li>khq"</li>
        <li>ki"</li>
        <li>kk"</li>
        <li>kkj"</li>
        <li>kl"</li>
        <li>kln"</li>
        <li>km"</li>
        <li>kn"</li>
        <li>ko-KP"</li>
        <li>ko"</li>
        <li>kok"</li>
        <li>ks-Arab"</li>
        <li>ks"</li>
        <li>ksb"</li>
        <li>ksf"</li>
        <li>ksh"</li>
        <li>ku"</li>
        <li>kw"</li>
        <li>ky"</li>
        <li>lag"</li>
        <li>lb"</li>
        <li>lg"</li>
        <li>lkt"</li>
        <li>ln-AO"</li>
        <li>ln-CF"</li>
        <li>ln-CG"</li>
        <li>ln"</li>
        <li>lo"</li>
        <li>lrc-IQ"</li>
        <li>lrc"</li>
        <li>lt"</li>
        <li>lu"</li>
        <li>luo"</li>
        <li>luy"</li>
        <li>lv"</li>
        <li>mai"</li>
        <li>mas-TZ"</li>
        <li>mas"</li>
        <li>mer"</li>
        <li>mfe"</li>
        <li>mg"</li>
        <li>mgh"</li>
        <li>mgo"</li>
        <li>mi"</li>
        <li>mk"</li>
        <li>ml"</li>
        <li>mn"</li>
        <li>mni-Beng"</li>
        <li>mni"</li>
        <li>mr"</li>
        <li>ms-BN"</li>
        <li>ms-ID"</li>
        <li>ms-SG"</li>
        <li>ms"</li>
        <li>mt"</li>
        <li>mua"</li>
        <li>my"</li>
        <li>mzn"</li>
        <li>naq"</li>
        <li>nb-SJ"</li>
        <li>nb"</li>
        <li>nd"</li>
        <li>nds-NL"</li>
        <li>nds"</li>
        <li>ne-IN"</li>
        <li>ne"</li>
        <li>nl-AW"</li>
        <li>nl-BE"</li>
        <li>nl-BQ"</li>
        <li>nl-CW"</li>
        <li>nl-SR"</li>
        <li>nl-SX"</li>
        <li>nl"</li>
        <li>nmg"</li>
        <li>nn"</li>
        <li>nnh"</li>
        <li>no"</li>
        <li>nus"</li>
        <li>nyn"</li>
        <li>om-KE"</li>
        <li>om"</li>
        <li>or"</li>
        <li>os-RU"</li>
        <li>os"</li>
        <li>pa-Arab"</li>
        <li>pa-Guru"</li>
        <li>pa"</li>
        <li>pcm"</li>
        <li>pl"</li>
        <li>ps-PK"</li>
        <li>ps"</li>
        <li>pt-AO"</li>
        <li>pt-CH"</li>
        <li>pt-CV"</li>
        <li>pt-GQ"</li>
        <li>pt-GW"</li>
        <li>pt-LU"</li>
        <li>pt-MO"</li>
        <li>pt-MZ"</li>
        <li>pt-PT"</li>
        <li>pt-ST"</li>
        <li>pt-TL"</li>
        <li>pt"</li>
        <li>qu-BO"</li>
        <li>qu-EC"</li>
        <li>qu"</li>
        <li>rm"</li>
        <li>rn"</li>
        <li>ro-MD"</li>
        <li>ro"</li>
        <li>rof"</li>
        <li>ru-BY"</li>
        <li>ru-KG"</li>
        <li>ru-KZ"</li>
        <li>ru-MD"</li>
        <li>ru-UA"</li>
        <li>ru"</li>
        <li>rw"</li>
        <li>rwk"</li>
        <li>sa"</li>
        <li>sah"</li>
        <li>saq"</li>
        <li>sat-Olck"</li>
        <li>sat"</li>
        <li>sbp"</li>
        <li>sc"</li>
        <li>sd-Arab"</li>
        <li>sd-Deva"</li>
        <li>sd"</li>
        <li>se-FI"</li>
        <li>se-SE"</li>
        <li>se"</li>
        <li>seh"</li>
        <li>ses"</li>
        <li>sg"</li>
        <li>shi-Latn"</li>
        <li>shi-Tfng"</li>
        <li>shi"</li>
        <li>si"</li>
        <li>sk"</li>
        <li>sl"</li>
        <li>smn"</li>
        <li>sn"</li>
        <li>so-DJ"</li>
        <li>so-ET"</li>
        <li>so-KE"</li>
        <li>so"</li>
        <li>sq-MK"</li>
        <li>sq-XK"</li>
        <li>sq"</li>
        <li>sr-Cyrl-BA"</li>
        <li>sr-Cyrl-ME"</li>
        <li>sr-Cyrl-XK"</li>
        <li>sr-Cyrl"</li>
        <li>sr-Latn-BA"</li>
        <li>sr-Latn-ME"</li>
        <li>sr-Latn-XK"</li>
        <li>sr-Latn"</li>
        <li>sr"</li>
        <li>su-Latn"</li>
        <li>su"</li>
        <li>sv-AX"</li>
        <li>sv-FI"</li>
        <li>sv"</li>
        <li>sw-CD"</li>
        <li>sw-KE"</li>
        <li>sw-UG"</li>
        <li>sw"</li>
        <li>ta-LK"</li>
        <li>ta-MY"</li>
        <li>ta-SG"</li>
        <li>ta"</li>
        <li>te"</li>
        <li>teo-KE"</li>
        <li>teo"</li>
        <li>tg"</li>
        <li>th"</li>
        <li>ti-ER"</li>
        <li>ti"</li>
        <li>tk"</li>
        <li>to"</li>
        <li>tr-CY"</li>
        <li>tr"</li>
        <li>tt"</li>
        <li>twq"</li>
        <li>tzm"</li>
        <li>ug"</li>
        <li>uk"</li>
        <li>und"</li>
        <li>ur-IN"</li>
        <li>ur"</li>
        <li>uz-Arab"</li>
        <li>uz-Cyrl"</li>
        <li>uz-Latn"</li>
        <li>uz"</li>
        <li>vai-Latn"</li>
        <li>vai-Vaii"</li>
        <li>vai"</li>
        <li>vi"</li>
        <li>vun"</li>
        <li>wae"</li>
        <li>wo"</li>
        <li>xh"</li>
        <li>xog"</li>
        <li>yav"</li>
        <li>yi"</li>
        <li>yo-BJ"</li>
        <li>yo"</li>
        <li>yrl-CO"</li>
        <li>yrl-VE"</li>
        <li>yrl"</li>
        <li>yue-Hans"</li>
        <li>yue-Hant"</li>
        <li>yue"</li>
        <li>zgh"</li>
        <li>zh-Hans-HK"</li>
        <li>zh-Hans-MO"</li>
        <li>zh-Hans-SG"</li>
        <li>zh-Hans"</li>
        <li>zh-Hant-HK"</li>
        <li>zh-Hant-MO"</li>
        <li>zh-Hant"</li>
        <li>zh"</li>
        <li>zu"</li>
    </ul>
</details>

### Duration

> `duration` and `parseDuration` functionality is based on a modified version of [HumanizeDuration](https://github.com/EvanHahn/HumanizeDuration.js).

Format time in milliseconds into a human-readable string like "30 minutes" or "3 days, 1 hour". Parse various human-readable duration strings back into milliseconds.

```ts
import { duration, parseDuration } from "@visulima/humanizer";
import { durationLanguage as fr } from "@visulima/humanizer/language/fr"; // Example language import

// --- Formatting ---
console.log(duration(3000));
// => "3 seconds"

console.log(duration(2250));
// => "2.25 seconds"

console.log(duration(97320000));
// => "1 day, 3 hours, 2 minutes"

// --- Parsing ---
// `parseDuration` round-trips `duration`'s own output on default settings: the
// pieces may be separated by the default ", " delimiter or by plain whitespace.
console.log(parseDuration("1 day, 3 hours, 2 minutes"));
// => 97320000

console.log(parseDuration(duration(97320000)) === 97320000);
// => true

console.log(parseDuration("2h 30 min"));
// => 9000000

console.log(parseDuration("-3 weeks"));
// => -1814400000

console.log(parseDuration("1.5 years"));
// => 47335428000

// Parsing with different languages (requires language object with unitMap)
console.log(parseDuration("2 jours, 5 heures", { language: fr }));
// => 190800000

// Conjunctions ("and", "et", …) are caller-supplied — `duration()` only ever
// inserts the string you give it, no language pack carries one — so pass the
// same `conjunction` back to parse that output. Without it, the word is noise.
console.log(parseDuration("2 jours et 5 heures", { conjunction: " et ", language: fr }));
// => 190800000

console.log(parseDuration("2 jours et 5 heures", { language: fr }));
// => undefined

// `serialComma: true` (the default) adds a comma before the conjunction; both
// forms parse with the same option.
console.log(parseDuration("3 hours, 1 minute, and 14 seconds", { conjunction: " and " }));
// => 10874000
console.log(parseDuration("3 hours, 1 minute and 14 seconds", { conjunction: " and " }));
// => 10874000

// Parsing colon format (H:MM:SS or MM:SS)
console.log(parseDuration("1:25:05"));
// => 5105000

console.log(parseDuration("15:30"));
// => 930000

// Parsing ISO 8601 durations — full grammar incl. date part, week form and
// fractional values (e.g. YouTube / schema.org / OpenAPI durations)
console.log(parseDuration("PT2H30M5S"));
// => 9005000
console.log(parseDuration("P3DT4H")); // 3 days + 4 hours
// => 273600000
console.log(parseDuration("P1Y2M")); // 1 year + 2 months
// => 36816444000
console.log(parseDuration("P2W")); // 2 weeks
// => 1209600000
console.log(parseDuration("PT1.5S")); // fractional seconds
// => 1500

// Parsing just numbers (uses defaultUnit)
console.log(parseDuration("1500")); // Default unit is 'ms'
// => 1500
```

#### Creating a preconfigured instance with `humanizer()`

Instead of passing the same options (language, units, …) to every call, create a
preconfigured instance:

```ts
import { humanizer } from "@visulima/humanizer";
import { durationLanguage as es } from "@visulima/humanizer/language/es";

const h = humanizer({ language: es, units: ["h", "m"] });

h.duration(3_600_000 + 30 * 60_000);
// => "1 hora, 30 minutos"

h.parseDuration("2 horas");
// => 7200000

// Per-call options are merged over the instance defaults.
h.duration(90_000, { units: ["s"] });
// => "90 segundos"
```

#### Loading a language pack by code at runtime

Language packs are normally imported as objects (`@visulima/humanizer/language/de`),
which keeps the package tree-shakeable. When the locale is only known at runtime,
use `loadDurationLanguage`, which lazily `import()`s the matching subpath:

```ts
import { duration, loadDurationLanguage } from "@visulima/humanizer";

const de = await loadDurationLanguage("de");

duration(3_600_000, { language: de });
// => "1 Stunde"
```

#### Options for `duration`

You can change the formatting settings by passing options as the second argument to `duration`.

##### units

Array of possible units to use. Units are `y`, `mo`, `w`, `d`, `h`, `m`, `s`, and `ms`.

Units are skipped if their count is zero. For example, if you pass a duration of `1000` and units `["h", "m", "s"]`, the output will be "1 second".

Must be in descending order of unit size. For example, `["h", "m"]` is valid but `["m", "h"]` is not. An empty array throws a `TypeError`.

Default: `["y", "mo", "w", "d", "h", "m", "s"]`

```ts
duration(69000, { units: ["h", "m", "s", "ms"] });
// => "1 minute, 9 seconds"

duration(3600000, { units: ["h"] });
// => "1 hour"

duration(3600000, { units: ["m"] });
// => "60 minutes"

duration(3600000, { units: ["d", "h"] });
// => "1 hour"
```

##### largest

Integer representing the maximum number of units to use.

Default: `Infinity`

```ts
duration(1000000000000);
// => "31 years, 8 months, 1 week, 19 hours, 46 minutes, 40 seconds"

duration(1000000000000, { largest: 2 });
// => "31 years, 8 months"
```

##### round

A boolean that, if `true`, rounds the smallest unit.

Default: `false`

```ts
duration(1200);
// => "1.2 seconds"

duration(1200, { round: true });
// => "1 second"

duration(1600, { round: true });
// => "2 seconds"
```

##### delimiter

String to display between units.

Default: `", "` in most languages, `" ﻭ "` for Arabic

```ts
duration(22140000);
// => "6 hours, 9 minutes"

duration(22140000, { delimiter: " and " });
// => "6 hours and 9 minutes"
```

##### spacer

String to display between the count and the word.

Default: `" "`

```ts
duration(260040000);
// => "3 days, 14 minutes"

duration(260040000, { spacer: " whole " });
// => "3 whole days, 14 whole minutes"
```

##### decimal

String to display between the integer and decimal parts of a count, if relevant.

Default depends on the language.

```ts
duration(1200);
// => "1.2 seconds"

duration(1200, { decimal: " point " });
// => "1 point 2 seconds"
```

##### conjunction

String to include before the final unit.

You can also set `serialComma` to `false` to eliminate the final comma.

Default: `""`

```ts
duration(22140000, { conjunction: " and " });
// => "6 hours and 9 minutes"

duration(22141000, { conjunction: " and " });
// => "6 hours, 9 minutes, and 1 second"

duration(22140000, { conjunction: " and ", serialComma: false });
// => "6 hours and 9 minutes"

duration(22141000, { conjunction: " and ", serialComma: false });
// => "6 hours, 9 minutes and 1 second"
```

To parse that output back, pass the same string to [`parseDuration`'s `conjunction` option](#conjunction-1).

##### maxDecimalPoints

Integer that defines the maximum number of decimal points to show, if relevant. If `undefined`, the count will be converted to a string using [`Number.prototype.toString()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/toString).

This does not round any numbers. See [the `round` option](#round).

Default: `undefined`

```ts
duration(8123.456789);
// => "8.123456789 seconds"

duration(8123.456789, { maxDecimalPoints: 3 });
// => "8.123 seconds"

duration(8100, { maxDecimalPoints: 99 });
// => "8.1 seconds"

duration(8000, { maxDecimalPoints: 99 });
// => "8 seconds"

duration(7999, { maxDecimalPoints: 2 });
// => "7.99 seconds"
```

##### digitReplacements

Array of ten strings to which will replace the numerals 0-9. Useful if a language uses different numerals.

Default: `undefined` for most languages, `["۰", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"]` for Arabic

```ts
duration(1234);
// => "1.234 seconds"

duration(1234, {
    digitReplacements: ["Zero", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"],
});
// => "One.TwoThreeFour seconds"
```

##### unitMeasures

_Use this option with care. It is an advanced feature._

Object used to customize the value used to calculate each unit of time. Most useful when you want to update the length of years or months, which have ambiguous lengths.

Default: `{ y: 31557600000, mo: 2629800000, w: 604800000, d: 86400000, h: 3600000, m: 60000, s: 1000, ms: 1 }`

```ts
duration(2629800000);
// => "1 month"

duration(2629800000, {
    unitMeasures: {
        y: 31557600000,
        mo: 30 * 86400000,
        w: 604800000,
        d: 86400000,
        h: 3600000,
        m: 60000,
        s: 1000,
        ms: 1,
    },
});
// => "1 month, 10 hours, 30 minutes"
```

##### language

Language for unit display. Accepts an [ISO 639-1 code](https://en.wikipedia.org/wiki/List_of_ISO_639-1_codes) from one of the [supported languages](#supported-languages), or a custom language object.

Default: `en` (English language object).

```ts
import { duration } from "@visulima/humanizer";
import { durationLanguage as es } from "@visulima/humanizer/language/es";
import { durationLanguage as ko } from "@visulima/humanizer/language/ko";

duration(3000, { language: es });
// => "3 segundos"

duration(5000, { language: ko });
// => "5 초"
```

#### Options for `parseDuration`

You can pass options as the second argument to `parseDuration`.

##### language

Language object containing the `unitMap` for parsing localized strings. See the `language` option for the `duration` function for details on how to import language objects.

If omitted or if the language object doesn't have a `unitMap`, parsing will only recognize standard English units (like "hour", "min", "d", "ms" etc.).

Default: English units.

```ts
import { parseDuration } from "@visulima/humanizer";
import { durationLanguage as de } from "@visulima/humanizer/language/de";
import { durationLanguage as ru } from "@visulima/humanizer/language/ru";

// Without language option (or if unitMap is missing)
parseDuration("3 Stunden"); // => undefined
parseDuration("5 часов"); // => undefined

// With language option containing a unitMap
parseDuration("3 Stunden", { language: de });
// => 10800000

parseDuration("5 часов, 10 минут", { language: ru });
// => 18600000
```

##### defaultUnit

Specifies the unit to assume if the input string is just a number (without any units).

Possible values: `y`, `mo`, `w`, `d`, `h`, `m`, `s`, `ms`.

Default: `"ms"`

```ts
parseDuration("1500");
// => 1500 (interpreted as 1500 ms)

parseDuration("1500", { defaultUnit: "s" });
// => 1500000 (interpreted as 1500 s)

parseDuration("-10", { defaultUnit: "d" });
// => -864000000 (interpreted as -10 days)
```

##### conjunction

The conjunction the string was formatted with, so that [`duration`'s `conjunction` output](#conjunction) can be parsed back.

`duration`'s conjunction is caller-supplied — it is not part of any language pack, `duration` only ever inserts the exact string you hand it — so `parseDuration` cannot know it in advance and will not guess. Pass the same string here and the text between two pieces may also be that conjunction, optionally preceded by the comma `serialComma: true` emits before the final piece. It is matched case-insensitively and independently of the whitespace around it, so `" and "`, `"and "` and `"and"` all describe the same gap. Everything else between two pieces is still rejected.

Default: none (matching `duration`'s default of `""`).

```ts
parseDuration("6 hours and 9 minutes");
// => undefined (the conjunction is not part of the default grammar)

parseDuration("6 hours and 9 minutes", { conjunction: " and " });
// => 22140000

parseDuration("6 hours, 9 minutes, and 1 second", { conjunction: " and " });
// => 22141000

parseDuration("6 hours, 9 minutes and 1 second", { conjunction: " and " });
// => 22141000

// Still rejected — a conjunction option does not make any word a delimiter.
parseDuration("6 hours or 9 minutes", { conjunction: " and " });
// => undefined
```

`humanizer()` forwards its `conjunction` to `parseDuration`, so a preconfigured instance round-trips its own output:

```ts
import { humanizer } from "@visulima/humanizer";

const h = humanizer({ conjunction: " and " });

h.parseDuration(h.duration(22141000));
// => 22141000
```

##### decimal

The decimal separator the string was formatted with, overriding the language's own. Pass the same value you gave [`duration`'s `decimal` option](#decimal) so its output parses back. The separator is then never treated as a grouping mark: English groups with `","`, so without it `"1,5 hours"` is not a number at all.

When the decimal separator is anything but `"."`, a `"."` before a digit must be valid grouping (`"1.500"`, `"1.500.000"` in German); any other such dot (`"1.5"`, `".5"`) is the wrong decimal mark and the input is rejected. ISO 8601 strings (`"PT1.5S"`) accept either mark in every language.

Default: the language's decimal separator, or `"."`.

```ts
parseDuration("1,5 hours");
// => undefined ("," is English grouping, and "1,5" is not a grouped number)

parseDuration("1,5 hours", { decimal: "," });
// => 5400000

parseDuration("1,5 Stunden", { language: de });
// => 5400000

parseDuration("1.5 Stunden", { language: de });
// => undefined (German writes the decimal mark as ",")

parseDuration("1.500,5 Sekunden", { language: de });
// => 1500500
```

##### unitMeasures

The length of each unit in milliseconds, as given to [`duration`'s `unitMeasures` option](#unitmeasures). Applies to unit words and plain numbers; ISO 8601 designators and colon time keep their standard lengths.

Default: the standard measures.

```ts
const unitMeasures = { d: 28800000, h: 3600000, m: 60000, mo: 2629746000, ms: 1, s: 1000, w: 604800000, y: 31556952000 };

parseDuration("1 day, 2 hours", { unitMeasures });
// => 36000000 (an 8-hour day)
```

`humanizer()` forwards its `decimal` and `unitMeasures` too, so an instance configured with either parses its own output.

###### Supported languages

`duration` and `parseDuration` (when provided with a language object containing a `unitMap`) support the following languages:

| Language             | Code      |
| -------------------- | --------- |
| Afrikaans            | `af`      |
| Albanian             | `sq`      |
| Amharic              | `am`      |
| Arabic               | `ar`      |
| Azerbaijani          | `az`      |
| Basque               | `eu`      |
| Bengali              | `bn`      |
| Bulgarian            | `bg`      |
| Catalan              | `ca`      |
| Central Kurdish      | `ckb`     |
| Chinese, simplified  | `zh_CN`   |
| Chinese, traditional | `zh_TW`   |
| Croatian             | `hr`      |
| Czech                | `cs`      |
| Danish               | `da`      |
| Dutch                | `nl`      |
| English              | `en`      |
| Esperanto            | `eo`      |
| Estonian             | `et`      |
| Faroese              | `fo`      |
| Farsi/Persian        | `fa`      |
| Finnish              | `fi`      |
| French               | `fr`      |
| German               | `de`      |
| Greek                | `el`      |
| Hebrew               | `he`      |
| Hindi                | `hi`      |
| Hungarian            | `hu`      |
| Icelandic            | `is`      |
| Indonesian           | `id`      |
| Italian              | `it`      |
| Japanese             | `ja`      |
| Kannada              | `kn`      |
| Khmer                | `km`      |
| Korean               | `ko`      |
| Kurdish              | `ku`      |
| Lao                  | `lo`      |
| Latvian              | `lv`      |
| Lithuanian           | `lt`      |
| Macedonian           | `mk`      |
| Mongolian            | `mn`      |
| Malay                | `ms`      |
| Marathi              | `mr`      |
| Norwegian Bokmål     | `no`      |
| Norwegian Nynorsk    | `nn`      |
| Polish               | `pl`      |
| Portuguese           | `pt`      |
| Romanian             | `ro`      |
| Russian              | `ru`      |
| Serbian (Cyrillic)   | `sr`      |
| Serbian (Latin)      | `sr_Latn` |
| Slovak               | `sk`      |
| Slovenian            | `sl`      |
| Spanish              | `es`      |
| Swahili              | `sw`      |
| Swedish              | `sv`      |
| Tajik                | `tg`      |
| Tamil                | `ta`      |
| Telugu               | `te`      |
| Thai                 | `th`      |
| Turkish              | `tr`      |
| Ukrainian            | `uk`      |
| Urdu                 | `ur`      |
| Uzbek                | `uz`      |
| Uzbek (Cyrillic)     | `uz_CYR`  |
| Vietnamese           | `vi`      |
| Welsh                | `cy`      |

## Related

### Bytes

- [pretty-bytes](https://github.com/sindresorhus/pretty-bytes) - Convert bytes to a human readable string: `1337` → `1.34 kB`

### Duration

- [HumanizeDuration](https://github.com/EvanHahn/HumanizeDuration.js) - 361000 becomes "6 minutes, 1 second"
- [pretty-ms](https://github.com/sindresorhus/pretty-ms) - Convert milliseconds to a human readable string: `1337000000` → `15d 11h 23m 20s`

## Supported Node.js Versions

Libraries in this ecosystem make the best effort to track [Node.js' release schedule](https://github.com/nodejs/release#release-schedule).
Here's [a post on why we think this is important](https://medium.com/the-node-js-collection/maintainers-should-consider-following-node-js-release-schedule-ab08ed4de71a).

## Contributing

If you would like to help take a look at the [list of issues](https://github.com/visulima/visulima/issues) and check our [Contributing](.github/CONTRIBUTING.md) guidelines.

> **Note:** please note that this project is released with a Contributor Code of Conduct. By participating in this project you agree to abide by its terms.

## Credits

- [Daniel Bannert](https://github.com/prisis)
- [All Contributors](https://github.com/visulima/visulima/graphs/contributors)

### Acknowledgements

The `duration` and `parseDuration` functionality is based on a modified version of [HumanizeDuration.js](https://github.com/EvanHahn/HumanizeDuration.js), lovingly made by [Evan Hahn](https://evanhahn.com/) with help from:

- [Martin Prins](https://github.com/magarcia) for language support
- [Filipi Siqueira](https://github.com/filipi777) for Portuguese support
- [Peter Rekdal Sunde](https://github.com/peters) for Norwegian support
- [Arvind Frøiland](https://github.com/arvindfroi) for Norwegian Nynorsk support
- [Michał Janiec](https://github.com/mjjaniec) for Polish support
- [Eileen Li](https://github.com/eileen3) for Chinese support
- [Tommy Brunn](https://github.com/Nevon) for Swedish support
- [Giovanni Pellerano](https://github.com/evilaliv3) for Italian support
- [Rahma Sghaier](https://twitter.com/sghaierrahma) for Arabic support
- [Evgenios Kastanias](https://github.com/evgenios) for Greek support
- [Oleksii Mylotskyi](https://github.com/spalax) for Ukrainian support
- [Patrik Simek](https://github.com/patriksimek) for Czech support
- [Toni Helminen](https://github.com/tonihelminen) for Finnish support
- [Vidmantas Drasutis](https://github.com/Drasius2) for Lithuanian support
- [Manh Tuan](https://github.com/J2TeaM) for Vietnamese support
- [Leonard Lee](https://github.com/sheeeng) for Indonesian & Malay support
- [Jesse Jackson](https://github.com/jsejcksn) for documentation help
- [Óli Tómas Freysson](https://github.com/olitomas) for Icelandic support
- [Saeed Ganji](https://github.com/shahabganji) for Farsi/Persian support
- [Caner Elci](https://github.com/canerelci) for Bulgarian support
- [Matej Kolesár](https://github.com/rasel-sk) for Slovak support
- [Abdul Jalil](https://github.com/abduljalilm94) for Urdu support
- [Wasuwat Limsuparhat](https://github.com/rappad) for Thai support
- Malikoun for Lao support
- [Villu Orav](https://github.com/villu164) for Estonian support
- [Harijs Deksnis](https://github.com/arcanous) for Latvian support
- [Nirmala Thapa(Subit)](https://github.com/nirmalathapa) for Faroese support
- [Fahad Kassim](https://github.com/fadsel) for Swahili support
- [Prayag Roy Choudhury](https://github.com/BeardyGod) for updating Mocha
- [Aryan Rawlani](https://github.com/aryanrawlani28) for Hindi support
- [Kristijan Jesenski](https://github.com/kjesenski) for Slovenian support
- [Michal Karzel](https://github.com/Misioka) for improving Arabic support
- [Mikias Menjeta](https://github.com/OMikiasO) for Amharic support

## Made with ❤️ at Anolilab

This is an open source project and will always remain free to use. If you think it's cool, please star it 🌟. [Anolilab](https://www.anolilab.com/open-source) is a Development and AI Studio. Contact us at [hello@anolilab.com](mailto:hello@anolilab.com) if you need any help with these technologies or just want to say hi!

## License

The visulima humanizer is open-sourced software licensed under the [MIT][license]

<!-- badges -->

[license-badge]: https://img.shields.io/npm/l/@visulima/humanizer?style=for-the-badge
[license]: https://github.com/visulima/visulima/blob/main/LICENSE
[npm-downloads-badge]: https://img.shields.io/npm/dm/@visulima/humanizer?style=for-the-badge
[npm-downloads]: https://www.npmjs.com/package/@visulima/humanizer
[prs-welcome-badge]: https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=for-the-badge
[prs-welcome]: https://github.com/visulima/visulima/blob/main/.github/CONTRIBUTING.md
[chat-badge]: https://img.shields.io/discord/902465130518949899.svg?style=for-the-badge
[chat]: https://discord.gg/eajEZvk2PG
[typescript-badge]: https://img.shields.io/badge/Typescript-294E80.svg?style=for-the-badge&logo=typescript
[typescript-url]: https://www.typescriptlang.org/
