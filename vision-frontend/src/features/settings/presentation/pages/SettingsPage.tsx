import { usePageTitle } from '@shared/hooks/usePageTitle'
import { useState } from 'react'
import { Save } from 'lucide-react'
import { Card } from '@shared/components/Card/Card'
import { Input } from '@shared/components/Input/Input'
import { Button } from '@shared/components/Button/Button'
import { settingsRepository } from '../../infrastructure/repositories/settingsRepository'
import toast from 'react-hot-toast'
import styles from './SettingsPage.module.scss'

export function SettingsPage() {
  usePageTitle('Configuración del Sistema')
  const [settings, setSettings] = useState(() => settingsRepository.get())

  const handleSave = () => {
    settingsRepository.save(settings)
    toast.success('Configuración guardada. Reinicia la app para aplicar cambios.')
  }

  return (
    <div className={styles.page}>
      <div className={styles.topBar}>
        <h2>Configuración</h2>
        <Button icon={<Save size={16} />} onClick={handleSave}>Guardar cambios</Button>
      </div>

      <Card>
        <h3 className={styles.section}>Conexión al Backend (AWS)</h3>
        <div className={styles.fields}>
          <Input
            label="API Base URL"
            value={settings.apiBaseUrl}
            onChange={(e) => setSettings((s) => ({ ...s, apiBaseUrl: e.target.value }))}
            placeholder="https://xxxxxx.execute-api.us-east-1.amazonaws.com/prod"
          />
          <Input
            label="Cognito User Pool ID"
            value={settings.cognitoUserPoolId}
            onChange={(e) => setSettings((s) => ({ ...s, cognitoUserPoolId: e.target.value }))}
            placeholder="us-east-1_XXXXXXXXX"
          />
          <Input
            label="Cognito Client ID"
            value={settings.cognitoClientId}
            onChange={(e) => setSettings((s) => ({ ...s, cognitoClientId: e.target.value }))}
            placeholder="xxxxxxxxxxxxxxxxxxxxxxxxxx"
          />
        </div>
      </Card>

      <Card>
        <h3 className={styles.section}>Información de la App</h3>
        <div className={styles.infoGrid}>
          <div className={styles.infoRow}><span>Versión</span><span>1.0.0</span></div>
          <div className={styles.infoRow}><span>Entorno</span><span>{import.meta.env.MODE}</span></div>
        </div>
      </Card>
    </div>
  )
}

