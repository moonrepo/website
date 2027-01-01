#!/usr/bin/env pwsh
# Copyright 2026 Titon Tech, LLC.

# Thanks to Deno for the original script:
# https://github.com/denoland/deno_install/blob/master/install.ps1

$ErrorActionPreference = 'Stop'

$Target = "proto_cli-x86_64-pc-windows-msvc"

# Run a command with variables that are only set while it runs, as this script
# shares the user's session when piped into iex. It also never uses exit, as
# that would close their terminal.
function Invoke-WithEnv($Vars, $Command) {
  $Previous = @{}

  try {
    foreach ($Name in $Vars.Keys) {
      $Previous[$Name] = [Environment]::GetEnvironmentVariable($Name)
      Set-Item "Env:$Name" $Vars[$Name]
    }

    & $Command

    if ($LASTEXITCODE -ne 0) {
      throw "Failed to install Proto, the last command exited with code $LASTEXITCODE"
    }
  } finally {
    # This removes the variables that weren't set before, as their value is null
    foreach ($Name in $Previous.Keys) {
      Set-Item "Env:$Name" $Previous[$Name]
    }
  }
}

# Run setup to update the user's Path, which every shell reads. A PowerShell
# profile isn't updated, as it fails to load under the default execution policy.
function Invoke-Setup {
  # These are variables as setup fails if a flag is passed twice
  Invoke-WithEnv @{
    PROTO_LOG = if ($env:PROTO_LOG) { $env:PROTO_LOG } else { "error" }
    PROTO_NO_MODIFY_PROFILE = "true"
    PROTO_YES = "true"
    STARBASE_FORCE_TTY = "true"
  } { & $BinPath @SetupArgs }
}

# Determine version and arguments

$Version = "latest"

$SetupArgs = New-Object -TypeName "System.Collections.ArrayList"
$SetupArgs.Add("setup") | Out-Null

ForEach ($Arg in $Args){
  if ($Arg.StartsWith("-")) {
    $SetupArgs.Add($Arg) | Out-Null
  } else {
    $Version = $Arg;
  }
}

# Before v0.66, download like before, and let the user run setup
$IsLegacy = $Version -match '^0\.([0-9]|[1-5][0-9]|6[0-5])\.'

$DownloadUrl = if ($Version -eq "latest") {
  "https://github.com/titon/proto/releases/latest/download/${Target}.zip"
} else {
  "https://github.com/titon/proto/releases/download/v${Version}/${Target}.zip"
}

$HomeDir = if ($env:PROTO_HOME) {
  $env:PROTO_HOME
} elseif ($env:XDG_DATA_HOME) {
  "$($env:XDG_DATA_HOME)\proto"
} else {
  "${Home}\.proto"
}

$TempDir = "${HomeDir}\temp\proto\${Target}"
$DownloadFile = "${TempDir}.zip"
$InstallDir =  "${HomeDir}\bin"
$BinPath = "${InstallDir}\proto.exe"
$ShimPath = "${InstallDir}\proto-shim.exe"
$GitHubToken = if ($env:PROTO_GITHUB_TOKEN) { $env:PROTO_GITHUB_TOKEN } else { $env:GITHUB_TOKEN }

# If >= v0.66, use the cargo-dist installer instead! It can't download through
# the GitHub API, so when a token is available, use the code below.
if (-not $IsLegacy -and -not $GitHubToken) {
  # It also refuses to run when a group policy restricts scripts, which Bypass
  # can't override. PowerShell 7 has its own policies, so ask powershell.exe.
  $Policies = powershell.exe -NoProfile -c "Get-ExecutionPolicy -Scope MachinePolicy; Get-ExecutionPolicy -Scope UserPolicy"

  if (-not ($Policies -match '^(Restricted|AllSigned)$')) {
    $ScriptUrl = if ($Version -eq "latest") {
      "https://github.com/titon/proto/releases/latest/download/proto_cli-installer.ps1"
    } else {
      "https://github.com/titon/proto/releases/download/v${Version}/proto_cli-installer.ps1"
    }

    # An unmanaged install leaves Path to setup, as cargo-dist would only add bin,
    # and not shims. Set both variables, as the installer prefers the other one.
    Invoke-WithEnv @{
      PROTO_CLI_INSTALL_DIR = $InstallDir
      PROTO_CLI_UNMANAGED_INSTALL = $InstallDir
    } { powershell.exe -ExecutionPolicy Bypass -c "irm ${ScriptUrl} | iex" }

    Invoke-Setup
    return
  }
}

# Download and unpack in temp dir

if (!(Test-Path $TempDir)) {
  New-Item $TempDir -ItemType Directory | Out-Null
}

$wc = New-Object Net.Webclient

# Release URLs on github.com ignore tokens, so when a token is available,
# download the asset through the API to avoid unauthenticated rate limits.
if ($GitHubToken) {
  $ReleaseUrl = if ($Version -eq "latest") {
    "https://api.github.com/repos/titon/proto/releases/latest"
  } else {
    "https://api.github.com/repos/titon/proto/releases/tags/v${Version}"
  }

  try {
    $Release = Invoke-RestMethod -Uri $ReleaseUrl -UseBasicParsing -Headers @{
      Authorization = "Bearer $GitHubToken"
      Accept = "application/vnd.github+json"
    }
    $Asset = $Release.assets | Where-Object { $_.name -eq "${Target}.zip" } | Select-Object -First 1

    # Resolve the redirect manually to keep the GitHub token from being sent
    # to the signed storage URL on another host.
    $Request = [Net.HttpWebRequest]::Create($Asset.url)
    $Request.AllowAutoRedirect = $false
    $Request.Accept = "application/octet-stream"
    $Request.UserAgent = "proto-installer"
    $Request.Headers.Add("Authorization", "Bearer $GitHubToken")
    $Response = $Request.GetResponse()
    $AssetUrl = $Response.Headers["Location"]
    $Response.Close()
  } catch {
    $AssetUrl = $null
  }

  if ($AssetUrl) {
    $DownloadUrl = $AssetUrl
  } else {
    Write-Output "Unable to resolve the Proto release through the GitHub API, downloading without authentication"
  }
}

$wc.downloadFile($DownloadUrl, $DownloadFile)

if ($env:PROTO_DEBUG -eq "true") {
  Expand-Archive -Path $DownloadFile -DestinationPath $TempDir -PassThru
} else {
  Expand-Archive -Path $DownloadFile -DestinationPath $TempDir
}

# Move to bin dir and clean up

if (!(Test-Path $InstallDir)) {
  New-Item $InstallDir -ItemType Directory | Out-Null
}

Copy-Item "${TempDir}\proto.exe" -Destination $BinPath -Force

if (Test-Path "${TempDir}\proto-shim.exe") {
  Copy-Item "${TempDir}\proto-shim.exe" -Destination $ShimPath -Force
}

Remove-Item $TempDir -Recurse -Force
Remove-Item $DownloadFile -Force

if ($env:PROTO_DEBUG -eq "true") {
  Write-Output "target=${Target}"
	Write-Output "download_url=${DownloadUrl}"
	Write-Output "bin_path=${BinPath}"
	Write-Output "shim_path=${ShimPath}"
	Write-Output ""
}

if (-not $IsLegacy) {
  Invoke-Setup
  return
}

Write-Output "Successfully installed Proto! Run the command below to finish setting"
Write-Output "up your environment, by modifying PATH, and configuring your shell."
Write-Output ""
Write-Output "  $BinPath setup"
Write-Output ""
Write-Output "Pass --help to view all available options."
Write-Output "Need help? Join our Discord https://discord.gg/qCh9MEynv2"

