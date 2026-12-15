export type TrustGrade = 'A' | 'B' | 'C' | 'D';

export interface MyProfile {
  trustScore: number;
  isActive: boolean;
  postCount: number;
  visiblePostIds: number[];
  completedTradeCount: number;
}
