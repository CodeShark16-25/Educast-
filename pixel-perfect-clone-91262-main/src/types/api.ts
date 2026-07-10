// Types mirroring the EduCast AI OpenAPI schema.
// Source of truth: uploaded openapi.json.

export type Role = "ADMIN" | "INSTRUCTOR" | "STUDENT";
export type SeminarStatus = "DRAFT" | "SCHEDULED" | "LIVE" | "COMPLETED";
export type DoubtStatus = "PENDING" | "ANSWERED";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  uniqueId: string | null;
  createdAt: string;
}

export interface Topic {
  id: string;
  seminarId: string;
  title: string;
  displayOrder: number;
}

export interface SeminarCounts {
  attendance: number;
  doubts: number;
}

export interface Seminar {
  id: string;
  title: string;
  courseName: string;
  youtubeUrl?: string;
  videoId?: string;
  date: string;
  startTime: string;
  endTime: string;
  status: SeminarStatus;
  instructorId: string;
  createdAt: string;
  topics?: Topic[];
  instructor?: { id: string; name: string };
  _count?: SeminarCounts;
}

export interface Attendance {
  id: string;
  studentId: string;
  seminarId: string;
  joinedAt: string;
  seminar?: {
    id: string;
    title: string;
    courseName: string;
    date: string;
  };
}

export interface Doubt {
  id: string;
  seminarId: string;
  topicId: string;
  studentId: string;
  question: string;
  status: DoubtStatus;
  createdAt: string;
  topic?: Topic;
  student?: { id: string; name: string };
  upvoteCount: number;
}

export interface LoginRequest {
  email?: string;
  uniqueId?: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface CreateSeminarRequest {
  title: string;
  courseName: string;
  youtubeUrl: string;
  date: string;
  startTime: string;
  endTime: string;
}

export type UpdateSeminarRequest = Partial<CreateSeminarRequest>;

export interface CreateDoubtRequest {
  seminarId: string;
  topicId: string;
  question: string;
}

export interface ApiError {
  error: string;
}
