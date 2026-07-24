# Controlador de Faturas

Controle de custos e receitas pessoais por competência (mês/ano), com parcelamento, lançamentos fixos mensais, resumo anual, exportação CSV e impressão em PDF. Interface minimalista com tema claro/escuro.

## Funcionalidades

- Lançamentos de **Custo** ou **Receita** com data, competência (mês/ano), descrição, valor, responsável e tipo.
- **Parcelamento** (2–120×): gera uma ocorrência por mês, com valor por parcela ou total dividido (centavos ajustados na última parcela).
- **Fixo mensal** (recorrência 2–60 meses): repete o lançamento com o mesmo valor.
- Edição e exclusão com escopo para séries: *somente esta*, *esta e futuras* ou *todas as ocorrências*.
- Trilho de meses com leitura visual do saldo de cada mês; resumo anual com gráfico e custos por tipo.
- **CSV** do ano selecionado (separador `;`, decimais com vírgula, BOM UTF-8 — abre direto no Excel BR).
- **PDF** via impressão nativa do navegador (botão da impressora → destino "Salvar como PDF"), com layout de impressão dedicado.
- Tipos personalizáveis em Ajustes.

## Rodando localmente

Requisitos: Node.js 18+.

```bash
npm install
npm run dev      # desenvolvimento (http://localhost:5173)
npm run build    # gera a versão de produção em dist/
npm run preview  # serve o build localmente
```

## Persistência e privacidade

Os dados ficam **apenas no navegador do usuário**, em `localStorage` (chave `controlador-faturas:v1`). Nada é enviado a servidor.

Em **Ajustes → Backup e restauração** é possível baixar um backup completo em `.json` (preserva IDs, parcelas, grupos e tipos) e restaurá-lo depois, mesclando com os dados atuais ou substituindo tudo. Recomendado antes de limpar dados de navegação, trocar de navegador ou de máquina — limpar os dados do site apaga os lançamentos. O CSV é voltado a planilhas e não serve para restauração.

## Deploy

### GitHub Pages (automático)

O repositório inclui o workflow `.github/workflows/deploy.yml`, que builda com Vite e publica a pasta `dist/` a cada push na `main`, ajustando o `base` automaticamente (repositório de projeto → `/nome-do-repo/`; repositório `usuario.github.io` → `/`).

1. No GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Faça push na `main` (ou rode manualmente em *Actions → Deploy no GitHub Pages → Run workflow*).
3. A URL final aparece no resumo do workflow.

Importante: o Pages serve **arquivos estáticos** — publicar o código-fonte não funciona (o navegador não executa `.jsx`, e o `index.html` de desenvolvimento aponta para `/src/main.jsx`; o resultado é o erro de MIME `text/html`). Sempre publique o build.

### Vercel / Netlify / Cloudflare Pages

Basta importar o repositório — detectam Vite automaticamente (build `npm run build`, saída `dist/`).

## Stack

React 18 + Vite + Recharts. Estilos inline (sem Tailwind/CSS externo). Fontes: Instrument Sans e IBM Plex Mono (Google Fonts).
