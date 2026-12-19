import { CourseExtras } from './course-extras';
import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin } from 'rxjs';
import {
  AdminCategory,
  AdminCourse,
  AdminCoursesService,
} from '../core/admin-courses.service';

type FieldName = 'title' | 'price' | 'duration' | 'categoryId';

@Component({
  selector: 'app-course-management',
  imports: [ReactiveFormsModule, CurrencyPipe,CourseExtras],
  template: `
    <div class="toolbar">
      <input
        type="search"
        class="search"
        placeholder="Search by title..."
        [value]="search()"
        (input)="search.set($any($event.target).value)"
      />
      <button type="button" class="btn primary" (click)="openAdd()">+ Add Course</button>
    </div>

    @if (notice()) {
      <div class="msg success" role="status">{{ notice() }}</div>
    }
    @if (error()) {
      <div class="msg error" role="alert">{{ error() }}</div>
    }

    @if (showForm()) {
      <form class="form-card" [formGroup]="form" (ngSubmit)="save()" novalidate>
        <h3>{{ editing() ? 'Edit Course' : 'Add Course' }}</h3>

        <div class="grid">
          <div class="field wide">
            <label for="title">Title</label>
            <input id="title" type="text" formControlName="title" [class.invalid]="invalid('title')" />
            @if (invalid('title')) {
              <p class="field-error">Title is required (at least 3 characters).</p>
            }
          </div>

          <div class="field wide">
            <label for="description">Description</label>
            <textarea id="description" rows="3" formControlName="description"></textarea>
          </div>

          <div class="field">
            <label for="price">Price ($)</label>
            <input id="price" type="number" min="0" formControlName="price" [class.invalid]="invalid('price')" />
            @if (invalid('price')) {
              <p class="field-error">Enter a valid price.</p>
            }
          </div>

          <div class="field">
            <label for="duration">Duration (hours)</label>
            <input id="duration" type="number" min="0" formControlName="duration" [class.invalid]="invalid('duration')" />
            @if (invalid('duration')) {
              <p class="field-error">Enter a valid duration.</p>
            }
          </div>

          <div class="field">
            <label for="categoryId">Category</label>
            <select id="categoryId" formControlName="categoryId" [class.invalid]="invalid('categoryId')">
              <option [ngValue]="null" disabled>Select a category</option>
              @for (cat of categories(); track cat.categoryId) {
                <option [ngValue]="cat.categoryId">{{ cat.categoryname }}</option>
              }
            </select>
            @if (invalid('categoryId')) {
              <p class="field-error">Please choose a category.</p>
            }
          </div>

          <div class="field">
            <label for="imageurl">Image URL</label>
            <input id="imageurl" type="text" placeholder="/img/course_img1.jpg" formControlName="imageurl" />
          </div>

          <div class="field checks wide">
            <label><input type="checkbox" formControlName="isPublished" /> Published</label>
            <label><input type="checkbox" formControlName="isFeatured" /> Featured on home page</label>
          </div>
        </div>

        <div class="form-actions">
          <button type="button" class="btn" (click)="closeForm()">Cancel</button>
          <button type="submit" class="btn primary" [disabled]="saving()">
            {{ saving() ? 'Saving...' : editing() ? 'Save Changes' : 'Add Course' }}
          </button>
        </div>
      </form>
    }
          @if (managing(); as m) {
      <app-course-extras [course]="m" (closed)="managing.set(null)"></app-course-extras>
    }

    <div class="table-card">
      @if (loading()) {
        <p class="empty">Loading courses...</p>
      } @else if (!filtered().length) {
        <p class="empty">No courses found.</p>
      } @else {
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Category</th>
              <th>Price</th>
              <th>Hours</th>
              <th>Status</th>
              <th>Featured</th>
              <th class="actions-col">Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (c of filtered(); track c.courseId) {
              <tr>
                <td class="title-cell">{{ c.title }}</td>
                <td>{{ categoryName(c.categoryId) }}</td>
                <td>{{ c.price ?? 0 | currency: 'USD' }}</td>
                <td>{{ c.duration ?? 0 }}</td>
                <td>
                  <span class="badge" [class.published]="c.isPublished" [class.draft]="!c.isPublished">
                    {{ c.isPublished ? 'Published' : 'Draft' }}
                  </span>
                </td>
                <td>{{ c.isFeatured ? '★' : '—' }}</td>
                <td class="actions-col">
                  <button type="button" class="link" (click)="managing.set(c)">Manage</button>
                  <button type="button" class="link" (click)="openEdit(c)">Edit</button>
                  <button type="button" class="link" (click)="togglePublish(c)">
                    {{ c.isPublished ? 'Unpublish' : 'Publish' }}
                  </button>
                  <button type="button" class="link danger" (click)="remove(c)">Delete</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      }
    </div>
  `,
  styles: [`
    .toolbar { display: flex; gap: 12px; justify-content: space-between; margin-bottom: 18px; }
    .search { flex: 1; max-width: 340px; padding: 10px 14px; border: 1px solid #d3e1f2; border-radius: 8px; font-size: 14px; }
    .btn { border: 1px solid #d3e1f2; background: white; color: #183153; padding: 10px 18px; border-radius: 8px; cursor: pointer; font-size: 14px; }
    .btn.primary { background: #2875c7; border-color: #2875c7; color: white; }
    .btn:disabled { opacity: .6; cursor: not-allowed; }

    .msg { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 14px; }
    .msg.success { background: #e3f1e6; color: #1e7a34; }
    .msg.error { background: #fdecea; color: #b42318; }

    .form-card, .table-card { background: white; border: 1px solid #e1ebf7; border-radius: 12px; padding: 24px; margin-bottom: 22px; }
    .form-card h3 { margin: 0 0 18px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
    .field { display: flex; flex-direction: column; gap: 6px; }
    .field.wide { grid-column: 1 / -1; }
    .field label { font-size: 13px; font-weight: 600; color: #46607f; }
    .field input, .field select, .field textarea { padding: 10px 12px; border: 1px solid #d3e1f2; border-radius: 8px; font-size: 14px; font-family: inherit; }
    .field .invalid { border-color: #d92d20; }
    .field-error { color: #b42318; font-size: 12px; margin: 0; }
    .checks { flex-direction: row; gap: 24px; }
    .checks label { display: flex; align-items: center; gap: 8px; font-weight: 500; }
    .form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }

    .table-card { overflow-x: auto; padding: 8px 24px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th { text-align: left; color: #71839a; font-weight: 600; padding: 14px 8px; border-bottom: 1px solid #e1ebf7; }
    td { padding: 14px 8px; border-bottom: 1px solid #f1f6fc; }
    .title-cell { font-weight: 600; }
    .actions-col { text-align: right; white-space: nowrap; }
    .link { border: none; background: none; color: #2875c7; cursor: pointer; font-size: 13px; padding: 4px 8px; }
    .link.danger { color: #d92d20; }
    .badge { padding: 3px 10px; border-radius: 20px; font-size: 12px; }
    .badge.published { background: #e3f1e6; color: #1e7a34; }
    .badge.draft { background: #fff3d6; color: #8a5a00; }
    .empty { color: #71839a; padding: 24px 0; text-align: center; }

    @media (max-width: 700px) { .grid { grid-template-columns: 1fr; } }
  `],
})
export class CourseManagement {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly api = inject(AdminCoursesService);

