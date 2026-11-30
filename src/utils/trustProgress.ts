import type { TrustGrade } from '@/types/profile';

interface TrustProgress {
  grade: TrustGrade;
  nextGrade: TrustGrade | null;
  pointsToNext: number;
  ratio: number;
}

export function getTrustProgress(score: number): TrustProgress {
  if (score >= 30) return { grade: 'A', nextGrade: null, pointsToNext: 0, ratio: 1 };
  if (score >= 10) {
    return { grade: 'B', nextGrade: 'A', pointsToNext: 30 - score, ratio: (score - 10) / 20 };
  }
  if (score >= 0)
    return { grade: 'C', nextGrade: 'B', pointsToNext: 10 - score, ratio: score / 10 };
  return { grade: 'D', nextGrade: 'C', pointsToNext: -score, ratio: 0 };
}
