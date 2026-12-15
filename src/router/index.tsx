import { createBrowserRouter } from 'react-router';

import Layout from '@/components/common/Layout/Layout';
import ChatPage from '@/pages/chat/ChatPage';
import ChatRoomPage from '@/pages/chat-room/ChatRoomPage';
import HomePage from '@/pages/home/HomePage';
import LoginPage from '@/pages/login/LoginPage';
import MyPage from '@/pages/my/MyPage';
import MyPostListPage from '@/pages/my-posts/MyPostListPage';
import NotFoundPage from '@/pages/not-found/NotFoundPage';
import PostDetailPage from '@/pages/post-detail/PostDetailPage';
import PostFormPage from '@/pages/post-form/PostFormPage';
import PostSafeZonePage from '@/pages/post-safe-zone/PostSafeZonePage';
import ReportPage from '@/pages/report/ReportPage';
import SafeZoneCodePage from '@/pages/safe-zone-code/SafeZoneCodePage';
import SafeZoneScanPage from '@/pages/safe-zone-scan/SafeZoneScanPage';
import SearchPage from '@/pages/search/SearchPage';
import SignupPage from '@/pages/signup/SignupPage';
import SignupCompletePage from '@/pages/signup-complete/SignupCompletePage';
import TradePage from '@/pages/trade/TradePage';
import TradeDetailPage from '@/pages/trade-detail/TradeDetailPage';
import TradeReviewPage from '@/pages/trade-review/TradeReviewPage';
import WelcomePage from '@/pages/welcome/WelcomePage';
import { GuestOnly, RequireAuth } from '@/router/AuthGuard';
import { ROUTES } from '@/router/routes';

export const router = createBrowserRouter([
  {
    element: <GuestOnly />,
    children: [
      {
        element: <Layout showNavBar={false} />,
        children: [
          { path: ROUTES.WELCOME, element: <WelcomePage /> },
          { path: ROUTES.LOGIN, element: <LoginPage /> },
          { path: ROUTES.SIGNUP, element: <SignupPage /> },
        ],
      },
    ],
  },
  {
    element: <Layout showNavBar={false} />,
    children: [{ path: ROUTES.SIGNUP_COMPLETE, element: <SignupCompletePage /> }],
  },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <Layout />,
        children: [
          { path: ROUTES.HOME, element: <HomePage /> },
          { path: ROUTES.TRADE, element: <TradePage /> },
          { path: ROUTES.CHAT, element: <ChatPage /> },
          { path: ROUTES.MY, element: <MyPage /> },
        ],
      },
      {
        element: <Layout showNavBar={false} />,
        children: [
          { path: ROUTES.CHAT_ROOM, element: <ChatRoomPage /> },
          { path: ROUTES.MY_POSTS, element: <MyPostListPage mode="posts" /> },
          { path: ROUTES.MY_FAVORITES, element: <MyPostListPage mode="favorites" /> },
          { path: ROUTES.SAFE_ZONE_SCAN, element: <SafeZoneScanPage /> },
          { path: ROUTES.REPORT, element: <ReportPage /> },
          { path: ROUTES.SAFE_ZONE_CODE, element: <SafeZoneCodePage /> },
          { path: ROUTES.POST_SAFE_ZONE, element: <PostSafeZonePage /> },
          { path: ROUTES.TRADE_DETAIL, element: <TradeDetailPage /> },
          { path: ROUTES.TRADE_REVIEW, element: <TradeReviewPage /> },
          { path: ROUTES.SEARCH, element: <SearchPage /> },
          { path: ROUTES.POST_DETAIL, element: <PostDetailPage /> },
          { path: ROUTES.POST_CREATE, element: <PostFormPage /> },
          { path: ROUTES.POST_EDIT, element: <PostFormPage /> },
        ],
      },
    ],
  },
  {
    element: <Layout showNavBar={false} />,
    children: [{ path: '*', element: <NotFoundPage /> }],
  },
]);
