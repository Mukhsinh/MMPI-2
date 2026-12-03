import { describe, it, expect } from 'vitest';
import {
  calculateExtendedMMPI2Scores,
  normalizeMMPI2Answer,
} from '../../services/scoring.service';
import {
  SUPPLEMENTARY_SCALES_CONFIG,
  VRIN_SCALE_CONFIG,
  TRIN_SCALE_CONFIG,
  OTHER_SINGLE_VALIDITY_CONFIG,
  lookupWorkbookTScore,
} from '../../config/mmpi2Scales.config';

// 567 jawaban referensi dari workbook MMPI-2 (Adi Susiyanto, Laki-laki, 30 tahun)
// 1 = Benar/Ya, 2 = Tidak
const WORKBOOK_REF_ANSWERS: number[] = [
  1,1,1,1,1,1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,2,1,2,2,2,2,1,2,
  2,2,1,2,2,2,1,2,1,2,2,2,1,2,2,2,1,2,1,2,1,2,1,1,2,2,2,2,1,2,2,2,2,2,1,1,1,1,1,2,
  2,2,1,2,2,1,2,2,1,1,2,2,2,2,1,2,1,2,2,1,2,1,2,1,2,1,2,1,1,1,2,2,2,2,1,2,1,1,2,1,
  1,1,2,2,1,1,2,1,2,2,1,1,2,2,1,2,2,1,1,1,1,1,1,2,2,2,2,1,2,2,1,1,1,1,2,2,1,1,1,1,
  1,2,2,2,1,2,1,1,1,2,2,2,1,1,2,1,1,2,1,2,1,1,1,1,2,1,2,1,2,1,2,1,1,2,2,2,2,2,1,1,
  1,1,2,1,2,1,2,1,2,1,1,1,1,2,2,2,1,2,1,2,1,1,1,1,1,2,1,2,2,1,1,2,2,2,2,2,1,2,1,2,
  1,1,2,1,1,2,1,2,1,2,1,2,1,1,2,2,2,2,2,2,1,1,1,2,2,1,2,1,1,2,2,2,2,2,2,1,1,1,1,1,
  2,2,1,1,2,2,2,2,2,1,2,2,2,2,1,2,1,1,1,2,2,2,2,1,2,1,2,2,1,2,2,2,2,1,2,2,2,1,2,2,
  1,1,1,2,2,2,1,2,1,1,2,1,2,2,1,2,1,2,2,1,1,1,2,2,1,1,1,2,2,1,2,1,1,1,2,1,2,1,1,1,
  2,2,1,2,2,2,2,1,2,2,2,1,1,1,2,2,2,2,2,2,2,1,2,1,1,1,2,1,2,1,1,2,2,2,2,1,2,1,2,1,
  1,2,1,1,1,1,2,2,1,1,2,2,1,1,1,1,2,1,2,2,2,1,2,2,1,1,1,1,1,1,2,1,1,2,2,2,1,2,1,2,
  2,2,2,1,1,2,1,1,1,2,1,1,1,2,1,2,1,1,1,1,1,1,2,1,1,2,1,2,2,1,2,1,1,1,2,2,1,2,1,2,
  1,2,2,2,1,2,2,1,1,2,1,1,1,2,1,1,1,2,2,1,1,2,2,2,2,2,2,2,1,1,2,2,2,2,1,2,1,2,1,2,
  1,2,2,2,1,1,2,2,2,2,1,1,2,2,1,1,2,2,2,1,1,2,1,1,1,2,2,2,2,1,2,1,2,2,2,1,1,2,1,1,
  1,2,2,2,1,2,2
];

