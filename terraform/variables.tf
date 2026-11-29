
variable "network_name" {
  description = "Docker network for Student Management"
  type        = string
  default     = "student-management-network"
}

variable "volume_name" {
  description = "Persistent storage for student database"
  type        = string
  default     = "student-management-data"
}
