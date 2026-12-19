import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AdminCourse, AdminCoursesService } from '../core/admin-courses.service';
import { AdminReportsService, EnrollmentRow, StudentRow } from '../core/admin-reports.service';

@Component({
  selector: 'app-enrollment-management',
  imports: [DatePipe, CurrencyPipe],
  styleUrl: './admin-shared.css',
  template: `
    <div class="toolbar">
      <input
        type="search"
        class="search"
        placeholder="Search by student or course..."
        [value]="search()"
        (input)="search.set($any($event.target).value)"
      />
      <select class="select" [value]="status()" (change)="status.set($any($event.target).value)">
        <option value="">All statuses</option>
        @for (s of statuses(); track s) {
          <option [value]="s">{{ s }}</option>
        }
      </select>
    </div>

    @if (error()) {
      <div class="msg error" role="alert">{{ error() }}</div>
    }

    <div class="table-card">
      @if (loading()) {
        <p class="empty">Loading enrollments...</p>
      } @else if (!filtered().length) {
        <p class="empty">No enrollments found.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Email</th>
              <th>Course</th>
              <th>Date</th>
              <th>Fee</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            @for (e of filtered(); track e.id) {
              <tr>
                <td class="title-cell">{{ e.student }}</td>
                <td>{{ e.email }}</td>
                <td>{{ e.course }}</td>
                <td>{{ e.date | date: 'mediumDate' }}</td>
                <td>{{ e.fee | currency: 'USD' }}</td>
                <td>
                  <span class="badge" [class.published]="e.status === 'Active'" [class.draft]="e.status !== 'Active'">
                    {{ e.status || '—' }}
                  </span>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class EnrollmentManagement {
  private readonly reports = inject(AdminReportsService);
  private readonly coursesApi = inject(AdminCoursesService);

  protected readonly enrollments = signal<EnrollmentRow[]>([]);
  protected readonly students = signal<StudentRow[]>([]);
  protected readonly courses = signal<AdminCourse[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly search = signal('');
  protected readonly status = signal('');

  private readonly rows = computed(() => {
    const studentMap = new Map(this.students().map((s) => [s.studentId, s]));
    const courseMap = new Map(this.courses().map((c) => [c.courseId, c.title]));

    return this.enrollments()
      .map((e) => ({
        id: e.enrollmentId,
        student: studentMap.get(e.studentId ?? -1)?.fullname ?? '—',
        email: studentMap.get(e.studentId ?? -1)?.email ?? '—',
        course: courseMap.get(e.courseId ?? -1) ?? '—',
        date: e.enrollmentDate,
        fee: e.feePaid ?? 0,
        status: e.status ?? '',
      }))
      .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? ''));
  });

  protected readonly statuses = computed(() => [
    ...new Set(this.rows().map((r) => r.status).filter(Boolean)),
  ]);

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    const st = this.status();
    return this.rows().filter(
      (r) =>
        (!st || r.status === st) &&
        (!q || r.student.toLowerCase().includes(q) || r.course.toLowerCase().includes(q)),
    );
  });

  constructor() {
    forkJoin({
      enrollments: this.reports.getEnrollments(),
      students: this.reports.getStudents(),
      courses: this.coursesApi.getAll(),
    }).subscribe({
      next: (d) => {
        this.enrollments.set(d.enrollments);
        this.students.set(d.students);
        this.courses.set(d.courses);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load enrollments. Please try again.');
        this.loading.set(false);
      },
    });
  }
}