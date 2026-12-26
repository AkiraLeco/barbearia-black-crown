const express = require('express');
const fs = require('fs/promises');
const path = require('path');
const helmet = require('helmet');
const { rateLimit } = require('express-rate-limit');

const app = express();
const PORT = process.env.PORT || 3000;
const DB = path.join(__dirname, 'data', 'agendamentos.json');

const SERVICOS = ['Corte Clássico', 'Degradê', 'Barba Premium', 'Combo Corte + Barba', 'Sobrancelha', 'Pigmentação'];
const BARBEIROS = ['Rafael Moreira', 'Diego Santos', 'Bruno Almeida', 'Lucas Ferreira'];
const HORARIOS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

// Atrás da hospedagem, o IP real do visitante vem do proxy dela.
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
      fontSrc: ["'self'", 'https://fonts.gstatic.com'],
      imgSrc: ["'self'", 'data:', 'https://images.unsplash.com'],
      frameSrc: ['https://www.openstreetmap.org'],
      upgradeInsecureRequests: null
    }
  }
}));
// Contra pedidos falsos em massa: 10 envios a cada 15 minutos por visitante.
app.use('/api/agendamentos', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { erro: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' }
}));
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(__dirname, 'public')));

const DIAS_A_FRENTE = 90;
const MAX_POR_TELEFONE = 3;

const dataEmSaoPaulo = (dias = 0) =>
  new Date(Date.now() + dias * 86400000).toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' });
const dataExiste = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);
const texto = (v) => (typeof v === 'string' ? v.trim() : '');

const ler = async () => {
  try { return JSON.parse(await fs.readFile(DB, 'utf8')); }
  catch { return []; }
};

// Fila simples para evitar duas gravações simultâneas conflitantes
let fila = Promise.resolve();

app.post('/api/agendamentos', (req, res) => {
  const corpo = req.body || {};
  const nome = texto(corpo.nome);
  const tel = String(corpo.tel || '').replace(/\D/g, '');
  const data = texto(corpo.data);
  const { servico, barbeiro, hora } = corpo;
  const hoje = dataEmSaoPaulo();

  const erro =
    !nome || nome.length > 80 ? 'Nome inválido.' :
    tel.length < 10 || tel.length > 13 ? 'Telefone inválido.' :
    !SERVICOS.includes(servico) ? 'Serviço inválido.' :
    !BARBEIROS.includes(barbeiro) ? 'Barbeiro inválido.' :
    !HORARIOS.includes(hora) ? 'Horário inválido.' :
    !dataExiste(data) || data < hoje ? 'Data inválida.' :
    data > dataEmSaoPaulo(DIAS_A_FRENTE) ? `Escolha uma data nos próximos ${DIAS_A_FRENTE} dias.` : null;
  if (erro) return res.status(400).json({ erro });

  fila = fila.then(async () => {
    const lista = await ler();
    if (lista.filter(a => a.tel === tel && a.data >= hoje).length >= MAX_POR_TELEFONE) {
      return res.status(409).json({ erro: `Este telefone já tem ${MAX_POR_TELEFONE} horários marcados. Fale com a gente para marcar mais.` });
    }
    if (lista.some(a => a.barbeiro === barbeiro && a.data === data && a.hora === hora)) {
      return res.status(409).json({ erro: `${barbeiro} já tem um cliente às ${hora} nesse dia. Escolha outro horário.` });
    }
    const item = { id: Date.now().toString(36), nome, tel, servico, barbeiro, data, hora, criadoEm: new Date().toISOString() };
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
