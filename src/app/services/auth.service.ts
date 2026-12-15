import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private readonly tokenKey = 'cd_token';
  private readonly userKey = 'cd_user';
  private apiUrl = 'http://localhost:5234/api/Auth';


 


  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data).pipe(
      tap(res => this.saveSession(res))
    );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data).pipe(
      tap(res => this.saveSession(res))
    );
  }

  private saveSession(res: AuthResponse): void {
    localStorage.setItem('cd_token', res.token);
    localStorage.setItem('cd_user', JSON.stringify(res));
  }

  getToken(): string | null {
    return localStorage.getItem('cd_token');
  }

  getCurrentUser(): AuthResponse | null {
    const raw = localStorage.getItem('cd_user');
    return raw ? JSON.parse(raw) : null;
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  logout(): void {
    localStorage.removeItem('cd_token');
    localStorage.removeItem('cd_user');
  }
}