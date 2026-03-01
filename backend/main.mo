import Map "mo:core/Map";
import Text "mo:core/Text";
import Nat "mo:core/Nat";
import Iter "mo:core/Iter";
import Set "mo:core/Set";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  public type UserRole = AccessControl.UserRole;

  public type AppointmentStatus = {
    #scheduled;
    #completed;
    #cancelled;
    #noShow;
    #inProgress;
  };

  public type AppointmentType = {
    #opdPersonal;
    #onlineConsultation;
    #homeVisit;
  };

  public type ConsultationType = {
    #clinic;
    #online;
    #home;
  };

  public type Weekday = {
    #monday;
    #tuesday;
    #wednesday;
    #thursday;
    #friday;
    #saturday;
    #sunday;
  };

  public type TimeSlot = {
    weekday : Weekday;
    startTime : Nat; // Minutes since midnight
    endTime : Nat; // Minutes since midnight
    consultationType : ConsultationType;
    recurring : Bool;
    validFrom : ?Time.Time;
    validTo : ?Time.Time;
  };

  public type ServiceLocation = {
    address : Text;
    city : Text;
    state : Text;
    postalCode : Text;
    coordinates : (Float, Float); // Latitude, Longitude
  };

  public type DoctorProfile = {
    phoneNumber : Text;
    name : Text;
    specialisation : Text;
    availableConsultations : [ConsultationType];
    serviceAreas : [ServiceLocation];
    timeSlots : [TimeSlot];
  };

  public type PatientProfile = {
    phoneNumber : Text;
    name : Text;
    address : Text;
    chronicDiseases : Text;
    linkedFamilyMembers : [PatientProfile];
    insuranceProvider : Text;
    uploadedDocuments : [Storage.ExternalBlob];
  };

  public type UserProfile = {
    name : Text;
    role : Text;
  };

  public type Appointment = {
    appointmentId : Nat;
    patient : Principal;
    provider : Principal;
    appointmentType : AppointmentType;
    status : AppointmentStatus;
    startTime : Time.Time;
    endTime : Time.Time;
    location : ?ServiceLocation;
  };

  module Notification {
    public type Notification = {
      recipient : Principal;
      message : Text;
      timestamp : Time.Time;
      read : Bool;
    };

    public func compare(n1 : Notification, n2 : Notification) : Order.Order {
      switch (Text.compare(n1.message, n2.message)) {
        case (#equal) {
          let t1 = n1.timestamp.toNat();
          let t2 = n2.timestamp.toNat();
          Nat.compare(t1, t2);
        };
        case (order) { order };
      };
    };
  };

  public type Notification = Notification.Notification;

  public type Exercise = {
    id : Nat;
    name : Text;
    description : Text;
    videoUrl : Text;
    bodyRegion : Text;
  };

  // Storage
  let doctorProfiles = Map.empty<Text, DoctorProfile>();
  let patientProfiles = Map.empty<Text, PatientProfile>();
  let appointments = Map.empty<Nat, Appointment>();
  let notifications = Map.empty<Principal, Set.Set<Notification>>();
  let exerciseLibrary = Map.empty<Nat, Exercise>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Ownership mappings: Principal -> phone number
  // These track which principal owns which doctor/patient profile
  let doctorProfileOwner = Map.empty<Principal, Text>();
  let patientProfileOwner = Map.empty<Principal, Text>();

  var nextAppointmentId = 1;
  var nextExerciseId = 1;

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);
  include MixinStorage();

  // ── Helper: ownership checks ───────────────────────────────────────────────

  func callerOwnsDoctorProfile(caller : Principal, phoneNumber : Text) : Bool {
    switch (doctorProfileOwner.get(caller)) {
      case (?owned) { owned == phoneNumber };
      case (null) { false };
    };
  };

  func callerOwnsPatientProfile(caller : Principal, phoneNumber : Text) : Bool {
    switch (patientProfileOwner.get(caller)) {
      case (?owned) { owned == phoneNumber };
      case (null) { false };
    };
  };

  // ── User Profile Functions (required by frontend) ──────────────────────────

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get their profile");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // ── Doctor Profile Functions ───────────────────────────────────────────────

  public shared ({ caller }) func createDoctorProfile(phoneNumber : Text, name : Text, specialisation : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create a doctor profile");
    };
    // Ensure the caller does not already own a different doctor profile
    switch (doctorProfileOwner.get(caller)) {
      case (?existingPhone) {
        if (existingPhone != phoneNumber) {
          Runtime.trap("Unauthorized: You already own a doctor profile with a different phone number");
        };
      };
      case (null) {};
    };
    // Ensure the phone number is not already claimed by another principal
    switch (doctorProfiles.get(phoneNumber)) {
      case (?_) {
        // Profile exists; only the owner may re-create/overwrite
        if (not callerOwnsDoctorProfile(caller, phoneNumber) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: This phone number is already registered to another doctor");
        };
        Runtime.trap("Profile already exists");
      };
      case (null) {
        let newProfile : DoctorProfile = {
          phoneNumber;
          name;
          specialisation;
          availableConsultations = [];
          serviceAreas = [];
          timeSlots = [];
        };
        doctorProfiles.add(phoneNumber, newProfile);
        doctorProfileOwner.add(caller, phoneNumber);
      };
    };
  };

  public shared ({ caller }) func addTimeSlot(phoneNumber : Text, timeSlot : TimeSlot) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage time slots");
    };
    // Only the owner of the doctor profile (or an admin) may add time slots
    if (not callerOwnsDoctorProfile(caller, phoneNumber) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only manage time slots for your own doctor profile");
    };
    let existingProfile = switch (doctorProfiles.get(phoneNumber)) {
      case (null) { Runtime.trap("Profile not found") };
      case (?profile) { profile };
    };

    let updatedProfile = {
      existingProfile with
      timeSlots = existingProfile.timeSlots.concat([timeSlot]);
    };
    doctorProfiles.add(phoneNumber, updatedProfile);
  };

  // ── Appointment Booking ────────────────────────────────────────────────────

  public shared ({ caller }) func bookAppointment(patient : Principal, provider : Principal, appointmentType : AppointmentType, startTime : Time.Time, endTime : Time.Time, location : ?ServiceLocation) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can book appointments");
    };
    if (caller != patient and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only book appointments for yourself");
    };
    let newAppointment : Appointment = {
      appointmentId = nextAppointmentId;
      patient;
      provider;
      appointmentType;
      status = #scheduled;
      startTime;
      endTime;
      location;
    };
    appointments.add(nextAppointmentId, newAppointment);
    nextAppointmentId += 1;
    newAppointment.appointmentId;
  };

  public shared ({ caller }) func updateAppointmentStatus(appointmentId : Nat, status : AppointmentStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update appointment status");
    };
    let existingAppointment = switch (appointments.get(appointmentId)) {
      case (null) { Runtime.trap("Appointment not found") };
      case (?appointment) { appointment };
    };

    if (
      caller != existingAppointment.patient and
      caller != existingAppointment.provider and
      not AccessControl.isAdmin(accessControlState, caller)
    ) {
      Runtime.trap("Unauthorized: Only the patient, provider, or admin can update this appointment");
    };

    let updatedAppointment = {
      existingAppointment with
      status;
    };
    appointments.add(appointmentId, updatedAppointment);
  };

  // ── Patient Profiles ───────────────────────────────────────────────────────

  public shared ({ caller }) func createPatientProfile(phoneNumber : Text, name : Text, address : Text, chronicDiseases : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create a patient profile");
    };
    // Ensure the caller does not already own a different patient profile
    switch (patientProfileOwner.get(caller)) {
      case (?existingPhone) {
        if (existingPhone != phoneNumber) {
          Runtime.trap("Unauthorized: You already own a patient profile with a different phone number");
        };
      };
      case (null) {};
    };
    switch (patientProfiles.get(phoneNumber)) {
      case (?_) {
        // Profile exists; only the owner may re-create/overwrite
        if (not callerOwnsPatientProfile(caller, phoneNumber) and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: This phone number is already registered to another patient");
        };
        Runtime.trap("Profile already exists");
      };
      case (null) {
        let newProfile : PatientProfile = {
          phoneNumber;
          name;
          address;
          chronicDiseases;
          linkedFamilyMembers = [];
          insuranceProvider = "";
          uploadedDocuments = [];
        };
        patientProfiles.add(phoneNumber, newProfile);
        patientProfileOwner.add(caller, phoneNumber);
      };
    };
  };

  public query ({ caller }) func getPatientProfile(phoneNumber : Text) : async ?PatientProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view patient profiles");
    };
    // Only the owner of the patient profile or an admin may view it
    if (not callerOwnsPatientProfile(caller, phoneNumber) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only view your own patient profile");
    };
    patientProfiles.get(phoneNumber);
  };

  public query ({ caller }) func getDoctorProfile(phoneNumber : Text) : async ?DoctorProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view doctor profiles");
    };
    doctorProfiles.get(phoneNumber);
  };

  public shared ({ caller }) func linkFamilyMember(myPhoneNumber : Text, familyMemberPhoneNumber : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can link family members");
    };
    // Only the owner of the patient profile (or an admin) may link family members
    if (not callerOwnsPatientProfile(caller, myPhoneNumber) and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: You can only link family members to your own patient profile");
    };
    let currentPatientProfile = switch (patientProfiles.get(myPhoneNumber)) {
      case (null) { Runtime.trap("Patient profile not found") };
      case (?profile) { profile };
    };

    let familyMemberProfile = switch (patientProfiles.get(familyMemberPhoneNumber)) {
      case (null) { Runtime.trap("Family member profile not found") };
      case (?profile) { profile };
    };

    let isAlreadyLinked = currentPatientProfile.linkedFamilyMembers.find(func(member) { member.phoneNumber == familyMemberPhoneNumber });
    switch (isAlreadyLinked) {
      case (?_) { Runtime.trap("Family member already linked") };
      case (null) {
        let updatedProfile = {
          currentPatientProfile with
          linkedFamilyMembers = currentPatientProfile.linkedFamilyMembers.concat([familyMemberProfile]);
        };
        patientProfiles.add(myPhoneNumber, updatedProfile);
      };
    };
  };

  // ── Notifications ──────────────────────────────────────────────────────────

  public shared ({ caller }) func addNotification(recipient : Principal, message : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can send notifications");
    };
    let newNotification : Notification = {
      recipient;
      message;
      timestamp = Time.now();
      read = false;
    };

    let existingNotifications = switch (notifications.get(recipient)) {
      case (null) { Set.empty<Notification>() };
      case (?notificationSet) { notificationSet };
    };

    let newSet = Set.fromArray<Notification>([newNotification].concat(existingNotifications.toArray()));
    notifications.add(recipient, newSet);
  };

  public shared ({ caller }) func markNotificationAsRead(index : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can mark notifications as read");
    };
    let userNotifications = switch (notifications.get(caller)) {
      case (null) { Runtime.trap("No notifications found") };
      case (?notificationSet) { notificationSet };
    };

    let notificationsArray = userNotifications.toArray();
    if (index >= notificationsArray.size()) {
      Runtime.trap("Invalid notification index");
    };

    let updatedNotificationsArray = Array.tabulate(
      notificationsArray.size(),
      func(i) {
        if (i == index) {
          { notificationsArray[i] with read = true };
        } else {
          notificationsArray[i];
        };
      },
    );

    let updatedNotificationSet = Set.fromArray<Notification>(updatedNotificationsArray);
    notifications.add(caller, updatedNotificationSet);
  };

  public query ({ caller }) func getUserNotifications() : async [Notification] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their notifications");
    };
    switch (notifications.get(caller)) {
      case (null) { [] };
      case (?notificationSet) { notificationSet.toArray() };
    };
  };

  // ── Exercise Library ───────────────────────────────────────────────────────

  public shared ({ caller }) func addExercise(name : Text, description : Text, videoUrl : Text, bodyRegion : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add exercises");
    };
    let exercise : Exercise = {
      id = nextExerciseId;
      name;
      description;
      videoUrl;
      bodyRegion;
    };

    exerciseLibrary.add(nextExerciseId, exercise);
    nextExerciseId += 1;
    nextExerciseId - 1;
  };

  public query func getAllExercises() : async [Exercise] {
    exerciseLibrary.values().toArray();
  };
};
