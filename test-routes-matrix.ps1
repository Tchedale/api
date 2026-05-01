$ErrorActionPreference = 'Continue'
$baseUrl = 'http://localhost:3000/api/v1'
$ts = Get-Date -Format 'yyyyMMdd-HHmmss'
$reportJson = "d:\ING STIC\Projets\api\route-test-report-$ts.json"
$reportCsv = "d:\ING STIC\Projets\api\route-test-report-$ts.csv"

$results = [System.Collections.Generic.List[object]]::new()

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Path,
        [object]$Body = $null,
        [string]$Token = ''
    )

    $uri = "$baseUrl$Path"
    $headers = @{ 'Content-Type' = 'application/json' }
    if ($Token) { $headers['Authorization'] = "Bearer $Token" }

    $params = @{
        Uri = $uri
        Method = $Method
        Headers = $headers
        ErrorAction = 'Stop'
        TimeoutSec = 20
    }

    if ($null -ne $Body) {
        $params.Body = ($Body | ConvertTo-Json -Depth 10)
    }

    try {
        $resp = Invoke-WebRequest @params
        $data = $null
        if ($resp.Content) {
            try { $data = $resp.Content | ConvertFrom-Json } catch { $data = $resp.Content }
        }
        return @{ ok = $true; status = [int]$resp.StatusCode; data = $data; error = $null }
    } catch {
        $status = 0
        try { $status = [int]$_.Exception.Response.StatusCode.value__ } catch {}
        $errText = ''
        if ($_.ErrorDetails -and $_.ErrorDetails.Message) {
            $errText = $_.ErrorDetails.Message
        } else {
            $errText = $_.Exception.Message
        }
        $errData = $errText
        try { $errData = $errText | ConvertFrom-Json } catch {}
        return @{ ok = $false; status = $status; data = $null; error = $errData }
    }
}

function Add-Result {
    param(
        [string]$Method,
        [string]$Path,
        [int[]]$Expected,
        [hashtable]$Resp,
        [string]$Context = ''
    )

    $pass = $Expected -contains [int]$Resp.status
    $errPreview = ''
    if ($Resp.error) {
        try { $errPreview = ($Resp.error | ConvertTo-Json -Compress -Depth 6) } catch { $errPreview = [string]$Resp.error }
    }

    $results.Add([pscustomobject]@{
        method = $Method
        path = $Path
        expected = ($Expected -join '|')
        actual = [int]$Resp.status
        pass = $pass
        context = $Context
        error = $errPreview
    }) | Out-Null

    $statusText = if ($pass) { 'PASS' } else { 'FAIL' }
    Write-Host ("[{0}] {1} {2} -> {3}" -f $statusText, $Method, $Path, $Resp.status)
}

function Get-NestedValue {
    param(
        [object]$Obj,
        [string[]]$Path
    )

    $current = $Obj
    foreach ($key in $Path) {
        if ($null -eq $current) { return $null }
        if ($current -is [string]) {
            try { $current = $current | ConvertFrom-Json } catch { return $null }
        }
        $prop = $current.PSObject.Properties[$key]
        if ($null -eq $prop) { return $null }
        $current = $prop.Value
    }
    return $current
}

function Get-TokenFromLogin {
    param(
        [hashtable]$LoginResp,
        [string]$TokenKey
    )

    if ($null -eq $LoginResp) { return $null }
    $data = $LoginResp.data

    $token = Get-NestedValue -Obj $data -Path @('data', $TokenKey)
    if (-not $token) {
        $token = Get-NestedValue -Obj $data -Path @($TokenKey)
    }
    return $token
}

# Ensure server is up
$healthProbe = Invoke-Api -Method 'GET' -Path '/health'
if ($healthProbe.status -eq 0) {
    Write-Host 'Server not reachable at http://localhost:3000/api/v1' -ForegroundColor Red
    exit 1
}

