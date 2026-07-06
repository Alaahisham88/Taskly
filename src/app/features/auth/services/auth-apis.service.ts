import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../../environments/environment.development';
import { User } from '../../../core/models/user.models';
import {
  LogInRequest,
  LogInResponse,
  RefreshTokenRequest,
} from '../models/logIn.interface';
import { SignUpRequest, SignUpResponse } from '../models/signUp.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthAPIsService {
  private readonly http = inject(HttpClient);

  signUp(data: SignUpRequest): Observable<SignUpResponse> {
    return this.http.post<SignUpResponse>(
      environment.apiUrl + '/auth/v1/signup',
      data,
    );
  }

  login(data: LogInRequest): Observable<LogInResponse> {
    return this.http.post<LogInResponse>(
      environment.apiUrl + '/auth/v1/token?grant_type=password',
      data,
    );
  }

  logout() {
    return this.http.post(environment.apiUrl + '/auth/v1/logout', {});
  }

  refreshToken(data: RefreshTokenRequest): Observable<LogInResponse> {
    return this.http.post<LogInResponse>(
      environment.apiUrl + '/auth/v1/token?grant_type=refresh_token',
      data,
    );
  }

  getUserData(): Observable<User> {
    return this.http.get<User>(environment.apiUrl + '/auth/v1/user');
  }

  recoverPassword(email: string): Observable<void> {
    return this.http.post<void>(environment.apiUrl + '/auth/v1/recover', {
      email,
    });
  }

  resetPassword(password: string, token: string): Observable<void> {
    return this.http.put<void>(
      environment.apiUrl + '/auth/v1/user',
      {
        password,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    );
  }
}
