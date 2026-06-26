# Arena do Mestre

Jogo web de futebol no estilo manager, focado em clubes brasileiros. O jogador atua como tecnico/manager: monta elenco, define a escalacao, ajusta a tatica, compra e vende atletas, acompanha financas e assiste a simulacao das partidas em tempo real.

O projeto foi feito para rodar 100% no navegador, sem backend, com persistencia local e compatibilidade de deploy estatico no Netlify.

## Stack

- React
- Vite
- TypeScript
- Tailwind CSS
- Zustand com persistencia local
- DnD Kit para escalacao por arrastar e soltar
- Web Audio API para efeitos sonoros locais

## Funcionalidades

- Tela inicial com splash e home visual
- Nova carreira com escolha de tecnico e clube brasileiro
- Dashboard com resumo do clube, proximo jogo, top artilheiros e conquistas
- Elenco completo com filtros
- Tela individual de jogador
- Tatica com formacoes, mentalidade, estilo e campo tatico drag-and-drop
- Simulacao de partidas em tempo real com cronologia de eventos
- Calendario e classificacao
- Transferencias com mercado, compras, vendas e propostas
- Financas com caixa, folha e historico
- Noticias dinamicas
- Galeria interna com placeholders premium
- Configuracoes com som, volume, autosave, exportar/importar e reset
- Save local completo via `localStorage`

## Rodando localmente

```bash
npm install
npm run dev
```

Abra o endereco mostrado pelo Vite.

## Build de producao

```bash
npm run build
npm run preview
```

Checagem completa:

```bash
npm run check
```

## Deploy no Netlify

O projeto ja inclui `netlify.toml` com publish em `dist` e redirect SPA.

### Opção 1: via interface do Netlify

1. Crie um novo site no Netlify.
2. Conecte este repositorio ou envie a pasta do projeto.
3. Configure:
   - Build command: `npm run build`
   - Publish directory: `dist`
4. Publique.

### Opção 2: deploy manual

```bash
npm run build
```

Depois envie a pasta `dist/` para o Netlify.

## Persistencia e saves

O jogo salva automaticamente o progresso localmente no navegador.

Itens persistidos:

- clube escolhido
- nome do tecnico
- elenco
- escalacao
- tatica
- calendario
- resultados
- noticias
- transferencias
- financas
- configuracoes de audio
- progresso geral da carreira

Tambem ha:

- botao de salvar manual
- exportacao para JSON
- importacao de JSON
- reset completo da carreira

## Arquitetura curta

- `src/store/gameStore.ts`: estado global, persistencia, regras de carreira, mercado e rodadas
- `src/utils/`: geradores, simulacao, calendario, audio e formatacao
- `src/data/`: clubes, nomes, formacoes e galeria base
- `src/components/`: shell, UI reutilizavel, cards do jogo e campo tatico
- `src/pages/`: telas principais

## Como trocar assets

O projeto aceita imagens locais, mas tem fallback elegante se nao houver arquivos reais.
Os escudos dos clubes brasileiros principais ja foram embutidos localmente em `public/images/clubs/`.

Pastas suportadas:

- `public/images/clubs/`
- `public/images/players/`
- `public/images/stadiums/`
- `public/images/gallery/`

Padroes esperados:

- Escudos: `public/images/clubs/<club-id>.png`
- Estadio: `public/images/stadiums/<club-id>.jpg`
- Arte de galeria: `public/images/gallery/<club-id>-art.jpg`
- Jogadores: `public/images/players/<slug-do-nome>.png`

Exemplos:

- `public/images/clubs/flamengo.png`
- `public/images/stadiums/palmeiras.jpg`
- `public/images/gallery/gremio-art.jpg`
- `public/images/players/pedro-silva.png`

Se o arquivo nao existir, a UI renderiza automaticamente um placeholder estilizado.

## Como expandir clubes e jogadores

### Adicionar clube

Edite [`src/data/clubs.ts`](/home/abel/Downloads/manager/src/data/clubs.ts) e inclua um novo objeto no array `CLUBS`.

Campos principais:

- `id`
- `name`
- `shortName`
- `colors`
- `budget`
- `reputation`
- `stadium`
- `supporters`
- `objectives`
- `expectation`
- `defaultStyle`
- `strengthBias`

O resto do sistema aproveita isso para:

- gerar elenco inicial
- montar calendario
- criar perfil de adversario
- alimentar galeria

### Ajustar geracao de elenco

Edite [`src/utils/generators.ts`](/home/abel/Downloads/manager/src/utils/generators.ts).

Pontos chave:

- `POSITION_POOL`: quantidade por posicao
- `POSITION_BASE`: perfil tecnico por posicao
- `createClubSquad()`: regra de criacao do elenco
- `createTransferMarket()`: mercado de transferencias

## Sons

Os efeitos sonoros atuais sao gerados localmente via Web Audio API, sem depender de arquivos externos ou servicos pagos.

Se quiser migrar para arquivos reais no futuro:

1. coloque seus audios em `public/audio/`
2. troque a implementacao de [`src/utils/audio.ts`](/home/abel/Downloads/manager/src/utils/audio.ts) para usar `new Audio()` ou sprites

## Observacoes

- O audio do navegador so comeca depois da primeira interacao do usuario.
- O roteamento usa `BrowserRouter`, por isso o redirect SPA no Netlify e obrigatorio.
- O jogo foi desenhado para funcionar bem em celular, tablet e desktop.
