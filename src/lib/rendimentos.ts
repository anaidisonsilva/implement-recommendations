// Rendimentos de aplicação: valor executado/pago que excede a base (Repassado em PIX, Concedente + Contrapartida nos demais).
export function calcRendimentos(e: any) {
  const valor = Number(e.valor || 0);
  const contrapartida = Number(e.contrapartida || 0);
  const repassado = Number(e.valor_repassado || 0);
  const base = e.especial ? (repassado || valor) : valor + contrapartida;
  const exec = Math.max(Number(e.valor_pago || 0), Number(e.valor_executado || 0));
  const rendimentos = base > 0 && exec > base ? exec - base : 0;
  const empRaw = Number(e.valor_empenhado || 0);
  return {
    rendimentos,
    valorTotal: base + rendimentos,
    valorEmpenhado: rendimentos > 0
      ? base + rendimentos
      : !e.especial && empRaw > 0 && empRaw < base
        ? Math.min(empRaw + contrapartida, base)
        : empRaw,
  };
}
