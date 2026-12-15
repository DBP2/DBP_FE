export type TradeType = 'BUY' | 'SELL';
export type TradeStatus = 'REQUESTED' | 'ACCEPTED' | 'DONE';
export type TradeDisplayStatus = TradeStatus | 'SAFE_ZONE';

export interface TradeItem {
  id: string;
  postId?: string;
  type: TradeType;
  status: TradeStatus;
  isSafeZoneStored?: boolean;
  title: string;
  traderName: string;
  price: number;
  imageUrl?: string;
  requestedAt: string;
  hasReviewed?: boolean;
  tradeMethod?: 'SAFE_ZONE' | 'DIRECT';
}

export interface ProofRecord {
  id: string;
  title: string;
  uploaderRole: 'SELLER' | 'BUYER';
  timestamp?: string;
}

export interface UserSummary {
  id: string;
  nickname: string;
  department: string;
  trustScore: number;
  trustGrade?: string;
  isSchoolVerified: boolean;
  profileUrl?: string;
}

export interface TradeDetail extends TradeItem {
  conditionSummary: string;
  location: string;
  createdAt: string;

  myRole: 'BUYER' | 'SELLER';
  seller: UserSummary;
  buyer: UserSummary;

  proofRecords: ProofRecord[];
}

export const TRADE_STATUS_LABEL: Record<TradeDisplayStatus, string> = {
  REQUESTED: '수락 대기',
  ACCEPTED: '수락됨',
  SAFE_ZONE: 'Safe Zone 보관',
  DONE: '거래완료',
};

export const getTrustGrade = (score: number): string => {
  if (score >= 30) return 'A';
  if (score >= 10) return 'B';
  if (score >= 0) return 'C';
  return 'D';
};

export interface TradeReviewRequest {
  tradeId: string;
  rating: number;
  tags: string[];
}
