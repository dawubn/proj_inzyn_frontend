export const ADMIN_ROUTE = '/admin';
export const ADMIN_USERS_ROUTE = `${ADMIN_ROUTE}/users`;
export const ADMIN_USER_ROUTE = `${ADMIN_USERS_ROUTE}/:userId`;
export const ADMIN_USER_ANALYSES_ROUTE = `${ADMIN_USER_ROUTE}/analyses`;
export const ADMIN_USER_PROFILES_ROUTE = `${ADMIN_USER_ROUTE}/profiles`;
export const ADMIN_USER_PROFILE_EDIT_ROUTE = `${ADMIN_USER_PROFILES_ROUTE}/:profileId/edit`;
export const ADMIN_SETTINGS_ROUTE = `${ADMIN_ROUTE}/settings`;
/** Former log page; the log viewer is now at the bottom of the overview */
export const ADMIN_LOGS_ROUTE = `${ADMIN_ROUTE}/logs`;

function withUser(route: string, userId: string) {
  return route.replace(':userId', encodeURIComponent(userId));
}

export function adminUserAnalysesUrl(userId: string) {
  return withUser(ADMIN_USER_ANALYSES_ROUTE, userId);
}

export function adminUserProfilesUrl(userId: string) {
  return withUser(ADMIN_USER_PROFILES_ROUTE, userId);
}

export function adminUserProfileEditUrl(userId: string, profileId: string) {
  return withUser(ADMIN_USER_PROFILE_EDIT_ROUTE, userId).replace(
    ':profileId',
    encodeURIComponent(profileId),
  );
}
