import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { parseNfseXml, htmlDanfse } from "./danfse.js";
import { nomeMunicipioIbge } from "./danfse-html.js";

const xml = fs.readFileSync(new URL("./danfse.fixture.xml", import.meta.url));
const nota = parseNfseXml(xml);

test("lê a NFS-e oficial sem inventar ISS", () => {
  assert.equal(nota.numero, "1");
  assert.equal(nota.prestador.nome, "GPS BAHIA LTDA");
  assert.equal(nota.prestador.cnpj, "10.348.519/0001-19");
  assert.equal(nota.tomador.nome, "SCHULZE ADVOGADOS ASSOCIADOS");
  assert.equal(nota.tomador.local, "Joinville/SC");
  assert.equal(nota.totais.servico, "3.000,00");
  assert.equal(nota.totais.simples, "16.00");
  assert.equal(nota.iss.retencao, "1 - Não Retido");
  assert.equal(nota.iss.aliquota, "");
  assert.match(nota.servico.descricao, /THB1F10/);
});

test("o código IBGE vira a cidade e a UF", async () => {
  assert.equal(await nomeMunicipioIbge("2903201"), "Barreiras");
  assert.equal(await nomeMunicipioIbge("2905701"), "Camaçari");
  assert.equal(await nomeMunicipioIbge("2611606"), "Recife");
  assert.equal(await nomeMunicipioIbge("3550308"), "São Paulo");
  assert.equal(await nomeMunicipioIbge("4106902"), "Curitiba");
  assert.equal(await nomeMunicipioIbge("3506003"), "Bauru");
});

test("Município / UF sai cidade/UF e nunca o código IBGE", async () => {
  const xmlBauru = xml.toString("utf8").replace("<cMun>4209102</cMun>", "<cMun>3506003</cMun>");
  assert.equal(parseNfseXml(xmlBauru).tomador.local, "Bauru/SP");
  const html = await htmlDanfse(xmlBauru);
  assert.match(html, /Bauru\/SP/);
  assert.doesNotMatch(html, /IBGE\s+\d/);
});

test("o HTML é a DANFSe, não a página do site", async () => {
  const html = await htmlDanfse(xml);
  assert.match(html, /DANFSe v2\.0/);
  assert.match(html, /Documento Auxiliar da NFS-e/);
  assert.match(html, /2905 7012 2103 4851 9000 1190 0000 0000 0001 2611 1735 1528 71/);
  assert.doesNotMatch(html, /Imprimir|Sou humano|Identificação da NFS-e/);
});