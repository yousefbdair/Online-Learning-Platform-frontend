import { Injectable, inject, signal } from '@angular/core';
import { SEED_ENROLLMENTS } from '../data/mock-data';
import { Course, EnrollmentRecord } from '../models/models';
import { CourseService } from './course';
import { StorageService } from './storage';

const KEY = 'edulearn_enrollments';

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  private readonly storage = inject(StorageService);
  private readonly courses = inject(CourseService);

  private readonly _all = signal<EnrollmentRecord[]>(this.load());
  readonly all = this._all.asReadonly();

  forUser(userId: number): EnrollmentRecord[] {
    return this._all().filter((e) => e.userId === userId);
  }

  find(userId: number, courseId: number): EnrollmentRecord | undefined {
    return this._all().find((e) => e.userId === userId && e.courseId === courseId);
  }

  isEnrolled(userId: number, courseId: number): boolean {
    return this.find(userId, courseId) !== undefined;
  }

  /** Throws when the course is unavailable or the student is already enrolled. */
  enroll(userId: number, courseId: number): EnrollmentRecord {
    const course = this.courses.getById(courseId);
    if (!course || !course.published) {
      throw new Error('This course is not available for enrollment.');
    }
    if (this.isEnrolled(userId, courseId)) {
      throw new Error('You are already enrolled in this course.');
    }
    const id = this._all().reduce((max, e) => Math.max(max, e.id), 0) + 1;
    const record: EnrollmentRecord = {
      id,
      userId,
      courseId,
      enrolledAt: new Date().toISOString(),
      completedLessonIds: [],
      lastLessonId: null,
    };
    this.save([...this._all(), record]);
    return record;
  }

  completeLesson(userId: number, courseId: number, lessonId: number): void {
    this.save(
      this._all().map((e) =>
        e.userId === userId && e.courseId === courseId && !e.completedLessonIds.includes(lessonId)
          ? { ...e, completedLessonIds: [...e.completedLessonIds, lessonId], lastLessonId: lessonId }
          : e,
      ),
    );
  }

  /** Completion percentage (0-100). */
  progress(enrollment: EnrollmentRecord, course: Course): number {
    const total = course.lessons.length;
    return total ? Math.round((enrollment.completedLessonIds.length / total) * 100) : 0;
  }

  private load(): EnrollmentRecord[] {
    const stored = this.storage.get<EnrollmentRecord[] | null>(KEY, null);
    if (stored) return stored;
    const seed = [...SEED_ENROLLMENTS];
    this.storage.set(KEY, seed);
    return seed;
  }

  private save(next: EnrollmentRecord[]): void {
    this._all.set(next);
    this.storage.set(KEY, next);
  }
}
