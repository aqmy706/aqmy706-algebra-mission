#!/bin/bash
# =============================================================
#  Skrip Deploy untuk Laravel Forge — Algebra Mission (Vite SPA)
#  Tampal kandungan fail ini ke dalam "Deploy Script" pada site
#  di Forge. Ia akan tarik kod terkini, install & build.
# =============================================================

cd $FORGE_SITE_PATH

# Tarik kod terkini dari branch yang dikonfigurasi di Forge.
git pull origin $FORGE_SITE_BRANCH

# Muatkan Node (Forge pasang Node melalui NVM untuk pengguna forge).
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Install dependency & bina fail statik ke folder /dist.
npm ci
npm run build

echo "✅ Deploy selesai — fail statik berada di $FORGE_SITE_PATH/dist"
