#!/bin/sh
# Publica só o que é do site: textos, imagens e código.
# Uso: ./deploy.sh "mensagem do commit"
set -e
msg="${1:-update}"
git add src public api middleware.js index.html vercel.json package.json package-lock.json vite.config.js eslint.config.js scripts
echo "Vai subir:"
git diff --cached --stat
printf "Confirmar? [s/N] "
read ok
[ "$ok" = "s" ] || { echo "Cancelado."; git reset -q; exit 1; }
git commit -m "$msg"
git push
