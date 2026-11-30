import { request } from '@/api/client';
import type { ReportRequest, ReportTarget } from '@/types/report';

interface BackendTradeForReport {
  id: number | string;
  myRole: 'BUYER' | 'SELLER';
  postTitle?: string;
  requestedAt?: string;
  createdAt?: string;
  postCreatedAt?: string;
  isSafeZoneStored?: boolean;
  status?: string;
  buyer?: { userId?: string; nickname?: string };
  seller?: { userId?: string; nickname?: string };
}

interface BackendUserProfile {
  userId?: string;
  id?: string;
  nickname?: string;
}

export async function getReportTarget(
  userId: string,
  tradeId: string | null,
): Promise<ReportTarget> {
  if (tradeId) {
    const trade = await request<BackendTradeForReport>(`/trades/${tradeId}`);
    const partner = trade.myRole === 'BUYER' ? trade.seller : trade.buyer;
    const photoCount =
      (trade.postCreatedAt ? 1 : 0) +
      (trade.isSafeZoneStored ? 1 : 0) +
      (trade.status === 'DONE' ? 1 : 0);

    return {
      id: partner?.userId ?? userId,
      name: partner?.nickname ?? '상대방',
      trade: {
        id: String(trade.id),
        postTitle: trade.postTitle ?? '거래 상품',
        requestedAt: trade.requestedAt ?? trade.createdAt ?? new Date().toISOString(),
        photoCount,
      },
    };
  }

  const user = await request<BackendUserProfile>(`/users/${userId}`);
  return {
    id: user.userId ?? user.id ?? userId,
    name: user.nickname ?? '사용자',
    trade: null,
  };
}

export function submitReport(body: ReportRequest): Promise<void> {
  return request<void>('/reports', {
    method: 'POST',
    body: JSON.stringify({
      targetId: body.targetId,
      tradeId: body.tradeId ? Number(body.tradeId) : null,
      type: body.type,
      reason: body.reason,
    }),
  });
}
