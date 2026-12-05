$ErrorActionPreference = 'Stop'

$projectPath = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..\PAD-dateAplication\PAD-dateAplication.csproj')).Path
$dotnetPath = Join-Path $env:USERPROFILE '.dotnet\dotnet.exe'
if (-not (Test-Path -LiteralPath $dotnetPath)) {
    throw 'The .NET SDK was not found in your user profile.'
}

Write-Host 'Enter the Gmail address that will SEND invitations.'
Write-Host 'For the password, enter a Google App Password, not your normal Gmail password.'
$gmailCredential = Get-Credential -Message 'Gmail sender and Google App Password'
if ($null -eq $gmailCredential) {
    throw 'Gmail setup was cancelled.'
}

try {
    $gmailAddress = $gmailCredential.UserName.Trim()
    $parsedAddress = [System.Net.Mail.MailAddress]::new($gmailAddress)
    if ($parsedAddress.Address -ne $gmailAddress) {
        throw 'Enter one full Gmail address as the username.'
    }

    $appPassword = $gmailCredential.GetNetworkCredential().Password.Replace(' ', '')
    if ($appPassword.Length -ne 16) {
        throw 'A Google App Password has 16 characters. Create one in your Google Account and try again.'
    }

    & $dotnetPath user-secrets set 'Email:Username' $gmailAddress --project $projectPath | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not save the Gmail address.' }
    & $dotnetPath user-secrets set 'Email:Password' $appPassword --project $projectPath | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'Could not save the App Password.' }

    Write-Host 'Gmail sender configured. Restart the app in Rider, then click Send invitation again.'
}
finally {
    $appPassword = $null
    $gmailCredential = $null
}
