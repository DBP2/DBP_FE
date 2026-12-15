import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router';

import { getPosts, getCategories } from '@/api/post';
import searchIcon from '@/assets/images/search.svg';
import bannerImage from '@/assets/images/banner.svg';
import mascotImage from '@/assets/images/mascot_cheer.png';
import PostCard from '@/components/post/PostCard/PostCard';
import { ROUTES } from '@/router/routes';
import { formatRelativeTime } from '@/utils/formatRelativeTime';

import './HomePage.css';

export default function HomePage() {
  const navigate = useNavigate();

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

  const apiPosts = data
    .filter((post) => post.status === 'ON_SALE')
    .map((post) => ({
      id: Number(post.id),
      title: post.title,
      price: post.price,
      college: categories.find((item) => item.id === post.categoryId)?.college || '학과 미등록',
      createdAt: formatRelativeTime(post.createdAt),
      images: post.images,
      favoriteCount: post.favoriteCount,
    }));

  const posts = apiPosts;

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
        <h2 className="home-page__list-title">거래 가능한 게시글</h2>

        <span className="home-page__sort">최신순</span>
      </div>

      <div className="home-page__post-list">
        {isLoading && <p className="home-page__state">게시글을 불러오는 중이에요</p>}

        {isError && <p className="home-page__state">게시글을 불러오지 못했어요</p>}

        {posts.length === 0 && !isLoading && !isError ? (
          <div className="home-page__empty">
            <img className="home-page__empty-image" src={mascotImage} alt="" />
            <p className="home-page__empty-title">아직 올라온 게시글이 없어요</p>
            <p className="home-page__empty-desc">
              우리 학교 첫 교재를 올려 보세요.
              <br />
              오른쪽 아래 글쓰기 버튼으로 시작할 수 있어요.
            </p>
          </div>
        ) : (
          posts.map((post) => <PostCard key={post.id} post={post} />)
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
