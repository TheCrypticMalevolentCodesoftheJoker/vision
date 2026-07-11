resource "aws_dynamodb_table" "detections" {
  name         = "vision-${var.environment}-detections"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "id"

  attribute {
    name = "id"
    type = "S"
  }

  attribute {
    name = "operator_id"
    type = "S"
  }

  global_secondary_index {
    name            = "OperatorIdIndex"
    hash_key        = "operator_id"
    projection_type = "ALL"
  }
}
