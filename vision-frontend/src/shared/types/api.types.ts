export interface ApiError {
  error: string
  statusCode?: number
}

export interface ElectronSettings {
  apiBaseUrl: string
  cognitoUserPoolId: string
  cognitoClientId: string
  selectedCamera: string | null
}

export * from './camera.types'

