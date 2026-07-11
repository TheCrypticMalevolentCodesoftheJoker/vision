export interface AppSettings {
  apiBaseUrl: string
  cognitoUserPoolId: string
  cognitoClientId: string
  selectedCamera: string | null
}

export interface ISettingsRepository {
  get(): AppSettings
  save(settings: Partial<AppSettings>): void
}
