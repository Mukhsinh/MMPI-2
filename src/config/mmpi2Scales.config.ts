/**
 * Konfigurasi Resmi Skala Supplementary (15 Skala) & Other Scales of Validity (5 Skala) MMPI-2
 *
 * Sumber:
 * - Buku Soal MMPI-2 (567 pernyataan)
 * - Pemahaman Skala-Skala MMPI-2
 * - Workbook Skoring MMPI-2 (Sheet Jawaban & Laporan)
 *
 * Catatan Metodologis:
 * - Kode jawaban: 1 = Benar/Ya, 2 = Tidak, 3 = Netral/Kosong (skor 0 pada kalkulasi skala; tetap dicatat terpisah).
 * - Kunci Benar (1) dan Tidak (2) dipisahkan per skala (reverse scoring akurat per skala).
 * - T-score merupakan hasil konversi normatif dari tabel konversi workbook, bukan persentase.
 * - Batas kategori interpretasi psikologis (Rendah/Normal/Tinggi/Sangat Tinggi) tidak dikarang
 *   apabila tidak dicantumkan secara eksplisit dalam materi referensi.
 */

export const SUPPLEMENTARY_SCALE_CODES = [
  'A', 'R', 'Es', 'MAC-R', 'AAS', 'APS', 'MDS', 'Ho', 'O-H', 'Do', 'Re', 'Mt', 'GM', 'GF', 'Pk'
] as const;

export const OTHER_VALIDITY_SCALE_CODES = [
  'VRIN', 'TRIN', 'FB', 'Fp', 'S'
] as const;

export type SupplementaryScaleCode = typeof SUPPLEMENTARY_SCALE_CODES[number];
export type OtherValidityScaleCode = typeof OTHER_VALIDITY_SCALE_CODES[number];

/** 1 = Benar/Ya, 2 = Tidak, 3 = Netral/Kosong */
export type MMPI2AnswerCode = 1 | 2 | 3;

export interface TScoreLookupEntry {
  op: '<=' | '=' | '>=';
  raw: number;
  t: number | string;
}

export interface ItemPairRule {
  itemA: number;
  keyA: 1 | 2;
  itemB: number;
  keyB: 1 | 2;
}

export interface SingleItemScaleConfig {
  code: SupplementaryScaleCode | 'FB' | 'Fp' | 'S';
  category: 'supplementary' | 'other_validity';
  name: string;
  indonesianName: string;
  description: string;
  conceptualNote: string;
  contextRestriction?: string;
  itemCount: number;
  trueItems: number[];
  falseItems: number[];
  tTable: TScoreLookupEntry[];
  hasValidatedCutoff: boolean;
}

export interface VRINScaleConfig {
  code: 'VRIN';
  category: 'other_validity';
  name: string;
  indonesianName: string;
  description: string;
  conceptualNote: string;
  pairCount: number;
  pairs: ItemPairRule[];
  tTable: TScoreLookupEntry[];
  hasValidatedCutoff: boolean;
}

export interface TRINScaleConfig {
  code: 'TRIN';
  category: 'other_validity';
  name: string;
  indonesianName: string;
  description: string;
  conceptualNote: string;
  truePairCount: number;
  falsePairCount: number;
  baseOffset: number;
  truePairs: ItemPairRule[];
  falsePairs: ItemPairRule[];
  tTable: TScoreLookupEntry[];
  hasValidatedCutoff: boolean;
}