# Setup identities
$uniq = Get-Date -Format 'yyyyMMddHHmmss'
$adminEmail = "admin.$uniq@test.local"
$merchantEmail = "merchant.$uniq@test.local"
$clientEmail = "client.$uniq@test.local"
$pwd = 'Password123!'

$adminRegister = Invoke-Api -Method 'POST' -Path '/auth/register' -Body @{ email = $adminEmail; password = $pwd; role = 'ADMIN' }
Add-Result -Method 'POST' -Path '/auth/register' -Expected @(201,200) -Resp $adminRegister -Context 'admin'
$merchantRegister = Invoke-Api -Method 'POST' -Path '/auth/register' -Body @{ email = $merchantEmail; password = $pwd; role = 'MERCHANT' }
Add-Result -Method 'POST' -Path '/auth/register' -Expected @(201,200) -Resp $merchantRegister -Context 'merchant'
$clientRegister = Invoke-Api -Method 'POST' -Path '/auth/register' -Body @{ email = $clientEmail; password = $pwd; role = 'CLIENT' }
Add-Result -Method 'POST' -Path '/auth/register' -Expected @(201,200) -Resp $clientRegister -Context 'client'

$adminLogin = Invoke-Api -Method 'POST' -Path '/auth/login' -Body @{ email = $adminEmail; password = $pwd }
Add-Result -Method 'POST' -Path '/auth/login' -Expected @(200) -Resp $adminLogin -Context 'admin'
$merchantLogin = Invoke-Api -Method 'POST' -Path '/auth/login' -Body @{ email = $merchantEmail; password = $pwd }
Add-Result -Method 'POST' -Path '/auth/login' -Expected @(200) -Resp $merchantLogin -Context 'merchant'
$clientLogin = Invoke-Api -Method 'POST' -Path '/auth/login' -Body @{ email = $clientEmail; password = $pwd }
Add-Result -Method 'POST' -Path '/auth/login' -Expected @(200) -Resp $clientLogin -Context 'client'

$adminToken = Get-TokenFromLogin -LoginResp $adminLogin -TokenKey 'access_token'
$merchantToken = Get-TokenFromLogin -LoginResp $merchantLogin -TokenKey 'access_token'
$clientToken = Get-TokenFromLogin -LoginResp $clientLogin -TokenKey 'access_token'

$refreshToken = Get-TokenFromLogin -LoginResp $clientLogin -TokenKey 'refresh_token'

$adminTokenLen = if ($adminToken) { $adminToken.Length } else { 0 }
$merchantTokenLen = if ($merchantToken) { $merchantToken.Length } else { 0 }
$clientTokenLen = if ($clientToken) { $clientToken.Length } else { 0 }
$refreshTokenLen = if ($refreshToken) { $refreshToken.Length } else { 0 }
Write-Host ("Token lengths => admin:{0} merchant:{1} client:{2} refresh:{3}" -f $adminTokenLen, $merchantTokenLen, $clientTokenLen, $refreshTokenLen)

# Health routes
Add-Result 'GET' '/health' @(200) (Invoke-Api 'GET' '/health')
Add-Result 'GET' '/health/live' @(200) (Invoke-Api 'GET' '/health/live')
Add-Result 'GET' '/health/ready' @(200) (Invoke-Api 'GET' '/health/ready')

# Auth extra routes
if ($refreshToken) {
    Add-Result 'POST' '/auth/refresh' @(200,201) (Invoke-Api 'POST' '/auth/refresh' @{ refresh_token = $refreshToken })
} else {
    Add-Result 'POST' '/auth/refresh' @(200,201,400,401) (Invoke-Api 'POST' '/auth/refresh' @{ refresh_token = 'missing' }) 'no refresh token from login'
}
Add-Result 'POST' '/auth/forgot-password' @(200,201) (Invoke-Api 'POST' '/auth/forgot-password' @{ email = $clientEmail })
Add-Result 'POST' '/auth/reset-password' @(400,401,404) (Invoke-Api 'POST' '/auth/reset-password' @{ token = 'invalid-token'; newPassword = 'Newpass123!' })
Add-Result 'POST' '/auth/verify-email' @(400,401,404) (Invoke-Api 'POST' '/auth/verify-email' @{ token = 'invalid-token' })

