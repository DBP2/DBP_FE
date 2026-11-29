import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router';

import {
    getPost,
    getCategories,
    deletePost,
    updatePostStatus,
} from '@/api/post';
import heartIcon from '@/assets/images/heart.svg';
import editIcon from '@/assets/images/edit.svg';
import tradeStatusIcon from '@/assets/images/trade-status.svg';
import trashIcon from '@/assets/images/trash.svg';
import { useFavorites } from '@/hooks/useFavorites';
import { useAuthStore } from '@/store/authStore';
import { getPostEditPath } from '@/router/routes';
import { formatRelativeTime } from '@/utils/formatRelativeTime';

import PostSellerCard from './PostSellerCard';
import './PostDetailPage.css';

type PostStatus = 'ON_SALE' | 'SOLD_OUT';

export default function PostDetailPage() {
    const navigate = useNavigate();
    const { postId } = useParams();
    const queryClient = useQueryClient();
    const user = useAuthStore((state) => state.user);

    const [imageIndex, setImageIndex] = useState(0);
    const [showMenu, setShowMenu] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [showStatusMenu, setShowStatusMenu] = useState(false);
    const [saving, setSaving] = useState(false);

    const { isFavorite, toggleFavorite } = useFavorites();

    const {
        data: post,
        isLoading,
        isError,
    } = useQuery({
        queryKey: ['posts', postId],
        queryFn: () => getPost(postId!),
        enabled: Boolean(postId),
        refetchOnWindowFocus: false,
        retry: false,
    });

    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
    });

    if (isLoading) {
        return (
            <main className="post-detail-page">
                <div className="post-detail-empty">
                    <p>게시글을 불러오는 중입니다.</p>
                </div>
            </main>
        );
    }

    if (isError || !post) {
        return (
            <main className="post-detail-page">
                <div className="post-detail-empty">
                    <h2>게시글을 찾을 수 없습니다.</h2>
                    <p>삭제되었거나 불러올 수 없는 게시글입니다.</p>
                    <button type="button" onClick={() => navigate('/')}>
                        게시판으로 돌아가기
                    </button>
                </div>
            </main>
        );
    }

    const category = categories.find(
        (item) => item.id === post.categoryId,
    );

    const categoryName = category
        ? `${category.classification} · ${post.subject}`
        : post.subject;

    const images = post.images.slice(0, 10);
    const isSoldOut = post.status === 'SOLD_OUT';
    const isPostFavorite = isFavorite(Number(post.id));
    const isOwner = user?.id === post.writerId;

    const currentImageIndex = Math.min(
        imageIndex,
        Math.max(images.length - 1, 0),
    );

    const handleShare = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            window.alert('게시글 링크가 복사되었습니다.');
        } catch {
            window.alert('링크를 복사하지 못했습니다.');
        }
    };

    const handlePreviousImage = () => {
        if (images.length === 0) return;

        setImageIndex(
            (current) => (current - 1 + images.length) % images.length,
        );
    };

    const handleNextImage = () => {
        if (images.length === 0) return;

        setImageIndex((current) => (current + 1) % images.length);
    };

    const handleChat = () => {
        if (isOwner || isSoldOut) return;

        window.alert('채팅 기능은 연동 준비 중입니다.');
    };

    const handleTrade = () => {
        if (isOwner || isSoldOut) return;

        window.alert('거래 신청 기능은 연동 준비 중입니다.');
    };

    const handleEdit = () => {
        if (!isOwner || !postId) return;

        setShowMenu(false);
        navigate(getPostEditPath(postId));
    };

    const handleStatusChange = async (status: PostStatus) => {
        if (!postId || !isOwner || saving) return;

        setSaving(true);

        try {
            await updatePostStatus(postId, status);

            await queryClient.invalidateQueries({
                queryKey: ['posts'],
            });

            setShowStatusMenu(false);
            setShowMenu(false);

            window.alert(
                status === 'ON_SALE'
                    ? '판매 중으로 변경되었습니다.'
                    : '판매 완료로 변경되었습니다.',
            );
        } catch (error) {
            window.alert(
                error instanceof Error
                    ? error.message
                    : '거래 상태 변경에 실패했습니다.',
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!postId || !isOwner || saving) return;

        setSaving(true);

        try {
            await deletePost(postId);

            setShowDeleteConfirm(false);
            setShowMenu(false);

            navigate('/', { replace: true });

            await queryClient.invalidateQueries({
                queryKey: ['posts'],
                refetchType: 'inactive',
            });

            window.alert('게시글이 삭제되었습니다.');
        } catch (error) {
            window.alert(
                error instanceof Error
                    ? error.message
                    : '게시글 삭제에 실패했습니다.',
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="post-detail-page">
            <section className="post-detail-image-area">
                <header className="post-detail-header">
                    <button
                        className="post-detail-icon-button"
                        type="button"
                        aria-label="뒤로가기"
                        onClick={() => navigate(-1)}
                    >
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path
                                d="M15 18L9 12L15 6"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </button>

                    <div className="post-detail-header-actions">
                        <button
                            className="post-detail-icon-button"
                            type="button"
                            aria-label="공유하기"
                            onClick={handleShare}
                        >
                            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                <path
                                    d="M12 16V3M7 8L12 3L17 8M5 13V20H19V13"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>

                        {isOwner && (
                            <button
                                className="post-detail-icon-button"
                                type="button"
                                aria-label="더보기"
                                aria-expanded={showMenu}
                                onClick={() => setShowMenu((current) => !current)}
                            >
                                <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <circle cx="12" cy="5" r="1.8" />
                                    <circle cx="12" cy="12" r="1.8" />
                                    <circle cx="12" cy="19" r="1.8" />
                                </svg>
                            </button>
                        )}
                    </div>
                </header>

                {images.length > 0 && (
                    <img
                        className="post-detail-main-image"
                        src={images[currentImageIndex]}
                        alt={`${post.title} ${currentImageIndex + 1}번째 사진`}
                    />
                )}

                {images.length > 1 && (
                    <>
                        <button
                            className="post-detail-image-arrow post-detail-image-prev"
                            type="button"
                            aria-label="이전 사진"
                            onClick={handlePreviousImage}
                        >
                            ‹
                        </button>

                        <button
                            className="post-detail-image-arrow post-detail-image-next"
                            type="button"
                            aria-label="다음 사진"
                            onClick={handleNextImage}
                        >
                            ›
                        </button>
                    </>
                )}

                <div className="post-detail-image-count">
                    {images.length > 0 ? currentImageIndex + 1 : 0} / {images.length}
                </div>
            </section>

            <div className="post-detail-content">
                <PostSellerCard writerId={post.writerId} />

                <section className="post-detail-product">
                    <div className="post-detail-tags">
                        <span className={isSoldOut ? 'sold-out' : 'on-sale'}>
                            {isSoldOut ? '판매완료' : '판매중'}
                        </span>

                        <span>교재</span>
                        <span>{categoryName}</span>
                    </div>

                    <h1>{post.title}</h1>

                    <strong className="post-detail-price">
                        {post.price.toLocaleString('ko-KR')}원
                    </strong>

                    <p className="post-detail-meta">
                        {formatRelativeTime(post.createdAt)}
                        {' · 관심 '}
                        {post.favoriteCount + Number(isPostFavorite)}
                        {' · 조회 '}
                        {post.viewCount}
                    </p>
                </section>

                <section className="post-detail-description-card">
                    <h2>상세 설명</h2>

                    <p className="post-detail-description">
                        {post.description}
                    </p>
                </section>

                <section className="post-detail-card">
                    <h2>거래 조건</h2>

                    <div className="post-detail-condition-row">
                        <span>카테고리</span>
                        <strong>{category?.name ?? '미등록'}</strong>
                    </div>

                    <div className="post-detail-condition-row">
                        <span>학과</span>
                        <strong>{category?.college ?? '미등록'}</strong>
                    </div>

                    <div className="post-detail-condition-row">
                        <span>과목명</span>
                        <strong>{post.subject}</strong>
                    </div>

                    <div className="post-detail-condition-row">
                        <span>물품 상태</span>
                        <strong>정보 없음</strong>
                    </div>

                    <div className="post-detail-condition-row">
                        <span>거래 가능 시간</span>
                        <strong>{post.availableTime || '미등록'}</strong>
                    </div>

                    <div className="post-detail-condition-row">
                        <span>선호 거래 장소</span>
                        <strong className="post-detail-location">
                            정보 없음
                        </strong>
                    </div>
                </section>
            </div>

            {showMenu && isOwner && (
                <div className="post-detail-sheet-layer">
                    <button
                        type="button"
                        className="post-detail-sheet-backdrop"
                        aria-label="메뉴 닫기"
                        onClick={() => {
                            if (!showDeleteConfirm && !saving) {
                                setShowMenu(false);
                                setShowStatusMenu(false);
                            }
                        }}
                    />

                    <div
                        className="post-detail-sheet"
                        role="dialog"
                        aria-label="게시글 관리 메뉴"
                    >
                        <div className="post-detail-sheet-handle" />

                        {showStatusMenu ? (
                            <>
                                <button
                                    type="button"
                                    className="post-detail-sheet-item"
                                    disabled={saving}
                                    onClick={() => void handleStatusChange('ON_SALE')}
                                >
                                    <img src={tradeStatusIcon} alt="" />
                                    <span>
                                        판매 중
                                        {post.status === 'ON_SALE' ? ' (현재 상태)' : ''}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className="post-detail-sheet-item"
                                    disabled={saving}
                                    onClick={() => void handleStatusChange('SOLD_OUT')}
                                >
                                    <img src={tradeStatusIcon} alt="" />
                                    <span>
                                        판매 완료
                                        {post.status === 'SOLD_OUT' ? ' (현재 상태)' : ''}
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className="post-detail-sheet-item"
                                    disabled={saving}
                                    onClick={() => setShowStatusMenu(false)}
                                >
                                    <span>뒤로가기</span>
                                </button>
                            </>
                        ) : (
                            <>
                                <button
                                    type="button"
                                    className="post-detail-sheet-item"
                                    onClick={handleEdit}
                                >
                                    <img src={editIcon} alt="" />
                                    <span>게시글 수정</span>
                                </button>

                                <button
                                    type="button"
                                    className="post-detail-sheet-item"
                                    onClick={() => setShowStatusMenu(true)}
                                >
                                    <img src={tradeStatusIcon} alt="" />
                                    <span>
                                        거래 상태 변경 <small>(판매중 · 판매완료)</small>
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    className="post-detail-sheet-item post-detail-sheet-item-danger"
                                    onClick={() => setShowDeleteConfirm(true)}
                                >
                                    <img src={trashIcon} alt="" />
                                    <span>게시글 삭제</span>
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}

            {showDeleteConfirm && isOwner && (
                <div className="post-detail-confirm-layer">
                    <div
                        className="post-detail-confirm"
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="post-delete-title"
                        aria-describedby="post-delete-description"
                    >
                        <div className="post-detail-confirm-icon">
                            <img src={trashIcon} alt="" />
                        </div>

                        <h2 id="post-delete-title">
                            게시글을 삭제할까요?
                        </h2>

                        <p id="post-delete-description">
                            삭제한 게시글은 복구할 수 없어요.
                        </p>

                        <div className="post-detail-confirm-actions">
                            <button
                                type="button"
                                disabled={saving}
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                취소
                            </button>

                            <button
                                type="button"
                                className="post-detail-confirm-delete"
                                disabled={saving}
                                onClick={() => void handleDelete()}
                            >
                                {saving ? '삭제 중...' : '삭제'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <footer className="post-detail-bottom">
                {isOwner ? (
                    <>
                        <button
                            className="post-detail-chat"
                            type="button"
                            onClick={handleEdit}
                        >
                            게시글 수정
                        </button>

                        <button
                            className="post-detail-trade"
                            type="button"
                            onClick={() => {
                                setShowMenu(true);
                                setShowStatusMenu(true);
                            }}
                        >
                            거래 상태 변경
                        </button>
                    </>
                ) : (
                    <>
                        <button
                            className={`post-detail-favorite ${isPostFavorite ? 'active' : ''}`}
                            type="button"
                            aria-label={isPostFavorite ? '찜 취소' : '찜하기'}
                            aria-pressed={isPostFavorite}
                            onClick={() => toggleFavorite(Number(post.id))}
                        >
                            <img src={heartIcon} alt="" />
                        </button>

                        <button
                            className="post-detail-chat"
                            type="button"
                            onClick={handleChat}
                            disabled={isSoldOut}
                        >
                            채팅하기
                        </button>

                        <button
                            className="post-detail-trade"
                            type="button"
                            onClick={handleTrade}
                            disabled={isSoldOut}
                        >
                            {isSoldOut ? '판매 완료' : '거래 신청'}
                        </button>
                    </>
                )}
            </footer>
        </main>
    );
}
