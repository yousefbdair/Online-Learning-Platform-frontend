import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CourseService } from '../core/course.service';
import { CourseCard } from '../shared/course-card/course-card';

/** "Featured Courses" section on the home page. */
@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [RouterLink, CourseCard],
  templateUrl: './courses.html',
  styleUrl: './courses.css',
})
export class Courses {
  private readonly courseService = inject(CourseService);

  protected readonly featured = toSignal(this.courseService.getFeaturedCourses(3), {
    initialValue: [],
  });
}
