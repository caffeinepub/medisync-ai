import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export interface Exercise {
    id: bigint;
    bodyRegion: string;
    name: string;
    description: string;
    videoUrl: string;
}
export interface TimeSlot {
    startTime: bigint;
    weekday: Weekday;
    endTime: bigint;
    validFrom?: Time;
    recurring: boolean;
    validTo?: Time;
    consultationType: ConsultationType;
}
export type Time = bigint;
export interface DoctorProfile {
    timeSlots: Array<TimeSlot>;
    name: string;
    availableConsultations: Array<ConsultationType>;
    phoneNumber: string;
    specialisation: string;
    serviceAreas: Array<ServiceLocation>;
}
export interface Notification {
    read: boolean;
    recipient: Principal;
    message: string;
    timestamp: Time;
}
export interface PatientProfile {
    uploadedDocuments: Array<ExternalBlob>;
    insuranceProvider: string;
    name: string;
    address: string;
    linkedFamilyMembers: Array<PatientProfile>;
    chronicDiseases: string;
    phoneNumber: string;
}
export interface ServiceLocation {
    city: string;
    postalCode: string;
    state: string;
    address: string;
    coordinates: [number, number];
}
export interface UserProfile {
    name: string;
    role: string;
}
export enum AppointmentStatus {
    scheduled = "scheduled",
    noShow = "noShow",
    cancelled = "cancelled",
    completed = "completed",
    inProgress = "inProgress"
}
export enum AppointmentType {
    onlineConsultation = "onlineConsultation",
    homeVisit = "homeVisit",
    opdPersonal = "opdPersonal"
}
export enum ConsultationType {
    clinic = "clinic",
    home = "home",
    online = "online"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export enum Weekday {
    tuesday = "tuesday",
    wednesday = "wednesday",
    saturday = "saturday",
    thursday = "thursday",
    sunday = "sunday",
    friday = "friday",
    monday = "monday"
}
export interface backendInterface {
    addExercise(name: string, description: string, videoUrl: string, bodyRegion: string): Promise<bigint>;
    addNotification(recipient: Principal, message: string): Promise<void>;
    addTimeSlot(phoneNumber: string, timeSlot: TimeSlot): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    bookAppointment(patient: Principal, provider: Principal, appointmentType: AppointmentType, startTime: Time, endTime: Time, location: ServiceLocation | null): Promise<bigint>;
    createDoctorProfile(phoneNumber: string, name: string, specialisation: string): Promise<void>;
    createPatientProfile(phoneNumber: string, name: string, address: string, chronicDiseases: string): Promise<void>;
    getAllExercises(): Promise<Array<Exercise>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getDoctorProfile(phoneNumber: string): Promise<DoctorProfile | null>;
    getPatientProfile(phoneNumber: string): Promise<PatientProfile | null>;
    getUserNotifications(): Promise<Array<Notification>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    linkFamilyMember(myPhoneNumber: string, familyMemberPhoneNumber: string): Promise<void>;
    markNotificationAsRead(index: bigint): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateAppointmentStatus(appointmentId: bigint, status: AppointmentStatus): Promise<void>;
}
