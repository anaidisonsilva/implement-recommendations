/** Formata CPF/CNPJ de fornecedores; CPF (pessoa física) é mascarado conforme LGPD. */
export function formatDocumentoFornecedor(doc?: string | null): string {
  const d = (doc || '').replace(/\D/g, '');
  if (d.length === 11) return `CPF: ***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
  if (d.length === 14) return `CNPJ: ${d.slice(0,2)}.${d.slice(2,5)}.${d.slice(5,8)}/${d.slice(8,12)}-${d.slice(12)}`;
  return doc ? `CNPJ/CPF: ${doc}` : '';
}
