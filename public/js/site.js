import { BARBEARIA, PENTES, TOPOS, SERVICOS } from "./dados.js";
import { reais, tempo, hora, resumo, proximosDias, horarios, mensagem, link } from "./conta.js";

const $ = (s) => document.querySelector(s);
const agora = new Date(), dias = proximosDias(agora);
let data = dias[0], h = null, barbeiro = BARBEARIA.barbeiros[0];
const form = $("#escolha");

/* ---- Corte ---- */
$("#pentes").innerHTML = PENTES.map((p) => `<label><input type="radio" name="lado" value="${p.n}" ${p.n === 1 ? "checked" : ""}><span>${p.n}</span></label>`).join("");
$("#topos").innerHTML = TOPOS.map((t) => `<label><input type="radio" name="topo" value="${t.id}" ${t.id === "curta" ? "checked" : ""}><span>${t.nome}</span></label>`).join("");
$("#maisBarba").textContent = "mais " + reais(SERVICOS.barba.preco);
const escolha = () => { const f = new FormData(form); return { lado: +f.get("lado"), topo: f.get("topo"), barba: f.has("barba") }; };

function atualizar() {
  const e = escolha(), r = resumo(e), cena = $("#cena");
  cena.dataset.lado = e.lado; cena.dataset.topo = e.topo;
  cena.setAttribute("aria-label", `Cabeça vista de trás: pente ${e.lado} no lado, ${TOPOS.find((t) => t.id === e.topo).nome.toLowerCase()} em cima`);
  $("#nomeCorte").textContent = r.nome;
  $("#valor").textContent = `${reais(r.preco)}, cerca de ${tempo(r.min)}`;
  $("#lembrete").textContent = `${r.nome}, ${reais(r.preco)}. Aparecem só os horários em que ${tempo(r.min)} cabem antes de fechar.`;
  desenharHoras();
}
form.addEventListener("change", atualizar);
form.addEventListener("submit", (e) => e.preventDefault());

/* ---- Horário ---- */
const curto = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
const nomeDia = (d) => (d.toDateString() === agora.toDateString() ? "hoje" : curto.format(d).replace(".", ""));
$("#dias").innerHTML = dias.map((d, i) => `<button type="button" data-i="${i}"><span>${nomeDia(d)}</span><b>${d.getDate()}/${d.getMonth() + 1}</b></button>`).join("");
$("#barbeiros").innerHTML = BARBEARIA.barbeiros.map((b, i) => `<button type="button" data-i="${i}">${b}</button>`).join("");
function desenharHoras() {
  const lista = horarios(data, resumo(escolha()).min, agora);
  if (!lista.includes(h)) h = lista[0] ?? null;
  [...$("#dias").children].forEach((b, i) => b.setAttribute("aria-pressed", dias[i] === data));
  [...$("#barbeiros").children].forEach((b, i) => b.setAttribute("aria-pressed", BARBEARIA.barbeiros[i] === barbeiro));
  $("#horas").innerHTML = lista.length ? lista.map((x) => `<button type="button" data-h="${x}" aria-pressed="${x === h}">${hora(x)}</button>`).join("") : "<p>Esse corte não cabe mais hoje. Escolha outro dia.</p>";
  $("#pedir").disabled = !h;
}
$("#dias").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { data = dias[+b.dataset.i]; desenharHoras(); } });
$("#barbeiros").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { barbeiro = BARBEARIA.barbeiros[+b.dataset.i]; desenharHoras(); } });
$("#horas").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; h = b.dataset.h; for (const x of $("#horas").children) x.setAttribute("aria-pressed", x === b); });

/* ---- Guia e preços ---- */
$("#guia").innerHTML = PENTES.map((p) => `<li><b>${p.n}</b><i style="--mm:${p.mm}"></i><div><strong>${p.mm.toLocaleString("pt-BR")} mm</strong><span>${p.texto}</span></div></li>`).join("");
$("#tabela").innerHTML = Object.values(SERVICOS).map((s) => `<div><dt>${s.nome}<b>${reais(s.preco)}</b></dt><dd>${s.texto} ${tempo(s.min)}.</dd></div>`).join("");

/* ---- Mensagem ---- */
const janela = $("#janela"), nome = $("#nome");
const escrever = () => { $("#texto").textContent = mensagem({ escolha: escolha(), data, h, barbeiro, nome: nome.value }); };
$("#pedir").addEventListener("click", () => { $("#nota").textContent = ""; $("#erro").textContent = ""; escrever(); janela.showModal(); });
nome.addEventListener("input", () => { $("#erro").textContent = ""; nome.removeAttribute("aria-invalid"); escrever(); });
nome.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); $("#enviar").click(); } });
janela.addEventListener("click", (e) => { if (e.target === janela) janela.close(); });
if (!BARBEARIA.whatsapp) $("#enviar").textContent = "Copiar mensagem";
$("#enviar").addEventListener("click", async () => {
  if (nome.value.trim().length < 2) { $("#erro").textContent = "Escreva seu nome para o barbeiro saber quem é."; nome.setAttribute("aria-invalid", "true"); nome.focus(); return; }
  const texto = $("#texto").textContent;
  if (BARBEARIA.whatsapp) { window.open(link(BARBEARIA.whatsapp, texto), "_blank", "noopener"); return; }
  let ok = true; try { await navigator.clipboard.writeText(texto); } catch { ok = false; }
  $("#nota").textContent = (ok ? "Mensagem copiada. " : "") + "No site de verdade, este botão abre o WhatsApp da barbearia com o texto pronto.";
});
atualizar();
