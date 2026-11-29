
output "docker_network_name" {
  value = docker_network.student_network.name
}

output "docker_volume_name" {
  value = docker_volume.student_volume.name
}
