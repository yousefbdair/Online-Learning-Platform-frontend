import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import {
  CourseLearningData,
  CourseLearningService,
  LessonMaterial,
} from '../core/course-learning.service';

/** Learning page. Access is enforced by the API (403 if the student is not enrolled). */
@Component({
  selector: 'app-course-learning',
  imports: [RouterLink],
  templateUrl: './course-learning.html',
  styleUrl: './course-learning.css',
})
export class CourseLearning {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly api = inject(CourseLearningService);

  private readonly courseId = Number(this.route.snapshot.paramMap.get('id'));

  protected readonly data = signal<CourseLearningData | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected readonly saving = signal(false);
  protected readonly selectedId = signal<number | null>(null);
  protected readonly materials = signal<LessonMaterial[]>([]);

  private readonly lessons = computed(() => this.data()?.lessons ?? []);

  protected readonly current = computed(() =>
    this.lessons().find((l) => l.lessonId === this.selectedId()),
  );

  private readonly index = computed(() =>
    this.lessons().findIndex((l) => l.lessonId === this.selectedId()),
  );

  protected readonly prev = computed(() => {
    const i = this.index();
    return i > 0 ? this.lessons()[i - 1] : undefined;
  });

  protected readonly next = computed(() => {
    const i = this.index();
    return i >= 0 && i < this.lessons().length - 1 ? this.lessons()[i + 1] : undefined;
  });

  /** النسبة بتيجي جاهزة من الـ API */
  protected readonly progress = computed(() => this.data()?.progressPercent ?? 0);

  constructor() {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set('');

    this.api.getCourse(this.courseId).subscribe({
      next: (d) => {
        this.data.set(d);
        this.loading.set(false);

        // ?lesson=ID (Continue Learning)، وإلا أول درس مش مكتمل، وإلا الأول
        const requested = Number(this.route.snapshot.queryParamMap.get('lesson'));
        const start =
          d.lessons.find((l) => l.lessonId === requested) ??
          d.lessons.find((l) => !l.isCompleted) ??
          d.lessons[0];

        if (start) this.select(start.lessonId);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        if (err instanceof HttpErrorResponse && err.status === 403) {
          // مش مسجّل بالكورس
          this.router.navigate(['/courses', this.courseId]);
          return;
        }
        this.error.set('Could not load this course. Please try again.');
      },
    });
  }

  protected select(lessonId: number): void {
    this.selectedId.set(lessonId);
    this.materials.set([]);

    this.api.getMaterials(lessonId).subscribe({
      next: (m) => {
        if (this.selectedId() === lessonId) this.materials.set(m);
      },
      error: () => this.materials.set([]),
    });
  }

  protected markCompleted(lessonId: number): void {
    this.saving.set(true);

    this.api.completeLesson(this.courseId, lessonId).subscribe({
      next: (d) => {
        this.data.set(d); // الـ API بيرجّع النسبة والحالة الجديدة
        this.saving.set(false);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save your progress. Please try again.');
      },
    });
  }

  /** الـ API ما عنده "نوع" للمادة، فبنخمّنه من امتداد الرابط */
  protected typeOf(m: LessonMaterial): 'video' | 'reading' | 'download' {
    const url = m.materialUrl.toLowerCase();
    if (/\.(mp4|webm|mov)$/.test(url) || url.includes('youtube') || url.includes('youtu.be')) {
      return 'video';
    }
    if (/\.(zip|rar|pptx?|docx?|xlsx?)$/.test(url)) return 'download';
    return 'reading';
  }
}