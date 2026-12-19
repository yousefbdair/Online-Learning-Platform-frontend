import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { AdminCourse, AdminCoursesService } from '../core/admin-courses.service';
import { AdminLessonsService, LessonRow } from '../core/admin-lessons.service';

type FieldName = 'title' | 'lessonorder';

@Component({
  selector: 'app-lesson-management',
  imports: [ReactiveFormsModule],
  styleUrl: './admin-shared.css',
  template: `
    <div class="toolbar">
      <select
        class="select"
        [value]="courseId() ?? ''"
        (change)="selectCourse($any($event.target).value)"
      >
        <option value="">Select a course...</option>
        @for (c of courses(); track c.courseId) {
          <option [value]="c.courseId">{{ c.title }}</option>
        }
      </select>

      <button type="button" class="btn primary" [disabled]="!courseId()" (click)="openAdd()">
        + Add Lesson
      </button>
    </div>

    @if (notice()) {
      <div class="msg success" role="status">{{ notice() }}</div>
    }
    @if (error()) {
      <div class="msg error" role="alert">{{ error() }}</div>
    }

    @if (showForm()) {
      <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h3>{{ editing() ? 'Edit Lesson' : 'Add Lesson' }}</h3>

        <div class="grid">
          <div class="field wide">
            <label for="title">Title</label>
            <input id="title" type="text" formControlName="title" [class.invalid]="invalid('title')" />
            @if (invalid('title')) {
              <p class="field-error">Title is required (at least 2 characters).</p>
            }
          </div>

          <div class="field wide">
            <label for="description">Description</label>
            <textarea id="description" rows="3" formControlName="description"></textarea>
          </div>

          <div class="field">
            <label for="order">Order</label>
            <input id="order" type="number" min="1" formControlName="lessonorder" [class.invalid]="invalid('lessonorder')" />
            @if (invalid('lessonorder')) {
              <p class="field-error">Order must be 1 or more.</p>
            }
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn" (click)="closeForm()">Cancel</button>
          <button type="submit" class="btn primary" [disabled]="saving()">
            {{ saving() ? 'Saving...' : editing() ? 'Save Changes' : 'Add Lesson' }}
          </button>
        </div>
      </form>
    }

    <div class="table-card">
      @if (!courseId()) {
        <p class="empty">Choose a course to manage its lessons.</p>
      } @else if (loading()) {
        <p class="empty">Loading lessons...</p>
      } @else if (!sorted().length) {
        <p class="empty">This course has no lessons yet.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Title</th>
              <th>Description</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (l of sorted(); track l.lessonId; let i = $index; let first = $first; let last = $last) {
              <tr>
                <td>{{ l.lessonorder ?? '—' }}</td>
                <td class="title-cell">{{ l.title }}</td>
                <td>{{ l.description || '—' }}</td>
                <td class="actions-col">
                  <span class="order-btns">
                    <button type="button" class="link" [disabled]="first || saving()" (click)="move(i, -1)">▲</button>
                    <button type="button" class="link" [disabled]="last || saving()" (click)="move(i, 1)">▼</button>
                  </span>
                  <button type="button" class="link" (click)="openEdit(l)">Edit</button>
                  <button type="button" class="link danger" (click)="remove(l)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
})
export class LessonManagement {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly lessonsApi = inject(AdminLessonsService);
  private readonly coursesApi = inject(AdminCoursesService);

  protected readonly courses = signal<AdminCourse[]>([]);
  protected readonly courseId = signal<number | null>(null);
  protected readonly lessons = signal<LessonRow[]>([]);
  protected readonly loading = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly showForm = signal(false);
  protected readonly editing = signal<LessonRow | null>(null);

  protected readonly sorted = computed(() =>
    [...this.lessons()].sort((a, b) => (a.lessonorder ?? 0) - (b.lessonorder ?? 0)),
  );

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(2)]],
    description: [''],
    lessonorder: [1, [Validators.required, Validators.min(1)]],
  });

  constructor() {
    this.coursesApi.getAll().subscribe({
      next: (list) => this.courses.set(list),
      error: () => this.error.set('Could not load courses.'),
    });
  }

  protected invalid(name: FieldName): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected selectCourse(value: string): void {
    const id = Number(value) || null;
    this.courseId.set(id);
    this.closeForm();
    this.clearMessages();
    this.lessons.set([]);
    if (id) this.load(id);
  }

  protected openAdd(): void {
    const last = Math.max(0, ...this.lessons().map((l) => l.lessonorder ?? 0));
    this.editing.set(null);
    this.form.reset({ title: '', description: '', lessonorder: last + 1 });
    this.clearMessages();
    this.showForm.set(true);
  }

  protected openEdit(l: LessonRow): void {
    this.editing.set(l);
    this.form.reset({
      title: l.title,
      description: l.description ?? '',
      lessonorder: l.lessonorder ?? 1,
    });
    this.clearMessages();
    this.showForm.set(true);
  }

  protected closeForm(): void {
    this.showForm.set(false);
    this.editing.set(null);
  }

  protected save(): void {
    const courseId = this.courseId();
    if (!courseId) return;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.clearMessages();
    this.saving.set(true);

    const value = this.form.getRawValue();
    const editing = this.editing();
    const request = editing
      ? this.lessonsApi.update(editing.lessonId, courseId, value)
      : this.lessonsApi.create(courseId, value);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.notice.set(editing ? 'Lesson updated.' : 'Lesson added.');
        this.load(courseId);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save the lesson. Please try again.');
      },
    });
  }

  /** بيبدّل درسين مع بعض ويعيد ترقيمهم حسب موقعهم */
  protected move(index: number, direction: -1 | 1): void {
    const courseId = this.courseId();
    const list = this.sorted();
    const a = list[index];
    const b = list[index + direction];
    if (!courseId || !a || !b) return;

    this.clearMessages();
    this.saving.set(true);

    forkJoin([
      this.lessonsApi.setOrder(a, index + direction + 1),
      this.lessonsApi.setOrder(b, index + 1),
    ]).subscribe({
      next: () => {
        this.saving.set(false);
        this.load(courseId);
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not change the order.');
        this.load(courseId);
      },
    });
  }

  protected remove(l: LessonRow): void {
    if (
      !globalThis.confirm(
        `Delete "${l.title}"? Students' progress for this lesson will be deleted too.`,
      )
    ) {
      return;
    }
    const courseId = this.courseId();
    if (!courseId) return;
    this.clearMessages();

    this.lessonsApi.remove(l.lessonId).subscribe({
      next: () => {
        this.notice.set('Lesson deleted.');
        this.load(courseId);
      },
      error: () => this.error.set('Could not delete this lesson.'),
    });
  }

  private load(courseId: number): void {
    this.loading.set(true);
    this.lessonsApi.getByCourse(courseId).subscribe({
      next: (list) => {
        if (this.courseId() === courseId) this.lessons.set(list);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load lessons.');
        this.loading.set(false);
      },
    });
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
  }
}