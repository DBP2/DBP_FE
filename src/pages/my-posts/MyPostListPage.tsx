import { useQuery } from '@tanstack/react-query';

import { getCategories, getPosts } from '@/api/post';
import ErrorState from '@/components/common/ErrorState/ErrorState';
import PageHeader from '@/components/common/PageHeader/PageHeader';
import PostCard from '@/components/post/PostCard/PostCard';
import { useFavorites } from '@/hooks/useFavorites';
import { useAuthStore } from '@/store/authStore';
import { formatRelativeTime } from '@/utils/formatRelativeTime';

import './MyPostListPage.css';

type ListMode = 'posts' | 'favorites';

const COPY: Record<ListMode, { title: string; empty: string; hint: string }> = {
  posts: {
    title: '내 게시글',
    empty: '판매 중인 게시글이 없어요',
    hint: '판매 중인 게시글만 보여요.',
  },
  favorites: {
    title: '관심 목록',
    empty: '관심 있는 게시글이 없어요',
    hint: '하트를 누른 판매 중인 게시글이 보여요.',
  },
};

interface MyPostListPageProps {
  mode: ListMode;
}

export default function MyPostListPage({ mode }: MyPostListPageProps) {
  const userId = useAuthStore((state) => state.user?.id ?? '');
  const { favorites } = useFavorites();
  const copy = COPY[mode];

  const {
    data = [],
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['posts'],
    queryFn: () => getPosts(),
    staleTime: 0,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  });

  const posts = data
    .filter((post) =>
      mode === 'posts' ? post.writerId === userId : favorites.includes(Number(post.id)),
    )
    .map((post) => ({
      id: Number(post.id),
      title: post.title,
      price: post.price,
      college: categories.find((item) => item.id === post.categoryId)?.college || '학과 미등록',
      createdAt: formatRelativeTime(post.createdAt),
      images: post.images,
      favoriteCount: post.favoriteCount,
    }));

  return (
    <section className="my-post-list">
      <PageHeader className="my-post-list__header" title={copy.title} />

      <div className="my-post-list__body">
        {isError ? (
          <ErrorState message="게시글을 불러오지 못했어요" onRetry={() => void refetch()} />
        ) : isPending ? (
          <p className="my-post-list__state">게시글을 불러오는 중이에요</p>
        ) : posts.length === 0 ? (
          <p className="my-post-list__state">{copy.empty}</p>
        ) : (
          <>
            <p className="my-post-list__hint">
              {copy.hint} 총 {posts.length}개
            </p>
            <div className="my-post-list__items">
              {posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
