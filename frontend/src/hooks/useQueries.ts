import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useActor } from './useActor';
import {
  type UserProfile,
  type DoctorProfile,
  type PatientProfile,
  type Notification,
  type Exercise,
  type TimeSlot,
  type ServiceLocation,
  AppointmentType,
  AppointmentStatus,
} from '../backend';
import type { Principal } from '@icp-sdk/core/principal';

// ── Local User Profile (phone-based, stored in localStorage) ─────────────────
// Since this app uses phone number auth (not Internet Identity), the UserProfile
// (name + role) is stored locally keyed by phone number.

const LOCAL_PROFILE_KEY_PREFIX = 'medisync_profile_';

function getLocalProfileKey(phoneNumber: string) {
  return `${LOCAL_PROFILE_KEY_PREFIX}${phoneNumber}`;
}

export function getLocalUserProfile(phoneNumber: string): UserProfile | null {
  try {
    const raw = localStorage.getItem(getLocalProfileKey(phoneNumber));
    if (!raw) return null;
    return JSON.parse(raw) as UserProfile;
  } catch {
    return null;
  }
}

export function saveLocalUserProfile(phoneNumber: string, profile: UserProfile): void {
  localStorage.setItem(getLocalProfileKey(phoneNumber), JSON.stringify(profile));
}

export function useGetCallerUserProfile() {
  const phoneNumber = sessionStorage.getItem('medisync_mobile_session');

  const query = useQuery<UserProfile | null>({
    queryKey: ['currentUserProfile', phoneNumber],
    queryFn: async () => {
      if (!phoneNumber) return null;
      return getLocalUserProfile(phoneNumber);
    },
    enabled: !!phoneNumber,
    retry: false,
  });

  return {
    ...query,
    isLoading: query.isLoading,
    isFetched: query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      const phoneNumber = sessionStorage.getItem('medisync_mobile_session');
      if (!phoneNumber) throw new Error('No phone session found');
      saveLocalUserProfile(phoneNumber, profile);
    },
    onSuccess: () => {
      const phoneNumber = sessionStorage.getItem('medisync_mobile_session');
      queryClient.invalidateQueries({ queryKey: ['currentUserProfile', phoneNumber] });
    },
  });
}

// ── Doctor Profile ────────────────────────────────────────────────────────────

export function useGetDoctorProfile(phoneNumber: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<DoctorProfile | null>({
    queryKey: ['doctorProfile', phoneNumber],
    queryFn: async () => {
      if (!actor || !phoneNumber) return null;
      return actor.getDoctorProfile(phoneNumber);
    },
    enabled: !!actor && !actorFetching && !!phoneNumber,
  });
}

export function useCreateDoctorProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      phoneNumber,
      name,
      specialisation,
    }: {
      phoneNumber: string;
      name: string;
      specialisation: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createDoctorProfile(phoneNumber, name, specialisation);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['doctorProfile'] });
    },
  });
}

export function useAddTimeSlot() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ phoneNumber, timeSlot }: { phoneNumber: string; timeSlot: TimeSlot }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addTimeSlot(phoneNumber, timeSlot);
    },
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['doctorProfile', variables.phoneNumber] });
    },
  });
}

// ── Patient Profile ───────────────────────────────────────────────────────────

export function useGetPatientProfile(phoneNumber: string | null) {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<PatientProfile | null>({
    queryKey: ['patientProfile', phoneNumber],
    queryFn: async () => {
      if (!actor || !phoneNumber) return null;
      return actor.getPatientProfile(phoneNumber);
    },
    enabled: !!actor && !actorFetching && !!phoneNumber,
  });
}

export function useCreatePatientProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      phoneNumber,
      name,
      address,
      chronicDiseases,
    }: {
      phoneNumber: string;
      name: string;
      address: string;
      chronicDiseases: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.createPatientProfile(phoneNumber, name, address, chronicDiseases);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientProfile'] });
    },
  });
}

export function useLinkFamilyMember() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      myPhoneNumber,
      familyMemberPhoneNumber,
    }: {
      myPhoneNumber: string;
      familyMemberPhoneNumber: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.linkFamilyMember(myPhoneNumber, familyMemberPhoneNumber);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patientProfile'] });
    },
  });
}

// ── Appointments ──────────────────────────────────────────────────────────────

export function useBookAppointment() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      patient,
      provider,
      appointmentType,
      startTime,
      endTime,
      location,
    }: {
      patient: Principal;
      provider: Principal;
      appointmentType: AppointmentType;
      startTime: bigint;
      endTime: bigint;
      location: ServiceLocation | null;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.bookAppointment(patient, provider, appointmentType, startTime, endTime, location);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

export function useUpdateAppointmentStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      appointmentId,
      status,
    }: {
      appointmentId: bigint;
      status: AppointmentStatus;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.updateAppointmentStatus(appointmentId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['appointments'] });
    },
  });
}

// ── Notifications ─────────────────────────────────────────────────────────────

export function useGetUserNotifications() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Notification[]>({
    queryKey: ['notifications'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserNotifications();
    },
    enabled: !!actor && !actorFetching,
    refetchInterval: 60000,
  });
}

export function useMarkNotificationAsRead() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (index: bigint) => {
      if (!actor) throw new Error('Actor not available');
      return actor.markNotificationAsRead(index);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
}

// ── Exercises ─────────────────────────────────────────────────────────────────

export function useGetAllExercises() {
  const { actor, isFetching: actorFetching } = useActor();

  return useQuery<Exercise[]>({
    queryKey: ['exercises'],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllExercises();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddExercise() {
  const { actor } = useActor();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      name,
      description,
      videoUrl,
      bodyRegion,
    }: {
      name: string;
      description: string;
      videoUrl: string;
      bodyRegion: string;
    }) => {
      if (!actor) throw new Error('Actor not available');
      return actor.addExercise(name, description, videoUrl, bodyRegion);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
    },
  });
}
