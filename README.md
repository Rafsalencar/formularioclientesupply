# SupplyNet - Formulário de adesão

Formulário responsivo (mobile e desktop) em HTML, CSS e JavaScript puros, sem dependências.
Valida os dados, monta a mensagem pronta e abre o WhatsApp para envio.

## Estrutura

```
index.html
css/style.css
js/script.js
```

## Como usar

1. Coloque os arquivos no repositório e publique (por exemplo, GitHub Pages: Settings > Pages > branch `main`).
2. Abra o `index.html`. Não precisa de build nem de servidor próprio.

## O que editar

- **Número do WhatsApp, indicação e desconto:** objeto `CONFIG` no início de `js/script.js`.
- **Texto da tarja fixa "Cliente indicado por":** início do `index.html` (classe `ref-bar`). Se mudar o nome, altere também `indicadoPor` em `CONFIG`.
- **Planos e preços:** blocos `<label class="plan">` no `index.html`. Ajuste `data-nome` e `data-preco` (usados na mensagem) e o texto exibido.
- **Datas de vencimento:** blocos `<label class="due">` no `index.html`.
- **Cores:** variáveis em `:root` no `css/style.css`.

## Privacidade (LGPD)

O formulário pede CPF, RG e outros dados pessoais. Nada é salvo em servidor, cookie ou localStorage:
os dados só vão na mensagem enviada ao WhatsApp. O campo de autorização é obrigatório.
Se publicar em um domínio próprio, use HTTPS e considere adicionar uma página de política de privacidade.
