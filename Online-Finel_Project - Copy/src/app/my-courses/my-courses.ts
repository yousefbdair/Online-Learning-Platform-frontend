import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MyCourse, StudentDashboardService } from '../core/student-dashboard.service';

@Component({
  selector: 'app-my-courses',
  imports: [RouterLink, DatePipe],
  templateUrl: './my-courses.html',
  styleUrl: './my-courses.css',
})
export class MyCourses {
  private readonly dashboard = inject(StudentDashboardService);

  protected readonly items = signal<MyCourse[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  
  protected readonly fallbackImage = '/img/course_img1.jpg';

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set('');

    this.dashboard.getMyCourses().subscribe({
      next: (courses) => {
        this.items.set(courses);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load your courses. Please try again.');
        this.loading.set(false);
      },
    });
  }
}