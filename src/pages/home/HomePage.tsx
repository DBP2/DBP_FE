import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { getPosts, getCategories } from '@/api/post';
import searchIcon from '@/assets/images/search.svg';
import bannerImage from '@/assets/images/banner.svg';
import Thumbnail from '@/components/common/Thumbnail/Thumbnail';
import { useFavorites } from '@/hooks/useFavorites';
import { getPostDetailPath, ROUTES } from '@/router/routes';
import { formatRelativeTime } from '@/utils/formatRelativeTime';

import './HomePage.css';

export default function HomePage() {
    const navigate = useNavigate();
    const { isFavorite, toggleFavorite } = useFavorites();

    const {
        data = [],
        isLoading,
        isError,
    } = useQuery({
        queryKey: ['posts'],
        queryFn: () => getPosts(),
    });

    const { data: categories = [] } = useQuery({
        queryKey: ['categories'],
        queryFn: getCategories,
    });

    const posts = data.filter((post) => post.status === 'ON_SALE');

    return (
        <section className="home-page">
            <h1 className="home-page__title">게시판</h1>

            <button
                type="button"
                className="home-page__search"
                onClick={() => navigate(ROUTES.SEARCH)}
                aria-label="교재 검색 페이지로 이동"
            >
                <img src={searchIcon} alt="" />
                <span>과목명, 교재명을 검색해 보세요</span>
            </button>

            <div className="home-page__banner">
                <img src={bannerImage} alt="새 학기 교재 모아보기" />
            </div>

            <div className="home-page__list-header">
                <h2 className="home-page__list-title">
                    거래 가능한 게시글
                </h2>

                <span className="home-page__sort">최신순</span>
            </div>

            <div className="home-page__post-list">
                {isLoading ? (
                    <p>게시글을 불러오는 중입니다.</p>
                ) : isError ? (
                    <p>게시글을 불러오지 못했습니다.</p>
                ) : posts.length === 0 ? (
                    <p>현재 거래 가능한 게시글이 없습니다.</p>
                ) : (
                    posts.map((post) => {
                        const postId = Number(post.id);
                        const isPostFavorite = isFavorite(postId);

                        const category = categories.find(
                            (item) => item.id === post.categoryId,
                        );

                        return (
                            <div
                                className="home-page__post-card"
                                key={post.id}
                                role="link"
                                tabIndex={0}
                                onClick={() =>
                                    navigate(getPostDetailPath(post.id))
                                }
                                onKeyDown={(event) => {
                                    if (event.target !== event.currentTarget) {
                                        return;
                                    }

                                    if (
                                        event.key === 'Enter' ||
                                        event.key === ' '
                                    ) {
                                        event.preventDefault();
                                        navigate(getPostDetailPath(post.id));
                                    }
                                }}
                            >
                                <Thumbnail
                                    src={post.images[0] ?? ''}
                                    alt={post.title}
                                    size={88}
                                    radius={12}
                                />

                                <div className="home-page__post-info">
                                    <div className="home-page__post-tags">
                                        <span className="home-page__tag-sale">
                                            판매
                                        </span>

                                        <span className="home-page__tag-book">
                                            교재
                                        </span>
                                    </div>

                                    <h3>{post.title}</h3>

                                    <p>
                                        {category?.college || '학과 미등록'}
                                        {' · '}
                                        {formatRelativeTime(post.createdAt)}
                                    </p>

                                    <div className="home-page__post-bottom">
                                        <strong>
                                            {post.price.toLocaleString('ko-KR')}원
                                        </strong>

                                        <button
                                            type="button"
                                            className={`home-page__favorite ${
                                                isPostFavorite
                                                    ? 'home-page__favorite--active'
                                                    : ''
                                            }`}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                toggleFavorite(postId);
                                            }}
                                            aria-label={
                                                isPostFavorite
                                                    ? '찜 취소'
                                                    : '찜하기'
                                            }
                                            aria-pressed={isPostFavorite}
                                        >
                                            <svg
                                                width="18"
                                                height="18"
                                                viewBox="0 0 24 24"
                                                fill={
                                                    isPostFavorite
                                                        ? '#EF4444'
                                                        : 'none'
                                                }
                                                stroke={
                                                    isPostFavorite
                                                        ? '#EF4444'
                                                        : '#6B7684'
                                                }
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l7.78-7.78a5.5 5.5 0 0 0 0-7.78Z" />
                                            </svg>

                                            <span>
                                                {post.favoriteCount +
                                                    Number(isPostFavorite)}
                                            </span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            <button
                type="button"
                className="home-page__write-button"
                onClick={() => navigate(ROUTES.POST_CREATE)}
                aria-label="새 게시글 작성"
            >
                <span className="home-page__write-plus">+</span>
                <span>글쓰기</span>
            </button>
        </section>
    );
}