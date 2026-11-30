export const PROFILES_ROUTE = '/rule-profiles';
export const NEW_PROFILE_ROUTE = `${PROFILES_ROUTE}/new`;
export const EDIT_PROFILE_ROUTE = `${PROFILES_ROUTE}/:profileId/edit`;

export function editProfileUrl(profileId: string) {
  return EDIT_PROFILE_ROUTE.replace(':profileId', encodeURIComponent(profileId));
}
