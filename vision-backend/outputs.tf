output "api_url" {
  value       = module.apigateway.api_url
  description = "The URL of the API Gateway Stage to invoke the endpoints"
}

output "cognito_user_pool_id" {
  value       = module.cognito.user_pool_id
  description = "Cognito User Pool ID"
}

output "cognito_client_id" {
  value       = module.cognito.user_pool_client_id
  description = "Cognito User Pool Client ID"
}

output "s3_bucket_name" {
  value       = module.s3.bucket_name
  description = "Name of the S3 bucket for product images"
}
