import test from "node:test";
import assert from "node:assert/strict";
import { hojeIso } from "./hoje.js";
import { daysBetween } from "./crm-sheets.js";

test("às 22h na Bahia ainda é o mesmo dia, mesmo com o UTC já no dia seguinte", () => {
  const noite = new Date("2026-12-01T01:00:00Z"); // 30/11 às 22:00 na Bahia
  assert.equal(noite.toISOString().slice(0, 10), "2026-12-01");
  assert.equal(hojeIso(noite), "2026-11-30");
});

test("o dia vira à meia-noite da Bahia", () => {
  assert.equal(hojeIso(new Date("2026-12-01T02:59:59Z")), "2026-11-30");
  assert.equal(hojeIso(new Date("2026-12-01T03:00:00Z")), "2026-12-01");
});

test("de manhã o dia é o mesmo nos dois fusos", () => {
  assert.equal(hojeIso(new Date("2026-07-04T13:30:00Z")), "2026-07-04");
});

test("virada de ano", () => {
  assert.equal(hojeIso(new Date("2027-01-01T02:00:00Z")), "2026-12-31");
});

test("diárias com saída: conta os dias entre as duas datas", () => {
  assert.equal(daysBetween("2026-11-28", "2026-11-30"), 2);
  assert.equal(daysBetween("2026-11-30", "2026-11-30"), 0);
  assert.equal(daysBetween("2026-11-30", "2026-11-28"), 0);
  assert.equal(daysBetween("", "2026-11-30"), null);
});

test("diárias sem saída: o carro que entrou ontem tem 1 diária a qualquer hora de hoje", () => {
  const cedo = new Date("2026-11-30T09:00:00Z"); // 06:00 na Bahia
  const tarde = new Date("2026-11-30T21:00:00Z"); // 18:00 na Bahia
  const noite = new Date("2026-12-01T01:30:00Z"); // 22:30 na Bahia, ainda dia 30
  assert.equal(daysBetween("2026-11-29", null, cedo), 1);
  assert.equal(daysBetween("2026-11-29", null, tarde), 1);
  assert.equal(daysBetween("2026-11-29", null, noite), 1);
  assert.equal(daysBetween("2026-11-30", null, noite), 0);
  assert.equal(daysBetween("2026-11-01", null, new Date("2026-11-11T15:00:00Z")), 10);
});
