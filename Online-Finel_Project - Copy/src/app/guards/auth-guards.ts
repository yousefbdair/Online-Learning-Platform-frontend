import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';
import { EnrollmentService } from '../services/enrollment';

/** Only logged-in users. Others are sent to the login page. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  auth.restore();
  return auth.isLoggedIn()
    ? true
    : router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};

/** Only students enrolled in the course (route param `id`). */
export const enrolledGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const enrollments = inject(EnrollmentService);
  auth.restore();

  const user = auth.user();
  if (!user) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }
  const courseId = Number(route.paramMap.get('id'));
  return enrollments.isEnrolled(user.id, courseId)
    ? true
    : router.createUrlTree(['/course', courseId]);
};

/** Only administrators. Ready to be used on the admin routes (FR-11.6). */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);
  auth.restore();
  return auth.isAdmin() ? true : router.createUrlTree(['/admin/login']);
};
