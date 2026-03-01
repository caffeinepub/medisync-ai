import { useInternetIdentity } from './useInternetIdentity';
import { useGetCallerUserProfile } from './useQueries';
import { roleFromString, type AppRole, ROLE_PERMISSIONS } from '../types/roles';

export function useRole() {
  const { identity } = useInternetIdentity();
  const { data: userProfile, isLoading, isFetched } = useGetCallerUserProfile();

  const isAuthenticated = !!identity;
  const role: AppRole = userProfile ? roleFromString(userProfile.role) : 'unknown';
  const permissions = ROLE_PERMISSIONS[role];

  return {
    role,
    permissions,
    isAuthenticated,
    isLoading,
    isFetched,
    isDoctor: role === 'doctor',
    isPhysiotherapist: role === 'physiotherapist',
    isClinicAdmin: role === 'clinicAdmin',
    isStaff: role === 'staff',
    isPatient: role === 'patient',
    isProvider: role === 'doctor' || role === 'physiotherapist',
    canAccess: (permission: keyof typeof permissions) => permissions[permission],
  };
}
