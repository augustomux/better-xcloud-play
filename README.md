<div align="center">
  <img src="assets/banner.svg" alt="Better xCloud Play — adaptação não oficial para play.xbox.com" width="860">
  <h1>Better xCloud Play</h1>
  <p><strong>Adaptação não oficial do Better xCloud para a interface atual do Xbox Cloud Gaming em <a href="https://play.xbox.com">play.xbox.com</a>.</strong></p>
  <p>Mouse e teclado como controle virtual, configurações de servidor/resolução e atalhos remapáveis no Tampermonkey.</p>
  <p><a href="README.en.md">English</a> · <a href="https://github.com/redphx/better-xcloud">Projeto original</a> · <a href="https://github.com/augustomux/better-xcloud-play/issues">Reportar problema</a></p>
</div>

> [!WARNING]
> Este **não é o Better xCloud original**, não é afiliado a redphx, Microsoft ou Xbox e não deve ser confundido com uma versão oficial. É uma adaptação comunitária e temporária, baseada no Better xCloud **6.7.13** de [redphx](https://github.com/redphx/better-xcloud), sob licença MIT. Quando o projeto original oferecer suporte completo a `play.xbox.com`, prefira o original e remova esta adaptação.

## Por que este fork existe?

O Better xCloud 6.7.13 foi feito para `xbox.com/play`. Na interface atual, `play.xbox.com`, o script original pode nem ser executado porque o domínio e as rotas mudaram. Esta versão mantém o núcleo 6.7.13 e adiciona uma camada de compatibilidade para:

- executar em `play.xbox.com/*`, sem interferir na rota de login `/auth/*`;
- mostrar a **Nuvem X**, uma gaveta única com Jogar, Atalhos, Mira e Mais;
- abrir as configurações originais com **Alt+B**, mesmo se o cabeçalho novo não aceitar o botão antigo;
- reconhecer o vídeo do stream para recursos como volume, print e tela cheia;
- anunciar um **controle virtual** para sair do estado “Controle não detectado”;
- usar **mouse + teclado como controle**, com perfis por jogo e até quatro teclas por botão;
- evitar chamadas ao GitHub dentro de `play.xbox.com`, onde a política de segurança do site as bloqueia;
- fornecer diagnóstico local sem tokens: `__BX_PLAY_DIAGNOSTICS()` no console.

## Instalação no Chrome com Tampermonkey

1. Instale a extensão **Tampermonkey** no Chrome ou em outro navegador compatível.
2. Se você usa o Better xCloud original, **desative-o** enquanto testar este fork. Rodar os dois juntos causa conflito.
3. Abra o arquivo de instalação:
   **[Instalar better-xcloud-play.user.js](https://raw.githubusercontent.com/augustomux/better-xcloud-play/main/better-xcloud-play.user.js)**
4. Confirme a instalação no Tampermonkey.
5. Acesse [play.xbox.com](https://play.xbox.com), entre na sua conta e recarregue a página.
6. Clique na nuvem verde no canto direito ou aperte **Alt+K**. Use **Alt+B** para servidor, região e resolução **antes de iniciar o jogo**.

Se o Tampermonkey não oferecer a instalação ao abrir o link, baixe o arquivo `.user.js`, abra o painel do Tampermonkey e use a opção de importar/adicionar um novo script.

## Alternativa: extensão específica para Chrome (sem Tampermonkey)

A pasta [`chrome-extension/`](chrome-extension/) traz o mesmo código como
extensão Manifest V3 do Chrome. Em `chrome://extensions`, ligue o **Modo do
desenvolvedor**, clique em **Carregar sem compactação** e selecione a pasta
`chrome-extension`. Desative a versão do Tampermonkey para não rodar os dois
juntos. Detalhes e teste no jogo em [`chrome-extension/README.md`](chrome-extension/README.md).

## Como jogar com mouse e teclado

Dentro do jogo, clique em **“Usar mouse + teclado como controle”** ou aperte **Alt+G** / **F8**. O ponteiro fica travado na tela e o mouse controla a câmera. **Ctrl+X** sai do controle virtual. Em tela cheia, **Esc** também funciona como botão B; fora dela, o navegador pode liberar o mouse ao apertar Esc.

| Ação | Padrão |
| --- | --- |
| Mover | **W A S D** |
| Câmera | **Mouse** |
| RT / LT | Clique esquerdo / clique direito |
| A | Espaço ou E |
| B | C, Backspace ou Esc |
| X / Y | R / V |
| LB / RB | Q / F |
| L3 / R3 | X ou Shift esquerdo / Z |
| Menu / View | Enter / Tab |
| D-Pad | Setas ou 1, 2, 3, 4 |
| Guia Xbox | ` (crase) |
| Configurações | Alt+B |
| Atalhos e mira | Alt+K |
| Ativar/sair do mouse | Alt+G ou F8 |
| Tela cheia | Alt+F |
| Print do jogo | Alt+P |

Tudo pode ser remapeado na aba **Atalhos**. A aba **Mira** tem sensibilidade, curva, zona morta, suavização, presets e teste ao vivo do controle. As teclas são salvas por jogo quando a página do produto é reconhecida.

## Controle físico

A emulação de mouse/teclado vem ligada na primeira instalação em `play.xbox.com`. Se você prefere um controle físico como jogador 1, abra **Alt+B**, desligue a emulação de mouse e teclado nas configurações originais e recarregue a página. Assim, esta adaptação deixa de colocar o controle virtual na frente do controle real.

## O que funciona e o que ainda depende de teste

O núcleo original continua responsável por recursos como servidor/região, resolução alvo, bitrate, codec, estatísticas, volume e emulação. A camada nova cuida da interface, do botão de configurações, da detecção do stream e do controle virtual. O painel Nuvem X (nuvem escondida na borda direita, ou Alt+K) tem abas Jogar/Atalhos/Mira/Vídeo/Mais, guia de primeira abertura e descrições em pt-BR; Alt+B abre vídeo/servidor e Alt+G captura o mouse.

Mesmo assim, **ninguém pode garantir funcionamento perfeito para toda conta, região e jogo sem teste logado**. A Microsoft pode mudar nomes internos da interface, rotas ou chamadas de rede a qualquer momento. Alguns recursos do projeto original que baixavam dados do GitHub — por exemplo tradução e listas remotas — ficam indisponíveis dentro de `play.xbox.com` por causa da política de segurança do site; nesse caso, o painel pode abrir em inglês.

Se algo falhar:

1. confirme que o Better xCloud original está desativado;
2. recarregue `play.xbox.com`;
3. aperte **F12 → Console** e rode `__BX_PLAY_DIAGNOSTICS()`;
4. abra uma issue neste repositório com navegador, versão do script, jogo, o que aconteceu e o diagnóstico.

Não envie senha, token, cookie, e-mail da conta ou link de login. O diagnóstico foi feito para mostrar apenas estado do botão, vídeo, controle virtual, contagem de conexões WebRTC e host/caminho de endpoints de stream, sem query nem cabeçalhos.

## Segurança e privacidade

Um userscript roda dentro da página do Xbox e, por natureza, precisa interceptar chamadas de rede, WebRTC e Gamepad API para funcionar. A camada de adaptação deste fork não adiciona telemetria própria nem envia dados para um servidor do mantenedor. Ainda assim, **leia o código antes de instalar** e baixe somente deste repositório ou do projeto original. Veja [SECURITY.md](SECURITY.md).

## Desenvolvimento

Não há build: o arquivo publicado é o próprio userscript. Para verificar a camada de adaptação:

```bash
node --check better-xcloud-play.user.js
node tests/smoke.test.js
```

Os testes automatizados cobrem preset, diagnóstico, controle virtual, remapeamento, busca do painel, mira nativa e qualidade automática usando um DOM simulado. Eles **não substituem** o teste real logado em `play.xbox.com`; o roteiro está em [docs/TESTING.md](docs/TESTING.md).

## Créditos e licença

- [redphx](https://github.com/redphx) — autor do Better xCloud original.
- [augustomux](https://github.com/augustomux) — adaptação para `play.xbox.com` e interface Nuvem X.
- Licença: [MIT](LICENSE), incluindo os avisos de copyright do projeto original.

Este projeto não é afiliado à Microsoft ou ao Xbox. Xbox e marcas relacionadas pertencem aos seus respectivos donos. Use por sua conta e risco.
