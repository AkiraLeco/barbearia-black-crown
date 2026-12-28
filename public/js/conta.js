// Contas e textos, sem mexer na tela. É o que os testes conferem.
import { SERVICOS, SEMANA, FERIADOS, BARBEARIA } from "./dados.js";

const DIAS = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
export const reais = (n) => "R$\u00a0" + n.toLocaleString("pt-BR");
export const tempo = (min) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? " " + (min % 60) : ""}`);
export const hora = (h) => h.replace(/^0/, "").replace(":00", "h").replace(":", "h");
const emMin = (h) => { const [a, b] = h.split(":").map(Number); return a * 60 + b; };
const emHora = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export function servico({ lado, topo }) { return topo === "maquina" ? "maquina" : lado <= 1 ? "degrade" : "tesoura"; }
export function resumo(e) {
  const s = SERVICOS[servico(e)], b = e.barba ? SERVICOS.barba : { preco: 0, min: 0 };
  return { nome: s.nome + (e.barba ? " e barba" : ""), preco: s.preco + b.preco, min: s.min + b.min };
}

// Os próximos dias em que a barbearia abre.
export function proximosDias(agora, quantos = 5) {
  const lista = [];
  for (let i = 0; lista.length < quantos && i < 14; i++) {
    const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i);
    if (SEMANA[d.getDay()] && horarios(d, 25, agora).length) lista.push(d);
  }
  return lista;
}
// Só entram horários em que o serviço termina antes de fechar. Hoje, com 30 minutos de folga.
export function horarios(data, min, agora) {
  const s = SEMANA[data.getDay()]; if (!s || FERIADOS.includes(`${data.getDate()}/${data.getMonth() + 1}`)) return [];
  const hoje = data.toDateString() === agora.toDateString(), ja = agora.getHours() * 60 + agora.getMinutes() + 30, lista = [];
  for (let m = emMin(s[0]); m + min <= emMin(s[1]); m += 60) if (!hoje || m >= ja) lista.push(emHora(m));
  return lista;
}
export const diaTexto = (d) => `${DIAS[d.getDay()]}, ${d.getDate()}/${d.getMonth() + 1}`;

export function mensagem({ escolha, data, h, barbeiro, nome }) {
  const r = resumo(escolha), quem = nome.trim().replace(/\s+/g, " ");
  const corte = escolha.topo === "maquina" ? `pente ${escolha.lado} na cabeça toda` : `pente ${escolha.lado} no lado e ${escolha.topo === "curta" ? "tesoura curta" : "tesoura média"} em cima`;
  return [
    `Oi! Sou ${quem || "[seu nome]"} e quero marcar um horário.`,
    `${r.nome}: ${corte}.`,
    `${r.preco ? reais(r.preco) + ", " : ""}cerca de ${tempo(r.min)}.`,
    `Pode ser ${diaTexto(data)}, às ${hora(h)}${barbeiro === BARBEARIA.barbeiros[0] ? "" : `, com ${barbeiro}`}?`,
  ].join("\n");
}
export const link = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;
