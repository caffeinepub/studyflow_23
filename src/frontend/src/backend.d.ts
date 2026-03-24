import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface StudySession {
    duration: bigint;
    subject: string;
    date: bigint;
    notes?: string;
}
export interface Subject {
    name: string;
    color: string;
}
export interface UserProfile {
    name: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addSubject(name: string, color: string): Promise<void>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    deleteSubject(name: string): Promise<void>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getSessionHistory(): Promise<Array<StudySession>>;
    getSessionsByDuration(): Promise<Array<StudySession>>;
    getStats(): Promise<{
        allTimeMinutes: bigint;
        weeklyMinutes: Array<bigint>;
        todayMinutes: bigint;
        currentStreak: bigint;
    }>;
    getSubjectBreakdown(): Promise<Array<{
        subject: string;
        totalMinutes: bigint;
    }>>;
    getSubjects(): Promise<Array<Subject>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    logSession(subject: string, duration: bigint, notes: string | null): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
}
