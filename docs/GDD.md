# KamaClub Casalzaum — Game Design Document (GDD) & Arquitetura

> Documento vivo em Markdown (compatível com Obsidian e agentes de IA) mapeando todos os jogos, regras e componentes reais do projeto.

## 1. Visão Geral
- **Nome:** KamaClub Casalzaum (Hub de Jogos de Casal, Roda & Desafios)
- **Stack:** React 19 (`^19.3.1`), TypeScript, Vite 8 (`^8.3.8`), Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, `canvas-confetti`.
- **Modos de Jogo (`GameMode` em `src/types/index.ts`):**
  - `amigos`: Modo leve e descontraído para grupo de amigos.
  - `esquenta`: Modo intermediário para casais/grupos.
  - `kama`: Modo intenso (+18).

## 2. Jogos & Funcionalidades Mapeadas (`src/`)
- `src/App.tsx`: Orquestrador principal, persistência em `localStorage` (chaves `kama_*`), pontuação (`score`), cartas coringa (`coringas`), modo VIP (`isVip`), PIN de privacidade e instalação PWA (`beforeinstallprompt`).
- `src/components/GameView.tsx`: Jogo **Verdade ou Desafio** + seletor de subjogos (`verdade_desafio`, `garrafa`, `eu_nunca`, `dados_clima`, `mais_provavel`, `prefere`), progressão automática de níveis (`1`, `2`, `3`) conforme a rodada, cronômetro e adaptação de nomes/pronomes (`injectNames` / `getPronouns`).
- `src/components/GarrafaView.tsx`: **Jogo da Garrafa** com roda física reorganizável (`wheelParticipants`), animação de giro (`bottleAngle`) e sorteio de autor + alvo + desafio.
- `src/components/EuNuncaView.tsx`: **Eu Nunca** com baralho embaralhado filtrado pelo `gameMode` atual.
- `src/components/DadosClimaView.tsx`: **Dados do Clima** (combinação aleatória de 3 dados: Ação × Ritmo × Local), adaptado para `amigos` vs modos íntimos.
- `src/components/MaisProvavelView.tsx`: **Quem é Mais Provável?** com baralho embaralhado por `gameMode`, votação rápida nos participantes da roda e ranking da sessão.
- `src/components/PrefereView.tsx`: **O Que Você Prefere?** com dilemas A vs B por `gameMode`, contagem de votos em tempo real e destaque da minoria.
- `src/components/RodaSetup.tsx`: Configuração da roda, cadastro de participantes (`gender`, `orientation`, `role`, `interactsWithAll`), escolha de `gameMode` e filtro `hideLgbt`.
- `src/components/PositionsView.tsx`: Guia ilustrado de posições com categorias, sliders de preferência, filtros e itens VIP.
- `src/components/LugaresIdeiasView.tsx` + `src/components/FetichesView.tsx`: Checklist de lugares, cartões de ideias criativas (com criação customizada) e **Checklist & Match de Fetiches** (`Par 1` × `Par 2` com persistência em `localStorage` `kama_fetishes_p1` / `kama_fetishes_p2`).
- Modais: `ClubeVipModal.tsx`, `PinModal.tsx`, `ConquistasModal.tsx`, `CriarPersonalizadoModal.tsx`.
- Navegação & Shell: `Header.tsx`, `BottomNav.tsx` (`jogar`, `posicoes`, `roda`, `lugares`, `clube`).
- Dados, Tipos & Áudio: `src/data/mockData.ts`, `src/types/index.ts`, `src/utils/audio.ts` (`audioPlayer`), `public/assets/`, `public/audio/sexy-lounge.mp3`.

## 3. Regras de Ouro para Desenvolvimento com IA
1. **Contratos de Tipos Primeiro:** Novos jogos ou cartas devem estender `src/types/index.ts` (`GameMode`, `Participant`, `Challenge`, `Position`) antes de alterar componentes.
2. **Concordância & Filtros:** Todo desafio dinâmico envolvendo participantes deve respeitar `injectNames`, orientação (`interactsWithAll`) e o filtro `hideLgbt`.
3. **Mobile-First:** O layout é focado em tela vertical de celular (`max-w-md` em `BottomNav.tsx`) e funciona offline/PWA.
4. **Verificação Obrigatória:** Após editar qualquer arquivo em `src/`, rodar `npm run build` para validar TypeScript e bundle Vite antes de finalizar.
