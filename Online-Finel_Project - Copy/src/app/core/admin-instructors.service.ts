import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environment/environment';


export interface InstructorRow {
  instructorId: number;
  fullname: string;
  email: string;
  bio: string | null;
}

export interface InstructorForm {
  fullname: string;
  email: string;
  bio: string;
}

@Injectable({ providedIn: 'root' })
export class AdminInstructorsService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/Instructor`;

  getAll(): Observable<InstructorRow[]> {
    return this.http.get<InstructorRow[]>(this.base);
  }

  create(v: InstructorForm): Observable<unknown> {
    return this.http.post(this.base, this.payload(0, v));
  }

  update(id: number, v: InstructorForm): Observable<unknown> {
    return this.http.put(this.base, this.payload(id, v));
  }

  
  remove(id: number): Observable<unknown> {
    return this.http.delete(`${this.base}/deleteinstructor/${id}`);
  }

  private payload(id: number, v: InstructorForm) {
    return {
      instructorId: id,
      fullname: v.fullname.trim(),
      email: v.email.trim(),
      bio: v.bio.trim() || null,
    };
  }
}