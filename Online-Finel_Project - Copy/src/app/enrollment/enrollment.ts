import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { CourseService } from '../core/course.service';
import { EnrollmentService } from '../core/enrollment.service';
import { ApiError, CourseView } from '../core/models';

/** Enrollment confirmation page (the route is protected by authGuard). */
@Component({
  selector: 'app-enrollment',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './enrollment.html',
  styleUrl: './enrollment.css',
})
export class Enrollment {
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly enrollments = inject(EnrollmentService);

  protected readonly course = toSignal(
    this.route.paramMap.pipe(
      map((params) => Number(params.get('id'))),
      switchMap((id) => this.courseService.getCourseById(id)),
    ),
  );

  protected readonly error = signal('');
  protected readonly alreadyEnrolled = signal(false);
  protected readonly success = signal(false);
  protected readonly submitting = signal(false);

  protected confirm(course: CourseView): void {
    this.error.set('');
    this.alreadyEnrolled.set(false);
    this.submitting.set(true);

    this.enrollments.enroll(course.id).subscribe({
      next: () => {
        this.success.set(true);
        this.submitting.set(false);
      },
      error: (err: unknown) => {
        if (err instanceof ApiError) {
          this.error.set(err.message);
          this.alreadyEnrolled.set(err.status === 409);
        } else {
          this.error.set('Enrollment failed. Please try again.');
        }
        this.submitting.set(false);
      },
    });
  }
}
