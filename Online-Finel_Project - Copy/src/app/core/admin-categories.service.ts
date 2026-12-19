import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';

/** نفس موديل Category بالـ API */
export interface CategoryRow {
  categoryId: number;
  categoryname: string;
  description: string | null;
}

export interface CategoryForm {
  categoryname: string;
  description: string;
}

@Injectable({ providedIn: 'root' })
export class AdminCategoriesService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/Category`;

  getAll(): Observable<CategoryRow[]> {
    return this.http.get<CategoryRow[]>(this.base);
  }

  create(v: CategoryForm): Observable<unknown> {
    return this.http.post(this.base, this.payload(0, v));
  }

  update(id: number, v: CategoryForm): Observable<unknown> {
    return this.http.put(this.base, this.payload(id, v));
  }

  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/${id}`);
  }

  private payload(id: number, v: CategoryForm) {
    return {
      categoryId: id,
      categoryname: v.categoryname.trim(),
      description: v.description.trim() || null,
    };
  }
}