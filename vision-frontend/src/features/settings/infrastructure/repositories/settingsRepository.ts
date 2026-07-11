import type { ISettingsRepository, AppSettings } from '../../domain/repositories/settingsRepository.interface'
import { storage } from '@shared/utils/storage.utils'
import { backendConfig } from '@shared/api'

const SETTINGS_KEY = 'vision_settings'

export class SettingsRepository implements ISettingsRepository {
  get(): AppSettings {
    return storage.get<AppSettings>(SETTINGS_KEY) ?? {
      apiBaseUrl: backendConfig.apiBaseUrl ?? '',
      cognitoUserPoolId: backendConfig.cognito.userPoolId ?? '',
      cognitoClientId: backendConfig.cognito.clientId ?? '',
      selectedCamera: null,
    }
  }

  save(settings: Partial<AppSettings>): void {
    const current = this.get()
    storage.set(SETTINGS_KEY, { ...current, ...settings })
  }
}
export const settingsRepository = new SettingsRepository()
export default settingsRepository
