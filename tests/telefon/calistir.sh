#!/usr/bin/env bash
# Sanal Android telefonu kurar, açar ve denemeyi çalıştırır (GitHub: .github/workflows/sanal-telefon.yml).
# Bilgisayarda: Android SDK, donanım hızlandırma (KVM) ve npm install gerekir; ANDROID_HOME ayarlı olmalı.
set -euo pipefail
API="${API:-35}"
RESIM="system-images;android-$API;google_apis;x86_64" # google_apis: gerçek Chrome yüklü gelir
CIKTI="test-results/telefon"
mkdir -p "$CIKTI"
export PATH="$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
# Yeni araçlar telefonu ~/.config altına kaydediyor, emulator ~/.android'de arıyor: yeri açıkça söyle
export ANDROID_AVD_HOME="${ANDROID_AVD_HOME:-$HOME/.android/avd}"
mkdir -p "$ANDROID_AVD_HOME"

echo "::group::Sanal telefon kuruluyor (Android API $API)"
(yes || true) | sdkmanager --licenses > /dev/null || true
sdkmanager --install platform-tools emulator "$RESIM" | grep -v '%' || true
echo no | avdmanager create avd --force -n y -k "$RESIM" -d pixel_7
emulator -avd y -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 -cores 4 > "$CIKTI/emulator.log" 2>&1 &
EMU=$!
trap 'kill $EMU 2>/dev/null || true' EXIT
for i in $(seq 1 150); do
  kill -0 $EMU 2>/dev/null || { echo "Sanal telefon kapandı:"; tail -30 "$CIKTI/emulator.log"; exit 1; }
  [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break
  [ "$i" = 150 ] && { echo "Sanal telefon 5 dakikada açılmadı"; tail -30 "$CIKTI/emulator.log"; exit 1; }
  sleep 2
done
echo "::endgroup::"

if ! BEKLE=20000 node tests/telefon/deneme.js; then
  # Hata ekranı günlükte: "PNG " satırlarını birleştirip base64 çözünce resim çıkar
  for r in hata 01-kontrol-sayfası 02-giriş-yazısına-dokununca; do [ -f "$CIKTI/$r.png" ] && { echo "::group::$r"; base64 -w 8000 "$CIKTI/$r.png" | sed "s/^/PNG /"; echo "::endgroup::"; }; done
  exit 1
fi
