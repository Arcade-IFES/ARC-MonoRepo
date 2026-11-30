# Epic 01 - Pacote do jogo no formato da plataforma (jogos/docs/epics.md)
[CmdletBinding()]
param(
    [switch]$CheckOnly,
    [switch]$SkipVersionBump
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$JogosDir = Split-Path -Parent $PSCommandPath
$RepoRoot = Split-Path -Parent $JogosDir

function Invoke-Git {
    param([Parameter(Mandatory)][string[]]$Arguments)
    $output = & git @Arguments
    if ($LASTEXITCODE -ne 0) {
        throw "git $($Arguments -join ' ') falhou:`n$output"
    }
    return $output
}

function Add-CheckFailure {
    param([System.Collections.Generic.List[string]]$Failures, [string]$Message)
    $Failures.Add($Message) | Out-Null
}

function Test-NonEmptyText {
    param($Value)
    return ($null -ne $Value -and $Value -is [string] -and $Value.Trim().Length -gt 0)
}

function Get-UncompressedSize {
    param([string]$Directory)
    return (Get-ChildItem -LiteralPath $Directory -Recurse -File |
        Measure-Object -Property Length -Sum).Sum
}

function Test-Package {
    param(
        [Parameter(Mandatory)][string]$PackageDir,
        [Parameter(Mandatory)][string]$ExpectedId,
        [System.Collections.Generic.List[string]]$Failures
    )

    $requiredFiles = @("index.html", "game.json", "questoes.json", "capa.png")
    foreach ($fileName in $requiredFiles) {
        if (-not (Test-Path -LiteralPath (Join-Path $PackageDir $fileName) -PathType Leaf)) {
            Add-CheckFailure $Failures "[$ExpectedId] arquivo obrigatorio ausente na raiz: $fileName"
        }
    }

    $manifestPath = Join-Path $PackageDir "game.json"
    $questionsPath = Join-Path $PackageDir "questoes.json"
    if (-not (Test-Path -LiteralPath $manifestPath -PathType Leaf)) {
        return
    }

    try {
        $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json
    }
    catch {
        Add-CheckFailure $Failures "[$ExpectedId] game.json nao e JSON valido: $($_.Exception.Message)"
        return
    }

    $fields = @(
        "id", "nome", "versao", "autores", "descricao", "controles", "entrada", "capa",
        "classico_referencia", "mecanica", "tema", "nivel", "questoes"
    )
    foreach ($field in $fields) {
        $property = $manifest.PSObject.Properties[$field]
        if ($null -eq $property) {
            Add-CheckFailure $Failures "[$ExpectedId] manifesto: campo obrigatorio ausente '$field'"
        }
    }

    if ($manifest.PSObject.Properties["id"] -and
        (-not (Test-NonEmptyText $manifest.id) -or
         $manifest.id.Length -gt 60 -or
         $manifest.id -notmatch '^[a-z0-9-]+$')) {
        Add-CheckFailure $Failures "[$ExpectedId] manifesto: id invalido"
    }
    elseif ($manifest.id -ne $ExpectedId) {
        Add-CheckFailure $Failures "[$ExpectedId] manifesto: id esperado '$ExpectedId', recebido '$($manifest.id)'"
    }

    foreach ($field in @("nome", "descricao", "controles", "classico_referencia", "tema", "nivel")) {
        if ($manifest.PSObject.Properties[$field] -and -not (Test-NonEmptyText $manifest.$field)) {
            Add-CheckFailure $Failures "[$ExpectedId] manifesto: '$field' deve ser texto nao vazio"
        }
    }

    if ($manifest.PSObject.Properties["versao"] -and
        ($manifest.versao -notmatch '^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$')) {
        Add-CheckFailure $Failures "[$ExpectedId] manifesto: versao semantica invalida"
    }

    if ($manifest.PSObject.Properties["autores"] -and
        ($manifest.autores -isnot [System.Array] -or $manifest.autores.Count -lt 1)) {
        Add-CheckFailure $Failures "[$ExpectedId] manifesto: autores deve ser vetor com pelo menos um nome"
    }
    elseif ($manifest.PSObject.Properties["autores"]) {
        foreach ($autor in $manifest.autores) {
            if (-not (Test-NonEmptyText $autor)) {
                Add-CheckFailure $Failures "[$ExpectedId] manifesto: autor nao pode ser vazio"
            }
        }
    }

    $mechanics = @("plataforma", "labirinto", "tiro", "encaixe", "corrida")
    if ($manifest.PSObject.Properties["mecanica"] -and
        ($mechanics -notcontains $manifest.mecanica)) {
        Add-CheckFailure $Failures "[$ExpectedId] manifesto: mecanica invalida"
    }

    foreach ($field in @("entrada", "capa", "questoes")) {
        if ($manifest.PSObject.Properties[$field] -and (Test-NonEmptyText $manifest.$field)) {
            $resolved = Join-Path $PackageDir $manifest.$field
            if (-not (Test-Path -LiteralPath $resolved -PathType Leaf)) {
                Add-CheckFailure $Failures "[$ExpectedId] caminho inexistente em '$field': $($manifest.$field)"
            }
        }
        elseif ($manifest.PSObject.Properties[$field]) {
            Add-CheckFailure $Failures "[$ExpectedId] manifesto: '$field' deve apontar para um arquivo"
        }
    }

    if (-not (Test-Path -LiteralPath $questionsPath -PathType Leaf)) {
        return
    }

    try {
        $bank = Get-Content -LiteralPath $questionsPath -Raw | ConvertFrom-Json
    }
    catch {
        Add-CheckFailure $Failures "[$ExpectedId] questoes.json nao e JSON valido: $($_.Exception.Message)"
        return
    }

    if (-not (Test-NonEmptyText $bank.tema) -or $bank.tema -ne $manifest.tema) {
        Add-CheckFailure $Failures "[$ExpectedId] tema do banco nao corresponde ao manifesto"
    }
    if (-not (Test-NonEmptyText $bank.nivel) -or $bank.nivel -ne $manifest.nivel) {
        Add-CheckFailure $Failures "[$ExpectedId] nivel do banco nao corresponde ao manifesto"
    }

    $questions = $bank.questoes
    if ($questions -isnot [System.Array] -or $questions.Count -lt 20) {
        Add-CheckFailure $Failures "[$ExpectedId] banco: menos de 20 questoes"
    }
    else {
        $ids = @{}
        for ($i = 0; $i -lt $questions.Count; $i++) {
            $question = $questions[$i]
            $label = "questao #$($i + 1)"
            if (Test-NonEmptyText $question.id) {
                $label = $question.id
                if ($ids.ContainsKey($question.id)) {
                    Add-CheckFailure $Failures "[$ExpectedId] banco: id duplicado '$($question.id)'"
                }
                $ids[$question.id] = $true
            }
            else {
                Add-CheckFailure $Failures "[$ExpectedId] banco: $label sem id"
            }
            foreach ($field in @("enunciado", "explicacao", "fonte")) {
                if (-not (Test-NonEmptyText $question.$field)) {
                    Add-CheckFailure $Failures "[$ExpectedId] banco: '$label' sem '$field'"
                }
            }
            if ($question.alternativas -isnot [System.Array] -or $question.alternativas.Count -lt 2) {
                Add-CheckFailure $Failures "[$ExpectedId] banco: '$label' precisa de pelo menos duas alternativas"
            }
            else {
                foreach ($alternative in $question.alternativas) {
                    if (-not (Test-NonEmptyText $alternative)) {
                        Add-CheckFailure $Failures "[$ExpectedId] banco: '$label' tem alternativa vazia"
                        break
                    }
                }
                if ($question.correta -isnot [int] -or
                    $question.correta -lt 0 -or
                    $question.correta -ge $question.alternativas.Count) {
                    Add-CheckFailure $Failures "[$ExpectedId] banco: '$label' tem indice 'correta' invalido"
                }
            }
        }
    }

    $uncompressedBytes = Get-UncompressedSize $PackageDir
    $compressedPath = [System.IO.Path]::Combine([System.IO.Path]::GetTempPath(), "$ExpectedId-$([guid]::NewGuid()).zip")
    try {
        Compress-Archive -Path (Join-Path $PackageDir "*") -DestinationPath $compressedPath -Force
        $compressedBytes = (Get-Item -LiteralPath $compressedPath).Length
    }
    finally {
        if (Test-Path -LiteralPath $compressedPath) {
            Remove-Item -LiteralPath $compressedPath -Force
        }
    }

    if ($compressedBytes -gt 20MB) {
        Add-CheckFailure $Failures "[$ExpectedId] pacote compactado excede 20 MB"
    }
    if ($uncompressedBytes -gt 100MB) {
        Add-CheckFailure $Failures "[$ExpectedId] pacote descompactado excede 100 MB"
    }
}

Push-Location $RepoRoot
try {
    Invoke-Git @("rev-parse", "--show-toplevel") | Out-Null

    $games = @(
        @{ Prefix = "jogos/Snake"; Id = "snake-banco-de-dados"; Branch = "publicar/snake-banco-de-dados" },
        @{ Prefix = "jogos/Orbita-do-Saber-main"; Id = "orbita-do-saber"; Branch = "publicar/orbita-do-saber" }
    )

    $failures = [System.Collections.Generic.List[string]]::new()
    foreach ($game in $games) {
        $packageDir = Join-Path $RepoRoot $game.Prefix
        if (-not (Test-Path -LiteralPath $packageDir -PathType Container)) {
            Add-CheckFailure $failures "[$($game.Id)] pasta do jogo ausente: $($game.Prefix)"
            continue
        }

        Test-Package -PackageDir $packageDir -ExpectedId $game.Id -Failures $failures
    }

    if ($failures.Count -gt 0) {
        Write-Host "FALHA no checklist dos pacotes:" -ForegroundColor Red
        $failures | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
        exit 1
    }

    Write-Host "OK: checklist dos arquivos fonte passou para os dois jogos."

    if ($CheckOnly) {
        Write-Host "Modo --CheckOnly: branches nao foram alteradas."
        exit 0
    }

    foreach ($game in $games) {
        $packageDir = Join-Path $RepoRoot $game.Prefix
        $manifestPath = Join-Path $packageDir "game.json"
        $manifest = Get-Content -LiteralPath $manifestPath -Raw | ConvertFrom-Json

        if (-not $SkipVersionBump) {
            $publishedManifest = $null
            $branchExists = $false
            & git show-ref --verify --quiet "refs/heads/$($game.Branch)" | Out-Null
            if ($LASTEXITCODE -eq 0) {
                $branchExists = $true
            }

            if ($branchExists) {
                try {
                    $publishedJson = Invoke-Git @("show", "$($game.Branch):game.json")
                    $publishedManifest = $publishedJson | ConvertFrom-Json
                }
                catch {
                    $publishedManifest = $null
                }
            }

            if ($null -ne $publishedManifest -and $publishedManifest.versao -eq $manifest.versao) {
                $parts = $manifest.versao.Split(".")
                $patch = [int]$parts[2].Split("-")[0] + 1
                $suffix = ""
                if ($parts[2] -match '-(.+)$') {
                    $suffix = "-" + $Matches[1]
                }
                $newVersion = "$($parts[0]).$($parts[1]).$patch$suffix"
                $manifest.versao = $newVersion
                $manifestText = [System.IO.File]::ReadAllText(
                    $manifestPath,
                    [System.Text.UTF8Encoding]::new($false)
                )
                $manifestText = [Regex]::Replace(
                    $manifestText,
                    '(?<="versao"\s*:\s*")[^"]+(?=")',
                    $newVersion
                )
                [System.IO.File]::WriteAllText(
                    $manifestPath,
                    $manifestText,
                    [System.Text.UTF8Encoding]::new($false)
                )

                Invoke-Git @("add", "--", $manifestPath.Replace("$RepoRoot\", "")) | Out-Null
                Invoke-Git @("commit", "-m", "chore: aumentar versao de $($game.Id) para $newVersion") | Out-Null
                Write-Host "Versao ja usada: $($game.Id) passou de $($publishedManifest.versao) para $newVersion."
            }
        }

        & git show-ref --verify --quiet "refs/heads/$($game.Branch)" | Out-Null
        if ($LASTEXITCODE -eq 0) {
            Invoke-Git @("branch", "-D", $game.Branch) | Out-Null
        }

        Write-Host "Gerando $($game.Branch) a partir de $($game.Prefix)..."
        Invoke-Git @("subtree", "split", "--prefix=$($game.Prefix)", "-b", $game.Branch) | Out-Null

        $tempDir = Join-Path ([System.IO.Path]::GetTempPath()) ("arc-branch-" + [guid]::NewGuid())
        New-Item -ItemType Directory -Path $tempDir | Out-Null
        try {
            Invoke-Git @("worktree", "add", "--detach", $tempDir, $game.Branch) | Out-Null
            $branchFailures = [System.Collections.Generic.List[string]]::new()
            Test-Package -PackageDir $tempDir -ExpectedId $game.Id -Failures $branchFailures
            if ($branchFailures.Count -gt 0) {
                $branchFailures | ForEach-Object { Add-CheckFailure $failures $_ }
                Write-Host "FALHA no pacote da branch $($game.Branch):" -ForegroundColor Red
                $branchFailures | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
            }
            else {
                Write-Host "OK: branch $($game.Branch) contem os arquivos na raiz e passou no checklist."
            }
        }
        finally {
            if (Test-Path -LiteralPath $tempDir) {
                & git worktree remove --force $tempDir 2>$null
                if (Test-Path -LiteralPath $tempDir) {
                    Remove-Item -LiteralPath $tempDir -Recurse -Force
                }
            }
        }
    }

    if ($failures.Count -gt 0) {
        exit 1
    }

    Write-Host ""
    Write-Host "Checklist manual registrado:"
    Write-Host " - [ ] Repositorio publico e referencia acessivel"
    Write-Host " - [ ] Commit contem as mudancas"
    Write-Host " - [ ] G3: fluxo e mensagem PLACAR testados no conteiner (fica separado)"
}
finally {
    Pop-Location
}
