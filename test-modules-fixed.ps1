#!/usr/bin/env powershell
# Comprehensive API Test for all modules

$ErrorActionPreference = 'Continue'
$baseUrl = "http://localhost:3000"
$passedTests = 0
$failedTests = 0

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method,
        [string]$Endpoint,
        [object]$Body,
        [string]$Token,
        [int]$ExpectedStatus = 200
    )
   
    $headers = @{ "Content-Type" = "application/json" }
    if ($Token) { $headers["Authorization"] = "Bearer $Token" }
    
    $params = @{ Uri = "$baseUrl$Endpoint"; Method = $Method; Headers = $headers; ErrorAction = "Stop" }
    if ($Body) { $params["Body"] = $Body | ConvertTo-Json }
    
    try {
        $response = Invoke-WebRequest @params
        $status = $response.StatusCode
        if ($status -ge 200 -and $status -lt 300) {
            Write-Host "✅ $Name" -ForegroundColor Green
            $script:passedTests++
            return $response.Content | ConvertFrom-Json
        }
    } catch {
        $error = "Unknown error"
        if ($_.ErrorDetails) {
            $error = ($_.ErrorDetails.Message | ConvertFrom-Json) | ConvertTo-Json -Compress
        }
        Write-Host "❌ $Name - $error" -ForegroundColor Red
        $script:failedTests++
        return $null
    }
}

Write-Host "`n========== COMPREHENSIVE API TEST ==========" -ForegroundColor Yellow

# Register users
Write-Host "`n--- USERS --" -ForegroundColor Cyan
$admin = Test-Endpoint "Register Admin" POST "/auth/register" @{email="admin$([DateTime]::Now.Ticks)@ex.com";password="Admin123!";role="ADMIN"}
$adminToken = $admin.access_token

$merchant = Test-Endpoint "Register Merchant" POST "/auth/register" @{email="merc$([DateTime]::Now.Ticks)@ex.com";password="Merchant123!";role="MERCHANT"}
$merchantToken = $merchant.access_token

$client = Test-Endpoint "Register Client" POST "/auth/register" @{email="cli$([DateTime]::Now.Ticks)@ex.com";password="Client123!";role="CLIENT"}
$clientToken = $client.access_token

# SHOPS
Write-Host "`n--- SHOPS --" -ForegroundColor Cyan
$shop = Test-Endpoint "Create Shop" POST "/shops" @{name="Tech Store";description="Electronics";isActive=$true} $merchantToken
$shopId = $shop.id
Test-Endpoint "Get Shops" GET "/shops" $null $merchantToken | Out-Null

# PRODUCTS
Write-Host "`n--- PRODUCTS --" -ForegroundColor Cyan
$product = Test-Endpoint "Create Product" POST "/products" @{name="Laptop";description="Gaming";price=1299;stock=5;shopId=$shopId} $merchantToken
if ($product) { $productId = $product.id }
Test-Endpoint "Get Products by Shop" GET "/products/shop/$shopId" $null $merchantToken | Out-Null

# CATEGORIES
Write-Host "`n--- CATEGORIES --" -ForegroundColor Cyan
$category = Test-Endpoint "Create Category" POST "/categories" @{name="Electronics"} $adminToken
if ($category) { $categoryId = $category.id }
Test-Endpoint "Get Categories" GET "/categories" $null $adminToken | Out-Null

# SHOP_CATEGORIES
Write-Host "`n--- SHOP_CATEGORIES --" -ForegroundColor Cyan
Test-Endpoint "Create ShopCategory" POST "/shop-categories" @{shopId=$shopId;name="Laptops"} $merchantToken | Out-Null
Test-Endpoint "Get Shop Categories" GET "/shop-categories/shop/$shopId" $null $merchantToken | Out-Null

# CLIENTS
Write-Host "`n--- CLIENTS --" -ForegroundColor Cyan
$cli = Test-Endpoint "Create Client" POST "/clients" @{firstName="Jean";lastName="Dupont";phone="+33612345678"} $clientToken
Test-Endpoint "Get Client Profile" GET "/clients/profile" $null $clientToken | Out-Null

# ADDRESSES
Write-Host "`n--- ADDRESSES --" -ForegroundColor Cyan
$addr = Test-Endpoint "Create Address" POST "/addresses" @{address="123 Rue Paris";city="Paris";zipCode="75001";country="France";isDefault=$true} $clientToken
Test-Endpoint "Get Addresses" GET "/addresses" $null $clientToken | Out-Null

# ORDERS
Write-Host "`n--- ORDERS --" -ForegroundColor Cyan
$order = Test-Endpoint "Create Order" POST "/orders" @{clientId=1;total=1299} $clientToken
if ($order) { $orderId = $order.id }
Test-Endpoint "Get Orders" GET "/orders" $null $clientToken | Out-Null

# ORDER_ITEMS
Write-Host "`n--- ORDER_ITEMS --" -ForegroundColor Cyan
if ($orderId -and $productId) {
  Test-Endpoint "Create OrderItem" POST "/order-items" @{orderId=$orderId;productId=$productId;quantity=1;price=1299} $clientToken | Out-Null
  Test-Endpoint "Get OrderItems" GET "/order-items/order/$orderId" $null $clientToken | Out-Null
}

# PAYMENTS
Write-Host "`n--- PAYMENTS --" -ForegroundColor Cyan
if ($orderId) {
  Test-Endpoint "Create Payment" POST "/payments" @{orderId=$orderId;amount=1299;paymentMethod="CREDIT_CARD"} $clientToken | Out-Null
  Test-Endpoint "Get Payments" GET "/payments/order/$orderId" $null $clientToken | Out-Null
}

# COMMISSIONS
Write-Host "`n--- COMMISSIONS --" -ForegroundColor Cyan
Test-Endpoint "Get Commissions" GET "/commissions" $null $merchantToken | Out-Null
Test-Endpoint "Get All Commissions (Admin)" GET "/commissions/admin/all" $null $adminToken | Out-Null

Write-Host "`n========== TEST RESULTS ==========" -ForegroundColor Yellow
Write-Host "✅ Passed: $passedTests" -ForegroundColor Green
Write-Host "❌ Failed: $failedTests" -ForegroundColor Red
Write-Host "Total: $($passedTests + $failedTests)" -ForegroundColor Cyan
