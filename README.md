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

Os dados ficam **apenas no navegador do usuário**, em `localStorage` (chave `controlador-faturas:v1`). Nada é enviado a servidor. Limpar os dados do site no navegador apaga os lançamentos — use *Ajustes → Exportar CSV* como backup.

## Deploy

Qualquer hospedagem estática serve (Vercel, Netlify, Cloudflare Pages). Para **GitHub Pages**, ajuste o `base` no `vite.config.js` para `"/NOME_DO_REPO/"` antes do build.

## Stack

React 18 + Vite + Recharts. Estilos inline (sem Tailwind/CSS externo). Fontes: Instrument Sans e IBM Plex Mono (Google Fonts).
# controlador-de-faturas
