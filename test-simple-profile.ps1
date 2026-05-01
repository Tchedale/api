#!/usr/bin/env pwsh
$ErrorActionPreference = "Continue"

$baseUrl = "http://localhost:3000"

# Register users
$adminResponse = Invoke-WebRequest -Uri "$baseUrl/auth/register" -Method POST -ContentType "application/json" -Body (@{ email = "admin@test.com"; password = "pass123"; role = "ADMIN" } | ConvertTo-Json) -ErrorAction Continue
$adminToken = ($adminResponse.Content | ConvertFrom-Json).access_token

$clientResponse = Invoke-WebRequest -Uri "$baseUrl/auth/register" -Method POST -ContentType "application/json" -Body (@{ email = "client@test.com"; password = "pass123"; role = "CLIENT" } | ConvertTo-Json) -ErrorAction Continue
$clientToken = ($clientResponse.Content | ConvertFrom-Json).access_token

Write-Host "Auth Ready"

# Get clients profile
$profileResponse = Invoke-WebRequest -Uri "$baseUrl/clients/profile" -Method GET -Headers @{"Authorization" = "Bearer $clientToken"} -ErrorAction Continue
if ($profileResponse.StatusCode -eq 200) {
  Write-Host "SUCCESS: GET /clients/profile"
} else {
  Write-Host "FAILED: GET /clients/profile - Status $($profileResponse.StatusCode)"
}
