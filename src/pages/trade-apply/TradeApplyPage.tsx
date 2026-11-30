import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';

import { openChatRoom, sendTextMessage } from '@/api/chat';
import { getPost } from '@/api/post';
import { getUserProfile } from '@/api/user';
import backIcon from '@/assets/images/backBtn.svg';
import infoIcon from '@/assets/images/info_gray.svg';
import verifiedIcon from '@/assets/images/shield_check_blue.svg';
import Thumbnail from '@/components/common/Thumbnail/Thumbnail';
import { useApplyTrade } from '@/hooks/useTrade';
import { getTradeDetailPath } from '@/router/routes';
import { useAuthStore } from '@/store/authStore';
import type { TradeMethod } from '@/types/post';
import { formatPrice } from '@/utils/formatPrice';

import './TradeApplyPage.css';

const MESSAGE_MAX_LENGTH = 200;

const METHOD_OPTIONS: {
  value: TradeMethod;
  title: string;
  description: string;
  recommended: boolean;
}[] = [
  {
    value: 'SAFE_ZONE',
    title: 'Safe Zone 비대면',
    description: 'QR 스캔 후 두고가기·가져가기로 약속 없이 거래',
    recommended: true,
  },
  {
    value: 'DIRECT',
    title: '교내 직거래',
    description: '채팅으로 시간·장소를 정해 만나서 거래',
    recommended: false,
  },
];

export default function TradeApplyPage() {
  const { postId = '' } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const { mutateAsync: applyTrade } = useApplyTrade();
  const [method, setMethod] = useState<TradeMethod>('SAFE_ZONE');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    data: post,
    isPending,
    isError,
  } = useQuery({
    queryKey: ['posts', postId],
    queryFn: () => getPost(postId),
    enabled: postId !== '',
    refetchOnWindowFocus: false,
    retry: false,
  });

  const { data: seller } = useQuery({
    queryKey: ['post-seller', post?.writerId],
    queryFn: () => getUserProfile(post!.writerId),
    enabled: Boolean(post),
    staleTime: 300000,
    retry: false,
  });

  const header = (
    <header className="trade-apply-header">
      <button
        type="button"
        className="trade-apply-back"
        aria-label="뒤로가기"
        onClick={() => navigate(-1)}
      >
        <img src={backIcon} alt="" width={24} height={24} />
      </button>
      <h1>거래 신청</h1>
      <span className="trade-apply-header-spacer" />
    </header>
  );

  if (isPending || isError) {
    return (
      <div className="trade-apply-page">
        {header}
        <div className="trade-apply-empty">
          {isPending ? '로딩 중...' : '게시글을 불러올 수 없습니다.'}
        </div>
      </div>
    );
  }

  const isOwner = user?.id === post.writerId;
  const isSoldOut = post.status === 'SOLD_OUT';

  const sendApplyMessage = async () => {
    const option = METHOD_OPTIONS.find(({ value }) => value === method);
    const lines = [`[거래 신청] ${option?.title}`, message.trim()].filter(Boolean);
    const room = await openChatRoom(post.id);
    await sendTextMessage(room.id, lines.join('\n'));
  };

  const handleSubmit = async () => {
    if (isOwner || isSoldOut || isSubmitting) return;

    setIsSubmitting(true);

    try {
      const trade = await applyTrade({ postId: post.id, sellerId: post.writerId });

      try {
        await sendApplyMessage();
      } catch {
        window.alert('거래는 신청됐지만 판매자에게 메시지를 보내지 못했습니다.');
      }

      navigate(getTradeDetailPath(String(trade.id)), { replace: true });
    } catch (error) {
      window.alert(error instanceof Error ? error.message : '거래를 신청하지 못했습니다.');
      setIsSubmitting(false);
    }
  };

  const submitLabel = isOwner
    ? '내 게시글이에요'
    : isSoldOut
      ? '판매 완료'
      : isSubmitting
        ? '신청 중...'
        : '구매 신청하기';

  return (
    <div className="trade-apply-page">
      {header}

      <main className="trade-apply-body">
        <section className="trade-apply-product-card">
          {post.images[0] && (
            <Thumbnail src={post.images[0]} alt={post.title} size={72} radius={14} />
          )}
          <div className="trade-apply-product-info">
            <h2>{post.title}</h2>
            <div className="trade-apply-seller">
              <span>{seller?.name ?? '판매자'}</span>
              {seller?.schoolVerified && (
                <span className="trade-apply-verified">
                  <img src={verifiedIcon} alt="" width={12} height={12} />
                  학교인증
                </span>
              )}
            </div>
            <strong className="trade-apply-price">{formatPrice(post.price)}</strong>
          </div>
        </section>

        <section className="trade-apply-form-card">
          <h3 className="trade-apply-section-title">거래 장소</h3>
          <div className="trade-apply-options" role="radiogroup" aria-label="거래 장소">
            {METHOD_OPTIONS.map(({ value, title, description, recommended }) => (
              <label
                key={value}
                className={`trade-apply-option ${
                  method === value ? 'trade-apply-option--selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="trade-method"
                  value={value}
                  checked={method === value}
                  onChange={() => setMethod(value)}
                />
                <span className="trade-apply-radio" />
                <div className="trade-apply-option-content">
                  <div className="trade-apply-option-title">
                    <strong>{title}</strong>
                    {recommended && <span className="trade-apply-badge">추천</span>}
                  </div>
                  <p>{description}</p>
                </div>
              </label>
            ))}
          </div>

          <label className="trade-apply-section-title" htmlFor="trade-apply-message">
            판매자에게 한마디 (선택)
          </label>
          <textarea
            id="trade-apply-message"
            className="trade-apply-textarea"
            rows={3}
            maxLength={MESSAGE_MAX_LENGTH}
            placeholder="예) 내일 오후에 중앙도서관 Safe Zone에서 가져갈게요!"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
        </section>

        <p className="trade-apply-notice">
          <img src={infoIcon} alt="" width={16} height={16} />
          신청 내용은 판매자에게 채팅으로 전달돼요.
        </p>
      </main>

      <footer className="trade-apply-footer">
        <button
          type="button"
          className="trade-apply-cancel"
          disabled={isSubmitting}
          onClick={() => navigate(-1)}
        >
          취소
        </button>
        <button
          type="button"
          className="trade-apply-submit"
          disabled={isOwner || isSoldOut || isSubmitting}
          onClick={() => void handleSubmit()}
        >
          {submitLabel}
        </button>
      </footer>
    </div>
  );
}
