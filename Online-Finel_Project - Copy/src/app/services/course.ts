import { Injectable } from '@angular/core';
import { CATEGORIES, COURSES, INSTRUCTORS } from '../data/mock-data';
import { Category, Course, CourseView, Instructor } from '../models/models';

export interface CategoryWithCount extends Category {
  count: number;
}

@Injectable({ providedIn: 'root' })
export class CourseService {
  getCategories(): Category[] {
    return CATEGORIES;
  }

  getInstructors(): Instructor[] {
    return INSTRUCTORS;
  }

  categoriesWithCount(): CategoryWithCount[] {
    const published = COURSES.filter((c) => c.published);
    return CATEGORIES.map((cat) => ({
      ...cat,
      count: published.filter((c) => c.categoryId === cat.id).length,
    }));
  }

  /** Only published courses. */
  getPublished(): CourseView[] {
    return COURSES.filter((c) => c.published).map((c) => this.toView(c));
  }

  /** Any course (also unpublished ones, so the details page can say it is unavailable). */
  getById(id: number): CourseView | undefined {
    const course = COURSES.find((c) => c.id === id);
    return course ? this.toView(course) : undefined;
  }

  featured(limit: number): CourseView[] {
    return this.getPublished()
      .filter((c) => c.featured)
      .slice(0, limit);
  }

  recent(limit: number): CourseView[] {
    return this.getPublished()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  }

  private toView(c: Course): CourseView {
    return {
      ...c,
      categoryName: CATEGORIES.find((x) => x.id === c.categoryId)?.name ?? '',
      instructorName: INSTRUCTORS.find((x) => x.id === c.instructorId)?.name ?? '',
    };
  }
}
