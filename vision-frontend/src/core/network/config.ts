export const backendConfig = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string) || 'https://sf7lsaenj1.execute-api.us-east-1.amazonaws.com/dev',
  cognito: {
    userPoolId: (import.meta.env.VITE_COGNITO_USER_POOL_ID as string) || 'us-east-1_Qe5o6AnNN',
    clientId: (import.meta.env.VITE_COGNITO_CLIENT_ID as string) || '2uepvq0pa3u4lfpbg6ip9of55d',
  },
  s3BucketName: (import.meta.env.VITE_S3_BUCKET_NAME as string) || 'vision-dev-product-images',
  aiServerUrl: 'http://localhost:8765',
} as const
