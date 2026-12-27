#!/bin/sh
# ينسخ ملف الشواهد إلى الرابط الجديد (malaf-shawahid.pages.dev) — الرابط القديم github.io يتحدث بالدفع العادي
D="${TEMP:-/tmp}/shw-deploy"; rm -rf "$D"; mkdir -p "$D"
cp -r index.html sw.js version.json manifest.webmanifest icon192.png icon512.png fonts pdfjs ws .nojekyll "$D"/
WRANGLER_HIDE_BANNER=true npx wrangler pages deploy "$D" --project-name malaf-shawahid --branch main --commit-dirty=true
