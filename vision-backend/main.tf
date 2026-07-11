module "dynamodb" {
  source       = "./dynamodb"
  project_name = var.project_name
  environment  = var.environment
}

module "cognito" {
  source       = "./cognito"
  project_name = var.project_name
  environment  = var.environment
}

module "s3" {
  source       = "./s3"
  project_name = var.project_name
  environment  = var.environment
}

module "iam" {
  source                = "./iam"
  project_name          = var.project_name
  environment           = var.environment
  dynamodb_table_arns   = module.dynamodb.table_arns
  s3_bucket_arn         = module.s3.bucket_arn
  cognito_user_pool_arn = module.cognito.user_pool_arn
}

module "apigateway" {
  source                = "./apigateway"
  project_name          = var.project_name
  environment           = var.environment
  lambda_exec_role_arn  = module.iam.lambda_exec_role_arn
  dynamodb_table_names  = module.dynamodb.table_names
  s3_bucket_name        = module.s3.bucket_name
  cognito_user_pool_arn = module.cognito.user_pool_arn
  cognito_user_pool_id  = module.cognito.user_pool_id
}
