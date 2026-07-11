variable "project_name" {}
variable "environment" {}
variable "lambda_exec_role_arn" {}
variable "dynamodb_table_names" {
  type = map(string)
}
variable "s3_bucket_name" {}
variable "cognito_user_pool_arn" {}
variable "cognito_user_pool_id" {}

locals {
  lambdas = {
    "categories"          = { file = "vision-categories",          table = var.dynamodb_table_names.categories }
    "products"            = { file = "vision-products",            table = var.dynamodb_table_names.products }
    "users"               = { file = "vision-users",               table = var.dynamodb_table_names.users }
    "detections"          = { file = "vision-detections",          table = var.dynamodb_table_names.detections }
    "inventory_movements" = { file = "vision-inventory-movements", table = var.dynamodb_table_names.inventory_movements }
    "sales"               = { file = "vision-sales",               table = var.dynamodb_table_names.sales }
  }
}

# Comprimir Lambdas
data "archive_file" "lambda_zip" {
  for_each    = local.lambdas
  type        = "zip"
  output_path = "${path.module}/../lambdas/zips/${each.value.file}.zip"

  source {
    content  = file("${path.module}/../lambdas/${each.value.file}.py")
    filename = "${each.value.file}.py"
  }

  source {
    content  = file("${path.module}/../lambdas/utils.py")
    filename = "utils.py"
  }
}

# Recursos de Lambdas
resource "aws_lambda_function" "func" {
  for_each         = local.lambdas
  filename         = data.archive_file.lambda_zip[each.key].output_path
  source_code_hash = data.archive_file.lambda_zip[each.key].output_base64sha256
  function_name    = "${each.value.file}-${var.environment}"
  role             = var.lambda_exec_role_arn
  handler          = "${each.value.file}.handler"
  runtime          = "python3.12"
  timeout          = 30

  environment {
    variables = merge(
      { TABLE_NAME = each.value.table },
      each.key == "products" ? { BUCKET_NAME = var.s3_bucket_name } : {},
      each.key == "users" ? { COGNITO_USER_POOL_ID = var.cognito_user_pool_id } : {},
      each.key == "inventory_movements" ? {
        PRODUCTS_TABLE_NAME = var.dynamodb_table_names.products
      } : {},
      each.key == "sales" ? {
        SALES_TABLE_NAME               = var.dynamodb_table_names.sales
        PRODUCTS_TABLE_NAME            = var.dynamodb_table_names.products
        INVENTORY_MOVEMENTS_TABLE_NAME = var.dynamodb_table_names.inventory_movements
      } : {}
    )
  }
}

# Permisos para API Gateway
resource "aws_lambda_permission" "apigw_lambda" {
  for_each      = local.lambdas
  statement_id  = "AllowAPIGatewayInvoke"
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.func[each.key].function_name
  principal     = "apigateway.amazonaws.com"
  source_arn    = "${aws_api_gateway_rest_api.api.execution_arn}/*/*"
}

# API Gateway REST API
resource "aws_api_gateway_rest_api" "api" {
  name        = "vision-${var.environment}-api"
  description = "API Gateway para Sistema de Vision de Minimarket"
}

# Autorizador de Cognito
resource "aws_api_gateway_authorizer" "cognito" {
  name          = "CognitoAuthorizer"
  type          = "COGNITO_USER_POOLS"
  rest_api_id   = aws_api_gateway_rest_api.api.id
  provider_arns = [var.cognito_user_pool_arn]
}

# Despliegue del API Gateway
resource "aws_api_gateway_deployment" "deployment" {
  rest_api_id = aws_api_gateway_rest_api.api.id

  # Excluido roles del dependon
  depends_on = [
    aws_api_gateway_integration.categories_get_int,
    aws_api_gateway_integration.categories_post_int,
    aws_api_gateway_integration.categories_id_get_int,
    aws_api_gateway_integration.categories_id_put_int,
    aws_api_gateway_integration.categories_id_delete_int,
    aws_api_gateway_integration.products_get_int,
    aws_api_gateway_integration.products_post_int,
    aws_api_gateway_integration.products_id_get_int,
    aws_api_gateway_integration.products_id_put_int,
    aws_api_gateway_integration.products_id_delete_int,
    aws_api_gateway_integration.products_upload_image_int,
    aws_api_gateway_integration.users_get_int,
    aws_api_gateway_integration.users_post_int,
    aws_api_gateway_integration.users_id_get_int,
    aws_api_gateway_integration.users_id_put_int,
    aws_api_gateway_integration.users_id_delete_int,
    aws_api_gateway_integration.detections_get_int,
    aws_api_gateway_integration.detections_post_int,
    aws_api_gateway_integration.detections_id_get_int,
    aws_api_gateway_integration.detections_id_put_int,
    aws_api_gateway_integration.detections_id_delete_int,
    aws_api_gateway_integration.movements_get_int,
    aws_api_gateway_integration.movements_post_int,
    aws_api_gateway_integration.movements_id_get_int,
    aws_api_gateway_integration.movements_id_put_int,
    aws_api_gateway_integration.movements_id_delete_int,
    aws_api_gateway_integration.sales_get_int,
    aws_api_gateway_integration.sales_post_int,
    aws_api_gateway_integration.sales_id_get_int,
    aws_api_gateway_integration.sales_id_put_int,
    aws_api_gateway_integration.sales_id_delete_int,
  ]

  lifecycle {
    create_before_destroy = true
  }
}

resource "aws_api_gateway_stage" "stage" {
  deployment_id = aws_api_gateway_deployment.deployment.id
  rest_api_id   = aws_api_gateway_rest_api.api.id
  stage_name    = var.environment
}

output "api_url" {
  value = aws_api_gateway_stage.stage.invoke_url
}
