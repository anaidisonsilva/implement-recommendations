import { renderHook, act, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useUpdateMenuObras } from './usePrefeituras';

const { rpc, success, error } = vi.hoisted(() => ({ rpc: vi.fn(), success: vi.fn(), error: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc } }));
vi.mock('sonner', () => ({ toast: { success, error } }));

const setup = () => {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  const invalidate = vi.spyOn(client, 'invalidateQueries');
  const hook = renderHook(() => useUpdateMenuObras(), { wrapper: ({ children }) => <QueryClientProvider client={client}>{children}</QueryClientProvider> });
  return { ...hook, invalidate };
};

describe('preferência do menu Obras', () => {
  beforeEach(() => vi.clearAllMocks());
  it('oculta o menu pela operação exclusiva e atualiza os dados públicos', async () => {
    rpc.mockResolvedValue({ data: false, error: null });
    const { result, invalidate } = setup();
    await act(async () => { await result.current.mutateAsync({ id: 'prefeitura-1', mostrar: false }); });
    expect(rpc).toHaveBeenCalledWith('configurar_menu_obras', { _prefeitura_id: 'prefeitura-1', _mostrar: false });
    expect(invalidate).toHaveBeenCalledWith({ queryKey: ['prefeitura'] });
    expect(success).toHaveBeenCalledWith('Menu Obras oculto no portal público.');
  });
  it('não anuncia sucesso quando o servidor recusa por permissão ou faturamento', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'Alteração bloqueada: há fatura vencida há mais de 10 dias.' } });
    const { result } = setup();
    act(() => result.current.mutate({ id: 'prefeitura-1', mostrar: false }));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(success).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith('Alteração bloqueada: há fatura vencida há mais de 10 dias.');
  });
  it('recusa confirmação incompatível em vez de aparentar que salvou', async () => {
    rpc.mockResolvedValue({ data: true, error: null });
    const { result } = setup();
    act(() => result.current.mutate({ id: 'prefeitura-1', mostrar: false }));
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(success).not.toHaveBeenCalled();
  });
});