# Segurança

## O que este script faz na página

O Better xCloud Play é um userscript não oficial. Para funcionar, ele roda no contexto da página do Xbox Cloud Gaming e intercepta partes de `fetch`, WebRTC e Gamepad API, além de ler e gravar preferências no `localStorage` do domínio. Isso é inerente ao Better xCloud original e a esta adaptação.

A camada adicionada por este fork:

- não adiciona telemetria própria;
- não envia dados para um servidor do mantenedor;
- não lê cookies nem pede senha;
- evita baixar recursos do GitHub dentro de `play.xbox.com`;
- expõe `__BX_PLAY_DIAGNOSTICS()` apenas no console local, com estado do botão, vídeo, controle virtual, contagem WebRTC e host/caminho de endpoints de stream, sem query, cabeçalhos ou tokens.

Mesmo assim, qualquer userscript exige confiança. Leia `better-xcloud-play.user.js`, instale somente deste repositório e desative o Better xCloud original enquanto usar este fork para evitar conflito.

## Reportar uma vulnerabilidade ou comportamento suspeito

Abra uma issue neste repositório sem incluir senha, token, cookie, e-mail da conta, link de login ou captura com dados pessoais. Descreva navegador, versão do script, passos para reproduzir e, se útil, o resultado de `__BX_PLAY_DIAGNOSTICS()`.

Não reporte bugs deste fork no repositório original do Better xCloud.
