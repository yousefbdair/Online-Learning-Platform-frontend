import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { CourseService } from '../core/course.service';

@Component({
  selector: 'app-categories',
  imports: [RouterLink],
  templateUrl: './categories.html',
  styleUrl: './categories.css',
})
export class Categories {
  private readonly courseService = inject(CourseService);

  protected readonly categories = toSignal(this.courseService.getPopularCategories(), {
    initialValue: [],
  });
}
