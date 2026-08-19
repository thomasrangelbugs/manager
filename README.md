# Arena do Mestre

Manager de futebol com clubes brasileiros, escalação tática, partidas, mercado, finanças, calendário, notícias e save local.

## Requisitos

- Node.js compatível com Vite 8
- npm

## Funcionalidades

- Criação de carreira
- Elenco e tática drag-and-drop
- Simulação de partidas
- Transferências e finanças
- Calendário/notícias
- Save, exportação e importação

## Tecnologias

- React 19
- TypeScript
- Vite 8
- Zustand
- React Router 7
- DnD Kit
- Tailwind CSS
- Web Audio API

## Instalação

```bash
npm install
```

## Scripts disponíveis

- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run preview`
- `npm run check`

Execute somente os scripts listados acima; eles foram conferidos no `package.json`.

## Estrutura principal

- `src/components — interface`
- `src/screens — telas`
- `src/store — estado/save`
- `src/types — contratos`
- `public/ — imagens e áudio`
- `dist/ — saída de build`

## Como usar

- Execute `npm run dev`.
- Crie uma carreira, escolha técnico/clube e gerencie a temporada.
- Exporte o save antes de limpar dados locais.

## Dados e persistência

- A carreira usa armazenamento local e permite exportar/importar JSON.
- Importe apenas saves de origem confiável.

## Testes e validação

- `npm run check` executa lint e build.
- Não há script de teste unitário no `package.json`.

## Publicação

- O `netlify.toml` executa `npm run build`, publica `dist` e redireciona rotas SPA para `index.html`.

## Limitações

- Dados esportivos são internos ao jogo.
- Save local não é sincronizado entre dispositivos.

## Repositório

[thomasrangelbugs/arena-do-mestre](https://github.com/thomasrangelbugs/arena-do-mestre)

## Autor

**Thomas Rangel Bugs** — [github.com/thomasrangelbugs](https://github.com/thomasrangelbugs)