# Users routes
Add-Result 'POST' '/users' @(201,200,400,409) (Invoke-Api 'POST' '/users' @{ email = "user.$uniq@test.local"; password = $pwd; role = 'CLIENT' })
Add-Result 'GET' '/users/profile' @(200) (Invoke-Api 'GET' '/users/profile' $null $clientToken)
Add-Result 'PATCH' '/users/profile' @(200) (Invoke-Api 'PATCH' '/users/profile' @{ email = "client.updated.$uniq@test.local" } $clientToken)
Add-Result 'GET' '/users' @(200) (Invoke-Api 'GET' '/users' $null $adminToken)

# Shops
$shopCreate = Invoke-Api 'POST' '/shops' @{ name = "Shop-$uniq"; description = 'Test shop'; logo = 'https://example.com/logo.png'; isActive = $true } $merchantToken
Add-Result 'POST' '/shops' @(201,200) $shopCreate
$shopId = $shopCreate.data.id
if (-not $shopId) { $shopId = $shopCreate.data.data.id }
if (-not $shopId) { $shopId = 1 }
Add-Result 'GET' '/shops' @(200) (Invoke-Api 'GET' '/shops?page=1&limit=10')
Add-Result 'GET' '/shops/my-shops' @(200) (Invoke-Api 'GET' '/shops/my-shops' $null $merchantToken)
Add-Result 'GET' "/shops/$shopId" @(200,404) (Invoke-Api 'GET' "/shops/$shopId")
Add-Result 'PATCH' "/shops/$shopId" @(200,404) (Invoke-Api 'PATCH' "/shops/$shopId" @{ name = "Shop-$uniq-upd" } $merchantToken)

# Categories
$catCreate = Invoke-Api 'POST' '/categories' @{ name = "Category-$uniq" } $adminToken
Add-Result 'POST' '/categories' @(201,200) $catCreate
$categoryId = $catCreate.data.id
if (-not $categoryId) { $categoryId = $catCreate.data.data.id }
if (-not $categoryId) { $categoryId = 1 }
Add-Result 'GET' '/categories' @(200) (Invoke-Api 'GET' '/categories')
Add-Result 'GET' '/categories/root' @(200) (Invoke-Api 'GET' '/categories/root')
Add-Result 'GET' "/categories/$categoryId" @(200,404) (Invoke-Api 'GET' "/categories/$categoryId")
Add-Result 'GET' "/categories/$categoryId/children" @(200,404) (Invoke-Api 'GET' "/categories/$categoryId/children")
Add-Result 'PATCH' "/categories/$categoryId" @(200,404) (Invoke-Api 'PATCH' "/categories/$categoryId" @{ name = "Category-$uniq-upd" } $adminToken)

# Shop categories
$shopCatCreate = Invoke-Api 'POST' '/shop-categories' @{ shopId = $shopId; name = "ShopCat-$uniq" } $merchantToken
Add-Result 'POST' '/shop-categories' @(201,200) $shopCatCreate
$shopCategoryId = $shopCatCreate.data.id
if (-not $shopCategoryId) { $shopCategoryId = $shopCatCreate.data.data.id }
if (-not $shopCategoryId) { $shopCategoryId = 1 }
Add-Result 'GET' "/shop-categories/shop/$shopId" @(200,404) (Invoke-Api 'GET' "/shop-categories/shop/$shopId")
Add-Result 'GET' '/shop-categories/admin/all' @(200) (Invoke-Api 'GET' '/shop-categories/admin/all' $null $adminToken)
Add-Result 'GET' "/shop-categories/$shopCategoryId" @(200,404) (Invoke-Api 'GET' "/shop-categories/$shopCategoryId" $null $merchantToken)
Add-Result 'PATCH' "/shop-categories/$shopCategoryId" @(200,404) (Invoke-Api 'PATCH' "/shop-categories/$shopCategoryId" @{ name = "ShopCat-$uniq-upd" } $merchantToken)

