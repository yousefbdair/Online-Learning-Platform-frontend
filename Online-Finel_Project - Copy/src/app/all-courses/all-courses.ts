import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CourseService } from '../core/course.service';
import { CourseCard } from '../shared/course-card/course-card';

@Component({
  imports: [FormsModule, CourseCard],
  selector: 'app-all-courses',
  styleUrl: './all-courses.css',
  templateUrl: './all-courses.html',
})
export class AllCourses {
  private readonly courseService = inject(CourseService);
  private readonly route = inject(ActivatedRoute);

  protected readonly courses = toSignal(this.courseService.getPublishedCourses(), {
    initialValue: [],
  });
  protected readonly categories = toSignal(this.courseService.getCategories(), {
    initialValue: [],
  });
  protected readonly instructors = toSignal(this.courseService.getInstructors(), {
    initialValue: [],
  });

    protected readonly priceFilters = [
    { value: 'all', label: 'Any price' },
    { value: 'under25', label: 'Under $25' },
    { value: '25-50', label: '$25 - $50' },
    { value: 'over50', label: 'Over $50' },
  ];

  // Filter state (0 / 'all' / '' means "no filter")
  protected readonly search = signal('');
  protected readonly categoryId = signal(0);
  protected readonly instructorId = signal(0);
  protected readonly priceRange = signal('all');

  protected readonly filtered = computed(() => {
    const term = this.search().trim().toLowerCase();
    const category = this.categoryId();
    const instructor = this.instructorId();
    const price = this.priceRange();

    return this.courses().filter(
      (c) =>
        (!term || c.title.toLowerCase().includes(term)) &&
        (!category || c.categoryId === category) &&
        (!instructor || c.instructorId === instructor) &&
        this.inPriceRange(c.price, price),
    );
  });

  constructor() {
    // Pre-fill filters from the URL (e.g. /courses?search=web or ?category=3)
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe((params) => {
      this.search.set(params.get('search') ?? '');
      this.categoryId.set(Number(params.get('category')) || 0);
      this.instructorId.set(Number(params.get('instructor')) || 0);
    });
  }

  protected reset(): void {
    this.search.set('');
    this.categoryId.set(0);
    this.instructorId.set(0);
    this.priceRange.set('all');
  }

    private inPriceRange(price: number, range: string): boolean {
    switch (range) {
      case 'under25':
        return price < 25;
      case '25-50':
        return price >= 25 && price <= 50;
      case 'over50':
        return price > 50;
      default:
        return true;
    }
  }
}