describe('MMPI-2 Supplementary Scales (15) & Other Scales of Validity (5)', () => {
  describe('Verifikasi Struktur & Jumlah Butir Soal', () => {
    it('memiliki tepat 15 Supplementary Scales dengan jumlah butir sesuai rumusan', () => {
      const expectedCounts: Record<string, number> = {
        A: 39,
        R: 37,
        Es: 52,
        'MAC-R': 49,
        AAS: 13,
        APS: 39,
        MDS: 14,
        Ho: 50,
        'O-H': 28,
        Do: 25,
        Re: 30,
        Mt: 41,
        GM: 47,
        GF: 45,
        Pk: 46,
      };

      expect(Object.keys(SUPPLEMENTARY_SCALES_CONFIG)).toHaveLength(15);
      for (const [code, count] of Object.entries(expectedCounts)) {
        const cfg = SUPPLEMENTARY_SCALES_CONFIG[code as keyof typeof SUPPLEMENTARY_SCALES_CONFIG];
        expect(cfg.itemCount).toBe(count);
        expect(cfg.trueItems.length + cfg.falseItems.length).toBe(count);
        expect(cfg.hasValidatedCutoff).toBe(false);
      }
    });

    it('memiliki 5 Other Scales of Validity dengan struktur VRIN 67 pasang, TRIN 14T/9F+9, FB 40, Fp 27, S 50', () => {
      expect(VRIN_SCALE_CONFIG.pairCount).toBe(67);
      expect(VRIN_SCALE_CONFIG.pairs).toHaveLength(67);

      expect(TRIN_SCALE_CONFIG.truePairCount).toBe(14);
      expect(TRIN_SCALE_CONFIG.falsePairCount).toBe(9);
      expect(TRIN_SCALE_CONFIG.baseOffset).toBe(9);

      expect(OTHER_SINGLE_VALIDITY_CONFIG.FB.itemCount).toBe(40);
      expect(OTHER_SINGLE_VALIDITY_CONFIG.FB.name).toBe('Back Infrequency');
      expect(OTHER_SINGLE_VALIDITY_CONFIG.FB.name.toLowerCase()).not.toContain('facebook');

      expect(OTHER_SINGLE_VALIDITY_CONFIG.Fp.itemCount).toBe(27);
      expect(OTHER_SINGLE_VALIDITY_CONFIG.S.itemCount).toBe(50);
    });

    it('menyertakan batasan kontekstual pada Mt, Pk, MAC-R, AAS, dan APS', () => {
      expect(SUPPLEMENTARY_SCALES_CONFIG.Mt.contextRestriction).toBeDefined();
      expect(SUPPLEMENTARY_SCALES_CONFIG.Pk.contextRestriction).toBeDefined();
      expect(SUPPLEMENTARY_SCALES_CONFIG['MAC-R'].contextRestriction).toBeDefined();
      expect(SUPPLEMENTARY_SCALES_CONFIG.AAS.contextRestriction).toBeDefined();
      expect(SUPPLEMENTARY_SCALES_CONFIG.APS.contextRestriction).toBeDefined();
    });
  });

  describe('Verifikasi Perhitungan Workbook Referensi (567 Jawaban)', () => {
    const answers = WORKBOOK_REF_ANSWERS.map((code, idx) => ({
      question_number: idx + 1,
      answer: code,
    }));
    const result = calculateExtendedMMPI2Scores(answers);

    it('menghasilkan Raw Score dan T-score tepat untuk seluruh 15 Supplementary Scales', () => {
      const expectedSupp: Record<string, [number, number]> = {
        A: [14, 53],
        R: [14, 44],
        Es: [38, 57],
        'MAC-R': [21, 56],
        AAS: [2, 50],
        APS: [17, 33],
        MDS: [6, 63],
        Ho: [22, 56],
        'O-H': [12, 44],
        Do: [15, 46],
        Re: [20, 47],
        Mt: [8, 44],
        GM: [36, 61],
        GF: [30, 30],
        Pk: [9, 51],
      };

      for (const [code, [expRaw, expT]] of Object.entries(expectedSupp)) {
        const detail = result.supplementary[code as keyof typeof result.supplementary];
        expect(detail.rawScore, `${code} raw score`).toBe(expRaw);
        expect(detail.tScore, `${code} T-score`).toBe(expT);
      }
    });

    it('menghasilkan skor VRIN, TRIN (dengan penanda V/F), Fp, dan S sesuai workbook', () => {
      expect(result.otherValidity.VRIN.rawScore).toBe(12);
      expect(result.otherValidity.VRIN.tScore).toBe(78);

      expect(result.otherValidity.TRIN.rawScore).toBe(11);
      expect(result.otherValidity.TRIN.tScore).toBe(65);
      expect(result.otherValidity.TRIN.tScoreDisplay).toBe('65V');
      expect(result.otherValidity.TRIN.direction).toBe('V');

      expect(result.otherValidity.Fp.rawScore).toBe(5);
      expect(result.otherValidity.Fp.tScore).toBe(81);

      expect(result.otherValidity.S.rawScore).toBe(23);
      expect(result.otherValidity.S.tScore).toBe(47);

      // FB memiliki 40 butir lengkap (36 Benar + 4 Tidak termasuk nomor 524)
      expect(result.otherValidity.FB.itemCount).toBe(40);
      expect(result.otherValidity.FB.rawScore).toBeGreaterThanOrEqual(11);
    });
  });

  describe('Aturan Skoring: Kunci Benar/Tidak, Netral (3), dan Penanda Arah TRIN', () => {
    it('memperlakukan jawaban Netral (3) dan kosong sebagai 0 pada skor namun tetap mencatat jumlahnya', () => {
      const allNeutral = Array.from({ length: 567 }, (_, i) => ({
        question_number: i + 1,
        answer: 3 as const,
      }));
      const res = calculateExtendedMMPI2Scores(allNeutral);

      expect(res.responseSummary.neutralOrBlankCount).toBe(567);
      expect(res.responseSummary.trueCount).toBe(0);
      expect(res.responseSummary.falseCount).toBe(0);
      expect(res.supplementary.A.rawScore).toBe(0);
      expect(res.supplementary.R.rawScore).toBe(0);
      expect(res.otherValidity.VRIN.rawScore).toBe(0);
      // TRIN base offset = 9 -> T-score 50 (netral)
      expect(res.otherValidity.TRIN.rawScore).toBe(9);
      expect(res.otherValidity.TRIN.tScore).toBe(50);
      expect(res.otherValidity.TRIN.tScoreDisplay).toBe('50');
    });

    it('mempertahankan penanda arah TRIN F (<9), 50 (=9), dan V (>9)', () => {
      const fCase = lookupWorkbookTScore(TRIN_SCALE_CONFIG.tTable, 7);
      expect(fCase.display).toBe('65F');
      expect(fCase.direction).toBe('F');

      const neutralCase = lookupWorkbookTScore(TRIN_SCALE_CONFIG.tTable, 9);
      expect(neutralCase.display).toBe('50');
      expect(neutralCase.direction).toBeUndefined();

      const vCase = lookupWorkbookTScore(TRIN_SCALE_CONFIG.tTable, 11);
      expect(vCase.display).toBe('65V');
      expect(vCase.direction).toBe('V');
    });

    it('menormalisasi boolean dan kode numerik (1/2/3/null) dengan konsisten', () => {
      expect(normalizeMMPI2Answer(true)).toBe(1);
      expect(normalizeMMPI2Answer(1)).toBe(1);
      expect(normalizeMMPI2Answer(false)).toBe(2);
      expect(normalizeMMPI2Answer(2)).toBe(2);
      expect(normalizeMMPI2Answer(3)).toBe(3);
      expect(normalizeMMPI2Answer(null)).toBe(3);
      expect(normalizeMMPI2Answer(undefined)).toBe(3);
    });
  });
});