  protected readonly courses = signal<AdminCourse[]>([]);
  protected readonly categories = signal<AdminCategory[]>([]);
  protected readonly loading = signal(true);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly showForm = signal(false);
  protected readonly editing = signal<AdminCourse | null>(null);
  protected readonly search = signal('');
protected readonly managing = signal<AdminCourse | null>(null);

  protected readonly filtered = computed(() => {
    const q = this.search().trim().toLowerCase();
    return q ? this.courses().filter((c) => c.title.toLowerCase().includes(q)) : this.courses();
  });

  private readonly categoryNames = computed(
    () => new Map(this.categories().map((c) => [c.categoryId, c.categoryname])),
  );

  protected readonly form = this.fb.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    description: [''],
    price: [0, [Validators.required, Validators.min(0)]],
    duration: [0, [Validators.required, Validators.min(0)]],
    imageurl: [''],
    categoryId: this.fb.control<number | null>(null, Validators.required),
    isPublished: [false],
    isFeatured: [false],
  });

  constructor() {
    forkJoin({ courses: this.api.getAll(), categories: this.api.getCategories() }).subscribe({
      next: ({ courses, categories }) => {
        this.courses.set(courses);
        this.categories.set(categories);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Could not load courses. Please try again.');
        this.loading.set(false);
      },
    });
  }

  protected categoryName(id: number | null): string {
    return id === null ? '—' : (this.categoryNames().get(id) ?? '—');
  }

  protected invalid(name: FieldName): boolean {
    const control = this.form.controls[name];
    return control.invalid && (control.touched || control.dirty);
  }

  protected openAdd(): void {
    this.editing.set(null);
    this.form.reset({
      title: '',
      description: '',
      price: 0,
      duration: 0,
      imageurl: '',
      categoryId: null,
      isPublished: false,
      isFeatured: false,
    });
    this.clearMessages();
    this.showForm.set(true);
  }

  protected openEdit(course: AdminCourse): void {
    this.editing.set(course);
    this.form.reset(this.api.toForm(course));
    this.clearMessages();
    this.showForm.set(true);
  }

  protected closeForm(): void {
    this.showForm.set(false);
    this.editing.set(null);
  }

  protected save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.clearMessages();
    this.saving.set(true);

    const value = this.form.getRawValue();
    const editing = this.editing();
    const request = editing ? this.api.update(editing, value) : this.api.create(value);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.closeForm();
        this.notice.set(editing ? 'Course updated.' : 'Course added.');
        this.reload();
      },
      error: () => {
        this.saving.set(false);
        this.error.set('Could not save the course. Please check the data and try again.');
      },
    });
  }

  protected togglePublish(course: AdminCourse): void {
    const publish = course.isPublished !== true;
    this.clearMessages();

    this.api.setPublished(course, publish).subscribe({
      next: () => {
        this.notice.set(publish ? 'Course published.' : 'Course unpublished.');
        this.reload();
      },
      error: () => this.error.set('Could not change the course status.'),
    });
  }

  protected remove(course: AdminCourse): void {
    if (!globalThis.confirm(`Delete "${course.title}"? This cannot be undone.`)) return;
    this.clearMessages();

    this.api.remove(course.courseId).subscribe({
      next: () => {
        this.notice.set('Course deleted.');
        this.reload();
      },
      error: () =>
        this.error.set(
          'Could not delete this course. It may have enrollments or lessons. Try unpublishing it instead.',
        ),
    });
  }

  private reload(): void {
    this.api.getAll().subscribe({
      next: (courses) => this.courses.set(courses),
      error: () => this.error.set('Could not refresh the course list.'),
    });
  }

  private clearMessages(): void {
    this.notice.set('');
    this.error.set('');
  }
}