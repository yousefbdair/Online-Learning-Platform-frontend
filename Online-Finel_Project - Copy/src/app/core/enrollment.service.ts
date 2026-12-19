import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, switchMap, throwError } from 'rxjs';
import { environment } from '../../environment/environment';
import { AuthService } from './auth.service';
import { CourseService } from './course.service';
import { ApiError } from './models';
import { StudentDashboardService } from './student-dashboard.service';

@Injectable({ providedIn: 'root' })
export class EnrollmentService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly courses = inject(CourseService);
  private readonly dashboard = inject(StudentDashboardService);

  enroll(courseId: number): Observable<void> {
    const studentId = this.auth.currentUserId();

    if (studentId === null || this.auth.hasAdminSession()) {
      return throwError(() => new ApiError('Please log in with a student account to enroll.', 401));
    }

    return forkJoin({
      course: this.courses.getCourseById(courseId),
      mine: this.dashboard.getMyCourses(),
    }).pipe(
      switchMap(({ course, mine }) => {
        if (!course) {
          return throwError(() => new ApiError('Course not found.', 404));
        }
        if (!course.published) {
          return throwError(
            () => new ApiError('This course is not available for enrollment.', 400),
          );
        }
        if (mine.some((m) => m.courseId === courseId)) {
          return throwError(() => new ApiError('You are already enrolled in this course.', 409));
        }

        return this.http
          .post(`${environment.apiUrl}/Enrollment`, {
            studentId,
            courseId,
            feePaid: course.price,
            status: 'Active',
            enrollmentDate: new Date().toISOString(),
          })
          .pipe(map(() => undefined));
      }),
      catchError((err: unknown) =>
        throwError(() => (err instanceof ApiError ? err : this.toApiError(err))),
      ),
    );
  }

  private toApiError(err: unknown): ApiError {
    if (err instanceof HttpErrorResponse) {
      if (err.status === 0) return new ApiError('Cannot reach the server. Is the API running?', 0);
      if (err.status === 401) return new ApiError('Your session expired. Please log in again.', 401);
      return new ApiError('Enrollment failed. Please try again.', err.status);
    }
    return new ApiError('Enrollment failed. Please try again.', 500);
  }
}