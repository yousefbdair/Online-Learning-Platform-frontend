import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { AdminReportsService, EnrollmentRow, StudentRow } from '../core/admin-reports.service';

@Component({
  selector: 'app-student-management',
  imports: [DatePipe],
  styleUrl: './admin-shared.css',
  template: `
    <div class="toolbar">
      <input
        type="search"
        class="search"
        placeholder="Search by name or email..."
        [value]="search()"
        (input)="search.set($any($event.target).value)"
      />
    </div>

    @if (error()) {
      <div class="msg error" role="alert">{{ error() }}</div>
    }

    <div class="table-card">
      @if (loading()) {
        <p class="empty">Loading students...</p>
      } @else if (!filtered().length) {
        <p class="empty">No students found.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Joined</th>
              <th>Courses</th>
            </tr>
          </thead>
          <tbody>
            @for (s of filtered(); track s.studentId) {
              <tr>
                <td class="title-cell">{{ s.fullname }}</td>
                <td>{{ s.email }}</td>
                <td>{{ s.phone || '—' }}</td>
                <td>{{ s.createdAt | date: 'mediumDate' }}</td>
                <td>{{ s.courses }}</td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class StudentManagement {
  private readonly reports = inject(AdminReportsService);

  protected readonly students = signal<StudentRow[]>([]);
  protected readonly enrollments = signal<EnrollmentRow[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly search = signal('');

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();

    return this.students()
      .map((s) => ({
        studentId: s.studentId,
        fullname: s.fullname,
        email: s.email,
        phone: s.phone,
        createdAt: s.createdAt,
        courses: this.enrollments().filter((e) => e.studentId === s.studentId).length,
      }))
      .filter((s) => !q || s.fullname.toLowerCase().includes(q) || s.email.toLowerCase().includes(q));
  });

  constructor() {
    forkJoin({
      students: this.reports.getStudents(),
      enrollments: this.reports.getEnrollments(),
    }).subscribe({
      next: (d) => {
        this.students.set(d.students);
        this.enrollments.set(d.enrollments);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load students. Please try again.');
        this.loading.set(false);
      },
    });
  }
}