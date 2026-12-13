/**
 * Leitura dos arquivos do sistema de licitação:
 * - .IMP (inicial): planilha da licitação com itens e valor estimado do item.
 * - .EXP (final): proposta vencedora com fornecedor e valor contratado do item.
 * O valor de cada arquivo já é o TOTAL do item — não se multiplica pela quantidade.
 * Campos separados por "|". Itens são ligados pelo código (último campo) ou pelo nº do item.
 */
export interface ArquivoImp {
  processo: string;
  ano: string;
  orgao: string;
  itens: { lote: string; numero_item: number; codigo: string; descricao: string; unidade: string; quantidade: number; valor_unitario_estimado: number }[];
}
export interface ArquivoExp {
  cnpj: string;
  empresa: string;
  itens: { numero_item: number; codigo: string; quantidade: number; valor_unitario_contratado: number }[];
}

const num = (s: string) => {
  const v = (s ?? '').trim();
  if (!v) return 0;
  return v.includes(',') ? Number(v.replace(/\./g, '').replace(',', '.')) : Number(v);
};

export const decodeArquivo = (buf: ArrayBuffer) => {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(buf);
  } catch {
    return new TextDecoder('windows-1252').decode(buf);
  }
};

const linhas = (txt: string) => txt.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => l.split('|'));

export const parseImp = (txt: string): ArquivoImp => {
  const out: ArquivoImp = { processo: '', ano: '', orgao: '', itens: [] };
  for (const c of linhas(txt)) {
    if (c[0] === '1') { out.processo = c[1]; out.ano = c[2]; out.orgao = (c[4] ?? '').trim(); }
    if (c[0] === '3') {
      out.itens.push({
        lote: c[3], numero_item: Number(c[4]), unidade: (c[5] ?? '').trim(),
        quantidade: num(c[6]), valor_unitario_estimado: num(c[7]),
        descricao: (c[8] ?? '').trim(), codigo: (c[9] ?? '').trim(),
      });
    }
  }
  if (out.itens.length === 0) throw new Error('Arquivo inicial (.IMP) sem itens.');
  return out;
};

export const parseExp = (txt: string): ArquivoExp => {
  const out: ArquivoExp = { cnpj: '', empresa: '', itens: [] };
  for (const c of linhas(txt)) {
    if (c[0] === '1') { out.cnpj = c[4]; out.empresa = (c[5] ?? '').trim(); }
    if (c[0] === '2') {
      out.itens.push({
        numero_item: Number(c[4]), quantidade: num(c[5]),
        valor_unitario_contratado: num(c[7]), codigo: (c[c.length - 1] ?? '').trim(),
      });
    }
  }
  if (out.itens.length === 0) throw new Error('Arquivo final (.EXP) sem itens.');
  return out;
};

/** Junta os dois arquivos: itens do inicial com o valor contratado do final. */
export const juntarItens = (imp: ArquivoImp, exp?: ArquivoExp | null) =>
  imp.itens.map((i) => {
    const m = exp?.itens.find((e) => (i.codigo && e.codigo === i.codigo)) ?? exp?.itens.find((e) => e.numero_item === i.numero_item);
    return { ...i, valor_unitario_contratado: m ? m.valor_unitario_contratado : null };
  });

/** Soma os valores dos itens. Cada valor já é o total do item, então não se multiplica pela quantidade. */
export const totalItens = (itens: { valor_unitario_estimado: number; valor_unitario_contratado: number | null }[]) => ({
  estimado: itens.reduce((a, i) => a + Number(i.valor_unitario_estimado), 0),
  contratado: itens.reduce((a, i) => a + Number(i.valor_unitario_contratado ?? 0), 0),
});
