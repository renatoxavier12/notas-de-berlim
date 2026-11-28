# Notas de Berlim

Site pessoal em notasdeberlim.com. React + Vite, hospedado na Vercel, textos em markdown.

## Rodar localmente

```sh
npm install
npm run dev      # http://localhost:5173
```

## Publicar um texto

1. Criar `src/edicoes/<slug>.md` com o frontmatter (ver CLAUDE.md).
2. Pôr a capa em `public/` (JPG, no máximo uns 1600 px no lado maior; o iPhone exporta 4000+).
3. `./deploy.sh "Publica <título>"` mostra o que vai subir e pede confirmação.

O RSS (`public/rss.xml`) é gerado sozinho no build a partir de `src/edicoes/`. Não editar à mão.

## Fotos e vídeos

- Exportar do iPhone como JPG (não HEIC) e vídeo como MP4 (não MOV/HEVC, que não toca no Chrome).
- Fotos de celular carregam GPS nos metadados. Antes de publicar, apagar: no Mac, ao exportar no Fotos, desmarcar "Informações de localização".
- Rascunhos (.pages, .docx) ficam na pasta `rascunhos/`, que não vai para o GitHub.

## Variáveis de ambiente (Vercel)

| Variável | Para quê |
|---|---|
| `ADMIN_SECRET` | Senha do painel `/painel-x7k2` (comentários, inscritos, envio de e-mail) |
| `ADMIN_PASSWORD` | Senha do editor em `/admin` |
| `GITHUB_TOKEN` | Sitemap, publicação pelo admin, e-mails |
| `GITHUB_WEBHOOK_SECRET` | Só o webhook do GitHub |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` | Login do CMS |
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Comentários |
| `BREVO_API_KEY`, `BREVO_LIST_ID`, `EMAIL_FROM_NAME`, `EMAIL_FROM_EMAIL`, `EMAIL_REPLY_TO`, `EMAIL_TEST_TO`, `EMAIL_TEST_TO_NAME` | Newsletter |
| `DEEPL_API_KEY`, `OPENAI_API_KEY` | Tradução |
