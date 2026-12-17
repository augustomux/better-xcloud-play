# Contribuindo

Obrigado por ajudar a manter esta adaptação temporária funcionando.

## Antes de abrir uma issue

1. Desative o Better xCloud original e qualquer outro script de Xbox Cloud Gaming.
2. Recarregue `play.xbox.com` e confirme a versão instalada no Tampermonkey.
3. Rode `__BX_PLAY_DIAGNOSTICS()` no console (F12) e cole o resultado na issue.
4. Informe navegador, sistema, jogo, região do servidor escolhida e passos para reproduzir.
5. Nunca envie senha, token, cookie, e-mail da conta ou link de login.

Bugs deste fork devem ser reportados aqui, não no repositório original de redphx.

## Mudanças de código

- Mantenha o núcleo original o mais intacto possível; prefira ajustes na camada de adaptação.
- Não adicione telemetria, download remoto de código ou coleta de dados da conta.
- Rode antes de enviar:

```bash
node --check better-xcloud-play.user.js
node tests/smoke.test.js
```

- Se a mudança afeta login, stream, controle ou configurações, descreva o teste real feito em `play.xbox.com` seguindo `docs/TESTING.md`.
