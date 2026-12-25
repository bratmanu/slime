#!/bin/bash
# Собирает «Слайм.app» и архив рядом: bash mac/build.sh
set -e
cd "$(dirname "$0")/.."; python3 build.py
A="mac/build/Слайм.app"; rm -rf "$A"; mkdir -p "$A/Contents/MacOS" "$A/Contents/Resources/game/icons"
T=mac/build/slime.iconset; rm -rf $T; mkdir -p $T
for s in 16 32 128 256 512; do sips -z $s $s icons/icon-512.png --out $T/icon_${s}x$s.png >/dev/null; [ $s = 512 ] || sips -z $((s*2)) $((s*2)) icons/icon-512.png --out $T/icon_${s}x$s@2x.png >/dev/null; done
iconutil -c icns $T -o "$A/Contents/Resources/slime.icns"; rm -rf $T
cp index.html "$A/Contents/Resources/game/"; cp icons/*.png "$A/Contents/Resources/game/icons/"
cat > "$A/Contents/Info.plist" <<'P'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleName</key><string>Слайм</string><key>CFBundleDisplayName</key><string>Слайм</string><key>CFBundleIdentifier</key><string>io.github.bratmanu.slime</string>
<key>CFBundleExecutable</key><string>slime</string><key>CFBundleIconFile</key><string>slime</string><key>CFBundlePackageType</key><string>APPL</string>
<key>CFBundleShortVersionString</key><string>1.0</string><key>CFBundleVersion</key><string>1</string><key>LSMinimumSystemVersion</key><string>12.0</string><key>NSHighResolutionCapable</key><true/>
</dict></plist>
P
swiftc -O -target arm64-apple-macos12.0 mac/main.swift -o mac/build/slime-arm64
swiftc -O -target x86_64-apple-macos12.0 mac/main.swift -o mac/build/slime-x86 2>/dev/null && lipo -create mac/build/slime-arm64 mac/build/slime-x86 -output "$A/Contents/MacOS/slime" || cp mac/build/slime-arm64 "$A/Contents/MacOS/slime"
rm -f mac/build/slime-arm64 mac/build/slime-x86; codesign --force --deep -s - "$A"
echo "Готово: $A"
