# Black Crown Barbershop

**No ar:** https://barbearia-black-crown.vercel.app

Site premium para uma barbearia fictícia, feito com Node.js e Express. Visual moderno em preto e dourado, responsivo para PC e celular, com agendamento online que grava os pedidos em arquivo.

> Todos os dados (nomes, preços, telefones, endereço) são fictícios. As fotos foram feitas com IA.

## Funcionalidades

- Hero em tela cheia, sobre a barbearia com contadores animados
- Serviços e preços, planos mensais (Clube), equipe e galeria com lightbox
- Carrossel de depoimentos
- Formulário de agendamento com validação no navegador e no servidor
- Bloqueio de horário duplicado para o mesmo barbeiro
- Menu hambúrguer no celular, animações ao rolar e suporte a `prefers-reduced-motion`

## Tecnologias

- Node.js + Express
- HTML, CSS e JavaScript puros (sem frameworks no front-end)

## Como rodar

Requer Node.js 18 ou superior.

```bash
npm install
npm start
```

Abra http://localhost:3000. Para recarregar o servidor ao editar o código, use `npm run dev`. A porta pode ser alterada com a variável `PORT`.

## Estrutura

```
server.js          # servidor Express e API de agendamentos
public/            # site (index.html, css/, js/)
data/              # agendamentos.json é criado aqui (ignorado pelo git)
```

## API

`POST /api/agendamentos`

```json
{
  "nome": "João Silva",
  "tel": "11999990000",
  "servico": "Barba Premium",
  "barbeiro": "Diego Santos",
  "data": "2030-01-10",
  "hora": "10:00"
}
```

Respostas: `201` criado, `400` dados inválidos, `409` horário já ocupado.
