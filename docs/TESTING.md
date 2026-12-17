# Roteiro de teste real em play.xbox.com

Os testes automatizados validam a camada de adaptação em DOM simulado. Antes de anunciar uma versão como funcionando, faça este roteiro logado no Chrome com Tampermonkey.

## Preparação

- [ ] Better xCloud original desativado.
- [ ] Somente `better-xcloud-play.user.js` ativado.
- [ ] Versão conferida no Tampermonkey.
- [ ] Console aberto em F12 para observar erros.

## Interface e login

- [ ] `https://play.xbox.com/` carrega sem tela branca.
- [ ] Login por `/auth/msa` conclui normalmente e retorna ao catálogo.
- [ ] Nuvem verde aparece no canto direito e abre/fecha a gaveta.
- [ ] Alt+K abre Atalhos e Mira; Esc fecha a gaveta.
- [ ] Alt+B abre servidor/região/resolução; fechar funciona.
- [ ] Trocar entre Início, Biblioteca e página de produto não duplica a nuvem.
- [ ] Trailer na home não mostra o botão central de mouse/teclado.

## Stream e controle

- [ ] Escolher região/resolução antes do jogo e iniciar um jogo.
- [ ] “Controle não detectado” some ou o jogo aceita o controle virtual.
- [ ] Botão central aparece durante o stream quando o mouse está liberado.
- [ ] Alt+G/F8 captura o mouse; câmera responde sem atraso perceptível além do cloud.
- [ ] WASD, cliques RT/LT, A/B/X/Y, LB/RB, Menu/View e D-Pad respondem.
- [ ] Segurar Espaço+E e soltar só Espaço mantém A pressionado.
- [ ] Ctrl+X sai; clicar no botão central volta ao jogo.
- [ ] Em tela cheia, Esc funciona como B sem sair do jogo quando o navegador permite travar a tecla.
- [ ] Alt+F e Alt+P funcionam no vídeo do stream.
- [ ] Ping aparece se ativado; qualidade automática só muda a resolução da próxima sessão.

## Controle físico

- [ ] Desligar emulação em Alt+B, recarregar e confirmar que o controle físico vira jogador 1.
- [ ] Religar emulação, recarregar e confirmar que mouse/teclado voltam.

## Diagnóstico para issue

No console:

```js
__BX_PLAY_DIAGNOSTICS()
```

Confira se `settingsButtonPresent`, `video.streamLike`, `virtualController.enabledInSettings` e `rtcPeerConnectionsCreated` fazem sentido para a tela atual. Não compartilhe tokens, cookies, e-mail ou links de login.
