variable "aws_region" {
  description = "The AWS region to deploy to"
  default     = "us-east-1"
}

variable "app_name" {
  description = "Name of the application"
  default     = "agent-debate-demo"
}

variable "environment" {
  description = "Deployment environment (dev, staging, prod)"
  default     = "dev"
}
