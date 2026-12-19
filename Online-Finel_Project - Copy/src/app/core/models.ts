export type Role = 'student' | 'admin';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: Role;
}

/** Only used by the mock backend (a real API never returns the password). */
export interface StoredUser extends User {
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Category {
  id: number;
  name: string;
  icon: string;
}

export interface CategorySummary extends Category {
  courseCount: number;
}

export interface Instructor {
  id: number;
  name: string;
  title: string;
}

export interface Material {
  title: string;
  type: 'video' | 'reading' | 'download';
  note: string;
}

export interface Lesson {
  id: number;
  title: string;
  description: string;
  duration: string;
  materials: Material[];
}

export interface Course {
  id: number;
  title: string;
  description: string;
  image: string;
  categoryId: number;
  instructorId: number;
  price: number;
  duration: string;
  objectives: string[];
  prerequisites: string[];
  lessons: Lesson[];
  published: boolean;
  featured: boolean;
  createdAt: string;
}

/** Course + the resolved category / instructor names, ready for the UI. */
export interface CourseView extends Course {
  categoryName: string;
  instructorName: string;
}

export interface EnrollmentRecord {
  id: number;
  userId: number;
  courseId: number;
  enrolledAt: string;
  completedLessonIds: number[];
  lastLessonId: number | null;
}

export interface MyCourseItem {
  enrollment: EnrollmentRecord;
  course: CourseView;
  progress: number;
}

/** Error shaped like an HTTP error coming from an API. */
export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}
