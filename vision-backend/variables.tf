variable "aws_region" {
  type        = string
  description = "AWS Region to deploy resources"
  default     = "us-east-1"
}

variable "environment" {
  type        = string
  description = "Deployment environment (e.g. dev, prod)"
  default     = "dev"
}

variable "project_name" {
  type        = string
  description = "Project name prefix for resources"
  default     = "minimarket-vision"
}
