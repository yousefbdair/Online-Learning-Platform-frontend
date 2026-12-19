
import { LessonManagement } from './lesson-management';
import { EnrollmentManagement } from './enrollment-management';
import { StudentManagement } from './student-management';
import { CourseManagement } from './course-management';
import { CategoryManagement } from './category-management';
import { InstructorManagement } from './instructor-management';
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { AuthService } from '../core/auth.service';
import {
  AdminDashboardService,
  AdminStats,
  PopularCourse,
  RecentEnrollment,
} from '../core/admin-dashboard.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule,CourseManagement,CategoryManagement,InstructorManagement,
    LessonManagement,EnrollmentManagement,StudentManagement],
  template: `
    <div class="admin-container">

      <!-- Sidebar -->
      <aside class="sidebar">
        <div class="brand">
          <h2>BlueLearn</h2>
          <span>Admin Panel</span>
        </div>

        <nav>
          <button
            *ngFor="let item of menuItems"
            [class.active]="activeSection === item.id"
            (click)="setSection(item.id)">
            <span>{{ item.icon }}</span>
            {{ item.label }}
          </button>
        </nav>

        <button class="logout" (click)="logout()">
          ↪ Logout
        </button>
      </aside>

      <!-- Main Content -->
      <main class="main-content">

        <header class="topbar">
          <div>
            <h1>{{ currentTitle }}</h1>
            <p>Welcome to your administration panel</p>
          </div>

          <div class="admin-profile">
            <span class="avatar">{{ adminName().charAt(0).toUpperCase() }}</span>
            <span>{{ adminName() }}</span>
          </div>
        </header>

        <!-- Dashboard -->
        <section *ngIf="activeSection === 'dashboard'">

          <p *ngIf="loading()" class="state-msg">Loading dashboard...</p>

          <div *ngIf="error()" class="state-msg error">
            {{ error() }}
            <button (click)="load()">Retry</button>
          </div>

          <ng-container *ngIf="!loading() && !error() && stats() as s">

            <div class="stats-grid">

              <div class="stat-card">
                <span class="stat-icon">📚</span>
                <p>Total Courses</p>
                <h2>{{ s.totalCourses }}</h2>
              </div>

              <div class="stat-card">
                <span class="stat-icon">👨‍🎓</span>
                <p>Total Students</p>
                <h2>{{ s.totalStudents }}</h2>
              </div>

              <div class="stat-card">
                <span class="stat-icon">📝</span>
                <p>Enrollments</p>
                <h2>{{ s.totalEnrollments }}</h2>
              </div>

              <div class="stat-card">
                <span class="stat-icon">👨‍🏫</span>
                <p>Instructors</p>
                <h2>{{ s.totalInstructors }}</h2>
              </div>

            </div>

            <div class="tables-grid">

              <div class="table-card">
                <h3>Recent Enrollments</h3>

                <p *ngIf="recent().length === 0" class="empty">No enrollments yet.</p>

                <table *ngIf="recent().length > 0">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Course</th>
                      <th>Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let e of recent()">
                      <td>{{ e.studentName }}</td>
                      <td>{{ e.courseTitle }}</td>
                      <td>{{ e.enrollmentDate | date: 'mediumDate' }}</td>
                      <td><span class="badge">{{ e.status }}</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div class="table-card">
                <h3>Popular Courses</h3>

                <p *ngIf="popular().length === 0" class="empty">No data yet.</p>

                <table *ngIf="popular().length > 0">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Course</th>
                      <th>Enrollments</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let c of popular(); let i = index">
                      <td>{{ i + 1 }}</td>
                      <td>{{ c.title }}</td>
                      <td><strong>{{ c.enrollCount }}</strong></td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>

          </ng-container>

        </section>

<!-- Courses -->
<app-course-management *ngIf="activeSection === 'courses'"></app-course-management>

<!-- Categories -->
<app-category-management *ngIf="activeSection === 'categories'"></app-category-management>

<!-- Instructors -->
<app-instructor-management *ngIf="activeSection === 'instructors'"></app-instructor-management>

<!-- Lessons -->
<app-lesson-management *ngIf="activeSection === 'lessons'"></app-lesson-management>

<!-- Enrollments -->
<app-enrollment-management *ngIf="activeSection === 'enrollments'"></app-enrollment-management>

<!-- Students -->
<app-student-management *ngIf="activeSection === 'students'"></app-student-management>

  <h2>{{ currentTitle }}</h2>
  <p>
    This management page will be implemented in the next steps.
  </p>


      </main>
    </div>
  `,

  styles: [`
    * {
      box-sizing: border-box;
    }

    .admin-container {
      display: flex;
      min-height: 100vh;
      background: #f1f6fc;
      color: #183153;
      font-family: Arial, sans-serif;
    }

    .sidebar {
      width: 250px;
      background: #102c50;
      color: white;
      padding: 28px 18px;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
    }

    .brand {
      padding: 0 12px 35px;
    }

    .brand h2 {
      margin: 0;
      font-size: 25px;
    }

    .brand span {
      color: #a9c9ed;
      font-size: 13px;
    }

    nav {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    nav button, .logout {
      width: 100%;
      border: none;
      padding: 14px;
      border-radius: 8px;
      text-align: left;
      color: #d5e5f7;
      background: transparent;
      cursor: pointer;
      font-size: 14px;
    }

    nav button span {
      margin-right: 10px;
    }

    nav button:hover,
    nav button.active {
      background: #2875c7;
      color: white;
    }

    .logout {
      margin-top: auto;
      color: #ffb9b9;
      text-align: left;
    }

    .main-content {
      flex: 1;
      padding: 35px;
      min-width: 0;
    }

    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 35px;
      gap: 20px;
    }

    .topbar h1 {
      margin: 0 0 8px;
      font-size: 28px;
    }

    .topbar p {
      color: #71839a;
      margin: 0;
    }

    .admin-profile {
      display: flex;
      align-items: center;
      gap: 10px;
      font-weight: bold;
    }

    .avatar {
      background: #d9eaff;
      color: #1764ae;
      width: 38px;
      height: 38px;
      display: grid;
      place-items: center;
      border-radius: 50%;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 20px;
    }

    .stat-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      box-shadow: 0 3px 12px #1831530b;
      border: 1px solid #e1ebf7;
    }

    .stat-icon {
      font-size: 27px;
    }

    .stat-card p {
      color: #71839a;
      margin: 18px 0 8px;
    }

    .stat-card h2 {
      color: #1764ae;
      font-size: 30px;
      margin: 0;
    }

    .welcome-card, .placeholder-card {
      background: white;
      padding: 30px;
      border-radius: 12px;
      margin-top: 25px;
      border: 1px solid #e1ebf7;
    }

    .welcome-card p, .placeholder-card p {
      color: #71839a;
      line-height: 1.7;
    }

    .state-msg {
      background: white;
      border: 1px solid #e1ebf7;
      border-radius: 12px;
      padding: 24px;
      color: #71839a;
    }

    .state-msg.error {
      color: #b42318;
      border-color: #f5c6c2;
    }

    .state-msg button {
      margin-left: 12px;
      border: none;
      background: #2875c7;
      color: white;
      padding: 8px 16px;
      border-radius: 6px;
      cursor: pointer;
    }

    .tables-grid {
      display: grid;
      grid-template-columns: 3fr 2fr;
      gap: 20px;
      margin-top: 25px;
    }

    .table-card {
      background: white;
      padding: 24px;
      border-radius: 12px;
      border: 1px solid #e1ebf7;
      overflow-x: auto;
    }

    .table-card h3 {
      margin: 0 0 18px;
    }

    .table-card table {
      width: 100%;
      border-collapse: collapse;
      font-size: 14px;
    }

    .table-card th {
      text-align: left;
      color: #71839a;
      font-weight: 600;
      padding: 10px 8px;
      border-bottom: 1px solid #e1ebf7;
    }

    .table-card td {
      padding: 12px 8px;
      border-bottom: 1px solid #f1f6fc;
    }

    .badge {
      background: #e3f1e6;
      color: #1e7a34;
      padding: 3px 10px;
      border-radius: 20px;
      font-size: 12px;
    }

    .empty {
      color: #71839a;
    }

    @media (max-width: 1000px) {
      .stats-grid {
        grid-template-columns: repeat(2, 1fr);
      }

      .tables-grid {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 650px) {
      .sidebar {
        width: 175px;
        padding: 20px 10px;
      }

      .main-content {
        padding: 20px 12px;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .topbar {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `]
})
export class AdminDashboard {

  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly dashboard = inject(AdminDashboardService);

