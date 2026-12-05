#!/bin/bash
# DrishtiMetro mobile - clean install that works with Expo SDK 58.
# Run from Terminal on this Mac:  bash ~/Desktop/DrishtiMetro/setup-mobile.sh
#
# Why npm i was failing: the old package.json mixed SDK 54-era versions
# (expo-camera ~18, expo-image-picker ~18, expo-linking ~9, expo-status-bar ~3,
# @types/react ~19.1) with Expo 58 / React 19.3.1, and it was missing the
# packages expo-router 58 needs (gesture-handler, reanimated, expo-constants).
# That gives npm an ERESOLVE peer-dependency error and no node_modules.
# package.json has now been fixed to the same SDK 58 versions that work in
# FarmAssist mobile. This script does a clean install - do NOT use
# --legacy-peer-deps, it hides the mismatch and breaks Metro later.
set -e
cd ~/Desktop/DrishtiMetro/mobile

echo "== Node version (SDK 58 needs 22.13+) =="
node -v
npm -v

echo "== Clean install =="
rm -rf node_modules package-lock.json

# Install the exact SDK 58 versions for the Expo packages. This corrects
# expo-camera / expo-speech if their pinned version is off for SDK 58.
npx expo install

npm install

echo "== Typecheck =="
npm run typecheck

echo ""
echo "Mobile install is done. Start it with:"
echo "  cd ~/Desktop/DrishtiMetro/mobile && npx expo start"
