import { useNavigate } from 'react-router';

import Thumbnail from '@/components/common/Thumbnail/Thumbnail';
import { useFavorites } from '@/hooks/useFavorites';
import { getPostDetailPath } from '@/router/routes';

import './PostCard.css';

export interface PostCardItem {
  id: number;
  title: string;
  price: number;
  college: string;
  createdAt: string;
  images: string[];
  favoriteCount: number;
}

interface PostCardProps {
  post: PostCardItem;
}

export default function PostCard({ post }: PostCardProps) {
  const navigate = useNavigate();
  const { isFavorite, toggleFavorite } = useFavorites();
  const isPostFavorite = isFavorite(post.id);
  const openDetail = () => navigate(getPostDetailPath(String(post.id)));

  return (
    <div
      className="post-card"
      role="link"
      tabIndex={0}
      onClick={openDetail}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) {
          return;
        }

        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openDetail();
        }
      }}
    >
      <Thumbnail src={post.images[0] ?? ''} alt={post.title} size={88} radius={12} />

      <div className="post-card__info">
        <div className="post-card__tags">
          <span className="post-card__tag-sale">판매</span>

          <span className="post-card__tag-book">교재</span>
        </div>

        <h3>{post.title}</h3>

        <p>
          {post.college}
          {' · '}
          {post.createdAt}
        </p>

        <div className="post-card__bottom">
          <strong>{post.price.toLocaleString('ko-KR')}원</strong>

          <button
            type="button"
            className={`post-card__favorite ${isPostFavorite ? 'post-card__favorite--active' : ''}`}
            onClick={(event) => {
              event.stopPropagation();
              toggleFavorite(post.id);
            }}
            aria-label={isPostFavorite ? '찜 취소' : '찜하기'}
            aria-pressed={isPostFavorite}
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill={isPostFavorite ? '#EF4444' : 'none'}
              stroke={isPostFavorite ? '#EF4444' : '#6B7684'}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78a5.5 5.5 0 0 0 0-7.78Z" />
            </svg>

            <span>{post.favoriteCount + Number(isPostFavorite)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
