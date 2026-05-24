import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  const userStr = localStorage.getItem('user');
  if (!userStr) {
    return next(req);
  }

  try {
    const user = JSON.parse(userStr);
    if (user?.id) {
      return next(
        req.clone({
          setHeaders: { 'X-User-Id': String(user.id) },
        }),
      );
    }
  } catch {}

  return next(req);
};
