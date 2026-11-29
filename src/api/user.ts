import { request } from '@/api/client';

export interface PublicUserProfile {
    id: string;
    name: string;
    profileImage: string | null;
    introduction: string | null;
    trustGrade: string;
    schoolVerified: boolean;
    schoolName: string | null;
}

export function getUserProfile(
    userId: string,
): Promise<PublicUserProfile> {
    return request<PublicUserProfile>(
        `/users/${encodeURIComponent(userId)}`,
    );
}