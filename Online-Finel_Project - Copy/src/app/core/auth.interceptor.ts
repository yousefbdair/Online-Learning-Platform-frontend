import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Injector, inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environment/environment';
import { AuthService, TOKEN_KEY } from './auth.service';
import { StorageService } from './storage.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) return next(req);

  const injector = inject(Injector);
  const token = inject(StorageService).get<string | null>(TOKEN_KEY, null);

  const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;

  return next(authReq).pipe(
    catchError((err: unknown) => {
      const isLoginCall = req.url.includes('/auth/');
      if (err instanceof HttpErrorResponse && err.status === 401 && token && !isLoginCall) {
        const auth = injector.get(AuthService);
        const wasAdmin = auth.isAdmin();
        auth.logout();
        injector.get(Router).navigate([wasAdmin ? '/admin-login' : '/login']);
      }
      return throwError(() => err);
    }),
  );
};