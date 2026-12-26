# Build the BOX tank Rust firmware and flash it to the BOX-3 over USB.
# Usage (PowerShell, from anywhere):  .\flash.ps1            (asks for the port)
#                                      .\flash.ps1 -Port COM9
param([string]$Port = "", [switch]$NoMonitor)
$ErrorActionPreference = "Stop"
$idf = if ($env:IDF_PATH) { $env:IDF_PATH } else { "C:\Espressif\frameworks\esp-idf-v5.5.6" }
. "$HOME\export-esp.ps1"          # libclang for the Rust bindings (Espressif's Rust toolchain)
. "$idf\export.ps1" | Out-Null    # then ESP-IDF's own compilers, cmake and ninja go first on PATH
Set-Location $PSScriptRoot
$a = @("espflash", "flash", "--release", "--partition-table", "partitions.csv", "--flash-size", "16mb")
if ($Port) { $a += @("--port", $Port) }
if (-not $NoMonitor) { $a += "--monitor" }
cargo @a
