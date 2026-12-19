export type Role = 'student' | 'admin';

export interface Category {
  id: number;
  name: string;
  icon: string;
}

export interface Instructor {
  id: number;
  name: string;
  title: string;
}

export interface Lesson {
  id: number;
  title: string;
  duration: string;
  description: string;
  materials: string[];
}

export interface Course {
  id: number;
  title: string;
  summary: string;
  description: string;
  image: string;
  categoryId: number;
  instructorId: number;
  price: number;
  duration: string;
  level: string;
  published: boolean;
  featured: boolean;
  createdAt: string;
  objectives: string[];
  prerequisites: string[];
  lessons: Lesson[];
}

/** Course + the resolved category / instructor names (used by the UI). */
export interface CourseView extends Course {
  categoryName: string;
  instructorName: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: Role;
}

export type SessionUser = Omit<User, 'password'>;

export interface RegisterData {
  fullName: string;
  email: string;
  phone: string;
  password: string;
}

export interface EnrollmentRecord {
  id: number;
  userId: number;
  courseId: number;
  enrolledAt: string;
  completedLessonIds: number[];
  lastLessonId: number | null;
}
