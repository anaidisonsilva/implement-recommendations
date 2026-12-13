ALTER TABLE public.prefeituras
  ADD COLUMN IF NOT EXISTS mostrar_obras_publico boolean NOT NULL DEFAULT true;

COMMENT ON COLUMN public.prefeituras.mostrar_obras_publico IS 'Controla a exibição do menu Obras no portal público da prefeitura.';