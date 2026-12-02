# SupplyNet - Formulário de adesão

Formulário responsivo (mobile e desktop) em HTML, CSS e JavaScript puros, sem dependências.
Valida os dados, monta a mensagem pronta e abre o WhatsApp para envio.

## Arquivos (todos na mesma pasta, sem subpastas)

```
index.html
style.css
script.js
```

## Como usar

1. Envie os três arquivos para a raiz do repositório e publique (por exemplo, GitHub Pages: Settings > Pages > branch `main`).
2. Abra o `index.html`. Não precisa de build nem de servidor próprio.

## O que editar

- **Número do WhatsApp, indicação e desconto:** objeto `CONFIG` no início de `script.js`.
- **Tarja fixa "Cliente indicado por":** início do `index.html` (classe `ref-bar`). Se mudar o nome, altere também `indicadoPor` em `CONFIG`.
- **Planos e preços:** blocos `<label class="plan">` no `index.html`. Ajuste `data-nome` e `data-preco` (usados na mensagem) e o texto exibido.
- **Datas de vencimento:** blocos `<label class="due">` no `index.html`.
- **Cores:** variáveis em `:root` no `style.css`.

## Endereço por CEP

Ao digitar o CEP, o formulário consulta o serviço público ViaCEP (https://viacep.com.br) e preenche rua, bairro, cidade e estado.
Número (ou S/N) e complemento são sempre preenchidos pelo cliente. Todos os campos continuam editáveis,
e se a consulta falhar o cliente preenche o endereço manualmente.

## Privacidade (LGPD)

O formulário pede CPF, RG e outros dados pessoais. Nada é salvo em servidor, cookie ou localStorage:
os dados só vão na mensagem enviada ao WhatsApp. Apenas o CEP é enviado ao ViaCEP para a busca do endereço. O campo de autorização é obrigatório.
