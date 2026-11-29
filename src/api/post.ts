import { request } from '@/api/client';
import type { CreatePostRequest, CreatePostResponse } from '@/types/post';

export interface Category {
    id: string;
    name: string;
    college: string;
    grade: number | null;
    classification: string;
}

export interface PostResponse {
    id: string;
    writerId: string;
    categoryId: string;
    title: string;
    subject: string;
    description: string;
    price: number;
    available: string | null;
    availableTime: string | null;
    status: 'ON_SALE' | 'SOLD_OUT';
    viewCount: number;
    favoriteCount: number;
    createdAt: string;
    images: string[];
}

export interface PostSearchParams {
    keyword?: string;
    classification?: string;
    college?: string;
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
}

export function getCategories(): Promise<Category[]> {
    return request<Category[]>('/categories');
}

export function getPosts(params: PostSearchParams = {}): Promise<PostResponse[]> {
    const query = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
            query.set(key, String(value));
        }
    });

    const search = query.toString();

    return request<PostResponse[]>(search ? `/posts?${search}` : '/posts');
}

export function getPost(postId: string): Promise<PostResponse> {
    return request<PostResponse>(`/posts/${postId}`);
}

async function toFormData(post: CreatePostRequest): Promise<FormData> {
    const categories = await getCategories();

    const category = categories.find(
        (item) =>
            (item.classification === post.category || item.name === post.category) &&
            item.college === post.department,
    );

    if (!category) {
        throw new Error('카테고리 정보를 찾을 수 없어요');
    }

    const formData = new FormData();

    formData.append('categoryId', category.id);
    formData.append('title', post.title);
    formData.append('subject', post.courseName);
    formData.append('description', post.description);
    formData.append('price', String(post.price));
    formData.append('availableTime', post.availableTime);

    post.images.forEach((image) => {
        formData.append('photos', image);
    });

    return formData;
}

export async function createPost(
    post: CreatePostRequest,
): Promise<CreatePostResponse> {
    return request<CreatePostResponse>('/posts', {
        method: 'POST',
        body: await toFormData(post),
    });
}

export async function updatePost(
    postId: string,
    post: CreatePostRequest,
): Promise<CreatePostResponse> {
    return request<CreatePostResponse>(`/posts/${postId}`, {
        method: 'PUT',
        body: await toFormData(post),
    });
}

export function deletePost(postId: string): Promise<void> {
    return request<void>(`/posts/${postId}`, {
        method: 'DELETE',
    });
}

export function updatePostStatus(
    postId: string,
    status: 'ON_SALE' | 'SOLD_OUT',
): Promise<{ id: string; status: string }> {
    return request(`/posts/${postId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
    });
}