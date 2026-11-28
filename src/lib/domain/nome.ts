/** Tratamentos que não são o nome ("Dona Maria" → "Maria"). */
const TRATAMENTOS = new Set(["dona", "d.", "sra", "sra.", "senhora", "sr", "sr.", "seu", "dra", "dra.", "dr", "dr.", "prof", "prof.", "profa", "profa.", "tia", "vó", "vo"]);

/** Primeiro nome pra falar com ela, pulando "Dona", "Sra." etc. Vazio se não tiver nome. */
export function primeiroNome(nome: string | null | undefined): string {
  const partes = (nome ?? "").trim().split(/\s+/).filter(Boolean);
  const p = partes.find((x) => !TRATAMENTOS.has(x.toLowerCase())) ?? partes[0] ?? "";
  return p ? p.charAt(0).toUpperCase() + p.slice(1) : "";
}
