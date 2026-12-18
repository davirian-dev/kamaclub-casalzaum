# KamaClub — Mini Design System

Identidade: **vinho profundo + dourado champanhe + carta marfim**.
Cara de clube elegante e discreto; nada explícito na vitrine.

## Cores (3 + apoio)
| Papel | Token | Hex |
|---|---|---|
| Fundo | `--kama-bg` | `#1D050B` (apoio `#3A0C18`, `#6D1629`) |
| Destaque / CTA | `--kama-gold` | `#E9C987` (apoio `#B98A3E`) |
| Carta / superfície clara | `--kama-ivory` | `#FBF4E4` (tinta `#38101C`) |
| Texto sobre fundo | `--kama-txt` | `#FDF1EC` (muted `#E6C2B8`) |
| Acento rosé (idade/alerta) | `--kama-rose` | `#C0455C` (apoio `#E8A7B4`) |

Tokens vivem em `src/index.css` (`:root` + `@theme` do Tailwind) e nas
variáveis da landing (`index.html`). Código novo usa token; hex solto
existente migra aos poucos, sem refatoração em massa.

## Fontes
- Título: **Fraunces** (serifada, itálico para destaque)
- Corpo/UI: **Manrope** (500–800)

## Regras
- Mobile-first: provar em 412×730 e 360×640, sem scroll horizontal,
  botão principal perto do polegar, alvos ≥48px.
- Liquid Glass com parcimônia; carta marfim é o hero.
- Animações ≤400ms, spring suave; respeitar `prefers-reduced-motion`
  e o modo lite automático em aparelho fraco (sem seletor de qualidade).
- Ícones SVG (Lucide) — **zero emoji na interface** (♥★✓ tipográficos ok).

## Regras negativas (matar a "cara de IA")
- Sem gradiente neon roxo/azul, sem sombra pesada genérica.
- Sem copy clichê ("revolucione", "jornada incrível"); texto real, curto.
- Sem Lorem Ipsum: copy real entra antes do layout.
- Sem imagem explícita em landing, og:image ou compartilhamento.
- Cada nicho do ecossistema tem identidade própria — não copiar esta
  paleta para Club (verde/dourado), VIP ou App Casalzão.
