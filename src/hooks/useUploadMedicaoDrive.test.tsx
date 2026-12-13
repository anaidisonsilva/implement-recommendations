import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUploadMedicaoDrive } from './useObras';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

const setup = () => {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return renderHook(() => useUploadMedicaoDrive(), { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
};

describe('anexos de PDF da medição', () => {
  beforeEach(() => invoke.mockReset());
  it.each(['medicao', 'fotografico'] as const)('envia o PDF para a medição certa no campo %s', async (tipo) => {
    const { result } = setup();
    const file = new File(['%PDF-1.7'], 'anexo.pdf', { type: 'application/pdf' });
    invoke.mockResolvedValue({ data: { url: 'https://drive.google.com/file/d/teste/view' }, error: null });
    await act(async () => { await result.current.mutateAsync({ file, medicaoId: 'medicao-1', tipo }); });
    const [name, { body }] = invoke.mock.calls[0];
    expect(name).toBe('upload-medicao-drive');
    expect(body.get('medicaoId')).toBe('medicao-1');
    expect(body.get('tipo')).toBe(tipo);
    expect(body.get('file').name).toBe('anexo.pdf');
  });
  it('recusa arquivos que não são PDF antes do envio', async () => {
    const { result } = setup();
    await act(async () => { await expect(result.current.mutateAsync({ file: new File(['texto'], 'anexo.txt'), medicaoId: 'm', tipo: 'medicao' })).rejects.toThrow('Envie um PDF'); });
    expect(invoke).not.toHaveBeenCalled();
  });
  it('não informa sucesso quando o serviço retorna falha', async () => {
    const { result } = setup();
    invoke.mockResolvedValue({ data: { error: 'Sem permissão' }, error: null });
    await act(async () => { await expect(result.current.mutateAsync({ file: new File(['%PDF-1.7'], 'anexo.pdf'), medicaoId: 'm', tipo: 'fotografico' })).rejects.toThrow('Sem permissão'); });
  });
});