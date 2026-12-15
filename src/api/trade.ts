import { request } from '@/api/client';
import type {
  TradeDetail,
  TradeItem,
  TradeReviewRequest,
  TradeStatus,
  UserSummary,
} from '@/types/trade';
import { formatFullDateTime } from '@/utils/formatDateTime';

interface BackendUserSummary {
  userId?: string;
  nickname?: string;
  profileImage?: string;
  trustScore?: number;
  trustGrade?: string;
  schoolVerified?: boolean;
  department?: string;
}

interface BackendTradeResponse {
  id: number | string;
  postId?: number | string;
  status: TradeStatus;
  myRole: 'BUYER' | 'SELLER';
  buyerId?: string;
  sellerId?: string;
  partnerId?: string;
  partnerNickname?: string;
  requestedAt?: string;
  createdAt?: string;
  postTitle?: string;
  postPrice?: number;
  postDescription?: string;
  postSubject?: string;
  postThumbnail?: string;
  postCreatedAt?: string;
  isSafeZoneStored?: boolean;
  dropOffAt?: string;
  pickUpAt?: string;
  hasReviewed?: boolean;
  tradeMethod?: 'SAFE_ZONE' | 'DIRECT';
  location?: string;
  buyer?: BackendUserSummary;
  seller?: BackendUserSummary;
}

const mapUserSummary = (user?: BackendUserSummary, fallbackId = ''): UserSummary => ({
  id: user?.userId ?? fallbackId,
  nickname: user?.nickname ?? '알 수 없음',
  department: user?.department ?? '학과 미등록',
  trustScore: user?.trustScore ?? 0,
  trustGrade: user?.trustGrade,
  isSchoolVerified: Boolean(user?.schoolVerified),
  profileUrl: user?.profileImage,
});

const mapTradeItem = (raw: BackendTradeResponse): TradeItem => ({
  id: String(raw.id),
  postId: raw.postId != null ? String(raw.postId) : undefined,
  type: raw.myRole === 'BUYER' ? 'BUY' : 'SELL',
  status: raw.status,
  isSafeZoneStored: Boolean(raw.isSafeZoneStored),
  title: raw.postTitle ?? '제목 없음',
  traderName: raw.partnerNickname ?? '상대방',
  price: raw.postPrice ?? 0,
  imageUrl: raw.postThumbnail,
  requestedAt: raw.requestedAt ? formatFullDateTime(raw.requestedAt) : '',
  hasReviewed: Boolean(raw.hasReviewed),
  tradeMethod: raw.tradeMethod === 'DIRECT' ? 'DIRECT' : 'SAFE_ZONE',
});

export async function getTrades(): Promise<TradeItem[]> {
  const data = await request<BackendTradeResponse[]>('/trades');
  return data.map(mapTradeItem);
}

export async function fetchTradeDetail(id: string): Promise<TradeDetail> {
  const raw = await request<BackendTradeResponse>(`/trades/${id}`);
  const summary = mapTradeItem(raw);

  return {
    ...summary,
    conditionSummary: raw.postDescription || raw.postSubject || '상품 설명 없음',
    location: raw.location ?? 'Safe Zone',
    createdAt: raw.createdAt ? formatFullDateTime(raw.createdAt) : summary.requestedAt,
    myRole: raw.myRole,
    seller: mapUserSummary(raw.seller, raw.sellerId),
    buyer: mapUserSummary(raw.buyer, raw.buyerId),
    proofRecords: [
      {
        id: 'post-image',
        title: '상품 등록 사진',
        uploaderRole: 'SELLER',
        timestamp: raw.postCreatedAt ? formatFullDateTime(raw.postCreatedAt) : undefined,
      },
      {
        id: 'drop-off',
        title: '두고가기 사진 (판매자)',
        uploaderRole: 'SELLER',
        timestamp: raw.dropOffAt ?? (raw.isSafeZoneStored ? '보관 완료' : undefined),
      },
      {
        id: 'pick-up',
        title: '가져가기 사진 (구매자)',
        uploaderRole: 'BUYER',
        timestamp: raw.pickUpAt ?? (raw.status === 'DONE' ? '수령 완료' : undefined),
      },
    ],
  };
}

export function applyTrade(postId: string, sellerId: string): Promise<BackendTradeResponse> {
  return request<BackendTradeResponse>('/trades', {
    method: 'POST',
    body: JSON.stringify({ postId: Number(postId), sellerId }),
  });
}

export function acceptTrade(tradeId: string): Promise<BackendTradeResponse> {
  return request<BackendTradeResponse>(`/trades/${tradeId}/accept`, {
    method: 'POST',
  });
}

export function completeTrade(tradeId: string): Promise<BackendTradeResponse> {
  return request<BackendTradeResponse>(`/trades/${tradeId}/complete`, {
    method: 'POST',
  });
}

export function cancelTrade(tradeId: string): Promise<void> {
  return request<void>(`/trades/${tradeId}/cancel`, {
    method: 'POST',
  });
}

export function submitTradeReview(reviewData: TradeReviewRequest): Promise<unknown> {
  return request(`/trades/${reviewData.tradeId}/reviews`, {
    method: 'POST',
    body: JSON.stringify({
      rating: reviewData.rating,
      tags: reviewData.tags,
    }),
  });
}
