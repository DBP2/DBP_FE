import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  acceptTrade,
  applyTrade,
  cancelTrade,
  completeTrade,
  fetchTradeDetail,
  getTrades,
  submitTradeReview,
} from '@/api/trade';
import { QUERY_KEYS } from '@/constants/queryKeys';
import type { TradeReviewRequest } from '@/types/trade';

export function useTrades() {
  return useQuery({
    queryKey: QUERY_KEYS.trades,
    queryFn: getTrades,
  });
}

export function useTradeDetail(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.tradeDetail(id),
    queryFn: () => fetchTradeDetail(id),
    enabled: Boolean(id),
  });
}

export function useApplyTrade() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ postId, sellerId }: { postId: string; sellerId: string }) =>
      applyTrade(postId, sellerId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trades });
    },
  });
}

export function useAcceptTrade(tradeId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => acceptTrade(tradeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tradeDetail(tradeId) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trades });
    },
  });
}

export function useCompleteTrade(tradeId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => completeTrade(tradeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tradeDetail(tradeId) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trades });
    },
  });
}

export function useCancelTrade(tradeId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => cancelTrade(tradeId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tradeDetail(tradeId) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trades });
    },
  });
}

export function useSubmitReview() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: TradeReviewRequest) => submitTradeReview(data),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.tradeDetail(variables.tradeId) });
      void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.trades });
    },
  });
}
