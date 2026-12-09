import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (_route, state) => {
  const router = inject(Router);
  return inject(AuthService).isAuthenticated().pipe(
    take(1),
    map(authenticated => authenticated || router.createUrlTree(['/login'], {
      queryParams: { redirectUrl: state.url },
    })),
  );
};

export const publicGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService).isAuthenticated().pipe(
    take(1),
    map(authenticated => !authenticated || router.createUrlTree(['/tabs/today'])),
  );
};
