# Changelog

## 6.7.13.28 — 2026-12-17

### Mudado

- Interface mais intuitiva (pedido do Augusto), sem mudar nenhuma entrada do jogo — nuvem que se esconde na direita, trava de rolagem, roda = RB/LB e mapeamentos ficam exatamente como estavam. Guia de primeira abertura na aba Jogar explicando a nuvem escondida, Alt+B/Alt+K, Alt+G e a roda do mouse (fecha no "Entendi" e dá para rever na aba Mais); cada aba (Jogar/Atalhos/Mira/Vídeo/Mais) ganhou descrição do que faz e tooltip; tooltips e `aria-label` nos controles só de ícone/tecla; busca de atalhos mostra estado vazio explicado; cabeçalho mostra perfil do jogo, mira e mapeamento atual da roda; alvos de clique maiores (abas, fechar, teclas, botões e toggles com ~40–46px), foco visível e contraste melhor nas notas.

## 6.7.13.27 — 2026-12-17

### Mudado

- A nuvem voltou a se esconder (Augusto: "antes a nuvem se escondia, agora não sai da tela"): o botão só com o ícone ☁ fica escondido na borda direita, com só uma pontinha aparecendo, e surge inteiro quando o mouse passa na borda direita ou sobre ele; ao tirar o mouse, esconde de novo após ~600 ms (sem mouse por perto, após ~3,5 s). Funciona no stream e em tela cheia; escondida, só a pontinha recebe clique e não atrapalha o jogo. Alt+B continua abrindo o painel mesmo com a nuvem escondida ou o mouse capturado, e com o painel aberto ela não some.

## 6.7.13.26 — 2026-12-17

### Mudado

- Botão flutuante só com a nuvem (decisão do Augusto): sai o texto "Configurações", fica só o ícone ☁ redondo e visível no canto superior direito — discreto durante o jogo, nunca escondido, clicável também em tela cheia. O nome fica no tooltip "Configurações (Alt+B)" e no `aria-label`; Alt+B continua abrindo o painel de qualquer jeito.

## 6.7.13.25 — 2026-12-17

### Corrigido

- Botão Configurações "não aparecia nada": o botão do núcleo fica escondido atrás da gaveta Nuvem X e o diálogo de configurações dele nasce fora do elemento em tela cheia (o navegador só mostra descendentes do elemento em fullscreen), então abrir em tela cheia não mostrava nada. Agora a UI inteira (gaveta Nuvem X e diálogos do núcleo) é movida para dentro do elemento em tela cheia e devolvida ao sair; o diálogo do núcleo fica fixo, centralizado e acima do stream.
- Interface mais eficaz: botão flutuante visível e rotulado "Configurações" (não some mais durante o jogo, só fica discreto), entrada única — botão, Alt+B e o atalho da aba Jogar abrem a gaveta na nova aba **Vídeo** (resolução, travar queda de resolução, região atual e botão para as configurações completas do Better xCloud, com aviso se o diálogo completo não abrir). Cabeçalho mostra perfil, mira e mapeamento da roda. Menu morto removido; nenhum botão visível sem função.

## 6.7.13.24 — 2026-12-17

### Corrigido

- Trava de rolagem da página durante o jogo (ideia do Augusto): a roda "fixava" na barra de rolagem e a página rolava atrás do jogo, fazendo o site mostrar o chevron ">" gigante. Com o jogo aberto (stream, tela cheia ou mouse capturado), a rolagem da página fica inutilizável — `overflow: hidden` e `overscroll-behavior: none` em html/body, barra de rolagem escondida, e roda/toque/teclas de rolagem com `preventDefault` fora dos painéis. A roda continua virando RB/LB no controle virtual e os painéis mantêm a rolagem interna. Ao sair do jogo, os estilos originais são restaurados e menus/galeria voltam a rolar normalmente.

## 6.7.13.23 — 2026-12-17

### Corrigido

- Ícone ">" literal gigante no Vigor ao rolar (a correção da 6.7.13.22 não pegou o elemento): botão "próximo" dos selects de configuração (único ">" de texto do núcleo) com tamanho/fonte fixos em px; chevrons/setas do site ocultos durante o jogo, ao rolar e em tela cheia com seletores mais amplos; varredura JS durante o stream que oculta qualquer elemento fora dos painéis cujo texto seja só um chevron renderizando gigante; tela cheia/mouse capturado contam como "jogando" mesmo se a detecção de vídeo falhar.

## 6.7.13.22 — 2026-12-17

### Corrigido

- Roda do mouse (scroll) volta a funcionar como botão do controle virtual em `play.xbox.com`: ScrollUp/Down/Left/Right conforme a direção, igual ao handler emulado do Better xCloud original. Padrão: roda para cima = RB, para baixo = LB, laterais = D-Pad ←/→. Remapeável na aba Atalhos do painel Nuvem X girando a roda com um botão em captura; configurações salvas antes desta versão ganham o padrão automaticamente.
- Ícone ">" gigante ao rolar em tela cheia: chevron/setas de rolagem do próprio site (Expandir, ScrollArrows, alça GripHandle do menu do stream) somem durante o jogo e SVGs do HUD ficam limitados a 48px; com a roda capturada a página também não rola mais.

## 6.7.13.21 — 2026-12-16

Primeira publicação pública da adaptação para `play.xbox.com`, baseada no Better xCloud 6.7.13 de redphx.

### Adicionado

- Compatibilidade com `play.xbox.com/*`, mantendo o site antigo e excluindo a rota de login `/auth/*`.
- Interface Nuvem X com gaveta única: Jogar, Atalhos, Mira e Mais.
- Controle virtual de mouse e teclado, perfis por jogo, presets, teste ao vivo e até quatro teclas por botão.
- Alt+B para configurações, Alt+K para atalhos, Alt+G/F8 para capturar o mouse, Alt+F para tela cheia e Alt+P para print.
- Diagnóstico local `__BX_PLAY_DIAGNOSTICS()` sem tokens, cookies ou query strings.
- Testes automatizados da camada de adaptação em `tests/smoke.test.js`.

### Corrigido na lapidação para publicação

- Preset inicial não sobrescreve preferências já salvas e só roda no domínio novo.
- Chamadas ao GitHub são evitadas dentro de `play.xbox.com`, onde a CSP do site as bloqueia.
- Duas teclas ligadas ao mesmo botão não se anulam ao soltar uma delas.
- Busca de atalhos aceita digitação normal; Esc cancela a captura de tecla.
- Mira nativa é direta; curva, zona morta e suavização funcionam no modo personalizado.
- Qualidade automática grava a preferência real de resolução para a próxima sessão.
- Trailers não são tratados como stream para botão central, nuvem ou marcação do contêiner de vídeo.
- Rota de produto reconhecida como `/products/<slug>/<id>`.
- Desligar a emulação nas configurações devolve o controle físico à posição de jogador 1 após recarregar.
- Removida a varredura que escondia botões pequenos da borda esquerda do site.

### Limites conhecidos

- Recursos que dependiam de baixar tradução ou listas do GitHub podem ficar indisponíveis em `play.xbox.com`.
- O funcionamento completo depende de teste logado por conta, região e jogo; mudanças internas da Microsoft podem quebrar a adaptação.
- Quando o Better xCloud original suportar oficialmente a interface nova, ele deve ser preferido.
