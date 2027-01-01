'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "sg-compass-check",
  "revision": "1.0.0",
  "mode": "production",
  "templates": [
    "A",
    "C",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "SG",
    "jurisdiction": "SG-MOM",
    "taxYear": 2026,
    "effectiveFrom": "2025-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Ministry of Manpower (MOM), Singapore",
    "officialUrl": "https://www.mom.gov.sg/passes-and-permits/employment-pass/eligibility",
    "checkedAt": "2026-12-31",
    "timeZone": "Asia/Singapore",
    "sources": [
      "Employment of Foreign Manpower Act — EP Stage 1 Qualifying Salary (2025-2026: S$5,600 General / S$6,200 Financial Services, age-scaled)",
      "MOM Complementarity Assessment Framework (COMPASS): 40-point pass threshold, C1-C4 foundational, C5 SOL (cap +10 if nationality >= 33.3%), C6 SEP, S$22,500 exemption"
    ],
    "exclusions": [
      "Local self-assessment estimate only; official eligibility requires MOM myMOM Self-Assessment Tool (SAT)"
    ],
    "assumptions": [
      "Stage 1 floors and C1 sector 65th/90th percentile benchmarks linearly interpolated across MOM anchor ages 23, 30, and 45+ using HALF_UP integer rounding"
    ]
  },
  "ruleSets": [
    {
      "id": "sg-ep-compass-2025-2026",
      "from": "2025-01-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "sg2025_2026"
    },
    {
      "id": "sg-ep-compass-2027-plus",
      "from": "2027-01-01",
      "paramsRef": "sg2027_plus"
    }
  ],
  "format": {
    "currency": "SGD",
    "moneyDigits": 0,
    "decimal": ".",
    "group": ",",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "sector",
      "type": "enum",
      "options": [
        "ict",
        "finance",
        "prof",
        "wholesale",
        "manufacturing",
        "other"
      ],
      "default": "ict",
      "privacy": "public",
      "required": true
    },
    {
      "id": "age",
      "type": "integer",
      "min": "18",
      "max": "70",
      "default": "30",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "salary",
      "type": "integer",
      "min": "0",
      "max": "50000",
      "default": "9500",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "c2",
      "type": "enum",
      "options": [
        "none",
        "degree",
        "top"
      ],
      "default": "degree",
      "privacy": "public",
      "required": true
    },
    {
      "id": "c3",
      "type": "enum",
      "options": [
        "small",
        "lt5",
        "5to24",
        "25to32",
        "gte33"
      ],
      "default": "lt5",
      "privacy": "public",
      "required": true
    },
    {
      "id": "c4",
      "type": "enum",
      "options": [
        "small",
        "p50",
        "p20",
        "lt20"
      ],
      "default": "p50",
      "privacy": "public",
      "required": true
    },
    {
      "id": "c5Sol",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "c6Sep",
      "type": "boolean",
      "default": false,
      "privacy": "public",
      "required": true
    }
  ],
  "params": {
    "sg2025_2026": {
      "stage1GeneralMin23": "5600",
      "stage1GeneralMax45": "10700",
      "stage1FinanceMin23": "6200",
      "stage1FinanceMax45": "11800",
      "compassPassScore": "40",
      "compassExemptSalary": "22500",
      "nearPassScore": "30",
      "c1Benchmarks": {
        "ict": {
          "p65_23": "6939",
          "p65_30": "8971",
          "p65_45": "9430",
          "p90_23": "9778",
          "p90_30": "13959",
          "p90_45": "17937"
        },
        "finance": {
          "p65_23": "7680",
          "p65_30": "11500",
          "p65_45": "19688",
          "p90_23": "10957",
          "p90_30": "17472",
          "p90_45": "31432"
        },
        "prof": {
          "p65_23": "6175",
          "p65_30": "8007",
          "p65_45": "9214",
          "p90_23": "9589",
          "p90_30": "13873",
          "p90_45": "18440"
        },
        "wholesale": {
          "p65_23": "5749",
          "p65_30": "7324",
          "p65_45": "8012",
          "p90_23": "8511",
          "p90_30": "11168",
          "p90_45": "14310"
        },
        "manufacturing": {
          "p65_23": "5640",
          "p65_30": "7105",
          "p65_45": "7902",
          "p90_23": "8020",
          "p90_30": "10612",
          "p90_45": "13440"
        },
        "other": {
          "p65_23": "5352",
          "p65_30": "6800",
          "p65_45": "7800",
          "p90_23": "7106",
          "p90_30": "9800",
          "p90_45": "13200"
        }
      },
      "c2Points": {
        "none": {
          "pts": "0"
        },
        "degree": {
          "pts": "10"
        },
        "top": {
          "pts": "20"
        }
      },
      "c3Points": {
        "small": {
          "pts": "10"
        },
        "lt5": {
          "pts": "20"
        },
        "5to24": {
          "pts": "10"
        },
        "25to32": {
          "pts": "0"
        },
        "gte33": {
          "pts": "0"
        }
      },
      "c4Points": {
        "small": {
          "pts": "10"
        },
        "p50": {
          "pts": "20"
        },
        "p20": {
          "pts": "10"
        },
        "lt20": {
          "pts": "0"
        }
      }
    },
    "sg2027_plus": {
      "stage1GeneralMin23": "6000",
      "stage1GeneralMax45": "11500",
      "stage1FinanceMin23": "6600",
      "stage1FinanceMax45": "12700",
      "compassPassScore": "40",
      "compassExemptSalary": "22500",
      "nearPassScore": "30",
      "c1Benchmarks": {
        "ict": {
          "p65_23": "7033",
          "p65_30": "9226",
          "p65_45": "9881",
          "p90_23": "9968",
          "p90_30": "14204",
          "p90_45": "17041"
        },
        "finance": {
          "p65_23": "8000",
          "p65_30": "12100",
          "p65_45": "20600",
          "p90_23": "11500",
          "p90_30": "18300",
          "p90_45": "32600"
        },
        "prof": {
          "p65_23": "6500",
          "p65_30": "8283",
          "p65_45": "9510",
          "p90_23": "9693",
          "p90_30": "14316",
          "p90_45": "18102"
        },
        "wholesale": {
          "p65_23": "5904",
          "p65_30": "7629",
          "p65_45": "8350",
          "p90_23": "8530",
          "p90_30": "11492",
          "p90_45": "14642"
        },
        "manufacturing": {
          "p65_23": "5810",
          "p65_30": "7362",
          "p65_45": "8120",
          "p90_23": "8250",
          "p90_30": "10916",
          "p90_45": "13850"
        },
        "other": {
          "p65_23": "5636",
          "p65_30": "7150",
          "p65_45": "8200",
          "p90_23": "7624",
          "p90_30": "10300",
          "p90_45": "13800"
        }
      },
      "c2Points": {
        "none": {
          "pts": "0"
        },
        "degree": {
          "pts": "10"
        },
        "top": {
          "pts": "20"
        }
      },
      "c3Points": {
        "small": {
          "pts": "10"
        },
        "lt5": {
          "pts": "20"
        },
        "5to24": {
          "pts": "10"
        },
        "25to32": {
          "pts": "0"
        },
        "gte33": {
          "pts": "0"
        }
      },
      "c4Points": {
        "small": {
          "pts": "10"
        },
        "p50": {
          "pts": "20"
        },
        "p20": {
          "pts": "10"
        },
        "lt20": {
          "pts": "0"
        }
      }
    }
  },
  "nodes": [
    {
      "id": "checkedAge",
      "op": "round.clamp",
      "args": [
        "$in.age"
      ],
      "hardMin": {
        "int": "18"
      },
      "hardMax": {
        "int": "70"
      },
      "errorField": "age"
    },
    {
      "id": "checkedSalary",
      "op": "round.clamp",
      "args": [
        "$in.salary"
      ],
      "hardMin": {
        "int": "0"
      },
      "hardMax": {
        "int": "50000"
      },
      "errorField": "salary"
    },
    {
      "id": "isFinance",
      "op": "logic.eq",
      "args": [
        "$in.sector",
        {
          "literal": "finance"
        }
      ]
    },
    {
      "id": "stage1Min23",
      "op": "logic.if",
      "args": [
        "$n.isFinance",
        "$p.stage1FinanceMin23",
        "$p.stage1GeneralMin23"
      ]
    },
    {
      "id": "stage1Max45",
      "op": "logic.if",
      "args": [
        "$n.isFinance",
        "$p.stage1FinanceMax45",
        "$p.stage1GeneralMax45"
      ]
    },
    {
      "id": "ageFrom23Raw",
      "op": "math.sub",
      "args": [
        "$n.checkedAge",
        {
          "int": "23"
        }
      ]
    },
    {
      "id": "ageStage1Span",
      "op": "round.clamp",
      "args": [
        "$n.ageFrom23Raw"
      ],
      "clampMin": {
        "int": "0"
      },
      "clampMax": {
        "int": "22"
      }
    },
    {
      "id": "stage1BandSpan",
      "op": "math.sub",
      "args": [
        "$n.stage1Max45",
        "$n.stage1Min23"
      ]
    },
    {
      "id": "stage1AgeDelta",
      "op": "math.mulDivRound",
      "args": [
        "$n.ageStage1Span",
        "$n.stage1BandSpan",
        {
          "int": "22"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "stage1Floor",
      "op": "math.add",
      "args": [
        "$n.stage1Min23",
        "$n.stage1AgeDelta"
      ]
    },
    {
      "id": "stage1Met",
      "op": "logic.gte",
      "args": [
        "$n.checkedSalary",
        "$n.stage1Floor"
      ]
    },
    {
      "id": "stage1Delta",
      "op": "math.sub",
      "args": [
        "$n.checkedSalary",
        "$n.stage1Floor"
      ]
    },
    {
      "id": "isCompassExempt",
      "op": "logic.gte",
      "args": [
        "$n.checkedSalary",
        "$p.compassExemptSalary"
      ]
    },
    {
      "id": "isAgeLe30",
      "op": "logic.lte",
      "args": [
        "$n.checkedAge",
        {
          "int": "30"
        }
      ]
    },
    {
      "id": "lowAgeSpan",
      "op": "round.clamp",
      "args": [
        "$n.ageFrom23Raw"
      ],
      "clampMin": {
        "int": "0"
      },
      "clampMax": {
        "int": "7"
      }
    },
    {
      "id": "ageFrom30Raw",
      "op": "math.sub",
      "args": [
        "$n.checkedAge",
        {
          "int": "30"
        }
      ]
    },
    {
      "id": "highAgeSpan",
      "op": "round.clamp",
      "args": [
        "$n.ageFrom30Raw"
      ],
      "clampMin": {
        "int": "0"
      },
      "clampMax": {
        "int": "15"
      }
    },
    {
      "id": "p65_23",
      "op": "lookup.exact",
      "args": [
        "$p.c1Benchmarks",
        "$in.sector"
      ],
      "field": "p65_23"
    },
    {
      "id": "p65_30",
      "op": "lookup.exact",
      "args": [
        "$p.c1Benchmarks",
        "$in.sector"
      ],
      "field": "p65_30"
    },
    {
      "id": "p65_45",
      "op": "lookup.exact",
      "args": [
        "$p.c1Benchmarks",
        "$in.sector"
      ],
      "field": "p65_45"
    },
    {
      "id": "p65LowDiff",
      "op": "math.sub",
      "args": [
        "$n.p65_30",
        "$n.p65_23"
      ]
    },
    {
      "id": "p65LowDelta",
      "op": "math.mulDivRound",
      "args": [
        "$n.lowAgeSpan",
        "$n.p65LowDiff",
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p65LowVal",
      "op": "math.add",
      "args": [
        "$n.p65_23",
        "$n.p65LowDelta"
      ]
    },
    {
      "id": "p65HighDiff",
      "op": "math.sub",
      "args": [
        "$n.p65_45",
        "$n.p65_30"
      ]
    },
    {
      "id": "p65HighDelta",
      "op": "math.mulDivRound",
      "args": [
        "$n.highAgeSpan",
        "$n.p65HighDiff",
        {
          "int": "15"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p65HighVal",
      "op": "math.add",
      "args": [
        "$n.p65_30",
        "$n.p65HighDelta"
      ]
    },
    {
      "id": "c1P65",
      "op": "logic.if",
      "args": [
        "$n.isAgeLe30",
        "$n.p65LowVal",
        "$n.p65HighVal"
      ]
    },
    {
      "id": "p90_23",
      "op": "lookup.exact",
      "args": [
        "$p.c1Benchmarks",
        "$in.sector"
      ],
      "field": "p90_23"
    },
    {
      "id": "p90_30",
      "op": "lookup.exact",
      "args": [
        "$p.c1Benchmarks",
        "$in.sector"
      ],
      "field": "p90_30"
    },
    {
      "id": "p90_45",
      "op": "lookup.exact",
      "args": [
        "$p.c1Benchmarks",
        "$in.sector"
      ],
      "field": "p90_45"
    },
    {
      "id": "p90LowDiff",
      "op": "math.sub",
      "args": [
        "$n.p90_30",
        "$n.p90_23"
      ]
    },
    {
      "id": "p90LowDelta",
      "op": "math.mulDivRound",
      "args": [
        "$n.lowAgeSpan",
        "$n.p90LowDiff",
        {
          "int": "7"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p90LowVal",
      "op": "math.add",
      "args": [
        "$n.p90_23",
        "$n.p90LowDelta"
      ]
    },
    {
      "id": "p90HighDiff",
      "op": "math.sub",
      "args": [
        "$n.p90_45",
        "$n.p90_30"
      ]
    },
    {
      "id": "p90HighDelta",
      "op": "math.mulDivRound",
      "args": [
        "$n.highAgeSpan",
        "$n.p90HighDiff",
        {
          "int": "15"
        }
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "p90HighVal",
      "op": "math.add",
      "args": [
        "$n.p90_30",
        "$n.p90HighDelta"
      ]
    },
    {
      "id": "c1P90",
      "op": "logic.if",
      "args": [
        "$n.isAgeLe30",
        "$n.p90LowVal",
        "$n.p90HighVal"
      ]
    },
    {
      "id": "meetsC1P90",
      "op": "logic.gte",
      "args": [
        "$n.checkedSalary",
        "$n.c1P90"
      ]
    },
    {
      "id": "meetsC1P65",
      "op": "logic.gte",
      "args": [
        "$n.checkedSalary",
        "$n.c1P65"
      ]
    },
    {
      "id": "c1Mid",
      "op": "logic.if",
      "args": [
        "$n.meetsC1P65",
        {
          "int": "10"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c1",
      "op": "logic.if",
      "args": [
        "$n.meetsC1P90",
        {
          "int": "20"
        },
        "$n.c1Mid"
      ]
    },
    {
      "id": "gapToC1TenRaw",
      "op": "math.sub",
      "args": [
        "$n.c1P65",
        "$n.checkedSalary"
      ]
    },
    {
      "id": "gapToC1Ten",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.gapToC1TenRaw"
      ]
    },
    {
      "id": "gapToC1TwentyRaw",
      "op": "math.sub",
      "args": [
        "$n.c1P90",
        "$n.checkedSalary"
      ]
    },
    {
      "id": "gapToC1Twenty",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.gapToC1TwentyRaw"
      ]
    },
    {
      "id": "c2Raw",
      "op": "lookup.exact",
      "args": [
        "$p.c2Points",
        "$in.c2"
      ],
      "field": "pts"
    },
    {
      "id": "c2",
      "op": "math.add",
      "args": [
        "$n.c2Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c3Raw",
      "op": "lookup.exact",
      "args": [
        "$p.c3Points",
        "$in.c3"
      ],
      "field": "pts"
    },
    {
      "id": "c3",
      "op": "math.add",
      "args": [
        "$n.c3Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c4Raw",
      "op": "lookup.exact",
      "args": [
        "$p.c4Points",
        "$in.c4"
      ],
      "field": "pts"
    },
    {
      "id": "c4",
      "op": "math.add",
      "args": [
        "$n.c4Raw",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c5Capped",
      "op": "logic.eq",
      "args": [
        "$in.c3",
        {
          "literal": "gte33"
        }
      ]
    },
    {
      "id": "c5ActivePts",
      "op": "logic.if",
      "args": [
        "$n.c5Capped",
        {
          "int": "10"
        },
        {
          "int": "20"
        }
      ]
    },
    {
      "id": "c5",
      "op": "logic.if",
      "args": [
        "$in.c5Sol",
        "$n.c5ActivePts",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c6",
      "op": "logic.if",
      "args": [
        "$in.c6Sep",
        {
          "int": "10"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "c1PlusC2",
      "op": "math.add",
      "args": [
        "$n.c1",
        "$n.c2"
      ]
    },
    {
      "id": "c3PlusC4",
      "op": "math.add",
      "args": [
        "$n.c3",
        "$n.c4"
      ]
    },
    {
      "id": "foundational",
      "op": "math.add",
      "args": [
        "$n.c1PlusC2",
        "$n.c3PlusC4"
      ]
    },
    {
      "id": "bonus",
      "op": "math.add",
      "args": [
        "$n.c5",
        "$n.c6"
      ]
    },
    {
      "id": "total",
      "op": "math.add",
      "args": [
        "$n.foundational",
        "$n.bonus"
      ]
    },
    {
      "id": "passThreshold",
      "op": "math.add",
      "args": [
        "$p.compassPassScore",
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "pointsShortRaw",
      "op": "math.sub",
      "args": [
        "$p.compassPassScore",
        "$n.total"
      ]
    },
    {
      "id": "pointsShort",
      "op": "math.max",
      "args": [
        {
          "int": "0"
        },
        "$n.pointsShortRaw"
      ]
    },
    {
      "id": "meetsCompass40",
      "op": "logic.gte",
      "args": [
        "$n.total",
        "$p.compassPassScore"
      ]
    },
    {
      "id": "meetsNear30",
      "op": "logic.gte",
      "args": [
        "$n.total",
        "$p.nearPassScore"
      ]
    },
    {
      "id": "stage2Met",
      "op": "logic.or",
      "args": [
        "$n.isCompassExempt",
        "$n.meetsCompass40"
      ]
    },
    {
      "id": "passed",
      "op": "logic.and",
      "args": [
        "$n.stage1Met",
        "$n.stage2Met"
      ]
    },
    {
      "id": "statusNearOrFail",
      "op": "logic.if",
      "args": [
        "$n.meetsNear30",
        {
          "literal": "near"
        },
        {
          "literal": "fail"
        }
      ]
    },
    {
      "id": "statusPassOrLower",
      "op": "logic.if",
      "args": [
        "$n.meetsCompass40",
        {
          "literal": "pass"
        },
        "$n.statusNearOrFail"
      ]
    },
    {
      "id": "statusExemptOrBelow",
      "op": "logic.if",
      "args": [
        "$n.isCompassExempt",
        {
          "literal": "exempt"
        },
        "$n.statusPassOrLower"
      ]
    },
    {
      "id": "status",
      "op": "logic.if",
      "args": [
        "$n.stage1Met",
        "$n.statusExemptOrBelow",
        {
          "literal": "fail_stage1"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "stage1Floor",
      "ref": "$n.stage1Floor",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "stage1Met",
      "ref": "$n.stage1Met",
      "type": "boolean"
    },
    {
      "id": "stage1Delta",
      "ref": "$n.stage1Delta",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "isCompassExempt",
      "ref": "$n.isCompassExempt",
      "type": "boolean"
    },
    {
      "id": "c1P65",
      "ref": "$n.c1P65",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "c1P90",
      "ref": "$n.c1P90",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "gapToC1Ten",
      "ref": "$n.gapToC1Ten",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "gapToC1Twenty",
      "ref": "$n.gapToC1Twenty",
      "type": "integer",
      "unit": "SGD"
    },
    {
      "id": "c5Capped",
      "ref": "$n.c5Capped",
      "type": "boolean"
    },
    {
      "id": "c1",
      "ref": "$n.c1",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "c2",
      "ref": "$n.c2",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "c3",
      "ref": "$n.c3",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "c4",
      "ref": "$n.c4",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "c5",
      "ref": "$n.c5",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "c6",
      "ref": "$n.c6",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "foundational",
      "ref": "$n.foundational",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "bonus",
      "ref": "$n.bonus",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "total",
      "ref": "$n.total",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "passThreshold",
      "ref": "$n.passThreshold",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "pointsShort",
      "ref": "$n.pointsShort",
      "type": "integer",
      "unit": "pts"
    },
    {
      "id": "stage2Met",
      "ref": "$n.stage2Met",
      "type": "boolean"
    },
    {
      "id": "passed",
      "ref": "$n.passed",
      "type": "boolean"
    },
    {
      "id": "status",
      "ref": "$n.status",
      "type": "text"
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "kpi",
        "refs": [
          "total",
          "stage1Floor",
          "c1P65",
          "c1P90"
        ]
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "SG-LAW-SPEC-01-GENERAL-AGE23-FLOOR-PASS",
      "SG-LAW-SPEC-02-GENERAL-AGE23-BELOW-FLOOR",
      "SG-LAW-SPEC-03-FINANCE-AGE23-FLOOR-PASS",
      "SG-LAW-SPEC-04-GENERAL-AGE23-COMPASS-30-FAIL",
      "SG-LAW-SPEC-05-HIGH-EARNER-22500-EXEMPT",
      "SG-C1-ICT-AGE30-P65-EXACT",
      "SG-C5-SOL-CAP-GTE33",
      "SG-2027-FINANCE-AGE45-FLOOR-PASS"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": false,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
