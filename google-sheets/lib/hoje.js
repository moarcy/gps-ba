/** Fuso da operação. A Bahia fica em UTC-3 o ano todo, sem horário de verão. */
export const FUSO = "America/Bahia";

const formato = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Dia de hoje na Bahia, em AAAA-MM-DD.
 * `new Date().toISOString().slice(0, 10)` dá o dia em UTC: das 21h à meia-noite
 * já é "amanhã", e a data gravada sai um dia na frente.
 * Sem dependência de Node, para o painel usar o mesmo arquivo.
 */
export function hojeIso(agora = new Date()) {
  const partes = {};
  for (const { type, value } of formato.formatToParts(agora)) partes[type] = value;
  return `${partes.year}-${partes.month}-${partes.day}`;
}

export function horaBahia(agora = new Date()) {
  return Number(new Intl.DateTimeFormat("en-GB", {
    timeZone: FUSO,
    hour: "2-digit",
    hourCycle: "h23",
  }).format(agora));
}
