import { useQuery } from '@tanstack/react-query';

import { getMyProfile } from '@/api/profile';
import { QUERY_KEYS } from '@/constants/queryKeys';

export function useMyProfile(userId: string) {
  return useQuery({
    queryKey: QUERY_KEYS.myProfile(userId),
    queryFn: getMyProfile,
    enabled: userId !== '',
    staleTime: 0,
    refetchOnWindowFocus: true,
  });
}
