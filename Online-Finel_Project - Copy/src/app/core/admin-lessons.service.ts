import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';

/** نفس موديل Lesson بالـ API */
export interface LessonRow {
  lessonId: number;
  title: string;
  description: string | null;
  lessonorder: number | null;
  courseId: number;
}

export interface LessonForm {
  title: string;
  description: string;
  lessonorder: number;
}

@Injectable({ providedIn: 'root' })
export class AdminLessonsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/Lesson`;

  getByCourse(courseId: number): Observable<LessonRow[]> {
    return this.http.get<LessonRow[]>(`${this.base}/getbycourse/${courseId}`);
  }

  create(courseId: number, v: LessonForm): Observable<unknown> {
    return this.http.post(this.base, this.payload(0, courseId, v));
  }

  update(id: number, courseId: number, v: LessonForm): Observable<unknown> {
    return this.http.put(this.base, this.payload(id, courseId, v));
  }

  /** تغيير الترتيب بس: بنبعت نفس بيانات الدرس مع رقم ترتيب جديد */
  setOrder(lesson: LessonRow, order: number): Observable<unknown> {
    return this.update(lesson.lessonId, lesson.courseId, {
      title: lesson.title,
      description: lesson.description ?? '',
      lessonorder: order,
    });
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/delete/${id}`);
  }

  private payload(id: number, courseId: number, v: LessonForm) {
    return {
      lessonId: id,
      title: v.title.trim(),
      description: v.description.trim() || null,
      lessonorder: v.lessonorder,
      courseId,
    };
  }
}