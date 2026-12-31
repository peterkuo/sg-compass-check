# LAW-SPEC: Singapore MOM Employment Pass & COMPASS (`sg-compass-check`)

## 1. Metadata & Effective Window
- **App Slug**: `sg-compass-check`
- **Jurisdiction**: Singapore (SG — Ministry of Manpower / MOM)
- **Statute / Scheme**: Employment of Foreign Manpower Act — EP Stage 1 Qualifying Salary (2026: S$5,600 General / S$6,200 Financial Services, Age-Scaled) & Stage 2 COMPASS 40-Point Framework
- **Active Law Window**: `2025-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-01`
- **Currency & Rounding**: SGD (S$) & integer COMPASS points (0/10/20 per criterion).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Ministry of Manpower (MOM) | Employment Pass Qualifying Salary (2025–2026: S$5,600 General / S$6,200 Financial Services) | https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility |
| S2 | Ministry of Manpower (MOM) | Complementarity Assessment Framework (COMPASS — 40 Points Pass Threshold & S$22,500 Exemption) | https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility#compass |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `sector` | enum | `general` \| `financial` | `general` | General sector (`S$5,600` base at age 23 up to `S$10,700` at 45+) vs Financial Services (`S$6,200` base up to `S$11,800` at 45+). |
| `age` | integer | `18..70` | `23` | Candidate age determining Stage 1 qualifying salary floor. |
| `fixedMonthlySalarySgd` | number | `>= 0` | `6000` | Fixed monthly salary in SGD (`>= S$22,500` exempt from COMPASS). |
| `c1ToC6Points` | integer | `0..110` | `40` | Sum of foundational criteria (C1 Salary, C2 Qualifications, C3 Diversity, C4 Local PMET Support: 0/10/20 each) plus bonus C5 SOL (+20) and C6 SEP (+10). |

### 3.2 Core Statutory Constants (2026, S1, S2)
1. **Stage 1 Qualifying Salary (Age 23 Entry Floor, S1)**: General **`S$5,600/mo`** (scales up to `S$10,700` at age 45+); Financial Services **`S$6,200/mo`** (scales up to `S$11,800` at age 45+).
2. **Stage 2 COMPASS Pass Threshold (S2)**: Requires **`>= 40 points`**.
3. **High-Earner Exemption (S2)**: Fixed monthly salary **`>= S$22,500`** is exempt from Stage 2 COMPASS.

### 3.3 Exact Calculation Algorithm
```text
stage1Pass = (fixedMonthlySalarySgd >= minQualifyingSalary(sector, age))
compassExempt = (fixedMonthlySalarySgd >= 22500)
stage2Pass = compassExempt or (c1ToC6Points >= 40)
epEligible = stage1Pass and stage2Pass
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (General age 23, S$5,600 exact floor, 40 COMPASS pts -> PASS)**: `sector=general, age=23, fixedMonthlySalarySgd=5600, c1ToC6Points=40, stage1Pass=true, stage2Pass=true, epEligible=true` (S1, S2).
2. **Case 2 (General age 23, S$5,500 below S$5,600 floor -> FAIL Stage 1)**: `sector=general, age=23, fixedMonthlySalarySgd=5500, c1ToC6Points=60, stage1Pass=false, epEligible=false` (S1).
3. **Case 3 (Financial age 23, S$6,200 exact floor, 40 COMPASS pts -> PASS)**: `sector=financial, age=23, fixedMonthlySalarySgd=6200, c1ToC6Points=40, stage1Pass=true, stage2Pass=true, epEligible=true` (S1).
4. **Case 4 (General age 23, S$6,000 passes Stage 1, 30 COMPASS pts < 40 -> FAIL Stage 2)**: `sector=general, age=23, fixedMonthlySalarySgd=6000, c1ToC6Points=30, stage1Pass=true, stage2Pass=false, epEligible=false` (S2).
5. **Case 5 (High-earner S$22,500 -> COMPASS exempt -> PASS)**: `sector=general, age=40, fixedMonthlySalarySgd=22500, c1ToC6Points=0, compassExempt=true, epEligible=true` (S2).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `verified-enacted-in-force` | Verified Singapore MOM 2026 EP qualifying salary floors (S$5,600 general / S$6,200 financial), COMPASS 40-point threshold, and S$22,500 exemption across 5 independent spot checks before runtime audit. | S1, S2 |
| 2026-12-31 | R0 Auditor P2-T1-B11 | `verified-enacted-in-force` | Blind runtime audit of `calc.js` matched 2025-2026 EP Stage 1 floors (S$5,600/S$6,200), 40-pt COMPASS pass, S$22,500 exemption, and all 5 spot checks; upgraded to R0-VERIFIED. | S1, S2 |
