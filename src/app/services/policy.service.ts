import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Policy {
  id?: number | string;
  title: string;
  description: string;
  category?: string;
  createdByUserId?: string;
  createdAt?: string;
}

export interface CreatePolicyRequest {
  title: string;
  description: string;
  category?: string;
}

@Injectable({
  providedIn: 'root'
})
export class PolicyService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5223/api/policies';

  private getToken(): string {
    const directToken = localStorage.getItem('cd_token');
    if (directToken && directToken !== 'null' && directToken !== 'undefined') {
      return directToken.replace(/^Bearer\s+/i, '').trim();
    }

    const rawUser = localStorage.getItem('cd_user');
    if (rawUser) {
      try {
        const parsed = JSON.parse(rawUser);
        if (parsed?.token) {
          return String(parsed.token).replace(/^Bearer\s+/i, '').trim();
        }
      } catch {
        // ignore invalid JSON
      }
    }

    return '';
  }

  private getAuthHeaders(): HttpHeaders {
    const token = this.getToken();
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  getPolicies(): Observable<Policy[]> {
    return this.http.get<Policy[]>(this.apiUrl, {
      headers: this.getAuthHeaders()
    });
  }

  createPolicy(payload: CreatePolicyRequest): Observable<Policy> {
    return this.http.post<Policy>(this.apiUrl, payload, {
      headers: this.getAuthHeaders()
    });
  }
}