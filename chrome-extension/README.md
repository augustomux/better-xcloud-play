# Better xCloud Play — extensão para Chrome (não oficial)

Versão específica para o **Google Chrome**, sem depender do Tampermonkey.
É o mesmo código do `better-xcloud-play.user.js` (versão 6.7.13.28),
empacotado como extensão Manifest V3: o script roda no contexto da página
(`world: MAIN`) desde o início do carregamento (`document_start`), só em
`play.xbox.com` e nas rotas de jogo do `xbox.com`. Nenhuma permissão extra
é pedida.

> Não é o Better xCloud original, não é afiliado a redphx, Microsoft ou
> Xbox. Adaptação comunitária sob licença MIT, com créditos ao autor
> original. Quando o projeto original suportar `play.xbox.com` por
> completo, prefira o original.

## Instalar (modo desenvolvedor)

1. Baixe e descompacte o ZIP da extensão (ou clone o repositório).
2. No Chrome, abra `chrome://extensions`.
3. Ligue o **Modo do desenvolvedor** (canto superior direito).
4. Clique em **Carregar sem compactação** e selecione a pasta
   `chrome-extension`.
5. **Desative a versão do Tampermonkey** (e o Better xCloud original),
   para não rodar dois scripts ao mesmo tempo.
6. Abra [play.xbox.com](https://play.xbox.com), entre na conta e
   recarregue a página. A nuvem verde fica escondida na borda direita;
   **Alt+B** abre as configurações e **Alt+K** os atalhos.

## Testar no jogo

1. Entre num jogo (ex.: Vigor) e capture o mouse com **Alt+G**.
2. Gire a roda: cima = **RB**, baixo = **LB**, sem rolar a página e sem
   o ícone ">" gigante em tela cheia (**Alt+F**).
3. Passe o mouse na borda direita: a nuvem aparece; tire o mouse: ela
   se esconde. Com o mouse capturado, use **Alt+B**.

## Atualizar

Esta versão não está na Chrome Web Store, então não atualiza sozinha.
Quando sair versão nova no repositório, baixe o ZIP novo, substitua a
pasta e clique em **Atualizar** (ícone de recarregar) em
`chrome://extensions`.

## Para quem desenvolve

O `content.js` é gerado a partir do userscript — não edite à mão:

```bash
node scripts/build-chrome-extension.mjs
```

Isso copia o `better-xcloud-play.user.js` e sincroniza a versão do
`manifest.json` com a do `package.json`.
