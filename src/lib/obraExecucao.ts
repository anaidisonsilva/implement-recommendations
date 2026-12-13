export const totalPagoItem = (quantidade: number | null, preco: number | null) =>
  quantidade == null || preco == null ? null : Math.round((quantidade * preco + Number.EPSILON) * 100) / 100;

export const numeroExecucao = (valor: string) => {
  if (!valor.trim()) return null;
  const n = Number(valor.replace(',', '.'));
  if (!Number.isFinite(n) || n < 0 || n >= 1e12) throw new Error('Informe valores não negativos e menores que 1 trilhão.');
  return n;
};

type ItemCsv = { numero_item: number; descricao: string; unidade: string | null; quantidade_executada: number | null; valor_unitario_pago: number | null; valor_total_pago: number | null };
export const csvExecucaoObra = (itens: ItemCsv[]) => {
  const cell = (v: unknown) => {
    const text = String(v ?? 'Não informado');
    return `"${(/^[=+@\-\t\r]/.test(text) ? "'" + text : text).replace(/"/g, '""')}"`;
  };
  const num = (n: number | null) => n == null ? 'Não informado' : n.toLocaleString('pt-BR', { useGrouping: false, maximumFractionDigits: 10 });
  return '\ufeff' + [['Item', 'Descrição', 'Unidade', 'Quantidade executada', 'Valor unitário pago (R$)', 'Valor total pago (R$)'], ...itens.map((i) => [i.numero_item, i.descricao, i.unidade, num(i.quantidade_executada), num(i.valor_unitario_pago), num(i.valor_total_pago)])].map((r) => r.map(cell).join(';')).join('\r\n');
};