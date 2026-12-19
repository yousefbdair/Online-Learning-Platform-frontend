import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';
import { AuthService } from './auth.service';

export interface AdminCourse {
  courseId: number;
  title: string;
  description: string | null;
  price: number | null;
  duration: number | null;
  imageurl: string | null;
  isPublished: boolean | null;
  isFeatured: boolean | null;
  createdAt: string | null;
  adminId: number | null;
  categoryId: number | null;
}

export interface AdminCategory {
  categoryId: number;
  categoryname: string;
}


export interface CourseFormValue {
  title: string;
  description: string;
  price: number;
  duration: number;
  imageurl: string;
  categoryId: number | null;
  isPublished: boolean;
  isFeatured: boolean;
}

@Injectable({ providedIn: 'root' })
export class AdminCoursesService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly base = `${environment.apiUrl}/Course`;

  getAll(): Observable<AdminCourse[]> {
    return this.http.get<AdminCourse[]>(this.base);
  }

  getCategories(): Observable<AdminCategory[]> {
    return this.http.get<AdminCategory[]>(`${environment.apiUrl}/Category`);
  }

  create(value: CourseFormValue): Observable<unknown> {
    return this.http.post(this.base, this.payload(0, value, null, this.auth.currentUserId()));
  }

  update(course: AdminCourse, value: CourseFormValue): Observable<unknown> {
    return this.http.put(
      this.base,
      this.payload(course.courseId, value, course.createdAt, course.adminId),
    );
  }

  
  setPublished(course: AdminCourse, published: boolean): Observable<unknown> {
    return this.update(course, { ...this.toForm(course), isPublished: published });
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }

  toForm(c: AdminCourse): CourseFormValue {
    return {
      title: c.title,
      description: c.description ?? '',
      price: c.price ?? 0,
      duration: c.duration ?? 0,
      imageurl: c.imageurl ?? '',
      categoryId: c.categoryId,
      isPublished: c.isPublished === true,
      isFeatured: c.isFeatured === true,
    };
  }

  private payload(
    id: number,
    v: CourseFormValue,
    createdAt: string | null,
    adminId: number | null,
  ) {
    return {
      courseId: id,
      title: v.title.trim(),
      description: v.description.trim() || null,
      price: v.price,
      duration: v.duration,
      imageurl: v.imageurl.trim() || null,
      isPublished: v.isPublished,
      isFeatured: v.isFeatured,
      createdAt,
      adminId,
      categoryId: v.categoryId,
    };
  }
}