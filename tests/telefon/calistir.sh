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

# Telefonun saati hep 10 dolayı: deneme gece yarısını geçerse "bugün"ün kayıtları ertesi güne kayar ve boşuna kırmızı olur (PR 525).
# Etc/GMT adlarında işaret terstir: Etc/GMT-3 = UTC+3. emulator'ün -timezone seçeneği bu telefonda işe yaramıyor (PR 526).
FARK=$((10 - 10#$(date -u +%H))); if [ "$FARK" -lt -11 ]; then FARK=$((FARK + 24)); fi
if [ "$FARK" -gt 0 ]; then BOLGE="Etc/GMT-$FARK"; elif [ "$FARK" -lt 0 ]; then BOLGE="Etc/GMT+$((-FARK))"; else BOLGE="Etc/GMT"; fi
bolge() { adb shell getprop persist.sys.timezone | tr -d '\r'; }
adb shell settings put global auto_time_zone 0 || true
adb shell cmd alarm set-timezone "$BOLGE" || true
if [ "$(bolge)" != "$BOLGE" ]; then
  adb root || true; adb wait-for-device; adb shell setprop persist.sys.timezone "$BOLGE" || true
fi
echo "::endgroup::"
if [ "$(bolge)" = "$BOLGE" ]; then echo "Saat dilimi: $BOLGE"; else echo "::warning::Telefonun saat dilimi ayarlanamadı ($(bolge)); gece yarısına denk gelen deneme boşuna kırmızı olabilir."; fi

if BEKLE=20000 node tests/telefon/deneme.js; then exit 0; fi
# Arama denetiminin ve hatanın ekranları günlükte: "PNG " satırlarını birleştirip base64 çözünce resim çıkar
for r in "$CIKTI"/0[1-4]-*.png "$CIKTI/hata.png"; do
  [ -f "$r" ] || continue
  echo "::group::$(basename "$r")"; base64 -w 8000 "$r" | sed 's/^/PNG /'; echo "::endgroup::"
done
exit 1
