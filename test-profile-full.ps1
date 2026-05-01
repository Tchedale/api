#!/usr/bin/env pwsh

# Register a CLIENT user for testing
$baseUrl = "http://localhost:3000"

Write-Host "Registering CLIENT user..."
$registerResponse = Invoke-WebRequest -Uri "$baseUrl/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    email = "testclient@example.com"
    password = "testpass123"
    role = "CLIENT"
  } | ConvertTo-Json) `
  -ErrorAction Stop

$userId = $registerResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty id
Write-Host "Registered user ID: $userId"

# Create client profile
Write-Host "Creating client profile..."
$clientResponse = Invoke-WebRequest -Uri "$baseUrl/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    email = "testclient@example.com"
    password = "testpass123"
  } | ConvertTo-Json) `
  -ErrorAction Stop

$token = $clientResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty access_token

$createClientResponse = Invoke-WebRequest -Uri "$baseUrl/clients" `
  -Method POST `
  -ContentType "application/json" `
  -Headers @{"Authorization" = "Bearer $token"} `
  -Body (@{
    firstName = "Test"
    lastName = "ClientUser"
    phone = "1112223333"
  } | ConvertTo-Json) `
  -ErrorAction Stop

Write-Host "Created client: $($createClientResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty id)"

# Now test GET /clients/profile
Write-Host ""
Write-Host "Testing GET /clients/profile..."
Write-Host "======================================="

$response = Invoke-WebRequest -Uri "$baseUrl/clients/profile" `
  -Method GET `
  -Headers @{"Authorization" = "Bearer $token"} `
  -ErrorAction Continue

if ($response.StatusCode -eq 200) {
  Write-Host "SUCCESS: $($response.StatusCode)"
  Write-Host "Response: $($response.Content | ConvertFrom-Json | ConvertTo-Json -Depth 10)"
} else {
  Write-Host "ERROR: $($response.StatusCode)"
  Write-Host "Response: $($response.Content)"
}