# Products
$productCreate = Invoke-Api 'POST' '/products' @{ shopId = $shopId; name = "Product-$uniq"; description = 'Test'; price = 99.99; stock = 20; categoryId = $categoryId; shopCategoryId = $shopCategoryId; isActive = $true; images = @('https://example.com/p1.jpg') } $merchantToken
Add-Result 'POST' '/products' @(201,200) $productCreate
$productId = $productCreate.data.id
if (-not $productId) { $productId = $productCreate.data.data.id }
if (-not $productId) { $productId = 1 }
Add-Result 'GET' '/products' @(200) (Invoke-Api 'GET' '/products?search=Product&page=1&limit=10')
Add-Result 'GET' "/products/shop/$shopId" @(200,404) (Invoke-Api 'GET' "/products/shop/$shopId")
Add-Result 'GET' "/products/$productId" @(200,404) (Invoke-Api 'GET' "/products/$productId")
Add-Result 'PATCH' "/products/$productId" @(200,404) (Invoke-Api 'PATCH' "/products/$productId" @{ price = 79.99; stock = 25 } $merchantToken)

# Clients and addresses
$clientProfile = Invoke-Api 'GET' '/clients/profile' $null $clientToken
Add-Result 'GET' '/clients/profile' @(200,404) $clientProfile
$clientCreate = Invoke-Api 'POST' '/clients' @{ firstName = 'John'; lastName = 'Doe'; phone = '+33600000000' } $clientToken
Add-Result 'POST' '/clients' @(201,200,400,403,409) $clientCreate
$clientProfile2 = Invoke-Api 'GET' '/clients/profile' $null $clientToken
$clientId = $clientProfile2.data.id
if (-not $clientId) { $clientId = $clientProfile2.data.data.id }
if (-not $clientId -and $clientCreate.data) { $clientId = $clientCreate.data.id }
if (-not $clientId) { $clientId = 1 }
Add-Result 'GET' '/clients' @(200) (Invoke-Api 'GET' '/clients' $null $adminToken)
Add-Result 'GET' "/clients/$clientId" @(200,404) (Invoke-Api 'GET' "/clients/$clientId" $null $adminToken)
Add-Result 'PATCH' "/clients/$clientId" @(200,404) (Invoke-Api 'PATCH' "/clients/$clientId" @{ firstName = 'Jane' } $clientToken)

$addrCreate = Invoke-Api 'POST' '/addresses' @{ address = '123 Test St'; city = 'Paris'; country = 'France'; zipCode = '75001'; isDefault = $true } $clientToken
Add-Result 'POST' '/addresses' @(201,200) $addrCreate
$addressId = $addrCreate.data.id
if (-not $addressId) { $addressId = $addrCreate.data.data.id }
if (-not $addressId) { $addressId = 1 }
Add-Result 'GET' '/addresses' @(200) (Invoke-Api 'GET' '/addresses' $null $clientToken)
Add-Result 'GET' "/addresses/$addressId" @(200,404) (Invoke-Api 'GET' "/addresses/$addressId" $null $clientToken)
Add-Result 'PATCH' "/addresses/$addressId" @(200,404) (Invoke-Api 'PATCH' "/addresses/$addressId" @{ city = 'Lyon' } $clientToken)

