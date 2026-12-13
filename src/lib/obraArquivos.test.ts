import { describe, it, expect } from 'vitest';
import { readFileSync } from 'fs';
import { decodeArquivo, parseImp, parseExp, juntarItens, totalItens } from './obraArquivos';

const ler = (n: string) => { const b = readFileSync(`src/test/fixtures/${n}`); return decodeArquivo(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)); };

describe('arquivos da obra', () => {
  const imp = parseImp(ler('obra.imp'));
  const exp = parseExp(ler('obra.exp'));
  it('lê os 25 itens do arquivo inicial com acentos', () => {
    expect(imp.itens).toHaveLength(25);
    expect(imp.itens[0]).toMatchObject({ numero_item: 1, descricao: 'SERVIÇOS PRELIMINARES', valor_unitario_estimado: 34347.36, codigo: '19816' });
    expect(imp.itens[1].quantidade).toBe(23);
  });
  it('lê a empresa vencedora do arquivo final', () => {
    expect(exp.cnpj).toBe('10957037000166');
    expect(exp.empresa).toBe('J. N. CONSTRUTORA E ENGENHARIA LTDA');
  });
  it('liga o valor contratado a cada item pelo código', () => {
    const itens = juntarItens(imp, exp);
    expect(itens[0].valor_unitario_contratado).toBe(30912.3);
    expect(itens[24].valor_unitario_contratado).toBe(3000.6);
    expect(totalItens(itens).contratado).toBeGreaterThan(0);
  });
});