export const SUPPLEMENTARY_SCALES_CONFIG: Record<SupplementaryScaleCode, SingleItemScaleConfig> = {
  "A": {
    "code": "A",
    "category": "supplementary",
    "name": "Anxiety",
    "indonesianName": "Kecemasan (Anxiety)",
    "description": "Mengukur kecenderungan ketegangan, distress emosional umum, dan kecemasan.",
    "conceptualNote": "Semakin tinggi skor, semakin besar indikasi ketegangan dan kecemasan yang terukur pada skala ini.",
    "itemCount": 39,
    "trueItems": [
      31,
      38,
      56,
      65,
      82,
      127,
      135,
      215,
      233,
      243,
      251,
      273,
      277,
      289,
      301,
      309,
      310,
      311,
      325,
      328,
      338,
      339,
      341,
      347,
      390,
      391,
      394,
      400,
      408,
      411,
      415,
      421,
      428,
      442,
      448,
      451,
      464,
      469
    ],
    "falseItems": [
      388
    ],
    "tTable": [
      {
        "op": "=",
        "raw": 0,
        "t": 35
      },
      {
        "op": "=",
        "raw": 1,
        "t": 37
      },
      {
        "op": "=",
        "raw": 2,
        "t": 38
      },
      {
        "op": "=",
        "raw": 3,
        "t": 39
      },
      {
        "op": "=",
        "raw": 4,
        "t": 40
      },
      {
        "op": "=",
        "raw": 5,
        "t": 42
      },
      {
        "op": "=",
        "raw": 6,
        "t": 43
      },
      {
        "op": "=",
        "raw": 7,
        "t": 44
      },
      {
        "op": "=",
        "raw": 8,
        "t": 45
      },
      {
        "op": "=",
        "raw": 9,
        "t": 47
      },
      {
        "op": "=",
        "raw": 10,
        "t": 48
      },
      {
        "op": "=",
        "raw": 11,
        "t": 49
      },
      {
        "op": "=",
        "raw": 12,
        "t": 50
      },
      {
        "op": "=",
        "raw": 13,
        "t": 52
      },
      {
        "op": "=",
        "raw": 14,
        "t": 53
      },
      {
        "op": "=",
        "raw": 15,
        "t": 54
      },
      {
        "op": "=",
        "raw": 16,
        "t": 56
      },
      {
        "op": "=",
        "raw": 17,
        "t": 57
      },
      {
        "op": "=",
        "raw": 18,
        "t": 58
      },
      {
        "op": "=",
        "raw": 19,
        "t": 59
      },
      {
        "op": "=",
        "raw": 20,
        "t": 61
      },
      {
        "op": "=",
        "raw": 21,
        "t": 62
      },
      {
        "op": "=",
        "raw": 22,
        "t": 63
      },
      {
        "op": "=",
        "raw": 23,
        "t": 64
      },
      {
        "op": "=",
        "raw": 24,
        "t": 66
      },
      {
        "op": "=",
        "raw": 25,
        "t": 67
      },
      {
        "op": "=",
        "raw": 26,
        "t": 68
      },
      {
        "op": "=",
        "raw": 27,
        "t": 69
      },
      {
        "op": "=",
        "raw": 28,
        "t": 71
      },
      {
        "op": "=",
        "raw": 29,
        "t": 72
      },
      {
        "op": "=",
        "raw": 30,
        "t": 73
      },
      {
        "op": "=",
        "raw": 31,
        "t": 74
      },
      {
        "op": "=",
        "raw": 32,
        "t": 76
      },
      {
        "op": "=",
        "raw": 33,
        "t": 77
      },
      {
        "op": "=",
        "raw": 34,
        "t": 78
      },
      {
        "op": "=",
        "raw": 35,
        "t": 80
      },
      {
        "op": "=",
        "raw": 36,
        "t": 81
      },
      {
        "op": "=",
        "raw": 37,
        "t": 82
      },
      {
        "op": "=",
        "raw": 38,
        "t": 83
      },
      {
        "op": ">=",
        "raw": 39,
        "t": 85
      }
    ],
    "hasValidatedCutoff": false
  },
  "R": {
    "code": "R",
    "category": "supplementary",
    "name": "Repression",
    "indonesianName": "Represi (Repression)",
    "description": "Mengukur kecenderungan over-control atau pengendalian diri berlebihan serta konformitas.",
    "conceptualNote": "Berkaitan dengan kecenderungan pengendalian diri berlebihan (over-control) dan penghindaran konflik.",
    "itemCount": 37,
    "trueItems": [],
    "falseItems": [
      1,
      7,
      10,
      14,
      37,
      45,
      69,
      112,
      118,
      120,
      128,
      134,
      142,
      168,
      178,
      189,
      197,
      199,
      248,
      255,
      256,
      297,
      330,
      346,
      350,
      353,
      354,
      359,
      363,
      365,
      422,
      423,
      430,
      432,
      449,
      456,
      465
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 8,
        "t": 30
      },
      {
        "op": "=",
        "raw": 9,
        "t": 31
      },
      {
        "op": "=",
        "raw": 10,
        "t": 33
      },
      {
        "op": "=",
        "raw": 11,
        "t": 36
      },
      {
        "op": "=",
        "raw": 12,
        "t": 39
      },
      {
        "op": "=",
        "raw": 13,
        "t": 41
      },
      {
        "op": "=",
        "raw": 14,
        "t": 44
      },
      {
        "op": "=",
        "raw": 15,
        "t": 46
      },
      {
        "op": "=",
        "raw": 16,
        "t": 49
      },
      {
        "op": "=",
        "raw": 17,
        "t": 52
      },
      {
        "op": "=",
        "raw": 18,
        "t": 54
      },
      {
        "op": "=",
        "raw": 19,
        "t": 57
      },
      {
        "op": "=",
        "raw": 20,
        "t": 60
      },
      {
        "op": "=",
        "raw": 21,
        "t": 62
      },
      {
        "op": "=",
        "raw": 22,
        "t": 65
      },
      {
        "op": "=",
        "raw": 23,
        "t": 67
      },
      {
        "op": "=",
        "raw": 24,
        "t": 70
      },
      {
        "op": "=",
        "raw": 25,
        "t": 73
      },
      {
        "op": "=",
        "raw": 26,
        "t": 75
      },
      {
        "op": "=",
        "raw": 27,
        "t": 78
      },
      {
        "op": "=",
        "raw": 28,
        "t": 81
      },
      {
        "op": "=",
        "raw": 29,
        "t": 83
      },
      {
        "op": "=",
        "raw": 30,
        "t": 86
      },
      {
        "op": "=",
        "raw": 31,
        "t": 88
      },
      {
        "op": "=",
        "raw": 32,
        "t": 91
      },
      {
        "op": "=",
        "raw": 33,
        "t": 94
      },
      {
        "op": "=",
        "raw": 34,
        "t": 96
      },
      {
        "op": "=",
        "raw": 35,
        "t": 99
      },
      {
        "op": "=",
        "raw": 36,
        "t": 102
      },
      {
        "op": ">=",
        "raw": 37,
        "t": 104
      }
    ],
    "hasValidatedCutoff": false
  },
  "Es": {
    "code": "Es",
    "category": "supplementary",
    "name": "Ego Strength",
    "indonesianName": "Kekuatan Ego (Ego Strength)",
    "description": "Menggambarkan kemampuan individu menghadapi masalah, tekanan, dan stres secara adaptif.",
    "conceptualNote": "Skor yang lebih tinggi berkaitan dengan kekuatan ego dan kemampuan mengatasi problem serta stres.",
    "itemCount": 52,
    "trueItems": [
      2,
      33,
      45,
      98,
      141,
      159,
      169,
      177,
      179,
      189,
      199,
      209,
      213,
      230,
      245,
      323,
      385,
      406,
      413,
      425
    ],
    "falseItems": [
      23,
      31,
      32,
      36,
      39,
      53,
      60,
      70,
      82,
      87,
      119,
      128,
      175,
      196,
      215,
      221,
      225,
      229,
      236,
      246,
      307,
      310,
      316,
      328,
      391,
      394,
      441,
      447,
      458,
      464,
      469,
      471
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 24,
        "t": 30
      },
      {
        "op": "=",
        "raw": 25,
        "t": 31
      },
      {
        "op": "=",
        "raw": 26,
        "t": 33
      },
      {
        "op": "=",
        "raw": 27,
        "t": 35
      },
      {
        "op": "=",
        "raw": 28,
        "t": 37
      },
      {
        "op": "=",
        "raw": 29,
        "t": 39
      },
      {
        "op": "=",
        "raw": 30,
        "t": 41
      },
      {
        "op": "=",
        "raw": 31,
        "t": 43
      },
      {
        "op": "=",
        "raw": 32,
        "t": 45
      },
      {
        "op": "=",
        "raw": 33,
        "t": 47
      },
      {
        "op": "=",
        "raw": 34,
        "t": 49
      },
      {
        "op": "=",
        "raw": 35,
        "t": 51
      },
      {
        "op": "=",
        "raw": 36,
        "t": 53
      },
      {
        "op": "=",
        "raw": 37,
        "t": 55
      },
      {
        "op": "=",
        "raw": 38,
        "t": 57
      },
      {
        "op": "=",
        "raw": 39,
        "t": 59
      },
      {
        "op": "=",
        "raw": 40,
        "t": 61
      },
      {
        "op": "=",
        "raw": 41,
        "t": 64
      },
      {
        "op": "=",
        "raw": 42,
        "t": 66
      },
      {
        "op": "=",
        "raw": 43,
        "t": 68
      },
      {
        "op": "=",
        "raw": 44,
        "t": 70
      },
      {
        "op": "=",
        "raw": 45,
        "t": 72
      },
      {
        "op": "=",
        "raw": 46,
        "t": 74
      },
      {
        "op": "=",
        "raw": 47,
        "t": 76
      },
      {
        "op": "=",
        "raw": 48,
        "t": 78
      },
      {
        "op": "=",
        "raw": 49,
        "t": 80
      },
      {
        "op": "=",
        "raw": 50,
        "t": 80
      },
      {
        "op": "=",
        "raw": 51,
        "t": 84
      },
      {
        "op": ">=",
        "raw": 52,
        "t": 86
      }
    ],
    "hasValidatedCutoff": false
  },
  "MAC-R": {
    "code": "MAC-R",
    "category": "supplementary",
    "name": "MacAndrew Alcoholism Revised",
    "indonesianName": "MacAndrew Alcoholism Revised",
    "description": "Berkaitan dengan kecenderungan kepribadian yang berhubungan dengan kemungkinan penggunaan NAPZA.",
    "conceptualNote": "Menggambarkan kecenderungan yang berkaitan dengan kemungkinan penggunaan zat.",
    "contextRestriction": "Skala ini tidak boleh diperlakukan sebagai bukti tunggal bahwa seseorang menggunakan NAPZA.",
    "itemCount": 49,
    "trueItems": [
      7,
      24,
      36,
      49,
      52,
      69,
      72,
      82,
      84,
      103,
      105,
      113,
      115,
      128,
      168,
      172,
      202,
      214,
      224,
      229,
      238,
      257,
      280,
      342,
      344,
      387,
      407,
      412,
      414,
      422,
      434,
      439,
      445,
      456,
      473,
      502,
      506,
      549
    ],
    "falseItems": [
      73,
      107,
      117,
      137,
      160,
      166,
      251,
      266,
      287,
      299,
      325
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 11,
        "t": 30
      },
      {
        "op": "=",
        "raw": 12,
        "t": 31
      },
      {
        "op": "=",
        "raw": 13,
        "t": 34
      },
      {
        "op": "=",
        "raw": 14,
        "t": 37
      },
      {
        "op": "=",
        "raw": 15,
        "t": 40
      },
      {
        "op": "=",
        "raw": 16,
        "t": 42
      },
      {
        "op": "=",
        "raw": 17,
        "t": 45
      },
      {
        "op": "=",
        "raw": 18,
        "t": 48
      },
      {
        "op": "=",
        "raw": 19,
        "t": 50
      },
      {
        "op": "=",
        "raw": 20,
        "t": 53
      },
      {
        "op": "=",
        "raw": 21,
        "t": 56
      },
      {
        "op": "=",
        "raw": 22,
        "t": 59
      },
      {
        "op": "=",
        "raw": 23,
        "t": 61
      },
      {
        "op": "=",
        "raw": 24,
        "t": 64
      },
      {
        "op": "=",
        "raw": 25,
        "t": 67
      },
      {
        "op": "=",
        "raw": 26,
        "t": 69
      },
      {
        "op": "=",
        "raw": 27,
        "t": 72
      },
      {
        "op": "=",
        "raw": 28,
        "t": 75
      },
      {
        "op": "=",
        "raw": 29,
        "t": 78
      },
      {
        "op": "=",
        "raw": 30,
        "t": 80
      },
      {
        "op": "=",
        "raw": 31,
        "t": 83
      },
      {
        "op": "=",
        "raw": 32,
        "t": 86
      },
      {
        "op": "=",
        "raw": 33,
        "t": 88
      },
      {
        "op": "=",
        "raw": 34,
        "t": 91
      },
      {
        "op": "=",
        "raw": 35,
        "t": 94
      },
      {
        "op": "=",
        "raw": 36,
        "t": 96
      },
      {
        "op": "=",
        "raw": 37,
        "t": 99
      },
      {
        "op": "=",
        "raw": 38,
        "t": 102
      },
      {
        "op": "=",
        "raw": 39,
        "t": 105
      },
      {
        "op": "=",
        "raw": 40,
        "t": 107
      },
      {
        "op": "=",
        "raw": 41,
        "t": 110
      },
      {
        "op": "=",
        "raw": 42,
        "t": 113
      },
      {
        "op": "=",
        "raw": 43,
        "t": 115
      },
      {
        "op": "=",
        "raw": 44,
        "t": 118
      },
      {
        "op": ">=",
        "raw": 45,
        "t": 120
      }
    ],
    "hasValidatedCutoff": false
  },
  "AAS": {
    "code": "AAS",
    "category": "supplementary",
    "name": "Addiction Admission/Recognition",
    "indonesianName": "Pengakuan Adiksi (Addiction Admission)",
    "description": "Mengidentifikasi pengakuan atau indikasi pemakaian NAPZA secara langsung.",
    "conceptualNote": "Mengacu pada indikasi atau pengakuan pemakaian NAPZA.",
    "contextRestriction": "Harus dibaca sebagai indikator asesmen, bukan diagnosis klinis tunggal.",
    "itemCount": 13,
    "trueItems": [
      172,
      264,
      288,
      362,
      387,
      487,
      489,
      511,
      527,
      544
    ],
    "falseItems": [
      266,
      429,
      501
    ],
    "tTable": [
      {
        "op": "=",
        "raw": 0,
        "t": 39
      },
      {
        "op": "=",
        "raw": 1,
        "t": 44
      },
      {
        "op": "=",
        "raw": 2,
        "t": 50
      },
      {
        "op": "=",
        "raw": 3,
        "t": 56
      },
      {
        "op": "=",
        "raw": 4,
        "t": 61
      },
      {
        "op": "=",
        "raw": 5,
        "t": 67
      },
      {
        "op": "=",
        "raw": 6,
        "t": 73
      },
      {
        "op": "=",
        "raw": 7,
        "t": 78
      },
      {
        "op": "=",
        "raw": 8,
        "t": 84
      },
      {
        "op": "=",
        "raw": 9,
        "t": 90
      },
      {
        "op": "=",
        "raw": 10,
        "t": 95
      },
      {
        "op": "=",
        "raw": 11,
        "t": 101
      },
      {
        "op": "=",
        "raw": 12,
        "t": 107
      },
      {
        "op": ">=",
        "raw": 13,
        "t": 113
      }
    ],
    "hasValidatedCutoff": false
  },
  "APS": {
    "code": "APS",
    "category": "supplementary",
    "name": "Addiction Potential",
    "indonesianName": "Potensi Adiksi (Addiction Potential)",
    "description": "Mengukur potensi dan kecenderungan kepribadian terkait penggunaan NAPZA.",
    "conceptualNote": "Menggambarkan potensi dan kecenderungan, bukan bukti aktual pemakaian zat.",
    "contextRestriction": "Bukan merupakan bukti aktual pemakaian NAPZA; memerlukan klarifikasi klinis.",
    "itemCount": 39,
    "trueItems": [
      7,
      29,
      41,
      89,
      103,
      113,
      120,
      168,
      183,
      189,
      196,
      217,
      242,
      260,
      267,
      341,
      342,
      344,
      377,
      422,
      502,
      523,
      540
    ],
    "falseItems": [
      4,
      43,
      76,
      104,
      137,
      157,
      220,
      239,
      306,
      312,
      349,
      440,
      495,
      496,
      500,
      504
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 15,
        "t": 30
      },
      {
        "op": "=",
        "raw": 16,
        "t": 31
      },
      {
        "op": "=",
        "raw": 17,
        "t": 33
      },
      {
        "op": "=",
        "raw": 18,
        "t": 36
      },
      {
        "op": "=",
        "raw": 19,
        "t": 39
      },
      {
        "op": "=",
        "raw": 20,
        "t": 42
      },
      {
        "op": "=",
        "raw": 21,
        "t": 44
      },
      {
        "op": "=",
        "raw": 22,
        "t": 47
      },
      {
        "op": "=",
        "raw": 23,
        "t": 50
      },
      {
        "op": "=",
        "raw": 24,
        "t": 52
      },
      {
        "op": "=",
        "raw": 25,
        "t": 55
      },
      {
        "op": "=",
        "raw": 26,
        "t": 58
      },
      {
        "op": "=",
        "raw": 27,
        "t": 60
      },
      {
        "op": "=",
        "raw": 28,
        "t": 63
      },
      {
        "op": "=",
        "raw": 29,
        "t": 66
      },
      {
        "op": "=",
        "raw": 30,
        "t": 69
      },
      {
        "op": "=",
        "raw": 31,
        "t": 71
      },
      {
        "op": "=",
        "raw": 32,
        "t": 74
      },
      {
        "op": "=",
        "raw": 33,
        "t": 77
      },
      {
        "op": "=",
        "raw": 34,
        "t": 79
      },
      {
        "op": "=",
        "raw": 35,
        "t": 82
      },
      {
        "op": "=",
        "raw": 36,
        "t": 85
      },
      {
        "op": "=",
        "raw": 37,
        "t": 87
      },
      {
        "op": "=",
        "raw": 38,
        "t": 90
      },
      {
        "op": ">=",
        "raw": 39,
        "t": 93
      }
    ],
    "hasValidatedCutoff": false
  },
  "MDS": {
    "code": "MDS",
    "category": "supplementary",
    "name": "Marital Distress",
    "indonesianName": "Distress Perkawinan (Marital Distress)",
    "description": "Mengukur ketidakpuasan dalam hubungan perkawinan atau relasi akrab lainnya.",
    "conceptualNote": "Skor lebih tinggi menunjukkan lebih banyak respons yang sesuai dengan kunci ketidakpuasan relasi.",
    "itemCount": 14,
    "trueItems": [
      21,
      22,
      135,
      195,
      219,
      382,
      484,
      563
    ],
    "falseItems": [
      12,
      83,
      95,
      125,
      493,
      494
    ],
    "tTable": [
      {
        "op": "=",
        "raw": 0,
        "t": 38
      },
      {
        "op": "=",
        "raw": 1,
        "t": 42
      },
      {
        "op": "=",
        "raw": 2,
        "t": 46
      },
      {
        "op": "=",
        "raw": 3,
        "t": 50
      },
      {
        "op": "=",
        "raw": 4,
        "t": 55
      },
      {
        "op": "=",
        "raw": 5,
        "t": 59
      },
      {
        "op": "=",
        "raw": 6,
        "t": 63
      },
      {
        "op": "=",
        "raw": 7,
        "t": 68
      },
      {
        "op": "=",
        "raw": 8,
        "t": 72
      },
      {
        "op": "=",
        "raw": 9,
        "t": 76
      },
      {
        "op": "=",
        "raw": 10,
        "t": 80
      },
      {
        "op": "=",
        "raw": 11,
        "t": 85
      },
      {
        "op": "=",
        "raw": 12,
        "t": 89
      },
      {
        "op": "=",
        "raw": 13,
        "t": 93
      },
      {
        "op": ">=",
        "raw": 14,
        "t": 98
      }
    ],
    "hasValidatedCutoff": false
  },
  "Ho": {
    "code": "Ho",
    "category": "supplementary",
    "name": "Hostility",
    "indonesianName": "Permusuhan (Hostility)",
    "description": "Mengukur kecenderungan sinis, curiga, marah, dan sikap memusuhi terhadap orang lain.",
    "conceptualNote": "Mencerminkan kecenderungan sinisme, kecurigaan, dan kemarahan interpersonal.",
    "itemCount": 50,
    "trueItems": [
      19,
      27,
      46,
      50,
      58,
      76,
      81,
      99,
      104,
      110,
      124,
      136,
      145,
      171,
      205,
      225,
      227,
      241,
      248,
      251,
      254,
      259,
      265,
      286,
      306,
      315,
      338,
      346,
      347,
      352,
      357,
      358,
      386,
      393,
      398,
      406,
      414,
      419,
      423,
      425,
      436,
      443,
      445,
      452,
      457,
      466,
      470
    ],
    "falseItems": [
      217,
      230,
      372
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 1,
        "t": 30
      },
      {
        "op": "=",
        "raw": 2,
        "t": 31
      },
      {
        "op": "=",
        "raw": 3,
        "t": 32
      },
      {
        "op": "=",
        "raw": 4,
        "t": 34
      },
      {
        "op": "=",
        "raw": 5,
        "t": 35
      },
      {
        "op": "=",
        "raw": 6,
        "t": 36
      },
      {
        "op": "=",
        "raw": 7,
        "t": 37
      },
      {
        "op": "=",
        "raw": 8,
        "t": 39
      },
      {
        "op": "=",
        "raw": 9,
        "t": 40
      },
      {
        "op": "=",
        "raw": 10,
        "t": 41
      },
      {
        "op": "=",
        "raw": 11,
        "t": 42
      },
      {
        "op": "=",
        "raw": 12,
        "t": 44
      },
      {
        "op": "=",
        "raw": 13,
        "t": 45
      },
      {
        "op": "=",
        "raw": 14,
        "t": 46
      },
      {
        "op": "=",
        "raw": 15,
        "t": 47
      },
      {
        "op": "=",
        "raw": 16,
        "t": 49
      },
      {
        "op": "=",
        "raw": 17,
        "t": 50
      },
      {
        "op": "=",
        "raw": 18,
        "t": 51
      },
      {
        "op": "=",
        "raw": 19,
        "t": 52
      },
      {
        "op": "=",
        "raw": 20,
        "t": 54
      },
      {
        "op": "=",
        "raw": 21,
        "t": 55
      },
      {
        "op": "=",
        "raw": 22,
        "t": 56
      },
      {
        "op": "=",
        "raw": 23,
        "t": 58
      },
      {
        "op": "=",
        "raw": 24,
        "t": 59
      },
      {
        "op": "=",
        "raw": 25,
        "t": 60
      },
      {
        "op": "=",
        "raw": 26,
        "t": 61
      },
      {
        "op": "=",
        "raw": 27,
        "t": 63
      },
      {
        "op": "=",
        "raw": 28,
        "t": 64
      },
      {
        "op": "=",
        "raw": 29,
        "t": 65
      },
      {
        "op": "=",
        "raw": 30,
        "t": 66
      },
      {
        "op": "=",
        "raw": 31,
        "t": 68
      },
      {
        "op": "=",
        "raw": 32,
        "t": 69
      },
      {
        "op": "=",
        "raw": 33,
        "t": 70
      },
      {
        "op": "=",
        "raw": 34,
        "t": 71
      },
      {
        "op": "=",
        "raw": 35,
        "t": 73
      },
      {
        "op": "=",
        "raw": 36,
        "t": 74
      },
      {
        "op": "=",
        "raw": 37,
        "t": 75
      },
      {
        "op": "=",
        "raw": 38,
        "t": 76
      },
      {
        "op": "=",
        "raw": 39,
        "t": 78
      },
      {
        "op": "=",
        "raw": 40,
        "t": 79
      },
      {
        "op": "=",
        "raw": 41,
        "t": 80
      },
      {
        "op": "=",
        "raw": 42,
        "t": 82
      },
      {
        "op": "=",
        "raw": 43,
        "t": 83
      },
      {
        "op": "=",
        "raw": 44,
        "t": 84
      },
      {
        "op": "=",
        "raw": 45,
        "t": 85
      },
      {
        "op": "=",
        "raw": 46,
        "t": 87
      },
      {
        "op": "=",
        "raw": 47,
        "t": 88
      },
      {
        "op": "=",
        "raw": 48,
        "t": 89
      },
      {
        "op": "=",
        "raw": 49,
        "t": 90
      },
      {
        "op": ">=",
        "raw": 50,
        "t": 92
      }
    ],
    "hasValidatedCutoff": false
  },
  "O-H": {
    "code": "O-H",
    "category": "supplementary",
    "name": "Overcontrolled Hostility",
    "indonesianName": "Permusuhan Terkendali Berlebihan (Overcontrolled Hostility)",
    "description": "Mengukur pengendalian berlebihan terhadap agresivitas atau kemarahan.",
    "conceptualNote": "Berkaitan dengan kecenderungan menekan atau mengendalikan dorongan agresif secara berlebihan.",
    "itemCount": 28,
    "trueItems": [
      67,
      79,
      207,
      286,
      305,
      398,
      471
    ],
    "falseItems": [
      1,
      15,
      29,
      69,
      77,
      89,
      98,
      116,
      117,
      129,
      153,
      169,
      171,
      293,
      344,
      390,
      400,
      420,
      433,
      440,
      460
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 8,
        "t": 30
      },
      {
        "op": "=",
        "raw": 9,
        "t": 33
      },
      {
        "op": "=",
        "raw": 10,
        "t": 37
      },
      {
        "op": "=",
        "raw": 11,
        "t": 41
      },
      {
        "op": "=",
        "raw": 12,
        "t": 44
      },
      {
        "op": "=",
        "raw": 13,
        "t": 48
      },
      {
        "op": "=",
        "raw": 14,
        "t": 52
      },
      {
        "op": "=",
        "raw": 15,
        "t": 55
      },
      {
        "op": "=",
        "raw": 16,
        "t": 59
      },
      {
        "op": "=",
        "raw": 17,
        "t": 63
      },
      {
        "op": "=",
        "raw": 18,
        "t": 66
      },
      {
        "op": "=",
        "raw": 19,
        "t": 70
      },
      {
        "op": "=",
        "raw": 20,
        "t": 74
      },
      {
        "op": "=",
        "raw": 21,
        "t": 77
      },
      {
        "op": "=",
        "raw": 22,
        "t": 81
      },
      {
        "op": "=",
        "raw": 23,
        "t": 85
      },
      {
        "op": "=",
        "raw": 24,
        "t": 88
      },
      {
        "op": "=",
        "raw": 25,
        "t": 92
      },
      {
        "op": "=",
        "raw": 26,
        "t": 96
      },
      {
        "op": "=",
        "raw": 27,
        "t": 99
      },
      {
        "op": ">=",
        "raw": 28,
        "t": 103
      }
    ],
    "hasValidatedCutoff": false
  },
  "Do": {
    "code": "Do",
    "category": "supplementary",
    "name": "Dominance",
    "indonesianName": "Dominansi (Dominance)",
    "description": "Menggambarkan dominansi interpersonal, inisiatif, dan kewibawaan dalam relasi sosial.",
    "conceptualNote": "Mencerminkan kecenderungan kewibawaan, ketegasan, dan kenyamanan mengambil peran dominan.",
    "itemCount": 25,
    "trueItems": [
      55,
      207,
      232,
      245,
      386,
      416
    ],
    "falseItems": [
      31,
      52,
      70,
      73,
      82,
      172,
      201,
      202,
      220,
      227,
      243,
      244,
      275,
      309,
      325,
      399,
      412,
      470,
      473
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 10,
        "t": 30
      },
      {
        "op": "=",
        "raw": 11,
        "t": 32
      },
      {
        "op": "=",
        "raw": 12,
        "t": 35
      },
      {
        "op": "=",
        "raw": 13,
        "t": 39
      },
      {
        "op": "=",
        "raw": 14,
        "t": 42
      },
      {
        "op": "=",
        "raw": 15,
        "t": 46
      },
      {
        "op": "=",
        "raw": 16,
        "t": 49
      },
      {
        "op": "=",
        "raw": 17,
        "t": 53
      },
      {
        "op": "=",
        "raw": 18,
        "t": 56
      },
      {
        "op": "=",
        "raw": 19,
        "t": 59
      },
      {
        "op": "=",
        "raw": 20,
        "t": 63
      },
      {
        "op": "=",
        "raw": 21,
        "t": 66
      },
      {
        "op": "=",
        "raw": 22,
        "t": 70
      },
      {
        "op": "=",
        "raw": 23,
        "t": 73
      },
      {
        "op": "=",
        "raw": 24,
        "t": 77
      },
      {
        "op": ">=",
        "raw": 25,
        "t": 80
      }
    ],
    "hasValidatedCutoff": false
  },
  "Re": {
    "code": "Re",
    "category": "supplementary",
    "name": "Social Responsibility",
    "indonesianName": "Tanggung Jawab Sosial (Social Responsibility)",
    "description": "Menggambarkan tanggung jawab sosial, integritas, dan kemampuan memimpin.",
    "conceptualNote": "Berkaitan dengan kesediaan menerima konsekuensi perilaku serta rasa tanggung jawab sosial.",
    "itemCount": 30,
    "trueItems": [
      100,
      160,
      199,
      266,
      440,
      467
    ],
    "falseItems": [
      7,
      27,
      29,
      32,
      84,
      103,
      105,
      145,
      164,
      169,
      201,
      202,
      235,
      275,
      358,
      412,
      417,
      418,
      430,
      431,
      432,
      456,
      468,
      470
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 14,
        "t": 30
      },
      {
        "op": "=",
        "raw": 15,
        "t": 32
      },
      {
        "op": "=",
        "raw": 16,
        "t": 35
      },
      {
        "op": "=",
        "raw": 17,
        "t": 38
      },
      {
        "op": "=",
        "raw": 18,
        "t": 41
      },
      {
        "op": "=",
        "raw": 19,
        "t": 44
      },
      {
        "op": "=",
        "raw": 20,
        "t": 47
      },
      {
        "op": "=",
        "raw": 21,
        "t": 50
      },
      {
        "op": "=",
        "raw": 22,
        "t": 53
      },
      {
        "op": "=",
        "raw": 23,
        "t": 56
      },
      {
        "op": "=",
        "raw": 24,
        "t": 59
      },
      {
        "op": "=",
        "raw": 25,
        "t": 62
      },
      {
        "op": "=",
        "raw": 26,
        "t": 65
      },
      {
        "op": "=",
        "raw": 27,
        "t": 68
      },
      {
        "op": "=",
        "raw": 28,
        "t": 71
      },
      {
        "op": "=",
        "raw": 29,
        "t": 74
      },
      {
        "op": ">=",
        "raw": 30,
        "t": 77
      }
    ],
    "hasValidatedCutoff": false
  },
  "Mt": {
    "code": "Mt",
    "category": "supplementary",
    "name": "College Maladjustment",
    "indonesianName": "Ketidakmampuan Adaptasi Mahasiswa (College Maladjustment)",
    "description": "Mengukur ketidakmampuan beradaptasi dan distress emosional dalam konteks kehidupan mahasiswa.",
    "conceptualNote": "Dirancang khusus untuk mendeteksi kesulitan penyesuaian diri pada populasi mahasiswa.",
    "contextRestriction": "Penggunaan skala ini dibatasi secara khusus untuk populasi mahasiswa.",
    "itemCount": 41,
    "trueItems": [
      15,
      16,
      28,
      31,
      38,
      71,
      73,
      81,
      82,
      110,
      130,
      215,
      218,
      233,
      269,
      273,
      299,
      302,
      325,
      331,
      339,
      357,
      408,
      411,
      449,
      464,
      469,
      472
    ],
    "falseItems": [
      2,
      3,
      9,
      10,
      20,
      43,
      95,
      131,
      140,
      148,
      152,
      223,
      405
    ],
    "tTable": [
      {
        "op": "=",
        "raw": 0,
        "t": 32
      },
      {
        "op": "=",
        "raw": 1,
        "t": 34
      },
      {
        "op": "=",
        "raw": 2,
        "t": 35
      },
      {
        "op": "=",
        "raw": 3,
        "t": 37
      },
      {
        "op": "=",
        "raw": 4,
        "t": 38
      },
      {
        "op": "=",
        "raw": 5,
        "t": 40
      },
      {
        "op": "=",
        "raw": 6,
        "t": 41
      },
      {
        "op": "=",
        "raw": 7,
        "t": 42
      },
      {
        "op": "=",
        "raw": 8,
        "t": 44
      },
      {
        "op": "=",
        "raw": 9,
        "t": 45
      },
      {
        "op": "=",
        "raw": 10,
        "t": 47
      },
      {
        "op": "=",
        "raw": 11,
        "t": 48
      },
      {
        "op": "=",
        "raw": 12,
        "t": 50
      },
      {
        "op": "=",
        "raw": 13,
        "t": 51
      },
      {
        "op": "=",
        "raw": 14,
        "t": 52
      },
      {
        "op": "=",
        "raw": 15,
        "t": 54
      },
      {
        "op": "=",
        "raw": 16,
        "t": 55
      },
      {
        "op": "=",
        "raw": 17,
        "t": 57
      },
      {
        "op": "=",
        "raw": 18,
        "t": 58
      },
      {
        "op": "=",
        "raw": 19,
        "t": 60
      },
      {
        "op": "=",
        "raw": 20,
        "t": 61
      },
      {
        "op": "=",
        "raw": 21,
        "t": 62
      },
      {
        "op": "=",
        "raw": 22,
        "t": 64
      },
      {
        "op": "=",
        "raw": 23,
        "t": 65
      },
      {
        "op": "=",
        "raw": 24,
        "t": 67
      },
      {
        "op": "=",
        "raw": 25,
        "t": 68
      },
      {
        "op": "=",
        "raw": 26,
        "t": 70
      },
      {
        "op": "=",
        "raw": 27,
        "t": 71
      },
      {
        "op": "=",
        "raw": 28,
        "t": 72
      },
      {
        "op": "=",
        "raw": 29,
        "t": 74
      },
      {
        "op": "=",
        "raw": 30,
        "t": 75
      },
      {
        "op": "=",
        "raw": 31,
        "t": 77
      },
      {
        "op": "=",
        "raw": 32,
        "t": 78
      },
      {
        "op": "=",
        "raw": 33,
        "t": 80
      },
      {
        "op": "=",
        "raw": 34,
        "t": 81
      },
      {
        "op": "=",
        "raw": 35,
        "t": 82
      },
      {
        "op": "=",
        "raw": 36,
        "t": 84
      },
      {
        "op": "=",
        "raw": 37,
        "t": 85
      },
      {
        "op": "=",
        "raw": 38,
        "t": 87
      },
      {
        "op": "=",
        "raw": 39,
        "t": 88
      },
      {
        "op": "=",
        "raw": 40,
        "t": 90
      },
      {
        "op": ">=",
        "raw": 41,
        "t": 91
      }
    ],
    "hasValidatedCutoff": false
  },
  "GM": {
    "code": "GM",
    "category": "supplementary",
    "name": "Gender Role Masculine",
    "indonesianName": "Peran Gender Maskulin (GM)",
    "description": "Menggambarkan stereotip minat dan aktivitas kaum pria serta kepercayaan diri.",
    "conceptualNote": "Mencerminkan kesesuaian respons dengan stereotip minat maskulin dan rasa percaya diri.",
    "itemCount": 47,
    "trueItems": [
      8,
      20,
      143,
      152,
      159,
      163,
      176,
      199,
      214,
      237,
      321,
      350,
      385,
      388,
      401,
      440,
      462,
      467,
      474
    ],
    "falseItems": [
      4,
      23,
      44,
      64,
      70,
      73,
      74,
      80,
      100,
      137,
      146,
      187,
      289,
      331,
      351,
      364,
      392,
      395,
      435,
      438,
      441,
      469,
      471,
      498,
      509,
      519,
      532,
      536
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 16,
        "t": 30
      },
      {
        "op": "=",
        "raw": 17,
        "t": 32
      },
      {
        "op": "=",
        "raw": 18,
        "t": 33
      },
      {
        "op": "=",
        "raw": 19,
        "t": 35
      },
      {
        "op": "=",
        "raw": 20,
        "t": 36
      },
      {
        "op": "=",
        "raw": 21,
        "t": 38
      },
      {
        "op": "=",
        "raw": 22,
        "t": 40
      },
      {
        "op": "=",
        "raw": 23,
        "t": 41
      },
      {
        "op": "=",
        "raw": 24,
        "t": 43
      },
      {
        "op": "=",
        "raw": 25,
        "t": 44
      },
      {
        "op": "=",
        "raw": 26,
        "t": 46
      },
      {
        "op": "=",
        "raw": 27,
        "t": 47
      },
      {
        "op": "=",
        "raw": 28,
        "t": 49
      },
      {
        "op": "=",
        "raw": 29,
        "t": 50
      },
      {
        "op": "=",
        "raw": 30,
        "t": 52
      },
      {
        "op": "=",
        "raw": 31,
        "t": 53
      },
      {
        "op": "=",
        "raw": 32,
        "t": 55
      },
      {
        "op": "=",
        "raw": 33,
        "t": 56
      },
      {
        "op": "=",
        "raw": 34,
        "t": 58
      },
      {
        "op": "=",
        "raw": 35,
        "t": 59
      },
      {
        "op": "=",
        "raw": 36,
        "t": 61
      },
      {
        "op": "=",
        "raw": 37,
        "t": 63
      },
      {
        "op": "=",
        "raw": 38,
        "t": 64
      },
      {
        "op": "=",
        "raw": 39,
        "t": 66
      },
      {
        "op": "=",
        "raw": 40,
        "t": 67
      },
      {
        "op": "=",
        "raw": 41,
        "t": 69
      },
      {
        "op": "=",
        "raw": 42,
        "t": 70
      },
      {
        "op": "=",
        "raw": 43,
        "t": 72
      },
      {
        "op": "=",
        "raw": 44,
        "t": 73
      },
      {
        "op": "=",
        "raw": 45,
        "t": 75
      },
      {
        "op": "=",
        "raw": 46,
        "t": 76
      },
      {
        "op": ">=",
        "raw": 47,
        "t": 78
      }
    ],
    "hasValidatedCutoff": false
  },
  "GF": {
    "code": "GF",
    "category": "supplementary",
    "name": "Gender Role Feminine",
    "indonesianName": "Peran Gender Feminin (GF)",
    "description": "Menggambarkan stereotip minat dan aktivitas kaum wanita serta hipersensitivitas.",
    "conceptualNote": "Mencerminkan kesesuaian respons dengan stereotip minat feminin dan kepekaan emosional.",
    "itemCount": 45,
    "trueItems": [
      62,
      67,
      119,
      121,
      128,
      203,
      263,
      266,
      353,
      384,
      426,
      449,
      456,
      473,
      552
    ],
    "falseItems": [
      1,
      27,
      63,
      68,
      79,
      84,
      105,
      123,
      133,
      155,
      197,
      201,
      220,
      231,
      238,
      239,
      250,
      257,
      264,
      272,
      287,
      406,
      417,
      465,
      477,
      487,
      510,
      511,
      537,
      548
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 30,
        "t": 30
      },
      {
        "op": "=",
        "raw": 31,
        "t": 33
      },
      {
        "op": "=",
        "raw": 32,
        "t": 35
      },
      {
        "op": "=",
        "raw": 33,
        "t": 38
      },
      {
        "op": "=",
        "raw": 34,
        "t": 40
      },
      {
        "op": "=",
        "raw": 35,
        "t": 43
      },
      {
        "op": "=",
        "raw": 36,
        "t": 46
      },
      {
        "op": "=",
        "raw": 37,
        "t": 48
      },
      {
        "op": "=",
        "raw": 38,
        "t": 51
      },
      {
        "op": "=",
        "raw": 39,
        "t": 53
      },
      {
        "op": "=",
        "raw": 40,
        "t": 56
      },
      {
        "op": "=",
        "raw": 41,
        "t": 59
      },
      {
        "op": "=",
        "raw": 42,
        "t": 61
      },
      {
        "op": "=",
        "raw": 43,
        "t": 64
      },
      {
        "op": "=",
        "raw": 44,
        "t": 66
      },
      {
        "op": "=",
        "raw": 45,
        "t": 69
      },
      {
        "op": ">=",
        "raw": 46,
        "t": 71
      }
    ],
    "hasValidatedCutoff": false
  },
  "Pk": {
    "code": "Pk",
    "category": "supplementary",
    "name": "Post Traumatic Stress",
    "indonesianName": "Stres Pascatrauma (Post Traumatic Stress)",
    "description": "Menggambarkan gangguan emosional berat dalam konteks pascabencana atau pengalaman traumatis.",
    "conceptualNote": "Mengidentifikasi distress emosional berat yang terkait dengan respons pascatrauma.",
    "contextRestriction": "Penggunaan skala ini dibatasi untuk individu yang mengalami peristiwa traumatis berat (seperti perang atau bencana besar).",
    "itemCount": 46,
    "trueItems": [
      16,
      17,
      22,
      23,
      30,
      31,
      32,
      37,
      39,
      48,
      52,
      56,
      59,
      65,
      82,
      85,
      92,
      94,
      101,
      135,
      150,
      168,
      170,
      196,
      221,
      274,
      277,
      302,
      303,
      305,
      316,
      319,
      327,
      328,
      339,
      347,
      349,
      367
    ],
    "falseItems": [
      2,
      3,
      9,
      49,
      75,
      95,
      125,
      140
    ],
    "tTable": [
      {
        "op": "=",
        "raw": 0,
        "t": 37
      },
      {
        "op": "=",
        "raw": 1,
        "t": 39
      },
      {
        "op": "=",
        "raw": 2,
        "t": 40
      },
      {
        "op": "=",
        "raw": 3,
        "t": 42
      },
      {
        "op": "=",
        "raw": 4,
        "t": 43
      },
      {
        "op": "=",
        "raw": 5,
        "t": 45
      },
      {
        "op": "=",
        "raw": 6,
        "t": 46
      },
      {
        "op": "=",
        "raw": 7,
        "t": 48
      },
      {
        "op": "=",
        "raw": 8,
        "t": 49
      },
      {
        "op": "=",
        "raw": 9,
        "t": 51
      },
      {
        "op": "=",
        "raw": 10,
        "t": 52
      },
      {
        "op": "=",
        "raw": 11,
        "t": 54
      },
      {
        "op": "=",
        "raw": 12,
        "t": 55
      },
      {
        "op": "=",
        "raw": 13,
        "t": 57
      },
      {
        "op": "=",
        "raw": 14,
        "t": 58
      },
      {
        "op": "=",
        "raw": 15,
        "t": 60
      },
      {
        "op": "=",
        "raw": 16,
        "t": 61
      },
      {
        "op": "=",
        "raw": 17,
        "t": 63
      },
      {
        "op": "=",
        "raw": 18,
        "t": 64
      },
      {
        "op": "=",
        "raw": 19,
        "t": 66
      },
      {
        "op": "=",
        "raw": 20,
        "t": 67
      },
      {
        "op": "=",
        "raw": 21,
        "t": 69
      },
      {
        "op": "=",
        "raw": 22,
        "t": 71
      },
      {
        "op": "=",
        "raw": 23,
        "t": 72
      },
      {
        "op": "=",
        "raw": 24,
        "t": 74
      },
      {
        "op": "=",
        "raw": 25,
        "t": 75
      },
      {
        "op": "=",
        "raw": 26,
        "t": 77
      },
      {
        "op": "=",
        "raw": 27,
        "t": 78
      },
      {
        "op": "=",
        "raw": 28,
        "t": 80
      },
      {
        "op": "=",
        "raw": 29,
        "t": 81
      },
      {
        "op": "=",
        "raw": 30,
        "t": 83
      },
      {
        "op": "=",
        "raw": 31,
        "t": 84
      },
      {
        "op": "=",
        "raw": 32,
        "t": 86
      },
      {
        "op": "=",
        "raw": 33,
        "t": 87
      },
      {
        "op": "=",
        "raw": 34,
        "t": 89
      },
      {
        "op": "=",
        "raw": 35,
        "t": 90
      },
      {
        "op": "=",
        "raw": 36,
        "t": 92
      },
      {
        "op": "=",
        "raw": 37,
        "t": 93
      },
      {
        "op": "=",
        "raw": 38,
        "t": 95
      },
      {
        "op": "=",
        "raw": 39,
        "t": 96
      },
      {
        "op": "=",
        "raw": 40,
        "t": 98
      },
      {
        "op": "=",
        "raw": 41,
        "t": 99
      },
      {
        "op": "=",
        "raw": 42,
        "t": 101
      },
      {
        "op": "=",
        "raw": 43,
        "t": 103
      },
      {
        "op": "=",
        "raw": 44,
        "t": 104
      },
      {
        "op": "=",
        "raw": 45,
        "t": 106
      },
      {
        "op": ">=",
        "raw": 46,
        "t": 107
      }
    ],
    "hasValidatedCutoff": false
  }
};

