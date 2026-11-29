import { useQuery } from '@tanstack/react-query';

import { getUserProfile } from '@/api/user';

interface PostSellerCardProps {
    writerId: string;
}

export default function PostSellerCard({
    writerId,
}: PostSellerCardProps) {
    const { data: seller, isLoading } = useQuery({
        queryKey: ['post-seller', writerId],
        queryFn: () => getUserProfile(writerId),
        enabled: Boolean(writerId),
        staleTime: 300000,
        retry: false,
    });

    const sellerName = seller?.name ?? '판매자';

    return (
        <section className="post-detail-seller">
            <div
                className="post-detail-avatar"
                style={{
                    overflow: 'hidden',
                    background:
                        'linear-gradient(135deg, #a5b0f7, #98cff4)',
                }}
            >
                {seller?.profileImage ? (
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
                    <strong>
                        {isLoading ? '불러오는 중' : sellerName}
                    </strong>

                    {seller?.schoolVerified && (
                        <span className="post-detail-verified">
                            학교인증
                        </span>
                    )}
                </div>

                <p>
                    {seller?.schoolName ?? '학교 정보 없음'}
                    {' · 거래 —회'}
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
                    </span>
                    {' —'}
                </strong>

                <span>
                    신뢰등급 {seller?.trustGrade ?? '—'}
                </span>
            </div>
        </section>
    );
}