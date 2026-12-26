// Generated from data/results.json — every figure on this site is driven from here.
// Source: StructTB-Ens thesis, Tashpia Afroz Nijhum, DIU, December 2026.
// Predicted structures: AlphaFold DB v6, proteome UP000001584.
// Drug complexes: RCSB PDB 5UHC, 1ZID, 4NCR — experimental, not docked by us.
export const DATA = {
  "meta": {
    "title": "StructTB-Ens",
    "subtitle": "A Structure-Informed, Label-Noise-Aware Ensemble Framework for Predicting Essential Genes in Mycobacterium tuberculosis",
    "author": "Tashpia Afroz Nijhum",
    "studentId": "0242310005341022",
    "supervisor": "Dr. S. M. Hasan Mahmud",
    "supervisorRole": "Associate Professor",
    "dept": "Department of Software Engineering",
    "faculty": "Faculty of Science and Information Technology",
    "university": "Daffodil International University",
    "session": "2023\u20132026",
    "date": "December 2026"
  },
  "cohort": {
    "proteome": 3991,
    "labelled": 3162,
    "essential": 613,
    "prevalence": 0.194,
    "unlabelled": 829,
    "clusters40": 3476,
    "features": 727,
    "families": 8,
    "folds": "5 \u00d7 5",
    "noStructure": 19
  },
  "models": [
    {
      "n": "Stacking",
      "roc": 0.7802,
      "pr": 0.5093,
      "acc": 0.7514,
      "sens": 0.6558,
      "spec": 0.7744,
      "f1": 0.5057,
      "mcc": 0.3681,
      "head": true
    },
    {
      "n": "WAEM",
      "roc": 0.78,
      "pr": 0.5116,
      "acc": 0.8156,
      "sens": 0.4307,
      "spec": 0.9082,
      "f1": 0.4752,
      "mcc": 0.3678,
      "head": true
    },
    {
      "n": "LightGBM",
      "roc": 0.7747,
      "pr": 0.5052,
      "acc": 0.7834,
      "sens": 0.553,
      "spec": 0.8388,
      "f1": 0.4974,
      "mcc": 0.3641
    },
    {
      "n": "XGBoost",
      "roc": 0.7739,
      "pr": 0.497,
      "acc": 0.8144,
      "sens": 0.4274,
      "spec": 0.9074,
      "f1": 0.4716,
      "mcc": 0.3634
    },
    {
      "n": "MLP",
      "roc": 0.7713,
      "pr": 0.5031,
      "acc": 0.8321,
      "sens": 0.3295,
      "spec": 0.9529,
      "f1": 0.4321,
      "mcc": 0.3692
    },
    {
      "n": "Extra Trees",
      "roc": 0.7696,
      "pr": 0.4836,
      "acc": 0.797,
      "sens": 0.4845,
      "spec": 0.8721,
      "f1": 0.4806,
      "mcc": 0.3544
    },
    {
      "n": "CatBoost",
      "roc": 0.768,
      "pr": 0.4919,
      "acc": 0.8083,
      "sens": 0.4323,
      "spec": 0.8988,
      "f1": 0.4665,
      "mcc": 0.3523
    },
    {
      "n": "Random Forest",
      "roc": 0.7663,
      "pr": 0.467,
      "acc": 0.7717,
      "sens": 0.5432,
      "spec": 0.8266,
      "f1": 0.4798,
      "mcc": 0.3399
    }
  ],
  "families": [
    {
      "id": "F1",
      "name": "Structural geometry",
      "src": "Structure",
      "dim": 8,
      "alone": 0.6096,
      "removed": 0.7555,
      "delta": 0.0014,
      "shap": 1.6,
      "desc": "Radius of gyration, four pLDDT summaries, chain length, compactness.",
      "dimF": 8
    },
    {
      "id": "F2",
      "name": "Amino-acid composition",
      "src": "Sequence",
      "dim": 20,
      "alone": 0.6893,
      "removed": 0.7537,
      "delta": -0.0004,
      "shap": 4.0,
      "desc": "Fractional composition of the twenty standard residues.",
      "dimF": 20
    },
    {
      "id": "F3",
      "name": "Sequence encodings",
      "src": "Sequence",
      "dim": 566,
      "alone": 0.6942,
      "removed": 0.7688,
      "delta": 0.0147,
      "shap": 52.7,
      "desc": "Dipeptide composition, CTD descriptors, pseudo-amino-acid composition.",
      "dimF": 533
    },
    {
      "id": "F4",
      "name": "Physicochemical",
      "src": "Sequence",
      "dim": 12,
      "alone": 0.6686,
      "removed": 0.7614,
      "delta": 0.0073,
      "shap": 1.0,
      "desc": "Hydrophobicity, net charge, aromaticity, instability, isoelectric point.",
      "dimF": 10
    },
    {
      "id": "F5",
      "name": "Surface and contact",
      "src": "Structure",
      "dim": 12,
      "alone": 0.6187,
      "removed": 0.7576,
      "delta": 0.0035,
      "shap": 1.7,
      "desc": "Solvent-accessible surface ratios and residue contact-order statistics.",
      "dimF": 11
    },
    {
      "id": "F6",
      "name": "Pocket druggability",
      "src": "Structure",
      "dim": 12,
      "alone": 0.6162,
      "removed": 0.7501,
      "delta": -0.004,
      "shap": 2.9,
      "desc": "fpocket druggability score, pocket volume, hydrophobicity, polarity.",
      "dimF": 10
    },
    {
      "id": "F7",
      "name": "Paralogue family",
      "src": "Sequence",
      "dim": 7,
      "alone": 0.5345,
      "removed": 0.756,
      "delta": 0.0019,
      "shap": 0.3,
      "desc": "Cluster membership and family size at three identity thresholds.",
      "dimF": 7
    },
    {
      "id": "F8",
      "name": "ESM-2 embeddings",
      "src": "Sequence",
      "dim": 128,
      "alone": 0.7513,
      "removed": 0.7114,
      "delta": -0.0427,
      "shap": 35.8,
      "desc": "Mean-pooled residue representations, 640 dimensions reduced to 128.",
      "dimF": 128
    }
  ],
  "ablationBaseline": 0.7541,
  "contrasts": [
    {
      "c": "D \u2212 B",
      "m": "ROC-AUC",
      "d": 0.0106,
      "ci": "+0.0070 to +0.0141",
      "folds": "23/25",
      "wil": "0.0001",
      "t": "0.098",
      "sig": false,
      "label": "Structure beyond composition",
      "primary": true
    },
    {
      "c": "D \u2212 B",
      "m": "PR-AUC",
      "d": 0.0201,
      "ci": "+0.0142 to +0.0263",
      "folds": "23/25",
      "wil": "<0.0001",
      "t": "\u2013",
      "sig": true
    },
    {
      "c": "C \u2212 A",
      "m": "ROC-AUC",
      "d": 0.0504,
      "ci": "+0.0391 to +0.0618",
      "folds": "22/25",
      "wil": "<0.0001",
      "t": "0.016",
      "sig": true,
      "label": "Structure beyond chain length"
    },
    {
      "c": "C \u2212 A",
      "m": "PR-AUC",
      "d": 0.0431,
      "ci": "+0.0324 to +0.0539",
      "folds": "23/25",
      "wil": "<0.0001",
      "t": "\u2013",
      "sig": true
    },
    {
      "c": "C \u2212 B",
      "m": "ROC-AUC",
      "d": -0.0842,
      "ci": "\u22120.0930 to \u22120.0759",
      "folds": "0/25",
      "wil": "<0.0001",
      "t": "<0.0001",
      "sig": true,
      "label": "Structure alone vs composition"
    },
    {
      "c": "C \u2212 B",
      "m": "PR-AUC",
      "d": -0.1319,
      "ci": "\u22120.1461 to \u22120.1185",
      "folds": "0/25",
      "wil": "<0.0001",
      "t": "\u2013",
      "sig": true
    },
    {
      "c": "E \u2212 D",
      "m": "ROC-AUC",
      "d": 0.0056,
      "ci": "+0.0005 to +0.0107",
      "folds": "16/25",
      "wil": "0.0483",
      "t": "0.43",
      "sig": false,
      "label": "Pocket descriptors add"
    },
    {
      "c": "E \u2212 D",
      "m": "PR-AUC",
      "d": 0.0112,
      "ci": "+0.0034 to +0.0190",
      "folds": "19/25",
      "wil": "0.0160",
      "t": "\u2013",
      "sig": false
    }
  ],
  "featureSets": [
    {
      "k": "A",
      "c": "Chain length only",
      "f": 1
    },
    {
      "k": "B",
      "c": "Chain length and amino-acid composition",
      "f": 21
    },
    {
      "k": "C",
      "c": "Structural descriptors only",
      "f": 8
    },
    {
      "k": "D",
      "c": "Structural descriptors and amino-acid composition",
      "f": 28
    },
    {
      "k": "E",
      "c": "Set D with pocket druggability",
      "f": 40
    }
  ],
  "homology": {
    "mean": {
      "random": 0.7764,
      "cluster": 0.773,
      "cost": 0.0034
    },
    "ci": "0.0012 to 0.0056",
    "rows": [
      {
        "n": "Stacking",
        "r": 0.7828,
        "c": 0.7802,
        "d": 0.0026
      },
      {
        "n": "WAEM",
        "r": 0.7834,
        "c": 0.78,
        "d": 0.0034
      },
      {
        "n": "LightGBM",
        "r": 0.7792,
        "c": 0.7747,
        "d": 0.0045
      },
      {
        "n": "XGBoost",
        "r": 0.7741,
        "c": 0.7739,
        "d": 0.0002
      },
      {
        "n": "MLP",
        "r": 0.7751,
        "c": 0.7713,
        "d": 0.0038
      },
      {
        "n": "Extra Trees",
        "r": 0.7743,
        "c": 0.7696,
        "d": 0.0047
      },
      {
        "n": "CatBoost",
        "r": 0.768,
        "c": 0.768,
        "d": 0.0
      },
      {
        "n": "Random Forest",
        "r": 0.7745,
        "c": 0.7663,
        "d": 0.0082
      }
    ]
  },
  "labelNoise": {
    "flagged": 99,
    "retained": 3063,
    "tests": [
      {
        "ds": "Minato 2019 (mSystems)",
        "crit": "conditionally essential",
        "f": "9 of 99",
        "r": "169 of 3063",
        "or": 1.71,
        "p": "0.123",
        "ci": "0.85 to 3.46"
      },
      {
        "ds": "DeJesus 2017 (mBio)",
        "crit": "disputed vs Sassetti",
        "f": "6 of 92",
        "r": "207 of 2668",
        "or": 0.83,
        "p": "0.843",
        "ci": "\u2014"
      }
    ],
    "withheld": [
      {
        "s": "Noisy (all data)",
        "n": 3162,
        "roc": "0.7613 \u00b1 0.0329",
        "pr": "0.4865 \u00b1 0.0420"
      },
      {
        "s": "Clean (flags removed)",
        "n": 3063,
        "roc": "0.7897 \u00b1 0.0202",
        "pr": "0.5768 \u00b1 0.0365"
      }
    ]
  },
  "precision": [
    {
      "k": 10,
      "lab": 0.9,
      "full": 0.3
    },
    {
      "k": 20,
      "lab": 0.8,
      "full": 0.65
    },
    {
      "k": 50,
      "lab": 0.8,
      "full": 0.66
    },
    {
      "k": 100,
      "lab": 0.82,
      "full": 0.69
    },
    {
      "k": 200,
      "lab": 0.71,
      "full": 0.66
    },
    {
      "k": 500,
      "lab": 0.52,
      "full": 0.49
    }
  ],
  "topRanked": [
    {
      "r": 1,
      "g": "pnp",
      "rv": "Rv2783c",
      "p": "Polyribonucleotide nucleotidyltransferase",
      "s": 0.9968,
      "d": 0.345
    },
    {
      "r": 2,
      "g": "etfA",
      "rv": "Rv3028c",
      "p": "Electron transfer flavoprotein subunit alpha",
      "s": 0.9963,
      "d": 0.832
    },
    {
      "r": 3,
      "g": "rpsM",
      "rv": "Rv3460c",
      "p": "Small ribosomal subunit protein uS13",
      "s": 0.9958,
      "d": 0.606
    },
    {
      "r": 4,
      "g": "embA",
      "rv": "Rv3794",
      "p": "Probable arabinosyltransferase A",
      "s": 0.9956,
      "d": 0.77
    },
    {
      "r": 5,
      "g": "rpsF",
      "rv": "Rv0053",
      "p": "Small ribosomal subunit protein bS6",
      "s": 0.9938,
      "d": 0.315
    },
    {
      "r": 7,
      "g": "rpsO",
      "rv": "Rv2785c",
      "p": "Small ribosomal subunit protein uS15",
      "s": 0.9909,
      "d": 0.319
    },
    {
      "r": 8,
      "g": "rpoB",
      "rv": "Rv0667",
      "p": "DNA-directed RNA polymerase subunit beta",
      "s": 0.9885,
      "d": 0.279
    },
    {
      "r": 15,
      "g": "gyrB",
      "rv": "Rv0005",
      "p": "DNA gyrase subunit B",
      "s": 0.9825,
      "d": 0.535
    },
    {
      "r": 34,
      "g": "rpsW",
      "rv": "Rv0500B",
      "p": "Small ribosomal subunit protein uS23",
      "s": 0.9735,
      "d": 0.059
    },
    {
      "r": 42,
      "g": "PPE47/ppe48",
      "rv": "Rv3021c/Rv3022c",
      "p": "Uncharacterized PPE family protein",
      "s": 0.9696,
      "d": 0.438
    },
    {
      "r": 54,
      "g": "rplY",
      "rv": "Rv1015c",
      "p": "Large ribosomal subunit protein bL25",
      "s": 0.9635,
      "d": 0.253
    },
    {
      "r": 58,
      "g": "adk",
      "rv": "Rv0733",
      "p": "Adenylate kinase",
      "s": 0.9625,
      "d": 0.223
    },
    {
      "r": 62,
      "g": "ileS",
      "rv": "Rv1536",
      "p": "Isoleucine\u2013tRNA ligase",
      "s": 0.9592,
      "d": 0.584
    },
    {
      "r": 64,
      "g": "rplT",
      "rv": "Rv1643",
      "p": "Large ribosomal subunit protein bL20",
      "s": 0.9591,
      "d": 0.32
    },
    {
      "r": 67,
      "g": "gyrA",
      "rv": "Rv0006",
      "p": "DNA gyrase subunit A",
      "s": 0.9581,
      "d": 0.69
    },
    {
      "r": 90,
      "g": "nusG",
      "rv": "Rv0639",
      "p": "Transcription termination/antitermination protein",
      "s": 0.945,
      "d": 0.291
    },
    {
      "r": 96,
      "g": "rpsI",
      "rv": "Rv3442c",
      "p": "Small ribosomal subunit protein uS9",
      "s": 0.9416,
      "d": 0.196
    }
  ],
  "drugTargets": [
    {
      "g": "embA",
      "d": "Ethambutol",
      "rank": 4,
      "pc": 0.1,
      "lab": "Unlabelled",
      "mech": "direct"
    },
    {
      "g": "rpoB",
      "d": "Rifampicin",
      "rank": 8,
      "pc": 0.2,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "gyrB",
      "d": "Fluoroquinolones",
      "rank": 15,
      "pc": 0.4,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "gyrA",
      "d": "Fluoroquinolones",
      "rank": 67,
      "pc": 1.7,
      "lab": "Unlabelled",
      "mech": "direct"
    },
    {
      "g": "embB",
      "d": "Ethambutol",
      "rank": 115,
      "pc": 2.9,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "rplC",
      "d": "Linezolid",
      "rank": 119,
      "pc": 3.0,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "folP1",
      "d": "Sulfonamides",
      "rank": 120,
      "pc": 3.0,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "rpsL",
      "d": "Streptomycin",
      "rank": 141,
      "pc": 3.5,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "embC",
      "d": "Ethambutol",
      "rank": 223,
      "pc": 5.6,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "rpsA",
      "d": "Pyrazinamide",
      "rank": 273,
      "pc": 6.8,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "alr",
      "d": "Cycloserine",
      "rank": 307,
      "pc": 7.7,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "dprE1",
      "d": "Benzothiazinones",
      "rank": 1244,
      "pc": 31.2,
      "lab": "Essential",
      "mech": "direct"
    },
    {
      "g": "pncA",
      "d": "Pyrazinamide",
      "rank": 1741,
      "pc": 43.6,
      "lab": "Non-essential",
      "mech": "prodrug"
    },
    {
      "g": "inhA",
      "d": "Isoniazid",
      "rank": 1873,
      "pc": 46.9,
      "lab": "Non-essential",
      "mech": "prodrug"
    },
    {
      "g": "ddn",
      "d": "Delamanid",
      "rank": 2068,
      "pc": 51.8,
      "lab": "Non-essential",
      "mech": "prodrug"
    },
    {
      "g": "ethA",
      "d": "Ethionamide",
      "rank": 2151,
      "pc": 53.9,
      "lab": "Non-essential",
      "mech": "prodrug"
    }
  ],
  "crossSpecies": {
    "rows": [
      {
        "k": "Label source",
        "tb": "Sassetti 2003",
        "pa": "Lee 2015"
      },
      {
        "k": "Predicted structures",
        "tb": "3,991",
        "pa": "5,555"
      },
      {
        "k": "Analysis cohort",
        "tb": "3,162",
        "pa": "5,379"
      },
      {
        "k": "Class prevalence",
        "tb": "0.194",
        "pa": "0.101"
      },
      {
        "k": "Structure beyond composition",
        "tb": "+0.0106",
        "pa": "+0.0145"
      },
      {
        "k": "Folds positive",
        "tb": "23 of 25",
        "pa": "23 of 25"
      },
      {
        "k": "Corrected 95% CI",
        "tb": "0.0000 to 0.0211",
        "pa": "0.0023 to 0.0268"
      },
      {
        "k": "Corrected Holm p",
        "tb": "0.098",
        "pa": "0.022"
      },
      {
        "k": "Structure alone \u2212 composition",
        "tb": "\u22120.0842",
        "pa": "\u22120.1482"
      }
    ]
  },
  "baseline": [
    {
      "m": "ROC-AUC",
      "prev": "0.7367",
      "now": "0.7802",
      "imp": "+0.0435"
    },
    {
      "m": "PR-AUC",
      "prev": "0.4447",
      "now": "0.5093",
      "imp": "+0.0646"
    },
    {
      "m": "Precision at 50",
      "prev": "0.764",
      "now": "0.80",
      "imp": "+0.036"
    },
    {
      "m": "Feature families",
      "prev": "2",
      "now": "8",
      "imp": "+6"
    },
    {
      "m": "Features",
      "prev": "28",
      "now": "727",
      "imp": "+699"
    },
    {
      "m": "Base learners",
      "prev": "3",
      "now": "6",
      "imp": "+3"
    },
    {
      "m": "Homology control",
      "prev": "Not applied",
      "now": "CD-HIT 40%, cost 0.0034",
      "imp": "\u2014"
    },
    {
      "m": "Label noise",
      "prev": "Not addressed",
      "now": "pLOF module, externally validated",
      "imp": "\u2014"
    }
  ],
  "pipeline": [
    {
      "s": "Data mapping",
      "f": "Join transposon calls to UniProt accessions",
      "t": "pandas",
      "o": "3,162 labelled \u00b7 829 unlabelled"
    },
    {
      "s": "Structure processing",
      "f": "Parse coordinates, extract pLDDT and geometry",
      "t": "gemmi, NumPy",
      "o": "Families F1 and F5"
    },
    {
      "s": "Pocket detection",
      "f": "Detect and score cavities on each structure",
      "t": "fpocket",
      "o": "Family F6"
    },
    {
      "s": "Sequence encoding",
      "f": "Composition, dipeptide, CTD, PseAAC",
      "t": "Python, NumPy",
      "o": "Families F2 to F4"
    },
    {
      "s": "Embedding",
      "f": "Mean-pooled residue representations",
      "t": "ESM-2, PyTorch",
      "o": "Family F8"
    },
    {
      "s": "Clustering",
      "f": "Sequence-identity clusters at 40, 60, 80%",
      "t": "CD-HIT",
      "o": "Cluster labels, family F7"
    },
    {
      "s": "Partitioning",
      "f": "Cluster-aware 5 \u00d7 5 folds",
      "t": "scikit-learn",
      "o": "Shared fold table"
    },
    {
      "s": "Base learning",
      "f": "Six learners trained within each fold",
      "t": "XGBoost, LightGBM, CatBoost, sklearn",
      "o": "Out-of-fold predictions"
    },
    {
      "s": "Ensembling",
      "f": "Logistic stacking and weighted average",
      "t": "scikit-learn",
      "o": "Ensemble scores"
    },
    {
      "s": "Label-noise audit",
      "f": "pLOF over loss, uncertainty and neighbours",
      "t": "Python",
      "o": "99 flagged proteins"
    },
    {
      "s": "Evaluation",
      "f": "Metrics, paired contrasts, statistics",
      "t": "SciPy, SHAP",
      "o": "19 result tables"
    }
  ],
  "env": [
    [
      "Python",
      "3.13.18"
    ],
    [
      "Processor cores",
      "2"
    ],
    [
      "Memory",
      "12.7 GB"
    ],
    [
      "Graphics processor",
      "None"
    ],
    [
      "numpy",
      "2.4.6"
    ],
    [
      "pandas",
      "2.2.3"
    ],
    [
      "scipy",
      "1.16.3"
    ],
    [
      "scikit-learn",
      "1.6.1"
    ],
    [
      "xgboost",
      "3.4.1"
    ],
    [
      "lightgbm",
      "4.6.0"
    ],
    [
      "catboost",
      "1.2.10"
    ],
    [
      "torch",
      "2.14.1 (CPU)"
    ],
    [
      "esm",
      "2.0.0"
    ],
    [
      "shap",
      "0.54.1"
    ],
    [
      "gemmi",
      "0.7.5"
    ],
    [
      "CD-HIT, fpocket",
      "System packages"
    ]
  ],
  "outputs": [
    {
      "o": "Result tables",
      "n": 19
    },
    {
      "o": "Primary figures",
      "n": 14
    },
    {
      "o": "Supplementary figures",
      "n": 24
    },
    {
      "o": "Methodology assets",
      "n": 26
    }
  ],
  "pocketTargets": [
    {
      "g": "embA",
      "rv": "Rv3794",
      "drug": "Ethambutol",
      "rank": 4,
      "score": 0.9956,
      "pocket": 0.77,
      "label": "Unlabelled"
    },
    {
      "g": "rpoB",
      "rv": "Rv0667",
      "drug": "Rifampicin",
      "rank": 8,
      "score": 0.9885,
      "pocket": 0.279,
      "label": "Essential"
    },
    {
      "g": "gyrB",
      "rv": "Rv0005",
      "drug": "Fluoroquinolones",
      "rank": 15,
      "score": 0.9825,
      "pocket": 0.535,
      "label": "Essential"
    },
    {
      "g": "dprE1",
      "rv": "Rv3790",
      "drug": "Benzothiazinones",
      "rank": 1244,
      "score": 0.4613,
      "pocket": 0.999,
      "label": "Essential"
    },
    {
      "g": "inhA",
      "rv": "Rv1484",
      "drug": "Isoniazid",
      "rank": 1873,
      "score": 0.3445,
      "pocket": 0.971,
      "label": "Non-essential"
    }
  ],
  "structures": [
    {
      "g": "pnp",
      "acc": "P9WI57",
      "rv": "Rv2783c",
      "res": 752,
      "plddt": 90.7,
      "rank": 1,
      "score": 0.9968,
      "pocket": 0.345,
      "label": "Top prediction",
      "drug": "\u2014",
      "note": "Highest-scoring protein in the proteome. Degrades RNA."
    },
    {
      "g": "embA",
      "acc": "P9WNL9",
      "rv": "Rv3794",
      "res": 1094,
      "plddt": 95.3,
      "rank": 4,
      "score": 0.9956,
      "pocket": 0.77,
      "label": "Unlabelled",
      "drug": "Ethambutol",
      "note": "Carries no training label, yet ranks 4th. The drug that hits it already exists."
    },
    {
      "g": "rpoB",
      "acc": "P9WGY9",
      "rv": "Rv0667",
      "res": 1178,
      "plddt": 91.1,
      "rank": 8,
      "score": 0.9885,
      "pocket": 0.279,
      "label": "Essential",
      "drug": "Rifampicin",
      "note": "The first-line drug target. Ranked 8th of 3,991.",
      "cx": {
        "pdb": "5UHC",
        "chain": "C",
        "lig": "RFP",
        "ligName": "Rifampicin",
        "note": "Rifampicin sitting in the \u03b2-subunit channel. Resistance mutations cluster right here."
      }
    },
    {
      "g": "gyrB",
      "acc": "P9WG45",
      "rv": "Rv0005",
      "res": 675,
      "plddt": 89.0,
      "rank": 15,
      "score": 0.9825,
      "pocket": 0.535,
      "label": "Essential",
      "drug": "Fluoroquinolones",
      "note": "DNA gyrase. Second-line drug target, ranked 15th."
    },
    {
      "g": "dprE1",
      "acc": "P9WJF1",
      "rv": "Rv3790",
      "res": 461,
      "plddt": 94.8,
      "rank": 1244,
      "score": 0.4613,
      "pocket": 0.999,
      "label": "Essential",
      "drug": "Benzothiazinones",
      "note": "Best pocket in the proteome \u2014 and the model still ranks it 1,244th. A miss.",
      "cx": {
        "pdb": "4NCR",
        "chain": "A",
        "lig": "26J",
        "ligName": "PBTZ169",
        "note": "A benzothiazinone covalently bound beside the FAD cofactor."
      }
    },
    {
      "g": "inhA",
      "acc": "P9WGR1",
      "rv": "Rv1484",
      "res": 269,
      "plddt": 94.2,
      "rank": 1873,
      "score": 0.3445,
      "pocket": 0.971,
      "label": "Non-essential",
      "drug": "Isoniazid",
      "note": "Ranked low on purpose: losing it causes resistance, not death.",
      "cx": {
        "pdb": "1ZID",
        "chain": "A",
        "lig": "ZID",
        "ligName": "Isoniazid\u2013NAD adduct",
        "note": "Isoniazid after KatG activates it, locked onto NAD. The drug only works once the bacterium switches it on."
      }
    }
  ]
};
export default DATA;
