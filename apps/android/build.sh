#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
SDK="${ANDROID_SDK_ROOT:-${ANDROID_HOME:-}}"
: "${SDK:?Set ANDROID_SDK_ROOT to your Android SDK}"
BT="$SDK/build-tools/35.0.0"
JAR="$SDK/platforms/android-35/android.jar"
mkdir -p out/classes out/dex
"$BT/aapt2" compile --dir res -o out/res.zip
"$BT/aapt2" link -I "$JAR" --manifest AndroidManifest.xml -o out/unsigned.apk out/res.zip
javac -source 8 -target 8 -classpath "$JAR" -d out/classes $(find src -name '*.java')
"$BT/d8" --lib "$JAR" --min-api 24 --output out/dex $(find out/classes -name '*.class')
(cd out/dex && zip -q -j ../unsigned.apk classes.dex)
"$BT/zipalign" -f -p 4 out/unsigned.apk out/aligned.apk
if [[ -n "${SKILLPROOF_KEYSTORE:-}" ]]; then
  : "${SKILLPROOF_KEY_ALIAS:?Set key alias}"
  : "${SKILLPROOF_KEYSTORE_PASSWORD:?Set key store password}"
else
  echo 'Creating disposable beta signing key; not for production release or future update compatibility.'
  SKILLPROOF_KEYSTORE="$PWD/out/beta.jks"
  SKILLPROOF_KEY_ALIAS=skillproofbeta
  SKILLPROOF_KEYSTORE_PASSWORD="$(openssl rand -hex 18)"
  export SKILLPROOF_KEYSTORE_PASSWORD
  keytool -genkeypair -keystore "$SKILLPROOF_KEYSTORE" -alias "$SKILLPROOF_KEY_ALIAS" -storetype PKCS12 -storepass "$SKILLPROOF_KEYSTORE_PASSWORD" -keypass "$SKILLPROOF_KEYSTORE_PASSWORD" -keyalg RSA -keysize 2048 -validity 3650 -dname 'CN=SkillProof AI Beta'
fi
"$BT/apksigner" sign --ks "$SKILLPROOF_KEYSTORE" --ks-key-alias "$SKILLPROOF_KEY_ALIAS" --ks-pass env:SKILLPROOF_KEYSTORE_PASSWORD --out out/SkillProof-AI-Beta.apk out/aligned.apk
"$BT/apksigner" verify --verbose --print-certs out/SkillProof-AI-Beta.apk
"$BT/aapt2" dump badging out/SkillProof-AI-Beta.apk
