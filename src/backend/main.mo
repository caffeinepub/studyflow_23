import Iter "mo:core/Iter";
import Map "mo:core/Map";
import Set "mo:core/Set";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Int "mo:core/Int";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  // Types
  type Subject = {
    name : Text;
    color : Text;
  };

  type StudySession = {
    subject : Text;
    duration : Nat;
    date : Int;
    notes : ?Text;
  };

  public type UserProfile = {
    name : Text;
  };

  module Subject {
    public func compare(subject1 : Subject, subject2 : Subject) : Order.Order {
      Text.compare(subject1.name, subject2.name);
    };
  };

  module StudySession {
    public func compare(session1 : StudySession, session2 : StudySession) : Order.Order {
      Int.compare(session1.date, session2.date);
    };

    public func compareByDuration(session1 : StudySession, session2 : StudySession) : Order.Order {
      Nat.compare(session1.duration, session2.duration);
    };
  };

  // Persistent state
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type UserData = {
    subjects : Map.Map<Text, Text>;
    sessions : Set.Set<StudySession>;
  };

  let usersData = Map.empty<Principal, UserData>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  // Helper functions
  func getUserData(caller : Principal) : UserData {
    switch (usersData.get(caller)) {
      case (null) {
        {
          subjects = Map.empty<Text, Text>();
          sessions = Set.empty<StudySession>();
        };
      };
      case (?userData) { userData };
    };
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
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

  // Subject management
  public shared ({ caller }) func addSubject(name : Text, color : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or log in to add new subjects");
    };
    if (name.size() == 0) { Runtime.trap("Subject name cannot be empty") };
    let userData = getUserData(caller);
    if (userData.subjects.containsKey(name)) { Runtime.trap("Subject already exists") };
    userData.subjects.add(name, color);
    usersData.add(caller, userData);
  };

  public shared ({ caller }) func deleteSubject(name : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or login to delete a subject");
    };
    let userData = getUserData(caller);
    userData.subjects.remove(name);
    usersData.add(caller, userData);
  };

  public query ({ caller }) func getSubjects() : async [Subject] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or login to manage your subjects");
    };
    getUserData(caller).subjects.entries().map(func((name, color)) { { name; color } }).toArray();
  };

  // Study session logging
  public shared ({ caller }) func logSession(subject : Text, duration : Nat, notes : ?Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or log in to track your study sessions");
    };
    if (duration == 0) { Runtime.trap("Duration must be greater than 0") };
    let userData = getUserData(caller);
    if (not userData.subjects.containsKey(subject)) { Runtime.trap("Invalid subject") };
    let session : StudySession = {
      subject;
      duration;
      date = Time.now();
      notes;
    };
    userData.sessions.add(session);
    usersData.add(caller, userData);
  };

  public query ({ caller }) func getSessionHistory() : async [StudySession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or log in to view your sessions history");
    };
    getUserData(caller).sessions.toArray().sort();
  };

  public query ({ caller }) func getSessionsByDuration() : async [StudySession] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or log in to sort your session history");
    };
    getUserData(caller).sessions.toArray().sort(StudySession.compareByDuration);
  };

  // Stats functions
  public query ({ caller }) func getStats() : async {
    todayMinutes : Nat;
    currentStreak : Nat;
    allTimeMinutes : Nat;
    weeklyMinutes : [Nat];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or log in to view your stats");
    };

    let userData = getUserData(caller);
    let sessions = userData.sessions.toArray();
    let now = Time.now();
    let oneDayNanos : Int = 24 * 60 * 60 * 1_000_000_000;

    // Calculate today's minutes
    let todayStart = now - (now % oneDayNanos);
    var todayMinutes : Nat = 0;
    for (session in sessions.vals()) {
      if (session.date >= todayStart) {
        todayMinutes += session.duration;
      };
    };

    // Calculate all-time minutes
    var allTimeMinutes : Nat = 0;
    for (session in sessions.vals()) {
      allTimeMinutes += session.duration;
    };

    // Calculate current streak
    var currentStreak : Nat = 0;
    var checkDate = todayStart;
    label streakLoop loop {
      var hasSessionOnDay = false;
      for (session in sessions.vals()) {
        if (session.date >= checkDate and session.date < checkDate + oneDayNanos) {
          hasSessionOnDay := true;
        };
      };
      if (hasSessionOnDay) {
        currentStreak += 1;
        checkDate -= oneDayNanos;
      } else {
        break streakLoop;
      };
    };

    // Calculate weekly minutes (last 7 days)
    let weeklyMinutes : [Nat] = Array.tabulate<Nat>(7, func(i) {
      var dailyMinutes = 0;
      let dayStart = todayStart - (Int.fromNat(i) * oneDayNanos);
      let dayEnd = dayStart + oneDayNanos;
      for (session in sessions.vals()) {
        if (session.date >= dayStart and session.date < dayEnd) {
          dailyMinutes += session.duration;
        };
      };
      dailyMinutes;
    });

    {
      todayMinutes;
      currentStreak;
      allTimeMinutes;
      weeklyMinutes;
    };
  };

  public query ({ caller }) func getSubjectBreakdown() : async [{ subject : Text; totalMinutes : Nat }] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Sign up or log in to view subject breakdown");
    };

    let userData = getUserData(caller);
    let sessions = userData.sessions.toArray();
    let breakdown = Map.empty<Text, Nat>();

    for (session in sessions.vals()) {
      let current = switch (breakdown.get(session.subject)) {
        case (null) { 0 };
        case (?minutes) { minutes };
      };
      breakdown.add(session.subject, current + session.duration);
    };

    breakdown.entries().map(func((subject, totalMinutes)) { { subject; totalMinutes } }).toArray();
  };
};
