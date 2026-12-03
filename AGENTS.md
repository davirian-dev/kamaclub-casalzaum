# Regras do Projeto — KamaClub Casalzaum

- **Documentação Base:** Antes de implementar novas mecânicas nos jogos (`Verdade ou Desafio`, `Garrafa`, `Eu Nunca`, `Dados do Clima`, `Posições`, `Lugares`), consulte `docs/GDD.md` e `docs/WORKFLOW-IA.md`.
- **Arquitetura Real:**
  - Entrada e estado persistente (`localStorage` `kama_*`): `src/App.tsx`
  - Contratos TypeScript: `src/types/index.ts`
  - Catálogo inicial: `src/data/mockData.ts`
  - Componentes dos jogos e UI: `src/components/`
  - Áudio: `src/utils/audio.ts`
- **Padrão de Qualidade:** Respeitar layout mobile-first e pronomes/filtros de participantes (`RodaSetup`, `injectNames`).
- **Verificação Obrigatória:** Rode `npm run build` (`vite build`) após alterações.

## Padrões de Qualidade & Engenharia (Antigravity Suite)
- **Rigor Técnico (Gravitas)**: Ler os componentes e seus chamadores antes de mutações; validar integridade com testes e checagem de sintaxe (
ode --check ou 
pm run build).
- **Design & UI Anti-Slop (Impeccable)**:
  - Usar /impeccable critique ou /impeccable polish antes de fechar alterações de interface.
  - Evitar gradientes genéricos roxo/violeta sem motivo, manter contraste WCAG AA (mínimo 4.5:1) e hierarquia tipográfica com saltos mínimos de 1.25x entre títulos.
  - Não aninhar cards dentro de cards desnecessariamente.
- **Arquitetura (Graphify)**: O projeto possui grafo AST indexado em graphify-out/. Para navegar por dependências ou refatorações de alto impacto, consulte o grafo ou execute graphify query.
