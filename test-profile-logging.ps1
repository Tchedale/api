# Test getProfile endpoint with logging
$baseUrl = "http://localhost:3000"

# Wait for server
Start-Sleep -Seconds 5

# Login as CLIENT
$loginResponse = Invoke-WebRequest -Uri "$baseUrl/auth/login" `
  -Method POST `
  -ContentType "application/json" `
  -Body (@{
    email = "client@test.com"
    password = "password123"
  } | ConvertTo-Json) `
  -ErrorAction Stop

$token = $loginResponse.Content | ConvertFrom-Json | Select-Object -ExpandProperty access_token

Write-Host "Token: $token"
Write-Host "Calling GET /clients/profile..."

$response = Invoke-WebRequest -Uri "$baseUrl/clients/profile" `
  -Method GET `
  -Headers @{"Authorization" = "Bearer $token"} `
  -ErrorAction Continue

Write-Host "Response Status: $($response.StatusCode)"
Write-Host "Response: $($response.Content)"
