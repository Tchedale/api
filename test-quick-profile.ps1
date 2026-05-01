#!/usr/bin/env pwsh

# Simple test - use an existing user or create a quick profile
$baseUrl = "http://localhost:3000"

# Test with a quick local user registration
Write-Host "Creating test user..."
$registerResponse = Invoke-WebRequest -Uri "$baseUrl/auth/register" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    email = "quicktest@example.com"
    password = "quickpass123"
    role = "CLIENT"
  } | ConvertTo-Json) `
  -ErrorAction Stop

$loginResponse = Invoke-WebRequest -Uri "$baseUrl/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    email = "quicktest@example.com"
    password = "quickpass123"
  } | ConvertTo-Json) `
  -ErrorAction Stop

$token = ($loginResponse.Content | ConvertFrom-Json).access_token
Write-Host "Got token: $token"

# Create client profile with proper phone format
Write-Host "Creating client profile..."
$createResponse = Invoke-WebRequest -Uri "$baseUrl/clients" `
  -Method POST `
  -ContentType "application/json" `
  -Headers @{"Authorization" = "Bearer $token"} `
  -Body (@{
    firstName = "Quick"
    lastName = "Tester"
    phone = "+33612345678"
  } | ConvertTo-Json) `
  -ErrorAction Continue

Write-Host "Profile created: $($createResponse.StatusCode)"

# Now test GET /clients/profile
Write-Host ""
Write-Host "Testing GET /clients/profile..."
$profileResponse = Invoke-WebRequest -Uri "$baseUrl/clients/profile" `
  -Method GET `
  -Headers @{"Authorization" = "Bearer $token"} `
  -ErrorAction Continue

if ($profileResponse.StatusCode -eq 200) {
  Write-Host "SUCCESS"
  $data = $profileResponse.Content | ConvertFrom-Json
  Write-Host "Client: $($data.firstName) $($data.lastName)"
  if ($data.addresses) {
    Write-Host "Addresses: $($data.addresses.Count) address(es)"
  }
} else {
  Write-Host "ERROR: Status $($profileResponse.StatusCode)"
  Write-Host "Content: $($profileResponse.Content)"
}
