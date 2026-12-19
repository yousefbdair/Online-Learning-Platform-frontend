import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CourseService } from '../core/course.service';
import { CourseCard } from '../shared/course-card/course-card';

@Component({
  selector: 'app-recent-courses',
  imports: [CourseCard],
  templateUrl: './recent-courses.html',
  styleUrl: './recent-courses.css',
})
export class RecentCourses {
  private readonly courseService = inject(CourseService);

  protected readonly recent = toSignal(this.courseService.getRecentCourses(3), {
    initialValue: [],
  });
}