export const VRIN_SCALE_CONFIG: VRINScaleConfig = {
  "code": "VRIN",
  "category": "other_validity",
  "name": "Variable Response Inconsistency",
  "indonesianName": "Inkonsistensi Respons Variabel (VRIN)",
  "description": "Mengidentifikasi ketidakkonsistenan pola jawaban melalui 67 pasangan pernyataan yang semakna atau berlawanan.",
  "conceptualNote": "Semakin tinggi skor VRIN, semakin kuat indikasi ketidakkonsistenan respons yang perlu diperiksa. Tidak otomatis membuktikan ketidakjujuran disengaja.",
  "pairCount": 67,
  "pairs": [
    {
      "itemA": 3,
      "keyA": 1,
      "itemB": 39,
      "keyB": 1
    },
    {
      "itemA": 6,
      "keyA": 1,
      "itemB": 90,
      "keyB": 2
    },
    {
      "itemA": 6,
      "keyA": 2,
      "itemB": 90,
      "keyB": 1
    },
    {
      "itemA": 28,
      "keyA": 1,
      "itemB": 59,
      "keyB": 2
    },
    {
      "itemA": 31,
      "keyA": 1,
      "itemB": 298,
      "keyB": 2
    },
    {
      "itemA": 32,
      "keyA": 2,
      "itemB": 316,
      "keyB": 1
    },
    {
      "itemA": 40,
      "keyA": 1,
      "itemB": 176,
      "keyB": 1
    },
    {
      "itemA": 46,
      "keyA": 1,
      "itemB": 265,
      "keyB": 2
    },
    {
      "itemA": 48,
      "keyA": 1,
      "itemB": 184,
      "keyB": 1
    },
    {
      "itemA": 49,
      "keyA": 1,
      "itemB": 280,
      "keyB": 1
    },
    {
      "itemA": 73,
      "keyA": 1,
      "itemB": 377,
      "keyB": 2
    },
    {
      "itemA": 9,
      "keyA": 2,
      "itemB": 56,
      "keyB": 2
    },
    {
      "itemA": 81,
      "keyA": 1,
      "itemB": 284,
      "keyB": 2
    },
    {
      "itemA": 81,
      "keyA": 2,
      "itemB": 284,
      "keyB": 1
    },
    {
      "itemA": 83,
      "keyA": 1,
      "itemB": 288,
      "keyB": 1
    },
    {
      "itemA": 84,
      "keyA": 1,
      "itemB": 105,
      "keyB": 2
    },
    {
      "itemA": 86,
      "keyA": 1,
      "itemB": 359,
      "keyB": 2
    },
    {
      "itemA": 95,
      "keyA": 2,
      "itemB": 388,
      "keyB": 1
    },
    {
      "itemA": 99,
      "keyA": 2,
      "itemB": 138,
      "keyB": 1
    },
    {
      "itemA": 103,
      "keyA": 1,
      "itemB": 344,
      "keyB": 2
    },
    {
      "itemA": 110,
      "keyA": 1,
      "itemB": 374,
      "keyB": 2
    },
    {
      "itemA": 110,
      "keyA": 2,
      "itemB": 374,
      "keyB": 1
    },
    {
      "itemA": 116,
      "keyA": 1,
      "itemB": 430,
      "keyB": 2
    },
    {
      "itemA": 125,
      "keyA": 1,
      "itemB": 195,
      "keyB": 1
    },
    {
      "itemA": 125,
      "keyA": 2,
      "itemB": 195,
      "keyB": 2
    },
    {
      "itemA": 135,
      "keyA": 2,
      "itemB": 482,
      "keyB": 1
    },
    {
      "itemA": 136,
      "keyA": 1,
      "itemB": 507,
      "keyB": 2
    },
    {
      "itemA": 136,
      "keyA": 2,
      "itemB": 507,
      "keyB": 1
    },
    {
      "itemA": 152,
      "keyA": 2,
      "itemB": 464,
      "keyB": 2
    },
    {
      "itemA": 161,
      "keyA": 1,
      "itemB": 185,
      "keyB": 2
    },
    {
      "itemA": 161,
      "keyA": 2,
      "itemB": 185,
      "keyB": 1
    },
    {
      "itemA": 165,
      "keyA": 2,
      "itemB": 565,
      "keyB": 2
    },
    {
      "itemA": 166,
      "keyA": 1,
      "itemB": 268,
      "keyB": 2
    },
    {
      "itemA": 166,
      "keyA": 2,
      "itemB": 268,
      "keyB": 1
    },
    {
      "itemA": 167,
      "keyA": 1,
      "itemB": 243,
      "keyB": 2
    },
    {
      "itemA": 167,
      "keyA": 2,
      "itemB": 243,
      "keyB": 1
    },
    {
      "itemA": 196,
      "keyA": 2,
      "itemB": 415,
      "keyB": 1
    },
    {
      "itemA": 199,
      "keyA": 1,
      "itemB": 467,
      "keyB": 2
    },
    {
      "itemA": 199,
      "keyA": 2,
      "itemB": 467,
      "keyB": 1
    },
    {
      "itemA": 226,
      "keyA": 1,
      "itemB": 267,
      "keyB": 2
    },
    {
      "itemA": 259,
      "keyA": 2,
      "itemB": 333,
      "keyB": 1
    },
    {
      "itemA": 262,
      "keyA": 2,
      "itemB": 275,
      "keyB": 2
    },
    {
      "itemA": 290,
      "keyA": 1,
      "itemB": 556,
      "keyB": 2
    },
    {
      "itemA": 290,
      "keyA": 2,
      "itemB": 556,
      "keyB": 1
    },
    {
      "itemA": 339,
      "keyA": 2,
      "itemB": 394,
      "keyB": 1
    },
    {
      "itemA": 349,
      "keyA": 1,
      "itemB": 515,
      "keyB": 2
    },
    {
      "itemA": 349,
      "keyA": 2,
      "itemB": 515,
      "keyB": 1
    },
    {
      "itemA": 350,
      "keyA": 2,
      "itemB": 521,
      "keyB": 1
    },
    {
      "itemA": 353,
      "keyA": 1,
      "itemB": 370,
      "keyB": 2
    },
    {
      "itemA": 353,
      "keyA": 2,
      "itemB": 370,
      "keyB": 1
    },
    {
      "itemA": 364,
      "keyA": 2,
      "itemB": 554,
      "keyB": 1
    },
    {
      "itemA": 369,
      "keyA": 2,
      "itemB": 421,
      "keyB": 1
    },
    {
      "itemA": 372,
      "keyA": 1,
      "itemB": 405,
      "keyB": 2
    },
    {
      "itemA": 372,
      "keyA": 2,
      "itemB": 405,
      "keyB": 1
    },
    {
      "itemA": 380,
      "keyA": 1,
      "itemB": 562,
      "keyB": 2
    },
    {
      "itemA": 395,
      "keyA": 1,
      "itemB": 435,
      "keyB": 2
    },
    {
      "itemA": 395,
      "keyA": 2,
      "itemB": 435,
      "keyB": 1
    },
    {
      "itemA": 396,
      "keyA": 1,
      "itemB": 403,
      "keyB": 2
    },
    {
      "itemA": 396,
      "keyA": 2,
      "itemB": 403,
      "keyB": 1
    },
    {
      "itemA": 411,
      "keyA": 1,
      "itemB": 485,
      "keyB": 2
    },
    {
      "itemA": 411,
      "keyA": 2,
      "itemB": 485,
      "keyB": 1
    },
    {
      "itemA": 472,
      "keyA": 1,
      "itemB": 533,
      "keyB": 2
    },
    {
      "itemA": 472,
      "keyA": 2,
      "itemB": 533,
      "keyB": 1
    },
    {
      "itemA": 491,
      "keyA": 1,
      "itemB": 509,
      "keyB": 2
    },
    {
      "itemA": 506,
      "keyA": 1,
      "itemB": 520,
      "keyB": 2
    },
    {
      "itemA": 506,
      "keyA": 2,
      "itemB": 520,
      "keyB": 1
    },
    {
      "itemA": 513,
      "keyA": 1,
      "itemB": 542,
      "keyB": 2
    }
  ],
  "tTable": [
    {
      "op": "=",
      "raw": 0,
      "t": 30
    },
    {
      "op": "=",
      "raw": 1,
      "t": 34
    },
    {
      "op": "=",
      "raw": 2,
      "t": 38
    },
    {
      "op": "=",
      "raw": 3,
      "t": 42
    },
    {
      "op": "=",
      "raw": 4,
      "t": 46
    },
    {
      "op": "=",
      "raw": 5,
      "t": 50
    },
    {
      "op": "=",
      "raw": 6,
      "t": 54
    },
    {
      "op": "=",
      "raw": 7,
      "t": 58
    },
    {
      "op": "=",
      "raw": 8,
      "t": 62
    },
    {
      "op": "=",
      "raw": 9,
      "t": 66
    },
    {
      "op": "=",
      "raw": 10,
      "t": 70
    },
    {
      "op": "=",
      "raw": 11,
      "t": 74
    },
    {
      "op": "=",
      "raw": 12,
      "t": 78
    },
    {
      "op": "=",
      "raw": 13,
      "t": 82
    },
    {
      "op": "=",
      "raw": 14,
      "t": 86
    },
    {
      "op": "=",
      "raw": 15,
      "t": 90
    },
    {
      "op": "=",
      "raw": 16,
      "t": 94
    },
    {
      "op": "=",
      "raw": 17,
      "t": 98
    },
    {
      "op": "=",
      "raw": 18,
      "t": 102
    },
    {
      "op": "=",
      "raw": 19,
      "t": 106
    },
    {
      "op": "=",
      "raw": 20,
      "t": 110
    },
    {
      "op": "=",
      "raw": 21,
      "t": 114
    },
    {
      "op": "=",
      "raw": 22,
      "t": 118
    },
    {
      "op": "=",
      "raw": 23,
      "t": 120
    },
    {
      "op": ">=",
      "raw": 24,
      "t": 120
    }
  ],
  "hasValidatedCutoff": false
};

