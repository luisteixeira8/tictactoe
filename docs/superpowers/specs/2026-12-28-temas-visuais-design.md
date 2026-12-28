# Seis temas visuais à escolha do jogador

Estado: por aprovar · 28 de dezembro de 2026

## Intenção

Dar ao jogo um aspeto novo e deixar cada jogador escolher o seu entre seis temas.
Um tema muda o ambiente todo (tabuleiro, peças, letras, fundo, animações) e não só as cores.

## O que foi pedido

- Um estilo visual novo.
- Os seis temas apresentados: Azulejo, Cartaz, Caderno, Constelação, Brinquedo e Consola.
- O jogador escolhe o tema.

Tudo o resto neste documento é proposta.

## Os temas

| Tema | Tabuleiro | X | O | Ao jogar | Na vitória |
|---|---|---|---|---|---|
| Azulejo | Painel de azulejos com cantos que se completam | Azulejo cobalto com quatro pétalas brancas | Azulejo amarelo com anel branco | O azulejo roda e encaixa | Os três azulejos acendem em sequência |
| Cartaz | Sem linhas, só pontos nas casas livres | Preto, enorme | Branco, enorme | O fundo muda de cor com o turno | As três peças fundem-se numa faixa |
| Caderno | Folha quadriculada, linhas à mão | Caneta azul | Lápis vermelho | O traço desenha-se | Risco à mão por cima das três |
| Constelação | Céu noturno, linhas a pontilhado | Estrela | Planeta com anel | A peça acende | As estrelas ligam-se numa constelação |
| Brinquedo | Tabuleiro branco em perspetiva | Peça grossa rosa | Peça grossa verde-azulada | A peça cai com ressalto | As três peças saltam |
| Consola | Ecrã verde de quatro tons dentro da consola | X em píxeis | O em píxeis | Surge por passos, sem suavizar | As casas piscam em negativo |

O Cartaz tem dois fundos: vermelho no turno do X e azul no turno do O.

## Escolher o tema

- **No menu:** uma secção "Theme" com seis miniaturas, cada uma com o nome e um pequeno tabuleiro. Ao tocar, o menu inteiro muda logo.
- **Durante o jogo:** o botão de sol/lua dá lugar a um botão de temas, que abre as mesmas miniaturas. Trocar a meio não apaga a ronda nem os pontos.
- **Memória:** o tema fica guardado no dispositivo (`localStorage`). Só se guarda o nome do tema. Se o armazenamento estiver bloqueado, o jogo funciona e volta ao tema inicial.
- **Tema inicial:** Brinquedo.

## Abordagens consideradas

1. **Só cores e estilos.** A mais rápida, mas as peças ficavam com a mesma forma. Azulejo, Caderno e Consola perdiam o carácter.
2. **Um motor com seis temas (proposta).** Regras, pontos, CPU e acessibilidade ficam iguais. Cada tema traz os seus estilos e os seus desenhos de X e O. Dá mais trabalho por tema, mas um erro corrige-se num só sítio.
3. **Seis versões separadas do jogo.** Liberdade total, mas cada correção teria de ser feita seis vezes, e trocar a meio perdia a ronda.

## Estrutura

- `assets/css/styles.css`: estrutura comum e disposição, sem aspeto próprio de um tema.
- `assets/css/themes/<tema>.css`: um ficheiro por tema, limitado por `[data-theme="<tema>"]`.
- `assets/js/themes.js`: lista de temas (nome, cor da barra do navegador, SVG do X e do O, estilo de som), troca e memória do tema.
- `assets/js/game.js`: continua com as regras. Passa a pedir a peça ao tema ativo em vez de a desenhar em CSS.

As peças são SVG. Na troca de tema, só se redesenham as casas ocupadas, sem repetir a animação de entrada.
A linha de vitória fica no SVG que já existe, e cada tema decide como a mostra.

## Problemas atuais a corrigir em todos os temas

- Frase do turno cortada no computador.
- Cartão do resultado por cima do tabuleiro.
- X mais pequeno do que o O.
- Espaço vazio à direita no computador e em baixo no telemóvel.
- "You wins" em vez de "You win".
- Duas etiquetas para leitores de ecrã em português no meio do inglês.

## Limites

- HTML, CSS e JavaScript simples, sem instalação nem compilação.
- Continua a abrir com duplo clique em `index.html` e no GitHub Pages.
- Contraste WCAG AA nos textos de todos os temas. X e O distinguem-se pela forma e não só pela cor.
- Teclado, leitores de ecrã e "reduzir movimento" funcionam nos seis temas.
- No Brinquedo, a inclinação reduz-se em ecrãs estreitos. Cada casa tem pelo menos 44 px de altura para o toque.
- Só se carregam as letras do tema ativo. Vêm do Google Fonts, como hoje, com alternativa do sistema.

## Fora do âmbito

- Regras, níveis e estratégia do CPU.
- Tradução: a interface fica em inglês.
- Modo claro/escuro: sai, porque cada tema tem a sua própria paleta.
- Temas criados pelo jogador.

## O que seria um falhanço

- Seis temas que pareçam o mesmo jogo pintado de outra cor.
- Um tema bonito em que custe perceber quem joga ou quem ganhou.

## Decisões deixadas a quem constrói

- Sons: os atuais em cinco temas; a Consola usa ondas quadradas, ao estilo 8 bits.
- Tempos exatos das animações e pormenores de cada desenho.
- O Brinquedo é feito primeiro, para validar a estrutura antes dos outros cinco.

## Verificação

- Vitória do X, vitória do O e empate em cada tema.
- Troca de tema a meio de uma ronda, com pontos e peças intactos.
- Larguras de 320, 375, 768 e 1280 px, sem cortes nem deslocamento lateral.
- Uma ronda completa só com teclado e outra com movimento reduzido.
- README atualizado: temas, estrutura e uso de `localStorage`.