# Orders and items
$orderCreate = Invoke-Api 'POST' '/orders' @{ items = @(@{ productId = [int]$productId; quantity = 1 }); addressId = [int]$addressId } $clientToken
Add-Result 'POST' '/orders' @(201,200,400) $orderCreate
$orderId = $orderCreate.data.id
if (-not $orderId) { $orderId = $orderCreate.data.data.id }
if (-not $orderId) { $orderId = 1 }
Add-Result 'GET' '/orders' @(200) (Invoke-Api 'GET' '/orders' $null $clientToken)
Add-Result 'GET' '/orders/merchant' @(200) (Invoke-Api 'GET' '/orders/merchant' $null $merchantToken)
Add-Result 'GET' '/orders/admin/all' @(200) (Invoke-Api 'GET' '/orders/admin/all' $null $adminToken)
Add-Result 'GET' '/orders/admin/stats' @(200) (Invoke-Api 'GET' '/orders/admin/stats' $null $adminToken)
Add-Result 'GET' "/orders/$orderId" @(200,404) (Invoke-Api 'GET' "/orders/$orderId" $null $clientToken)
Add-Result 'PATCH' "/orders/$orderId/status" @(200,400,403,404) (Invoke-Api 'PATCH' "/orders/$orderId/status" @{ status = 'SHIPPED' } $merchantToken)
Add-Result 'PATCH' "/orders/$orderId/cancel" @(200,400,404) (Invoke-Api 'PATCH' "/orders/$orderId/cancel" @{} $clientToken)

$orderItemCreate = Invoke-Api 'POST' '/order-items' @{ orderId = [int]$orderId; productId = [int]$productId; quantity = 1; price = 79.99 } $clientToken
Add-Result 'POST' '/order-items' @(201,200,400,404) $orderItemCreate
$orderItemId = $orderItemCreate.data.id
if (-not $orderItemId) { $orderItemId = $orderItemCreate.data.data.id }
if (-not $orderItemId) { $orderItemId = 1 }
Add-Result 'GET' "/order-items/order/$orderId" @(200,404) (Invoke-Api 'GET' "/order-items/order/$orderId" $null $clientToken)
Add-Result 'GET' '/order-items/admin/all' @(200) (Invoke-Api 'GET' '/order-items/admin/all' $null $adminToken)
Add-Result 'GET' "/order-items/$orderItemId" @(200,404) (Invoke-Api 'GET' "/order-items/$orderItemId" $null $clientToken)
Add-Result 'PATCH' "/order-items/$orderItemId" @(200,400,404) (Invoke-Api 'PATCH' "/order-items/$orderItemId" @{ quantity = 2; price = 75.00 } $clientToken)

# Payments and commissions
$paymentCreate = Invoke-Api 'POST' '/payments' @{ orderId = [int]$orderId; method = 'ORANGE_MONEY'; status = 'PAID' } $clientToken
Add-Result 'POST' '/payments' @(201,200,400,404) $paymentCreate
$paymentId = $paymentCreate.data.id
if (-not $paymentId) { $paymentId = $paymentCreate.data.data.id }
if (-not $paymentId) { $paymentId = 1 }
Add-Result 'GET' "/payments/order/$orderId" @(200,404) (Invoke-Api 'GET' "/payments/order/$orderId" $null $clientToken)
Add-Result 'GET' '/payments/admin/all' @(200) (Invoke-Api 'GET' '/payments/admin/all' $null $adminToken)
Add-Result 'GET' "/payments/$paymentId" @(200,404) (Invoke-Api 'GET' "/payments/$paymentId" $null $clientToken)
Add-Result 'PATCH' "/payments/$paymentId" @(200,400,404) (Invoke-Api 'PATCH' "/payments/$paymentId" @{ status = 'PAID'; paidAt = (Get-Date).ToString('o') } $adminToken)

