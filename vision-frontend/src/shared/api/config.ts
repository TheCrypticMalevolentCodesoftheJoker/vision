/**
 * Backend infrastructure configuration.
 * This is the ONLY file that needs to change when switching backend providers
 * (e.g., AWS → Azure, Cognito → Auth0, different API Gateway URL).
 */
export const backendConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL as string,
  cognito: {
    userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID as string,
    clientId: import.meta.env.VITE_COGNITO_CLIENT_ID as string,
  },
  s3BucketName: import.meta.env.VITE_S3_BUCKET_NAME as string,
  aiServerUrl: 'http://localhost:8765',
} as const
