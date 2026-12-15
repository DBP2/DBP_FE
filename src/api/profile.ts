import { getMe } from '@/api/auth';
import { ApiError } from '@/api/client';
import { getPosts } from '@/api/post';
import { getTrades } from '@/api/trade';
import type { MyProfile } from '@/types/profile';
import type { TradeItem } from '@/types/trade';

async function getTradesIfAvailable(): Promise<TradeItem[]> {
  try {
    return await getTrades();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return [];
    throw error;
  }
}

export async function getMyProfile(): Promise<MyProfile> {
  const [me, posts, trades] = await Promise.all([getMe(), getPosts(), getTradesIfAvailable()]);

  return {
    trustScore: me.trustScore,
    isActive: me.status === 'ACTIVE',
    postCount: posts.filter((post) => post.writerId === me.id).length,
    visiblePostIds: posts.map((post) => Number(post.id)),
    completedTradeCount: trades.filter((trade) => trade.status === 'DONE').length,
  };
}
