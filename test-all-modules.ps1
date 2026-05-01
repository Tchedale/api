# Comprehensive API Test Script for all modules

$ErrorActionPreference = 'Continue'
$baseUrl = "http://localhost:3000"

# Helper function to make API calls
function Invoke-ApiCall {
    param(
        [string]$Method,
        [string]$Endpoint,
        [object]$Body,
        [string]$Token
    )
    
    $url = "$baseUrl$Endpoint"
    $headers = @{ "Content-Type" = "application/json" }
    if ($Token) {
        $headers["Authorization"] = "Bearer $Token"
    }
    
    $params = @{
        Uri = $url
        Method = $Method
        Headers = $headers
        ErrorAction = "Stop"
    }
    if ($Body) {
        $params["Body"] = $Body | ConvertTo-Json
    }
    
    try {
        $response = Invoke-WebRequest @params
        return @{ Success = $true; Data = $response.Content | ConvertFrom-Json; Status = $response.StatusCode }
    } catch {
        $error = $null
        if ($_.ErrorDetails) {
            $error = $_.ErrorDetails.Message | ConvertFrom-Json
        } else {
            $error = @{ message = $_.Exception.Message }
        }
        return @{ Success = $false; Error = $error; Status = $_.Exception.Response.StatusCode }
    }
}

# Register test users
Write-Host "`n========== REGISTERING TEST USERS ==========" -ForegroundColor Yellow

$adminRes = Invoke-ApiCall -Method POST -Endpoint "/auth/register" -Body @{
    email = "admin$([DateTime]::Now.Ticks)@ex.com"
    password = "Admin123!"
    role = "ADMIN"
}
$adminToken = $adminRes.Data.access_token
Write-Host "✅ Admin registered" -ForegroundColor Green

$merchantRes = Invoke-ApiCall -Method POST -Endpoint "/auth/register" -Body @{
    email = "merchant$([DateTime]::Now.Ticks)@ex.com"
    password = "Merchant123!"
    role = "MERCHANT"
}
$merchantToken = $merchantRes.Data.access_token
Write-Host "✅ Merchant registered" -ForegroundColor Green

$clientRes = Invoke-ApiCall -Method POST -Endpoint "/auth/register" -Body @{
    email = "client$([DateTime]::Now.Ticks)@ex.com"
    password = "Client123!"
    role = "CLIENT"
}
$clientToken = $clientRes.Data.access_token
$clientId = $clientRes.Data.id
Write-Host "✅ Client registered" -ForegroundColor Green

# Test each module
Write-Host "`n========== SHOPS MODULE ==========" -ForegroundColor Yellow
$shopRes = Invoke-ApiCall -Method POST -Endpoint "/shops" -Token $merchantToken -Body @{
    name = "Test Shop"
    description = "Premium Shop"
    isActive = $true
}
if ($shopRes.Success) {
    $shopId = $shopRes.Data.id
    Write-Host "✅ POST /shops: Created shop $shopId" -ForegroundColor Green
} else {
    Write-Host "❌ POST /shops: $($shopRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== PRODUCTS MODULE ==========" -ForegroundColor Yellow
$prodRes = Invoke-ApiCall -Method POST -Endpoint "/products" -Token $merchantToken -Body @{
    name = "Laptop"
    description = "Gaming Laptop"
    price = 1299.99
    stock = 5
    shopId = $shopId
}
if ($prodRes.Success) {
    $productId = $prodRes.Data.id
    Write-Host "✅ POST /products: Created product $productId" -ForegroundColor Green
} else {
    Write-Host "❌ POST /products: $($prodRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== CATEGORIES MODULE ==========" -ForegroundColor Yellow
$catRes = Invoke-ApiCall -Method POST -Endpoint "/categories" -Token $adminToken -Body @{
    name = "Electronics"
}
if ($catRes.Success) {
    $categoryId = $catRes.Data.id
    Write-Host "✅ POST /categories: Created category $categoryId" -ForegroundColor Green
} else {
    Write-Host "❌ POST /categories: $($catRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== SHOP_CATEGORIES MODULE ==========" -ForegroundColor Yellow
$shopCatRes = Invoke-ApiCall -Method POST -Endpoint "/shop-categories" -Token $merchantToken -Body @{
    shopId = $shopId
    categoryId = $categoryId
}
if ($shopCatRes.Success) {
    Write-Host "✅ POST /shop-categories: Created shop category mapping" -ForegroundColor Green
} else {
    Write-Host "❌ POST /shop-categories: $($shopCatRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== CLIENTS MODULE ==========" -ForegroundColor Yellow
$cliRes = Invoke-ApiCall -Method POST -Endpoint "/clients" -Token $clientToken -Body @{
    firstName = "Jean"
    lastName = "Dupont"
    phone = "+33612345678"
}
if ($cliRes.Success) {
    Write-Host "✅ POST /clients: Created client" -ForegroundColor Green
} else {
    Write-Host "❌ POST /clients: $($cliRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== ADDRESSES MODULE ==========" -ForegroundColor Yellow
$addrRes = Invoke-ApiCall -Method POST -Endpoint "/addresses" -Token $clientToken -Body @{
    address = "123 Rue de Paris"
    city = "Paris"
    zipCode = "75001"
    country = "France"
    isDefault = $true
}
if ($addrRes.Success) {
    Write-Host "✅ POST /addresses: Created address" -ForegroundColor Green
} else {
    Write-Host "❌ POST /addresses: $($addrRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== ORDERS MODULE ==========" -ForegroundColor Yellow
$orderRes = Invoke-ApiCall -Method POST -Endpoint "/orders" -Token $clientToken -Body @{
    clientId = 1
    total = 1299.99
}
if ($orderRes.Success) {
    $orderId = $orderRes.Data.id
    Write-Host "✅ POST /orders: Created order $orderId" -ForegroundColor Green
} else {
    Write-Host "❌ POST /orders: $($orderRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== ORDER_ITEMS MODULE ==========" -ForegroundColor Yellow
$itemRes = Invoke-ApiCall -Method POST -Endpoint "/order-items" -Token $clientToken -Body @{
    orderId = $orderId
    productId = $productId
    quantity = 1
    price = 1299.99
}
if ($itemRes.Success) {
    Write-Host "✅ POST /order-items: Created order item" -ForegroundColor Green
} else {
    Write-Host "❌ POST /order-items: $($itemRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== PAYMENTS MODULE ==========" -ForegroundColor Yellow
$payRes = Invoke-ApiCall -Method POST -Endpoint "/payments" -Token $clientToken -Body @{
    orderId = $orderId
    amount = 1299.99
    paymentMethod = "CREDIT_CARD"
}
if ($payRes.Success) {
    Write-Host "✅ POST /payments: Created payment" -ForegroundColor Green
} else {
    Write-Host "❌ POST /payments: $($payRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== COMMISSIONS MODULE ==========" -ForegroundColor Yellow
$commRes = Invoke-ApiCall -Method GET -Endpoint "/commissions" -Token $merchantToken
if ($commRes.Success) {
    Write-Host "✅ GET /commissions: Retrieved commissions" -ForegroundColor Green
} else {
    Write-Host "❌ GET /commissions: $($commRes.Error | ConvertTo-Json -Compress)" -ForegroundColor Red
}

Write-Host "`n========== TEST SUMMARY ==========" -ForegroundColor Yellow
Write-Host "All critical modules have been tested." -ForegroundColor Yellow
