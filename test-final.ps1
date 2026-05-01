#!/usr/bin/env pwsh

# Final comprehensive test
$baseUrl = "http://localhost:3000"
Write-Host "FINAL COMPREHENSIVE TEST"
Write-Host "========================"
Write-Host ""

# 1. Register users  
Write-Host "1. AUTH MODULE"
$reg = Invoke-WebRequest -Uri "$baseUrl/auth/register" -Method POST -ContentType "application/json" `
  -Body (@{email="final@test.com";password="pass123";role="CLIENT"} | ConvertTo-Json) -ErrorAction Continue
if ($reg.StatusCode -eq 201) { Write-Host "   [OK] Register" } else { Write-Host "   [FAIL] Register" }

$login = Invoke-WebRequest -Uri "$baseUrl/auth/login" -Method POST -ContentType "application/json" `
  -Body (@{email="final@test.com";password="pass123"} | ConvertTo-Json) -ErrorAction Continue
if ($login.StatusCode -eq 200) { Write-Host "   [OK] Login" } else { Write-Host "   [FAIL] Login" }
$token = ($login.Content | ConvertFrom-Json).access_token

# 2. Client profile
Write-Host ""
Write-Host "2. CLIENTS MODULE"
$create = Invoke-WebRequest -Uri "$baseUrl/clients" -Method POST -Headers @{"Authorization"="Bearer $token"} `
  -ContentType "application/json" -Body (@{firstName="Final";lastName="User";phone="+33600000000"} | ConvertTo-Json) -ErrorAction Continue
if ($create.StatusCode -eq 201) { Write-Host "   [OK] Create profile" } else { Write-Host "   [FAIL] Create profile" }

$profile = Invoke-WebRequest -Uri "$baseUrl/clients/profile" -Method GET -Headers @{"Authorization"="Bearer $token"} -ErrorAction Continue
if ($profile.StatusCode -eq 200) { 
  $data = $profile.Content | ConvertFrom-Json
  Write-Host "   [OK] Get profile (User: $($data.firstName) $($data.lastName))" 
} else { 
  Write-Host "   [FAIL] Get profile" 
}

# 3. Addresses
Write-Host ""
Write-Host "3. ADDRESSES MODULE"
$addr = Invoke-WebRequest -Uri "$baseUrl/addresses" -Method POST -Headers @{"Authorization"="Bearer $token"} `
  -ContentType "application/json" -Body (@{address="123 St";city="Paris";country="France";zipCode="75001";isDefault=$true} | ConvertTo-Json) -ErrorAction Continue
if ($addr.StatusCode -eq 201) { Write-Host "   [OK] Create address" } else { Write-Host "   [FAIL] Create address" }

$addrs = Invoke-WebRequest -Uri "$baseUrl/addresses" -Method GET -Headers @{"Authorization"="Bearer $token"} -ErrorAction Continue
if ($addrs.StatusCode -eq 200) { Write-Host "   [OK] Get addresses" } else { Write-Host "   [FAIL] Get addresses" }

Write-Host ""
Write-Host "SUMMARY: If all tests show [OK], the API is fully functional!"
