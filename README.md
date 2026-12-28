# Black Crown

Site de barbearia em que o cliente escolhe o corte pelo número do pente. **Barbearia fictícia**, feita como demonstração.

O desenho muda com a escolha, o preço e o tempo aparecem na hora, e o pedido de horário sai escrito para o WhatsApp. Não há servidor, login nem banco de dados: a barbearia confirma o horário na conversa.

## Como rodar

```bash
npm run dev   # abre a pasta public em um endereço local
npm test      # confere preços, horários e mensagem
```

## O que mudar em cada lugar

| Quero mudar | Arquivo |
| --- | --- |
| Preços, tempos, barbeiros, horário de funcionamento e WhatsApp | `public/js/dados.js` |
| Textos e rodapé | `public/index.html` |
| Cores e fontes | começo de `public/css/site.css` |

Com o número do WhatsApp vazio, o site fica em modo demonstração: copia a mensagem, mas não envia.

A versão antiga, com servidor Express e agendamento gravado em arquivo, continua no histórico do Git.
