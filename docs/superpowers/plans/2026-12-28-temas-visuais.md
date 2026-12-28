# Seis temas visuais: plano de construção

**Objetivo:** seis temas completos e um seletor, sobre as mesmas regras de jogo.
**Desenho:** `docs/superpowers/specs/2026-12-28-temas-visuais-design.md`
**Execução:** nesta sessão, sem commits até haver pedido.

## Interfaces

- `window.Themes` (`assets/js/themes.js`, carregado no `<head>`)
  - `Themes.list`: `{ id, name, fonts, piece: { X, O }, thumb, wobble?, chip? }[]`
  - `Themes.current`: tema ativo
  - `Themes.set(id)`: aplica `data-theme` em `<html>`, guarda e avisa
  - `Themes.onChange(fn)`
  - `Themes.mark(simbolo)`: HTML da peça no tema ativo
- `<html data-theme="toy|tile|poster|notebook|stars|console" data-turn="X|O|D">`
- Casas: `.cell`, `.filled`, `.winner`, `.loser`, `aria-disabled` (em vez de `disabled`, para não perder o foco do teclado)
- Peças: `.mark.mark-x`, `.mark.mark-o`, com `.still` quando não devem animar

## Tarefas

- [x] 1. Base: `themes.js`, `styles.css` só com estrutura e variáveis, `index.html`, `game.js`
- [x] 2. Resultado por baixo do tabuleiro, frase do turno sem corte, disposição em duas colunas
- [x] 3. Tema `toy` (Brinquedo)
- [x] 4. Temas `tile`, `poster`, `notebook`, `stars`, `console`
- [x] 5. Verificação no navegador
- [x] 6. README

## Casos a testar com atenção

- Trocar de tema com a ronda terminada: a linha e as peças vencedoras mantêm-se.
- Trocar de tema enquanto o CPU pensa: a jogada do CPU acontece na mesma.
- `localStorage` bloqueado ou com um valor desconhecido: abre no tema inicial.
- Sair para o menu logo após ganhar: o resultado não aparece por cima do menu.
- Jogar só com o teclado depois de o CPU responder: o foco continua no tabuleiro.
