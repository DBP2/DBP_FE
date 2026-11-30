import { useQuery } from '@tanstack/react-query';

import { getUserProfile } from '@/api/user';
import { mockPosts } from '@/mocks/posts';

interface PostSellerCardProps {
  writerId: string;
  isMockPost?: boolean;
}

export default function PostSellerCard({ writerId, isMockPost = false }: PostSellerCardProps) {
  const mockSeller = isMockPost ? mockPosts.find((post) => post.sellerId === writerId) : undefined;

  const { data: seller, isLoading } = useQuery({
    queryKey: ['post-seller', writerId],
    queryFn: () => getUserProfile(writerId),
    enabled: Boolean(writerId) && !isMockPost,
    staleTime: 300000,
    retry: false,
  });

  const sellerName = mockSeller?.sellerName ?? seller?.name ?? '판매자';

  const schoolVerified = mockSeller?.sellerVerified ?? seller?.schoolVerified ?? false;

  const schoolName = mockSeller?.seller ?? seller?.schoolName ?? '학교 정보 없음';

  const tradeCount = mockSeller?.sellerTradeCount ?? '—';
  const rating = mockSeller?.sellerRating.toFixed(1) ?? '—';

  return (
    <section className="post-detail-seller">
      <div
        className="post-detail-avatar"
        style={{
          overflow: 'hidden',
          background: 'linear-gradient(135deg, #a5b0f7, #98cff4)',
        }}
      >
        {!isMockPost && seller?.profileImage ? (
          <img
            src={seller.profileImage}
            alt={sellerName}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
            }}
          />
        ) : (
          sellerName.charAt(0)
        )}
      </div>

      <div className="post-detail-seller-info">
        <div className="post-detail-seller-name">
          <strong>{!isMockPost && isLoading ? '불러오는 중' : sellerName}</strong>

          {schoolVerified && <span className="post-detail-verified">학교인증</span>}
        </div>

        <p>
          {schoolName}
          {' · 거래 '}
          {tradeCount}회
        </p>
      </div>

      <div className="post-detail-rating">
        <strong
          style={{
            color: '#5265d9',
            fontSize: '16px',
            fontWeight: 700,
          }}
        >
          <span
            style={{
              color: '#e5a83e',
              fontSize: '16px',
            }}
          >
            ★
          </span>{' '}
          {rating}
        </strong>

        <span>신뢰등급 {isMockPost ? '—' : (seller?.trustGrade ?? '—')}</span>
      </div>
    </section>
  );
}