export const TRIN_SCALE_CONFIG: TRINScaleConfig = {
  "code": "TRIN",
  "category": "other_validity",
  "name": "True Response Inconsistency",
  "indonesianName": "Inkonsistensi Respons Benar/Tidak (TRIN)",
  "description": "Mengidentifikasi kecenderungan menjawab Benar (V/T) atau Tidak (F) secara tidak konsisten melalui 14 pasangan True dan 9 pasangan False.",
  "conceptualNote": "Rumus: (N_True - N_False) + 9. Penanda arah V/T (True) atau F (False) wajib dipertahankan saat menyajikan laporan.",
  "truePairCount": 14,
  "falsePairCount": 9,
  "baseOffset": 9,
  "truePairs": [
    {
      "itemA": 3,
      "keyA": 1,
      "itemB": 39,
      "keyB": 1
    },
    {
      "itemA": 12,
      "keyA": 1,
      "itemB": 166,
      "keyB": 1
    },
    {
      "itemA": 40,
      "keyA": 1,
      "itemB": 176,
      "keyB": 1
    },
    {
      "itemA": 48,
      "keyA": 1,
      "itemB": 184,
      "keyB": 1
    },
    {
      "itemA": 63,
      "keyA": 1,
      "itemB": 127,
      "keyB": 1
    },
    {
      "itemA": 65,
      "keyA": 1,
      "itemB": 95,
      "keyB": 1
    },
    {
      "itemA": 73,
      "keyA": 1,
      "itemB": 239,
      "keyB": 1
    },
    {
      "itemA": 83,
      "keyA": 1,
      "itemB": 288,
      "keyB": 1
    },
    {
      "itemA": 99,
      "keyA": 1,
      "itemB": 314,
      "keyB": 1
    },
    {
      "itemA": 125,
      "keyA": 1,
      "itemB": 195,
      "keyB": 1
    },
    {
      "itemA": 209,
      "keyA": 1,
      "itemB": 351,
      "keyB": 1
    },
    {
      "itemA": 359,
      "keyA": 1,
      "itemB": 367,
      "keyB": 1
    },
    {
      "itemA": 377,
      "keyA": 1,
      "itemB": 534,
      "keyB": 1
    },
    {
      "itemA": 556,
      "keyA": 1,
      "itemB": 560,
      "keyB": 1
    }
  ],
  "falsePairs": [
    {
      "itemA": 9,
      "keyA": 2,
      "itemB": 56,
      "keyB": 2
    },
    {
      "itemA": 65,
      "keyA": 2,
      "itemB": 95,
      "keyB": 2
    },
    {
      "itemA": 125,
      "keyA": 2,
      "itemB": 195,
      "keyB": 2
    },
    {
      "itemA": 140,
      "keyA": 2,
      "itemB": 196,
      "keyB": 2
    },
    {
      "itemA": 152,
      "keyA": 2,
      "itemB": 464,
      "keyB": 2
    },
    {
      "itemA": 165,
      "keyA": 2,
      "itemB": 565,
      "keyB": 2
    },
    {
      "itemA": 262,
      "keyA": 2,
      "itemB": 275,
      "keyB": 2
    },
    {
      "itemA": 265,
      "keyA": 2,
      "itemB": 360,
      "keyB": 2
    },
    {
      "itemA": 359,
      "keyA": 2,
      "itemB": 367,
      "keyB": 2
    }
  ],
  "tTable": [
    {
      "op": "=",
      "raw": 0,
      "t": "118F"
    },
    {
      "op": "=",
      "raw": 1,
      "t": "111F"
    },
    {
      "op": "=",
      "raw": 2,
      "t": "103F"
    },
    {
      "op": "=",
      "raw": 3,
      "t": "95F"
    },
    {
      "op": "=",
      "raw": 4,
      "t": "88F"
    },
    {
      "op": "=",
      "raw": 5,
      "t": "80F"
    },
    {
      "op": "=",
      "raw": 6,
      "t": "73F"
    },
    {
      "op": "=",
      "raw": 7,
      "t": "65F"
    },
    {
      "op": "=",
      "raw": 8,
      "t": "58F"
    },
    {
      "op": "=",
      "raw": 9,
      "t": 50
    },
    {
      "op": "=",
      "raw": 10,
      "t": "58V"
    },
    {
      "op": "=",
      "raw": 11,
      "t": "65V"
    },
    {
      "op": "=",
      "raw": 12,
      "t": "73V"
    },
    {
      "op": "=",
      "raw": 13,
      "t": "80V"
    },
    {
      "op": "=",
      "raw": 14,
      "t": "88V"
    },
    {
      "op": "=",
      "raw": 15,
      "t": "95V"
    },
    {
      "op": "=",
      "raw": 16,
      "t": "103V"
    },
    {
      "op": "=",
      "raw": 17,
      "t": "111V"
    },
    {
      "op": "=",
      "raw": 18,
      "t": "118V"
    },
    {
      "op": ">=",
      "raw": 19,
      "t": "120V"
    }
  ],
  "hasValidatedCutoff": false
};

