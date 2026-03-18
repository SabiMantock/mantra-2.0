import api from './api'
import type { User } from '@/types/user.types'
import type { ApiSuccessResponse } from '@/types/api.types'

export interface RegisterPayload {
  email: string
  password: string
  fullName: string
}

export interface LoginPayload {
  email: string
  password: string
}

export async function register(payload: RegisterPayload): Promise<User> {
  const { data } = await api.post<ApiSuccessResponse<User>>('/auth/register', payload)
  return data.data
}

export async function login(payload: LoginPayload): Promise<User> {
  const { data } = await api.post<ApiSuccessResponse<User>>('/auth/login', payload)
  return data.data
}

export async function logout(): Promise<void> {
  await api.post('/auth/logout')
}

export async function getMe(): Promise<User> {
  const { data } = await api.get<ApiSuccessResponse<User>>('/auth/me')
  return data.data
}
