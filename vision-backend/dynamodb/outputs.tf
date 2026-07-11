output "table_names" {
  value = {
    categories          = aws_dynamodb_table.categories.name
    products            = aws_dynamodb_table.products.name
    users               = aws_dynamodb_table.users.name
    detections          = aws_dynamodb_table.detections.name
    inventory_movements = aws_dynamodb_table.inventory_movements.name
    sales               = aws_dynamodb_table.sales.name
  }
}

output "table_arns" {
  value = [
    aws_dynamodb_table.categories.arn,
    aws_dynamodb_table.products.arn,
    aws_dynamodb_table.users.arn,
    aws_dynamodb_table.detections.arn,
    aws_dynamodb_table.inventory_movements.arn,
    aws_dynamodb_table.sales.arn,
  ]
}
