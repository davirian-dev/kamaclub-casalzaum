# Workflow de Desenvolvimento com IA — KamaClub Casalzaum

Metodologia estruturada (Contexto -> Planejamento -> Execução Atômica -> Build):

1. **Consultar Contexto:** Antes de criar ou alterar um subjogo (`GameView`, `GarrafaView`, `EuNuncaView`, `DadosClimaView`) ou novas cartas, leia `docs/GDD.md` e `src/types/index.ts`.
2. **Prompts Atômicos:** Peça mudanças específicas por módulo (ex.: *"Leia `src/components/DadosClimaView.tsx` e adicione o modo de 60 segundos mantendo os tipos de `src/types/index.ts`"*).
3. **Preservar Persistência:** Mantenha compatibilidade com as chaves `kama_*` salvas no `localStorage` dos usuários.
4. **Validação:** Sempre execute `npm run build` após alterações.
