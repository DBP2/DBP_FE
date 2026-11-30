export const ROUTES = {
  HOME: '/',
  WELCOME: '/welcome',
  LOGIN: '/login',
  SIGNUP: '/signup',
  SIGNUP_COMPLETE: '/signup/complete',
  SEARCH: '/search',
  POST_DETAIL: '/posts/:postId',
  POST_CREATE: '/posts/new',
  POST_EDIT: '/posts/:postId/edit',
  TRADE_APPLY: '/posts/:postId/trade',
  TRADE: '/trade',
  TRADE_DETAIL: '/trade/:tradeId',
  TRADE_REVIEW: '/trade/:tradeId/review',
  SAFE_ZONE_SCAN: '/trade/:tradeId/scan',
  SAFE_ZONE_CODE: '/trade/:tradeId/scan/code',
  CHAT: '/chat',
  CHAT_ROOM: '/chat/:roomId',
  MY: '/my',
  REPORT: '/report/:userId',
  POST_SAFE_ZONE: '/posts/new/safe-zone',
} as const;

export const getChatRoomPath = (roomId: string) => `/chat/${roomId}`;

export const getTradeDetailPath = (tradeId: string) => `/trade/${tradeId}`;

export const getTradeApplyPath = (postId: string | number) => `/posts/${postId}/trade`;

export const getReportPath = (userId: string, tradeId?: string) =>
  tradeId ? `/report/${userId}?tradeId=${encodeURIComponent(tradeId)}` : `/report/${userId}`;

export const getSafeZoneScanPath = (tradeId: string) => `/trade/${tradeId}/scan`;

export const getSafeZoneCodePath = (tradeId: string) => `/trade/${tradeId}/scan/code`;

export const getTradeReviewPath = (tradeId: string) => `/trade/${tradeId}/review`;

export const getPostDetailPath = (postId: string) => `/posts/${postId}`;

export const getPostEditPath = (postId: string) => `/posts/${postId}/edit`;
