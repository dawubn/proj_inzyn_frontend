import { useQuery } from '@tanstack/react-query';

import {
  getValidationProfile,
  listValidationProfiles,
  PRIVATE_PROFILES_QUERY,
} from '@/api/validationProfiles';
import { useMe } from '@/hooks/auth/useMe';

export function useValidationProfiles() {
  const { data: user } = useMe();
  return useQuery({
    queryKey: [...PRIVATE_PROFILES_QUERY, user?.id],
    queryFn: listValidationProfiles,
    enabled: Boolean(user?.id),
  });
}

export function useValidationProfile(profileId?: string) {
  const { data: user } = useMe();
  return useQuery({
    queryKey: [...PRIVATE_PROFILES_QUERY, user?.id, profileId],
    queryFn: () => getValidationProfile(profileId!),
    enabled: Boolean(user?.id && profileId),
    staleTime: 0,
  });
}
