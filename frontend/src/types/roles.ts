export type AppRole = 'doctor' | 'physiotherapist' | 'clinicAdmin' | 'staff' | 'patient' | 'unknown';

export interface RolePermissions {
  canViewBilling: boolean;
  canManageDoctors: boolean;
  canManageBranches: boolean;
  canBookAppointments: boolean;
  canManagePatients: boolean;
  canViewOwnProfile: boolean;
  canViewPatientEMR: boolean;
  canManageIPD: boolean;
  canViewDashboard: boolean;
  canManageExercises: boolean;
  canViewQueue: boolean;
  canWritePrescriptions: boolean;
}

export const ROLE_PERMISSIONS: Record<AppRole, RolePermissions> = {
  clinicAdmin: {
    canViewBilling: true,
    canManageDoctors: true,
    canManageBranches: true,
    canBookAppointments: true,
    canManagePatients: true,
    canViewOwnProfile: true,
    canViewPatientEMR: true,
    canManageIPD: true,
    canViewDashboard: true,
    canManageExercises: false,
    canViewQueue: true,
    canWritePrescriptions: false,
  },
  doctor: {
    canViewBilling: false,
    canManageDoctors: false,
    canManageBranches: false,
    canBookAppointments: true,
    canManagePatients: false,
    canViewOwnProfile: true,
    canViewPatientEMR: true,
    canManageIPD: true,
    canViewDashboard: false,
    canManageExercises: false,
    canViewQueue: true,
    canWritePrescriptions: true,
  },
  physiotherapist: {
    canViewBilling: false,
    canManageDoctors: false,
    canManageBranches: false,
    canBookAppointments: true,
    canManagePatients: false,
    canViewOwnProfile: true,
    canViewPatientEMR: true,
    canManageIPD: false,
    canViewDashboard: false,
    canManageExercises: true,
    canViewQueue: true,
    canWritePrescriptions: true,
  },
  staff: {
    canViewBilling: false,
    canManageDoctors: false,
    canManageBranches: false,
    canBookAppointments: true,
    canManagePatients: true,
    canViewOwnProfile: true,
    canViewPatientEMR: false,
    canManageIPD: true,
    canViewDashboard: false,
    canManageExercises: false,
    canViewQueue: true,
    canWritePrescriptions: false,
  },
  patient: {
    canViewBilling: false,
    canManageDoctors: false,
    canManageBranches: false,
    canBookAppointments: true,
    canManagePatients: false,
    canViewOwnProfile: true,
    canViewPatientEMR: false,
    canManageIPD: false,
    canViewDashboard: false,
    canManageExercises: false,
    canViewQueue: false,
    canWritePrescriptions: false,
  },
  unknown: {
    canViewBilling: false,
    canManageDoctors: false,
    canManageBranches: false,
    canBookAppointments: false,
    canManagePatients: false,
    canViewOwnProfile: false,
    canViewPatientEMR: false,
    canManageIPD: false,
    canViewDashboard: false,
    canManageExercises: false,
    canViewQueue: false,
    canWritePrescriptions: false,
  },
};

export const ROLE_LABELS: Record<AppRole, string> = {
  clinicAdmin: 'Clinic Admin',
  doctor: 'Doctor',
  physiotherapist: 'Physiotherapist',
  staff: 'Staff',
  patient: 'Patient',
  unknown: 'Unknown',
};

export const ROLE_COLORS: Record<AppRole, string> = {
  clinicAdmin: 'bg-purple-100 text-purple-800',
  doctor: 'bg-blue-100 text-blue-800',
  physiotherapist: 'bg-green-100 text-green-800',
  staff: 'bg-orange-100 text-orange-800',
  patient: 'bg-teal-100 text-teal-800',
  unknown: 'bg-gray-100 text-gray-800',
};

export function roleFromString(role: string): AppRole {
  const map: Record<string, AppRole> = {
    clinicAdmin: 'clinicAdmin',
    doctor: 'doctor',
    physiotherapist: 'physiotherapist',
    staff: 'staff',
    patient: 'patient',
  };
  return map[role] ?? 'unknown';
}
