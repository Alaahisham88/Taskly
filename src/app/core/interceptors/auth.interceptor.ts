import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { AuthAPIsService } from '../../features/auth/services/auth-apis.service';
import { AuthService } from '../../features/auth/services/auth-service.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const authApi = inject(AuthAPIsService);
  const token = authService.getToken();

  if (!req.headers.has('Authorization')) {
    if (token) {
      req = req.clone({
        setHeaders: {
          apikey: environment.supabasekey,
          Authorization: `Bearer ${token}`,
        },
      });
    } else {
      req = req.clone({
        setHeaders: {
          apikey: environment.supabasekey,
        },
      });
    }
  } else {
    req = req.clone({
      setHeaders: {
        apikey: environment.supabasekey,
      },
    });
  }

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if ([401, 403].includes(error.status)) {
        console.log('ERROR CODE:', error.error?.error_code);
        console.log('SESSION:', authService.getSession());

        const session = authService.getSession();
        const refreshToken = session?.refresh_token;

        console.log('REFRESH TOKEN:', refreshToken);

        if (!refreshToken) {
          return throwError(() => error);
        }

        return authApi
          .refreshToken({
            refresh_token: refreshToken,
          })
          .pipe(
            switchMap((response) => {
              authService.updateSession(response);
              const newReq = req.clone({
                setHeaders: {
                  apikey: environment.supabasekey,
                  Authorization: `Bearer ${response.access_token}`,
                },
              });
              console.log(newReq.headers.get('Authorization'));
              console.log('REQUEST RETRIED');

              return next(newReq);
            }),
          );
      }

      return throwError(() => error);
    }),
  );
};
