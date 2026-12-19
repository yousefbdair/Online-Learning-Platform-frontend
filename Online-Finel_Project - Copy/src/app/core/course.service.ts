import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, shareReplay } from 'rxjs';
import { environment } from '../../environment/environment';
import { SEED_CATEGORIES, SEED_COURSES, SEED_INSTRUCTORS } from './data/seed';
import { Category, CategorySummary, Course, CourseView, Instructor } from './models';

interface ApiCourse {
  courseId: number;
  title: string;
  description: string | null;
  price: number | null;
  duration: number | null;
  imageurl: string | null;
  isPublished: boolean | null;
  isFeatured: boolean | null;
  createdAt: string | null;
  categoryId: number | null;
}
interface ApiCategory {
  categoryId: number;
  categoryname: string;
  description: string | null;
}
interface ApiInstructor {
  instructorId: number;
  fullname: string;
  email: string;
  bio: string | null;
}
interface ApiCourseInstructor {
  courseId: number;
  instructorId: number;
}
interface ApiObjective {
  objectiveText: string;
}
interface ApiPrerequisite {
  prerequisiteText: string;
}
interface ApiLesson {
  lessonId: number;
  title: string;
  description: string | null;
  lessonorder: number | null;
}

interface Catalog {
  courses: CourseView[]; 
  categories: Category[];
  instructors: Instructor[];
}

const EMPTY_CATALOG: Catalog = { courses: [], categories: [], instructors: [] };
const FALLBACK_IMAGE = '/img/course_img1.jpg';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  private readonly catalog$: Observable<Catalog> = forkJoin({
    courses: this.http.get<ApiCourse[]>(`${this.base}/Course`),
    categories: this.http.get<ApiCategory[]>(`${this.base}/Category`),
    links: this.http.get<ApiCourseInstructor[]>(`${this.base}/CourseInstructor`),
    instructors: this.http.get<ApiInstructor[]>(`${this.base}/Instructor`),
  }).pipe(
    map(({ courses, categories, links, instructors }) =>
      this.build(courses, categories, links, instructors),
    ),
    catchError(() => of(EMPTY_CATALOG)),
    shareReplay({ bufferSize: 1, refCount: true }),
  );


  getCategories(): Observable<Category[]> {
    return this.catalog$.pipe(map((c) => c.categories));
  }

  getInstructors(): Observable<Instructor[]> {
    return this.catalog$.pipe(map((c) => c.instructors));
  }

  getPublishedCourses(): Observable<CourseView[]> {
    return this.catalog$.pipe(map((c) => c.courses));
  }

  getFeaturedCourses(limit = 3): Observable<CourseView[]> {
    return this.catalog$.pipe(map((c) => c.courses.filter((x) => x.featured).slice(0, limit)));
  }

  getRecentCourses(limit = 3): Observable<CourseView[]> {
    return this.catalog$.pipe(
      map((c) =>
        [...c.courses].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit),
      ),
    );
  }

  getPopularCategories(limit = 5): Observable<CategorySummary[]> {
    return this.catalog$.pipe(
      map((c) =>
        c.categories
          .map((cat) => ({
            ...cat,
            courseCount: c.courses.filter((x) => x.categoryId === cat.id).length,
          }))
          .filter((cat) => cat.courseCount > 0)
          .sort((a, b) => b.courseCount - a.courseCount || a.name.localeCompare(b.name))
          .slice(0, limit),
      ),
    );
  }


  find(id: number): CourseView | undefined {
    const course = SEED_COURSES.find((c) => c.id === id);
    return course ? this.toMockView(course) : undefined;
  }

  getCourseById(id: number): Observable<CourseView | undefined> {
    return forkJoin({
      course: this.http.get<ApiCourse>(`${this.base}/Course/${id}`),
      objectives: this.http.get<ApiObjective[]>(`${this.base}/CourseObjective/course/${id}`),
      prerequisites: this.http.get<ApiPrerequisite[]>(`${this.base}/CoursePrerequisites/course/${id}`),
      lessons: this.http.get<ApiLesson[]>(`${this.base}/Lesson/getbycourse/${id}`),
      categories: this.http.get<ApiCategory[]>(`${this.base}/Category`),
      links: this.http.get<ApiCourseInstructor[]>(`${this.base}/CourseInstructor`),
      instructors: this.http.get<ApiInstructor[]>(`${this.base}/Instructor`),
    }).pipe(
      map(({ course, objectives, prerequisites, lessons, categories, links, instructors }) => {
        const view = this.build([{ ...course, isPublished: true }], categories, links, instructors)
          .courses[0];

        return {
          ...view,
          published: course.isPublished === true,
          objectives: objectives.map((o) => o.objectiveText),
          prerequisites: prerequisites.map((p) => p.prerequisiteText),
          lessons: [...lessons]
            .sort((a, b) => (a.lessonorder ?? 0) - (b.lessonorder ?? 0))
            .map((l) => ({
              id: l.lessonId,
              title: l.title,
              description: l.description ?? '',
              duration: '',
              materials: [],
            })),
        };
      }),
      catchError(() => of(undefined)),
    );
  }

  private toMockView(course: Course): CourseView {
    return {
      ...course,
      categoryName: SEED_CATEGORIES.find((c) => c.id === course.categoryId)?.name ?? 'General',
      instructorName:
        SEED_INSTRUCTORS.find((i) => i.id === course.instructorId)?.name ?? 'Unknown instructor',
    };
  }


  private build(
    courses: ApiCourse[],
    categories: ApiCategory[],
    links: ApiCourseInstructor[],
    instructors: ApiInstructor[],
  ): Catalog {
    const categoryName = new Map(categories.map((c) => [c.categoryId, c.categoryname]));
    const instructorName = new Map(instructors.map((i) => [i.instructorId, i.fullname]));

    const views: CourseView[] = courses
      .filter((c) => c.isPublished === true) 
      .map((c) => {
        const ids = links.filter((l) => l.courseId === c.courseId).map((l) => l.instructorId);
        const names = ids.map((id) => instructorName.get(id)).filter((n): n is string => !!n);

        return {
          id: c.courseId,
          title: c.title,
          description: c.description ?? '',
          image: this.imageOf(c.imageurl),
          categoryId: c.categoryId ?? 0,
          instructorId: ids[0] ?? 0,
          price: c.price ?? 0,
          duration: c.duration ? `${c.duration} hours` : '',
          objectives: [],
          prerequisites: [],
          lessons: [],
          published: true,
          featured: c.isFeatured === true,
          createdAt: c.createdAt ?? '',
          categoryName: categoryName.get(c.categoryId ?? -1) ?? 'General',
          instructorName: names.join(', ') || 'Unknown instructor',
        };
      });

    return {
      courses: views,
      categories: categories.map((c) => ({
        id: c.categoryId,
        name: c.categoryname,
        icon: this.iconOf(c.categoryname),
      })),
      instructors: instructors.map((i) => ({
        id: i.instructorId,
        name: i.fullname,
        title: i.bio ?? '',
      })),
    };
  }

  private imageOf(url: string | null): string {
    return !url || url.includes('example.com') ? FALLBACK_IMAGE : url;
  }

  private iconOf(name: string): string {
    const n = name.toLowerCase();
    if (n.includes('design')) return '🎨';
    if (n.includes('web')) return '🌐';
    if (n.includes('data')) return '📊';
    if (n.includes('market')) return '📣';
    if (n.includes('program') || n.includes('dev')) return '💻';
    return '📚';
  }
}