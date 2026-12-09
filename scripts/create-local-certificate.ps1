$ErrorActionPreference = 'Stop'

$certificateDirectory = Join-Path $PSScriptRoot '..\certs'
$certificateDirectory = [System.IO.Path]::GetFullPath($certificateDirectory)
$caFile = Join-Path $certificateDirectory 'rootCA.cer'
$serverFile = Join-Path $certificateDirectory 'local-server.pfx'
$caSubject = 'CN=MoneyM Local Development CA'
$serverSubject = 'CN=localhost'

$localIp = Get-NetIPConfiguration |
  Where-Object { $_.IPv4DefaultGateway -and $_.NetAdapter.Status -eq 'Up' } |
  ForEach-Object { $_.IPv4Address } |
  Where-Object {
    $_.IPAddress -and
    $_.IPAddress -ne '127.0.0.1' -and
    $_.IPAddress -notlike '169.254.*'
  } |
  Select-Object -First 1 -ExpandProperty IPAddress

if (-not $localIp) {
  throw 'Could not determine the active network adapter IPv4 address.'
}

New-Item -ItemType Directory -Path $certificateDirectory -Force | Out-Null

$ca = Get-ChildItem Cert:\CurrentUser\My |
  Where-Object {
    $_.Subject -eq $caSubject -and
    $_.HasPrivateKey -and
    $_.NotAfter -gt (Get-Date)
  } |
  Sort-Object NotAfter -Descending |
  Select-Object -First 1

if (-not $ca) {
  $ca = New-SelfSignedCertificate `
    -Subject $caSubject `
    -CertStoreLocation Cert:\CurrentUser\My `
    -KeyAlgorithm RSA `
    -KeyLength 2048 `
    -HashAlgorithm SHA256 `
    -KeyUsage CertSign, CRLSign, DigitalSignature `
    -Type Custom `
    -TextExtension @("2.5.29.19={critical}{text}ca=1`&pathlength=1") `
    -NotAfter (Get-Date).AddYears(5)
}

Export-Certificate -Cert $ca -FilePath $caFile -Force | Out-Null
& certutil.exe -user -f -addstore Root $caFile | Out-Null
if ($LASTEXITCODE -ne 0) {
  throw 'Could not add the local CA to the current user trusted root store.'
}

Get-ChildItem Cert:\CurrentUser\My |
  Where-Object {
    $_.Subject -eq $serverSubject -and
    $_.Issuer -eq $ca.Subject -and
    $_.HasPrivateKey
  } |
  Remove-Item

$serverCertificate = New-SelfSignedCertificate `
  -Subject $serverSubject `
  -CertStoreLocation Cert:\CurrentUser\My `
  -Signer $ca `
  -KeyAlgorithm RSA `
  -KeyLength 2048 `
  -HashAlgorithm SHA256 `
  -KeyUsage DigitalSignature, KeyEncipherment `
  -TextExtension @(
    '2.5.29.37={text}1.3.6.1.5.5.7.3.1',
    "2.5.29.17={text}DNS=localhost&IPAddress=$localIp"
  ) `
  -NotAfter (Get-Date).AddYears(2)

$emptyPassword = New-Object System.Security.SecureString
Export-PfxCertificate `
  -Cert $serverCertificate `
  -FilePath $serverFile `
  -Password $emptyPassword `
  -ChainOption BuildChain `
  -Force | Out-Null

Write-Output "Certificate created for localhost and $localIp"
Write-Output "Public CA for phone installation: $caFile"
Write-Output "Application URL: https://${localIp}:5173"
