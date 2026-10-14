const express = require('express');
const fs = require('fs/promises');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, 'data', 'agendamentos.json');

const SERVICOS = ['Corte Clássico', 'Degradê', 'Barba Premium', 'Combo Corte + Barba', 'Sobrancelha', 'Pigmentação'];
const BARBEIROS = ['Rafael Moreira', 'Diego Santos', 'Bruno Almeida', 'Lucas Ferreira'];
const HORARIOS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const ler = async () => {
  try { return JSON.parse(await fs.readFile(DB, 'utf8')); }
  catch { return []; }
};

// Fila simples para evitar duas gravações simultâneas conflitantes
let fila = Promise.resolve();

app.post('/api/agendamentos', (req, res) => {
  const { nome, tel, servico, barbeiro, data, hora } = req.body || {};
  const hoje = new Date().toISOString().split('T')[0];

  const erro =
    !nome?.trim() || nome.length > 80 ? 'Nome inválido.' :
    String(tel || '').replace(/\D/g, '').length < 10 ? 'Telefone inválido.' :
    !SERVICOS.includes(servico) ? 'Serviço inválido.' :
    !BARBEIROS.includes(barbeiro) ? 'Barbeiro inválido.' :
    !HORARIOS.includes(hora) ? 'Horário inválido.' :
    !/^\d{4}-\d{2}-\d{2}$/.test(data || '') || data < hoje ? 'Data inválida.' : null;
  if (erro) return res.status(400).json({ erro });

  fila = fila.then(async () => {
    const lista = await ler();
    if (lista.some(a => a.barbeiro === barbeiro && a.data === data && a.hora === hora)) {
      return res.status(409).json({ erro: `${barbeiro} já tem um cliente às ${hora} nesse dia. Escolha outro horário.` });
    }
    const item = { id: Date.now().toString(36), nome: nome.trim(), tel, servico, barbeiro, data, hora, criadoEm: new Date().toISOString() };
    lista.push(item);
    await fs.mkdir(path.dirname(DB), { recursive: true });
    await fs.writeFile(DB, JSON.stringify(lista, null, 2));
    res.status(201).json({ ok: true, id: item.id });
  }).catch(err => {
    console.error(err);
    res.status(500).json({ erro: 'Erro interno. Tente novamente.' });
  });
});

app.listen(PORT, () => console.log(`Black Crown rodando em http://localhost:${PORT}`));
