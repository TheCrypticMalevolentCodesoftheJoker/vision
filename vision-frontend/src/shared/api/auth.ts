/**
 * Auth provider: AWS Cognito.
 * To switch auth providers (e.g., Auth0, Supabase), replace this file's
 * implementation while keeping the exported function signatures identical.
 */
import {
  CognitoUserPool,
  CognitoUser,
  AuthenticationDetails,
  CognitoUserSession,
} from 'amazon-cognito-identity-js'
import type { AuthUser, LoginCredentials } from '@shared/types/auth.types'
import type { UserRole } from '@shared/types/user.types'
import { storage, AUTH_KEY } from '@shared/utils/storage.utils'
import { backendConfig } from './config'

let pool: CognitoUserPool | null = null
let currentCognitoUser: CognitoUser | null = null

function getPool(): CognitoUserPool {
  if (pool) return pool
  const { userPoolId, clientId } = backendConfig.cognito
  if (!userPoolId || !clientId) {
    throw new Error('COGNITO_USER_POOL_ID y COGNITO_CLIENT_ID deben estar configurados')
  }
  pool = new CognitoUserPool({ UserPoolId: userPoolId, ClientId: clientId })
  return pool
}

function extractRole(session: CognitoUserSession): UserRole {
  try {
    const groups: string[] = session.getIdToken().decodePayload()['cognito:groups'] ?? []
    return groups.includes('ADMIN') ? 'ADMIN' : 'OPERADOR'
  } catch {
    return 'OPERADOR'
  }
}

function extractUsername(session: CognitoUserSession): string {
  try {
    const payload = session.getIdToken().decodePayload()
    if (payload['name']) return payload['name'] as string
    const email = payload['email'] as string | undefined
    if (email) return email.split('@')[0]
    return (payload['cognito:username'] as string) ?? ''
  } catch {
    return ''
  }
}

function extractEmail(session: CognitoUserSession): string {
  try {
    return session.getIdToken().decodePayload()['email'] ?? ''
  } catch {
    return ''
  }
}

export async function login(credentials: LoginCredentials): Promise<AuthUser> {
  return new Promise((resolve, reject) => {
    const authDetails = new AuthenticationDetails({
      Username: credentials.email,
      Password: credentials.password,
    })

    const cognitoUser = new CognitoUser({
      Username: credentials.email,
      Pool: getPool(),
    })

    currentCognitoUser = cognitoUser

    cognitoUser.authenticateUser(authDetails, {
      onSuccess: (session) => {
        const user: AuthUser = {
          id: session.getIdToken().decodePayload()['sub'] ?? '',
          email: extractEmail(session),
          username: extractUsername(session),
          role: extractRole(session),
          idToken: session.getIdToken().getJwtToken(),
          accessToken: session.getAccessToken().getJwtToken(),
          refreshToken: session.getRefreshToken().getToken(),
        }
        storage.set(AUTH_KEY, user)
        resolve(user)
      },
      onFailure: (err) => reject(new Error(err.message ?? 'Error de autenticación')),
      newPasswordRequired: () =>
        reject(new Error('Se requiere cambio de contraseña. Contacte al administrador.')),
    })
  })
}

export async function refreshSession(): Promise<string> {
  return new Promise((resolve, reject) => {
    const saved = storage.get<AuthUser>(AUTH_KEY)
    if (!saved) return reject(new Error('No hay sesión activa'))

    const cognitoUser = currentCognitoUser ?? new CognitoUser({
      Username: saved.email,
      Pool: getPool(),
    })

    cognitoUser.getSession((err: Error | null, session: CognitoUserSession | null) => {
      if (err || !session) return reject(err ?? new Error('Sesión inválida'))
      const newIdToken = session.getIdToken().getJwtToken()
      storage.set(AUTH_KEY, { ...saved, idToken: newIdToken })
      resolve(newIdToken)
    })
  })
}

export function signOut(): void {
  currentCognitoUser?.signOut()
  currentCognitoUser = null
  storage.remove(AUTH_KEY)
  pool = null
}

export function getStoredUser(): AuthUser | null {
  return storage.get<AuthUser>(AUTH_KEY)
}
