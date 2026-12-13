import { describe, expect, it } from 'vitest';
import { menuObrasPublicoVisivel } from './obras';

describe('visibilidade do menu público de Obras', () => {
  it('mostra o menu por padrão e oculta somente quando a prefeitura desativa a opção', () => {
    expect(menuObrasPublicoVisivel({ mostrar_obras_publico: true })).toBe(true);
    expect(menuObrasPublicoVisivel({ mostrar_obras_publico: null })).toBe(true);
    expect(menuObrasPublicoVisivel({})).toBe(true);
    expect(menuObrasPublicoVisivel({ mostrar_obras_publico: false })).toBe(false);
  });
});