Add-Result 'GET' '/commissions' @(200,404) (Invoke-Api 'GET' '/commissions' $null $merchantToken)
Add-Result 'GET' '/commissions/admin/all' @(200) (Invoke-Api 'GET' '/commissions/admin/all' $null $adminToken)
Add-Result 'GET' '/commissions/admin/stats' @(200) (Invoke-Api 'GET' '/commissions/admin/stats' $null $adminToken)
Add-Result 'GET' '/commissions/1' @(200,404) (Invoke-Api 'GET' '/commissions/1' $null $adminToken)

# Test controller
Add-Result 'GET' '/test/public' @(200) (Invoke-Api 'GET' '/test/public')
Add-Result 'GET' '/test/client' @(200) (Invoke-Api 'GET' '/test/client' $null $clientToken)
Add-Result 'GET' '/test/merchant' @(200) (Invoke-Api 'GET' '/test/merchant' $null $merchantToken)
Add-Result 'GET' '/test/admin' @(200) (Invoke-Api 'GET' '/test/admin' $null $adminToken)

# Destructive endpoints at the end
Add-Result 'DELETE' "/order-items/$orderItemId" @(200,204,404) (Invoke-Api 'DELETE' "/order-items/$orderItemId" $null $clientToken)
Add-Result 'DELETE' "/payments/$paymentId" @(200,204,404) (Invoke-Api 'DELETE' "/payments/$paymentId" $null $adminToken)
Add-Result 'DELETE' "/orders/$orderId" @(204,200,404) (Invoke-Api 'DELETE' "/orders/$orderId" $null $adminToken)
Add-Result 'DELETE' "/addresses/$addressId" @(200,204,404) (Invoke-Api 'DELETE' "/addresses/$addressId" $null $clientToken)
Add-Result 'DELETE' "/clients/$clientId" @(200,204,404) (Invoke-Api 'DELETE' "/clients/$clientId" $null $clientToken)
Add-Result 'DELETE' "/shop-categories/$shopCategoryId" @(200,204,404) (Invoke-Api 'DELETE' "/shop-categories/$shopCategoryId" $null $merchantToken)
Add-Result 'DELETE' "/products/$productId" @(200,204,404) (Invoke-Api 'DELETE' "/products/$productId" $null $merchantToken)
Add-Result 'DELETE' "/categories/$categoryId" @(200,204,404) (Invoke-Api 'DELETE' "/categories/$categoryId" $null $adminToken)
Add-Result 'DELETE' "/shops/$shopId" @(200,204,404) (Invoke-Api 'DELETE' "/shops/$shopId" $null $merchantToken)
Add-Result 'DELETE' '/users/profile' @(200,204) (Invoke-Api 'DELETE' '/users/profile' $null $clientToken)
Add-Result 'POST' '/auth/logout' @(200,201,204) (Invoke-Api 'POST' '/auth/logout' @{} $clientToken)

$summary = [pscustomobject]@{
    generatedAt = (Get-Date).ToString('o')
    baseUrl = $baseUrl
    total = $results.Count
    passed = ($results | Where-Object { $_.pass }).Count
    failed = ($results | Where-Object { -not $_.pass }).Count
    reportJson = $reportJson
    reportCsv = $reportCsv
}

$output = [pscustomobject]@{
    summary = $summary
    results = $results
}

$output | ConvertTo-Json -Depth 10 | Out-File -FilePath $reportJson -Encoding utf8
$results | Export-Csv -Path $reportCsv -NoTypeInformation -Encoding utf8

Write-Host "`n==== TEST SUMMARY ===="
Write-Host ("Total: {0} | Passed: {1} | Failed: {2}" -f $summary.total, $summary.passed, $summary.failed)
Write-Host ("JSON: {0}" -f $reportJson)
Write-Host ("CSV : {0}" -f $reportCsv)

if ($summary.failed -gt 0) {
    Write-Host "`nFailed routes:"
    $results | Where-Object { -not $_.pass } | ForEach-Object {
        Write-Host (" - {0} {1} expected[{2}] got[{3}]" -f $_.method, $_.path, $_.expected, $_.actual)
    }
}
