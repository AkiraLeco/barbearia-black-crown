// Tudo o que muda de uma barbearia para outra fica aqui.
export const BARBEARIA = {
  // Só dígitos, com 55 e DDD. Vazio = demonstração: o site mostra a mensagem, mas não abre o WhatsApp.
  whatsapp: "",
  barbeiros: ["Tanto faz", "Nando", "Téo"],
};

// Altura que cada pente deixa, em milímetros.
export const PENTES = [
  { n: 0, mm: 0.5, texto: "Quase na pele" },
  { n: 1, mm: 3, texto: "Bem baixo, aparece a pele" },
  { n: 2, mm: 6, texto: "Baixo, o mais pedido" },
  { n: 3, mm: 10, texto: "Médio, cobre a pele" },
  { n: 4, mm: 13, texto: "Cheio, só alinhado" },
];
export const TOPOS = [
  { id: "maquina", nome: "Máquina" },
  { id: "curta", nome: "Tesoura curta" },
  { id: "media", nome: "Tesoura média" },
];

// Preço em reais e tempo em minutos.
export const SERVICOS = {
  maquina: { nome: "Corte na máquina", preco: 40, min: 25, texto: "O mesmo pente na cabeça toda." },
  tesoura: { nome: "Corte com tesoura", preco: 50, min: 40, texto: "Pente 2, 3 ou 4 no lado e tesoura em cima." },
  degrade: { nome: "Degradê", preco: 60, min: 50, texto: "Pente 0 ou 1 no lado, subindo até a tesoura." },
  barba: { nome: "Barba", preco: 35, min: 25, texto: "Toalha quente e navalha. Soma com qualquer corte." },
};

// 0 = domingo. null = fechado.
export const SEMANA = [null, null, ["10:00", "20:00"], ["10:00", "20:00"], ["10:00", "20:00"], ["10:00", "21:00"], ["09:00", "18:00"]];
// Feriados fechados, em dia/mês.
export const FERIADOS = ["1/1", "25/12"];