  protected readonly adminName = () => this.auth.user()?.fullName ?? 'Administrator';

  
  protected readonly stats = signal<AdminStats | null>(null);
  protected readonly recent = signal<RecentEnrollment[]>([]);
  protected readonly popular = signal<PopularCourse[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  activeSection = 'dashboard';

  menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'courses', label: 'Courses', icon: '📚' },
    { id: 'categories', label: 'Categories', icon: '📂' },
    { id: 'instructors', label: 'Instructors', icon: '👨‍🏫' },
    { id: 'lessons', label: 'Lessons', icon: '🎥' },
    { id: 'enrollments', label: 'Enrollments', icon: '📝' },
    { id: 'students', label: 'Students', icon: '👨‍🎓' }
  ];

  constructor() {
    this.load();
  }

  
  protected load(): void {
    this.loading.set(true);
    this.error.set('');

    forkJoin({
      stats: this.dashboard.getStats(),
      recent: this.dashboard.getRecentEnrollments(),
      popular: this.dashboard.getPopularCourses(),
    }).subscribe({
      next: (data) => {
        this.stats.set(data.stats);
        this.recent.set(data.recent);
        this.popular.set(data.popular);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load the dashboard. Please try again.');
        this.loading.set(false);
      },
    });
  }

  get currentTitle(): string {
    return this.menuItems.find(
      item => item.id === this.activeSection
    )?.label ?? 'Dashboard';
  }

  setSection(section: string): void {
    this.activeSection = section;
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/admin-login');
  }
}
