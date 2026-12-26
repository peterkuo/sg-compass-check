# SG EP COMPASS Checker

**Live tool:** <https://peterkuo.github.io/sg-compass-check/> *(pending GH Publisher release)*

**App directory:** <https://peterkuo.github.io/webApps/>

**Region notice:** Applicable strictly to **Singapore (`SG`)** Ministry of Manpower (MOM) Employment Pass (EP) and COMPASS evaluations.

## Features

- **Stage 1 EP Qualifying Salary Floor:** Age-scaled minimum salary check (ages 23–45+) for both General sectors (`S$5,600–S$10,700` in 2025–2026; `S$6,000–S$11,500` in 2027+) and Financial Services (`S$6,200–S$11,800` in 2025–2026; `S$6,600–S$12,700` in 2027+).
- **Stage 2 COMPASS 40-Point Assessment:**
  - **C1 Salary:** Sector- and age-interpolated 65th (`+10 pts`) and 90th (`+20 pts`) local PMET salary benchmarks across ICT, Financial Services, Professional Services, Wholesale Trade, Manufacturing, and Health / Other Services.
  - **C2 Qualifications:** Top-tier institution (`+20`), Degree-equivalent (`+10`), or No degree-equivalent (`0`).
  - **C3 Diversity & C4 Local PMET Share:** Includes automatic `+10 pts` small-firm rule (`< 25 PMETs`).
  - **C5 Shortage Occupation List (SOL) & C6 SEP Bonuses:** Automatically applies MOM's `+20 → +10` C5 reduction when applicant nationality share is `≥ 33.3%`.
  - **COMPASS Exemption:** Recognizes fixed monthly salary `≥ S$22,500`.
- **Offline-first & private:** 100% client-side calculation (`localStorage` only, zero server uploads, zero external runtime CDNs), downloadable single-file `offline.html`, and PWA home-screen install support.

## Disclaimer

Local reference estimate only — not official legal, immigration, or tax advice. Official eligibility must be verified with MOM's myMOM Self-Assessment Tool (SAT).

## Development & Verification

```sh
node tools/icons.mjs
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

## License

[MIT License](./LICENSE) · Copyright (c) 2026 TaiOne
