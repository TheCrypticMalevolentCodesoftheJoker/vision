import axios from 'axios'
import { backendConfig } from '@shared/api/config'
import { setupInterceptors } from './interceptors'

export const apiClient = axios.create({
  baseURL: backendConfig.apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

setupInterceptors(apiClient)
export default apiClient
