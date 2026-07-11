resource "aws_dynamodb_table" "products" {
  name         = "vision-${var.environment}-products"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute {
    name = "id"
    type = "S"
  }
}
