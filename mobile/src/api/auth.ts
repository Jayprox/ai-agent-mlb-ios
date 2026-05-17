import type { LoginResponse, User } from '../types/auth';
import { apiRequest } from './client';

export async function loginRequest(
  username: string,
  password: string
): Promise<LoginResponse> {
  return apiRequest<LoginResponse>('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
    skipAuthRedirect: true,
  });
}

export async function fetchMe(token: string): Promise<User> {
  return apiRequest<User>('/api/auth/me', { token });
}