export const OTHER_SINGLE_VALIDITY_CONFIG: Record<'FB' | 'Fp' | 'S', SingleItemScaleConfig> = {
  "FB": {
    "code": "FB",
    "category": "other_validity",
    "name": "Back Infrequency",
    "indonesianName": "Infrequency Bagian Belakang (FB)",
    "description": "Memeriksa respons yang jarang muncul pada bagian belakang tes (mulai nomor 281).",
    "conceptualNote": "Digunakan untuk memantau konsistensi dan respons infrequency pada paruh akhir tes, bukan untuk menyimpulkan gangguan psikologis secara langsung.",
    "itemCount": 40,
    "trueItems": [
      281,
      291,
      303,
      311,
      317,
      319,
      322,
      323,
      329,
      332,
      333,
      334,
      387,
      395,
      407,
      431,
      450,
      454,
      463,
      468,
      476,
      478,
      484,
      489,
      506,
      516,
      517,
      520,
      525,
      526,
      528,
      530,
      539,
      540,
      544,
      555
    ],
    "falseItems": [
      383,
      404,
      501,
      524
    ],
    "tTable": [
      {
        "op": "=",
        "raw": 0,
        "t": 42
      },
      {
        "op": "=",
        "raw": 1,
        "t": 46
      },
      {
        "op": "=",
        "raw": 2,
        "t": 50
      },
      {
        "op": "=",
        "raw": 3,
        "t": 54
      },
      {
        "op": "=",
        "raw": 4,
        "t": 58
      },
      {
        "op": "=",
        "raw": 5,
        "t": 62
      },
      {
        "op": "=",
        "raw": 6,
        "t": 66
      },
      {
        "op": "=",
        "raw": 7,
        "t": 70
      },
      {
        "op": "=",
        "raw": 8,
        "t": 74
      },
      {
        "op": "=",
        "raw": 9,
        "t": 77
      },
      {
        "op": "=",
        "raw": 10,
        "t": 81
      },
      {
        "op": "=",
        "raw": 11,
        "t": 85
      },
      {
        "op": "=",
        "raw": 12,
        "t": 89
      },
      {
        "op": "=",
        "raw": 13,
        "t": 93
      },
      {
        "op": "=",
        "raw": 14,
        "t": 97
      },
      {
        "op": "=",
        "raw": 15,
        "t": 101
      },
      {
        "op": "=",
        "raw": 16,
        "t": 105
      },
      {
        "op": "=",
        "raw": 17,
        "t": 108
      },
      {
        "op": "=",
        "raw": 18,
        "t": 112
      },
      {
        "op": "=",
        "raw": 19,
        "t": 116
      },
      {
        "op": ">=",
        "raw": 20,
        "t": 120
      }
    ],
    "hasValidatedCutoff": false
  },
  "Fp": {
    "code": "Fp",
    "category": "other_validity",
    "name": "Infrequency-Psychopathology",
    "indonesianName": "Infrequency-Psikopatologi (Fp)",
    "description": "Memantau jawaban yang jarang diberikan baik oleh kelompok normatif maupun pasien psikiatri rawat inap.",
    "conceptualNote": "Semakin tinggi skor, semakin banyak respons yang memenuhi kunci infrequency. Harus dibaca bersama skala validitas lainnya.",
    "itemCount": 27,
    "trueItems": [
      66,
      114,
      162,
      193,
      216,
      228,
      252,
      270,
      282,
      291,
      294,
      322,
      323,
      336,
      371,
      387,
      478,
      555
    ],
    "falseItems": [
      51,
      77,
      90,
      93,
      102,
      126,
      192,
      276,
      501
    ],
    "tTable": [
      {
        "op": "=",
        "raw": 0,
        "t": 42
      },
      {
        "op": "=",
        "raw": 1,
        "t": 50
      },
      {
        "op": "=",
        "raw": 2,
        "t": 58
      },
      {
        "op": "=",
        "raw": 3,
        "t": 66
      },
      {
        "op": "=",
        "raw": 4,
        "t": 73
      },
      {
        "op": "=",
        "raw": 5,
        "t": 81
      },
      {
        "op": "=",
        "raw": 6,
        "t": 89
      },
      {
        "op": "=",
        "raw": 7,
        "t": 97
      },
      {
        "op": "=",
        "raw": 8,
        "t": 105
      },
      {
        "op": "=",
        "raw": 9,
        "t": 113
      },
      {
        "op": "=",
        "raw": 10,
        "t": 120
      },
      {
        "op": ">=",
        "raw": 11,
        "t": 120
      }
    ],
    "hasValidatedCutoff": false
  },
  "S": {
    "code": "S",
    "category": "other_validity",
    "name": "Superlative Self-Presentation",
    "indonesianName": "Presentasi Diri Superlatif (S)",
    "description": "Mengidentifikasi kecenderungan penyajian diri secara sangat positif/superlatif dan sikap defensif di seluruh bagian tes.",
    "conceptualNote": "Digunakan untuk mempertimbangkan kemungkinan sikap defensif (serupa K namun tersebar di seluruh soal) saat membaca profil.",
    "itemCount": 50,
    "trueItems": [
      121,
      148,
      184,
      194,
      534,
      560
    ],
    "falseItems": [
      15,
      50,
      58,
      76,
      81,
      87,
      89,
      104,
      110,
      120,
      123,
      154,
      196,
      205,
      213,
      225,
      264,
      279,
      284,
      290,
      302,
      337,
      341,
      346,
      352,
      373,
      374,
      403,
      420,
      423,
      428,
      430,
      433,
      442,
      445,
      449,
      461,
      486,
      487,
      523,
      538,
      542,
      545,
      547
    ],
    "tTable": [
      {
        "op": "<=",
        "raw": 9,
        "t": 30
      },
      {
        "op": "=",
        "raw": 10,
        "t": 31
      },
      {
        "op": "=",
        "raw": 11,
        "t": 33
      },
      {
        "op": "=",
        "raw": 12,
        "t": 34
      },
      {
        "op": "=",
        "raw": 13,
        "t": 35
      },
      {
        "op": "=",
        "raw": 14,
        "t": 36
      },
      {
        "op": "=",
        "raw": 15,
        "t": 37
      },
      {
        "op": "=",
        "raw": 16,
        "t": 39
      },
      {
        "op": "=",
        "raw": 17,
        "t": 40
      },
      {
        "op": "=",
        "raw": 18,
        "t": 41
      },
      {
        "op": "=",
        "raw": 19,
        "t": 42
      },
      {
        "op": "=",
        "raw": 20,
        "t": 43
      },
      {
        "op": "=",
        "raw": 21,
        "t": 45
      },
      {
        "op": "=",
        "raw": 22,
        "t": 46
      },
      {
        "op": "=",
        "raw": 23,
        "t": 47
      },
      {
        "op": "=",
        "raw": 24,
        "t": 48
      },
      {
        "op": "=",
        "raw": 25,
        "t": 49
      },
      {
        "op": "=",
        "raw": 26,
        "t": 51
      },
      {
        "op": "=",
        "raw": 27,
        "t": 52
      },
      {
        "op": "=",
        "raw": 28,
        "t": 53
      },
      {
        "op": "=",
        "raw": 29,
        "t": 54
      },
      {
        "op": "=",
        "raw": 30,
        "t": 55
      },
      {
        "op": "=",
        "raw": 31,
        "t": 57
      },
      {
        "op": "=",
        "raw": 32,
        "t": 58
      },
      {
        "op": "=",
        "raw": 33,
        "t": 59
      },
      {
        "op": "=",
        "raw": 34,
        "t": 60
      },
      {
        "op": "=",
        "raw": 35,
        "t": 61
      },
      {
        "op": "=",
        "raw": 36,
        "t": 63
      },
      {
        "op": "=",
        "raw": 37,
        "t": 64
      },
      {
        "op": "=",
        "raw": 38,
        "t": 65
      },
      {
        "op": "=",
        "raw": 39,
        "t": 66
      },
      {
        "op": "=",
        "raw": 40,
        "t": 68
      },
      {
        "op": "=",
        "raw": 41,
        "t": 69
      },
      {
        "op": "=",
        "raw": 42,
        "t": 70
      },
      {
        "op": "=",
        "raw": 43,
        "t": 71
      },
      {
        "op": "=",
        "raw": 44,
        "t": 72
      },
      {
        "op": "=",
        "raw": 45,
        "t": 72
      },
      {
        "op": "=",
        "raw": 46,
        "t": 75
      },
      {
        "op": "=",
        "raw": 47,
        "t": 76
      },
      {
        "op": "=",
        "raw": 48,
        "t": 77
      },
      {
        "op": "=",
        "raw": 49,
        "t": 78
      },
      {
        "op": ">=",
        "raw": 50,
        "t": 80
      }
    ],
    "hasValidatedCutoff": false
  }
};

/**
 * Lookup T-score dari tabel konversi workbook
 */
export function lookupWorkbookTScore(
  table: TScoreLookupEntry[],
  rawScore: number
): { numeric: number; display: string; direction?: 'V' | 'F' } {
  for (const entry of table) {
    const matched =
      (entry.op === '<=' && rawScore <= entry.raw) ||
      (entry.op === '=' && rawScore === entry.raw) ||
      (entry.op === '>=' && rawScore >= entry.raw);
    if (matched) {
      if (typeof entry.t === 'number') {
        return { numeric: entry.t, display: String(entry.t) };
      }
      const str = String(entry.t);
      const dirMatch = str.match(/^(\d+)([VF])$/);
      if (dirMatch) {
        return {
          numeric: Number(dirMatch[1]),
          display: str,
          direction: dirMatch[2] as 'V' | 'F',
        };
      }
      const num = parseFloat(str);
      return { numeric: isNaN(num) ? 50 : num, display: str };
    }
  }
  return { numeric: 50, display: '50' };
}
