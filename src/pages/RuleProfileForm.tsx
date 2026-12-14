import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';

import {
  createValidationProfile,
  listValidationTemplates,
  PRIVATE_PROFILES_QUERY,
  updateValidationProfile,
  type ValidationProfileWrite,
} from '@/api/validationProfiles';
import { Button } from '@/components/ui/button';
import ProfileEditor from '@/features/profiles/ProfileEditor';
import { profileOutlineButtonClass, profilePageClass } from '@/features/profiles/profileStyles';
import { useValidationProfile } from '@/hooks/analysis/useValidationProfiles';
import { useMe } from '@/hooks/auth/useMe';
import { ADMIN_QUERY } from '@/api/admin';
import { adminUserProfilesUrl } from '@/lib/adminRoutes';
import { PROFILES_ROUTE } from '@/lib/profileRoutes';

export default function RuleProfileForm() {
  const { profileId, userId } = useParams();
  // An administrator editing a user's profile goes back to that user's page
  const returnTo = userId ? adminUserProfilesUrl(userId) : PROFILES_ROUTE;
  const { data: user } = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const catalogue = useQuery({
    queryKey: ['validation-profile-catalogue', user?.id],
    queryFn: listValidationTemplates,
    enabled: Boolean(user?.id),
  });
  const profile = useValidationProfile(profileId);
  const save = useMutation({
    mutationFn: ({ data, revision }: { data: ValidationProfileWrite; revision?: number }) => {
      if (!profileId) return createValidationProfile(data);
      if (!revision) throw new Error('Could not load the profile to edit.');
      return updateValidationProfile(profileId, revision, data);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: PRIVATE_PROFILES_QUERY });
      if (userId) await queryClient.invalidateQueries({ queryKey: ADMIN_QUERY });
      navigate(returnTo, { replace: true, state: { notice: 'Custom profile saved.' } });
    },
  });

  const loadError = profile.error || (!catalogue.data && catalogue.error);
  if (loadError) {
    return (
      <div className={`${profilePageClass} space-y-3`}>
        <p role="alert" className="text-sm text-red-700">
          {loadError.message}
        </p>
        <Button asChild variant="outline" className={profileOutlineButtonClass}>
          <Link to={returnTo}>
            {userId ? "Back to the user's profiles" : 'Back to custom profiles'}
          </Link>
        </Button>
      </div>
    );
  }

  const loadingProfile =
    profileId && (!profile.data || (profile.isFetching && !profile.isFetchedAfterMount));
  if (!catalogue.data || loadingProfile) {
    return (
      <p role="status" className={`${profilePageClass} text-sm text-gray-600`}>
        Loading profile editor…
      </p>
    );
  }

  return (
    <ProfileEditor
      key={profileId ?? 'new'}
      catalogue={catalogue.data}
      profile={profile.data}
      saving={save.isPending}
      saveError={save.error?.message ?? ''}
      onCancel={() => navigate(returnTo)}
      onSave={(data, revision) => save.mutate({ data, revision })}
    />
  );
}
