import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { AuthService } from '../core/auth.service';
import { CourseService } from '../core/course.service';
import { CourseView } from '../core/models';
import { StudentDashboardService } from '../core/student-dashboard.service';

@Component({
  selector: 'app-course-details',
  imports: [RouterLink, CurrencyPipe],
  templateUrl: './course-details.html',
  styleUrl: './course-details.css',
})
export class CourseDetails {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private readonly dashboard = inject(StudentDashboardService);

  protected readonly course = signal<CourseView | undefined>(undefined);
  protected readonly loading = signal(true);
  private readonly myCourseIds = signal<number[]>([]);

  protected readonly enrolled = computed(() => {
    const c = this.course();
    return !!c && this.myCourseIds().includes(c.id);
  });

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        switchMap((id) => {
          this.loading.set(true);
          return this.courseService.getCourseById(id);
        }),
        takeUntilDestroyed(),
      )
      .subscribe((c) => {
        this.course.set(c);
        this.loading.set(false);
      });

    if (this.auth.hasSession() && !this.auth.hasAdminSession()) {
      this.dashboard.getMyCourses().subscribe({
        next: (list) => this.myCourseIds.set(list.map((x) => x.courseId)),
        error: () => this.myCourseIds.set([]),
      });
    }
  }

  protected enroll(course: CourseView): void {
    if (!course.published) return;

    if (!this.auth.hasSession()) {
      this.router.navigate(['/login'], { queryParams: { returnUrl: `/enroll/${course.id}` } });
      return;
    }
    this.router.navigate(['/enroll', course.id]);
  }
}