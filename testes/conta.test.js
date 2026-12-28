import test from "node:test";
import assert from "node:assert/strict";
import { servico, resumo, horarios, proximosDias, mensagem, link, tempo } from "../public/js/conta.js";

const agora = new Date(2027, 0, 5, 12, 0); // terça, meio-dia
test("o pente e o topo definem o serviço", () => {
  assert.equal(servico({ lado: 0, topo: "maquina" }), "maquina");
  assert.equal(servico({ lado: 1, topo: "curta" }), "degrade");
  assert.equal(servico({ lado: 2, topo: "media" }), "tesoura");
});
test("a barba soma preço e tempo", () => {
  assert.deepEqual(resumo({ lado: 1, topo: "curta", barba: true }), { nome: "Degradê e barba", preco: 95, min: 75 });
  assert.equal(tempo(75), "1 h 15"); assert.equal(tempo(60), "1 h"); assert.equal(tempo(25), "25 min");
});
test("nenhum horário passa do fechamento nem fica no passado", () => {
  const sabado = new Date(2027, 0, 9);
  assert.equal(horarios(sabado, 50, agora).at(-1), "17:00");
  assert.equal(horarios(sabado, 75, agora).at(-1), "16:00");
  assert.equal(horarios(agora, 25, agora)[0], "13:00");
});
test("domingo, segunda e dia que já acabou não aparecem", () => {
  const dias = proximosDias(new Date(2027, 0, 9, 17, 50));
  assert.equal(dias.length, 5); assert.equal(dias[0].getDay(), 2);
  assert.ok(dias.every((d) => d.getDay() > 1));
});
test("mensagem completa e link válido", () => {
  const m = mensagem({ escolha: { lado: 1, topo: "curta", barba: false }, data: new Date(2027, 0, 9), h: "09:00", barbeiro: "Téo", nome: " Caio & cia " });
  assert.match(m, /pente 1 no lado e tesoura curta em cima/); assert.match(m, /sábado, 9\/1, às 9h, com Téo/);
  assert.equal(new URL(link("5511900000000", m)).searchParams.get("text"), m);
});
test("feriado não aparece", () => {
  assert.deepEqual(horarios(new Date(2027, 0, 1), 25, agora), []);
  assert.ok(proximosDias(new Date(2026, 11, 28, 12)).every((d) => d.getDate() !== 1));
});
