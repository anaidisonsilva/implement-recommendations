export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      audit_logs: {
        Row: {
          action: string
          changed_fields: string[] | null
          created_at: string
          id: string
          ip_address: string | null
          new_data: Json | null
          old_data: Json | null
          record_id: string
          table_name: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          changed_fields?: string[] | null
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id: string
          table_name: string
          user_id?: string | null
        }
        Update: {
          action?: string
          changed_fields?: string[] | null
          created_at?: string
          id?: string
          ip_address?: string | null
          new_data?: Json | null
          old_data?: Json | null
          record_id?: string
          table_name?: string
          user_id?: string | null
        }
        Relationships: []
      }
      cronograma_itens: {
        Row: {
          created_at: string
          data_fim: string
          data_inicio: string
          etapa: string
          id: string
          percentual_conclusao: number
          plano_trabalho_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data_fim: string
          data_inicio: string
          etapa: string
          id?: string
          percentual_conclusao?: number
          plano_trabalho_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data_fim?: string
          data_inicio?: string
          etapa?: string
          id?: string
          percentual_conclusao?: number
          plano_trabalho_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cronograma_itens_plano_trabalho_id_fkey"
            columns: ["plano_trabalho_id"]
            isOneToOne: false
            referencedRelation: "planos_trabalho"
            referencedColumns: ["id"]
          },
        ]
      }
      documentos: {
        Row: {
          created_at: string
          emenda_id: string | null
          id: string
          nome: string
          plano_trabalho_id: string | null
          tipo: string
          uploaded_by: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          emenda_id?: string | null
          id?: string
          nome: string
          plano_trabalho_id?: string | null
          tipo: string
          uploaded_by?: string | null
          url: string
        }
        Update: {
          created_at?: string
          emenda_id?: string | null
          id?: string
          nome?: string
          plano_trabalho_id?: string | null
          tipo?: string
          uploaded_by?: string | null
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "documentos_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "documentos_plano_trabalho_id_fkey"
            columns: ["plano_trabalho_id"]
            isOneToOne: false
            referencedRelation: "planos_trabalho"
            referencedColumns: ["id"]
          },
        ]
      }
      emendas: {
        Row: {
          anuencia_previa_sus: boolean | null
          banco: string | null
          cnpj_recebedor: string
          conta_corrente: string | null
          contrapartida: number | null
          created_at: string
          created_by: string | null
          data_disponibilizacao: string
          data_fim_vigencia: string | null
          data_inicio_vigencia: string | null
          esfera: Database["public"]["Enums"]["esfera_emenda"]
          especial: boolean
          estado: string
          forma_repasse:
            | Database["public"]["Enums"]["forma_repasse_emenda"]
            | null
          funcao_governo: string | null
          gestor_responsavel: string
          grupo_natureza_despesa: string
          id: string
          municipio: string
          nome_concedente: string | null
          nome_parlamentar: string | null
          nome_recebedor: string
          numero: string | null
          numero_convenio: string | null
          numero_plano_acao: string | null
          numero_proposta: string | null
          objeto: string
          prefeitura_id: string | null
          programa: boolean
          status: Database["public"]["Enums"]["status_emenda"]
          tipo_concedente: Database["public"]["Enums"]["tipo_concedente"]
          tipo_recebedor: Database["public"]["Enums"]["tipo_recebedor"]
          updated_at: string
          valor: number
          valor_empenhado: number
          valor_executado: number
          valor_liquidado: number
          valor_pago: number
          valor_repassado: number
        }
        ComputedFields: never
        Insert: {
          anuencia_previa_sus?: boolean | null
          banco?: string | null
          cnpj_recebedor: string
          conta_corrente?: string | null
          contrapartida?: number | null
          created_at?: string
          created_by?: string | null
          data_disponibilizacao: string
          data_fim_vigencia?: string | null
          data_inicio_vigencia?: string | null
          esfera?: Database["public"]["Enums"]["esfera_emenda"]
          especial?: boolean
          estado?: string
          forma_repasse?:
            | Database["public"]["Enums"]["forma_repasse_emenda"]
            | null
          funcao_governo?: string | null
          gestor_responsavel: string
          grupo_natureza_despesa: string
          id?: string
          municipio: string
          nome_concedente?: string | null
          nome_parlamentar?: string | null
          nome_recebedor: string
          numero?: string | null
          numero_convenio?: string | null
          numero_plano_acao?: string | null
          numero_proposta?: string | null
          objeto: string
          prefeitura_id?: string | null
          programa?: boolean
          status?: Database["public"]["Enums"]["status_emenda"]
          tipo_concedente: Database["public"]["Enums"]["tipo_concedente"]
          tipo_recebedor: Database["public"]["Enums"]["tipo_recebedor"]
          updated_at?: string
          valor: number
          valor_empenhado?: number
          valor_executado?: number
          valor_liquidado?: number
          valor_pago?: number
          valor_repassado?: number
        }
        Update: {
          anuencia_previa_sus?: boolean | null
          banco?: string | null
          cnpj_recebedor?: string
          conta_corrente?: string | null
          contrapartida?: number | null
          created_at?: string
          created_by?: string | null
          data_disponibilizacao?: string
          data_fim_vigencia?: string | null
          data_inicio_vigencia?: string | null
          esfera?: Database["public"]["Enums"]["esfera_emenda"]
          especial?: boolean
          estado?: string
          forma_repasse?:
            | Database["public"]["Enums"]["forma_repasse_emenda"]
            | null
          funcao_governo?: string | null
          gestor_responsavel?: string
          grupo_natureza_despesa?: string
          id?: string
          municipio?: string
          nome_concedente?: string | null
          nome_parlamentar?: string | null
          nome_recebedor?: string
          numero?: string | null
          numero_convenio?: string | null
          numero_plano_acao?: string | null
          numero_proposta?: string | null
          objeto?: string
          prefeitura_id?: string | null
          programa?: boolean
          status?: Database["public"]["Enums"]["status_emenda"]
          tipo_concedente?: Database["public"]["Enums"]["tipo_concedente"]
          tipo_recebedor?: Database["public"]["Enums"]["tipo_recebedor"]
          updated_at?: string
          valor?: number
          valor_empenhado?: number
          valor_executado?: number
          valor_liquidado?: number
          valor_pago?: number
          valor_repassado?: number
        }
        Relationships: [
          {
            foreignKeyName: "emendas_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emendas_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras_publicas"
            referencedColumns: ["id"]
          },
        ]
      }
      empresas_licitacao: {
        Row: {
          cnpj: string
          created_at: string
          created_by: string | null
          emenda_id: string
          id: string
          nome_empresa: string
          numero_empenho: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cnpj: string
          created_at?: string
          created_by?: string | null
          emenda_id: string
          id?: string
          nome_empresa: string
          numero_empenho?: string | null
          updated_at?: string
        }
        Update: {
          cnpj?: string
          created_at?: string
          created_by?: string | null
          emenda_id?: string
          id?: string
          nome_empresa?: string
          numero_empenho?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "empresas_licitacao_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "empresas_licitacao_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas_publicas"
            referencedColumns: ["id"]
          },
        ]
      }
      faturas: {
        Row: {
          asaas_payment_id: string | null
          created_at: string
          data_pagamento: string | null
          data_vencimento: string
          id: string
          linha_digitavel: string | null
          mes_referencia: string
          prefeitura_id: string
          status: string
          updated_at: string
          url_boleto: string | null
          url_boleto_pdf: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          asaas_payment_id?: string | null
          created_at?: string
          data_pagamento?: string | null
          data_vencimento: string
          id?: string
          linha_digitavel?: string | null
          mes_referencia: string
          prefeitura_id: string
          status?: string
          updated_at?: string
          url_boleto?: string | null
          url_boleto_pdf?: string | null
          valor: number
        }
        Update: {
          asaas_payment_id?: string | null
          created_at?: string
          data_pagamento?: string | null
          data_vencimento?: string
          id?: string
          linha_digitavel?: string | null
          mes_referencia?: string
          prefeitura_id?: string
          status?: string
          updated_at?: string
          url_boleto?: string | null
          url_boleto_pdf?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "faturas_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "faturas_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras_publicas"
            referencedColumns: ["id"]
          },
        ]
      }
      obra_itens: {
        Row: {
          codigo: string | null
          created_at: string
          descricao: string
          id: string
          lote: string | null
          numero_item: number
          obra_id: string
          quantidade: number
          quantidade_executada: number | null
          unidade: string | null
          valor_total_pago: number | null
          valor_unitario_contratado: number | null
          valor_unitario_estimado: number
          valor_unitario_pago: number | null
        }
        ComputedFields: never
        Insert: {
          codigo?: string | null
          created_at?: string
          descricao: string
          id?: string
          lote?: string | null
          numero_item: number
          obra_id: string
          quantidade?: number
          quantidade_executada?: number | null
          unidade?: string | null
          valor_total_pago?: never
          valor_unitario_contratado?: number | null
          valor_unitario_estimado?: number
          valor_unitario_pago?: number | null
        }
        Update: {
          codigo?: string | null
          created_at?: string
          descricao?: string
          id?: string
          lote?: string | null
          numero_item?: number
          obra_id?: string
          quantidade?: number
          quantidade_executada?: number | null
          unidade?: string | null
          valor_total_pago?: never
          valor_unitario_contratado?: number | null
          valor_unitario_estimado?: number
          valor_unitario_pago?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "obra_itens_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      obra_medicao_itens: {
        Row: {
          id: string
          item_id: string
          medicao_id: string
          preco_pago: number
          quantidade: number
          total_pago: number | null
        }
        ComputedFields: never
        Insert: {
          id?: string
          item_id: string
          medicao_id: string
          preco_pago: number
          quantidade: number
          total_pago?: never
        }
        Update: {
          id?: string
          item_id?: string
          medicao_id?: string
          preco_pago?: number
          quantidade?: number
          total_pago?: never
        }
        Relationships: [
          {
            foreignKeyName: "obra_medicao_itens_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "obra_itens"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obra_medicao_itens_medicao_id_fkey"
            columns: ["medicao_id"]
            isOneToOne: false
            referencedRelation: "obra_medicoes"
            referencedColumns: ["id"]
          },
        ]
      }
      obra_medicoes: {
        Row: {
          created_at: string
          created_by: string | null
          data_medicao: string
          descricao: string | null
          foto_url: string | null
          id: string
          medicao_pdf_url: string | null
          obra_id: string
          percentual: number
          relatorio_fotografico_pdf_url: string | null
          valor_medido: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_medicao: string
          descricao?: string | null
          foto_url?: string | null
          id?: string
          medicao_pdf_url?: string | null
          obra_id: string
          percentual?: number
          relatorio_fotografico_pdf_url?: string | null
          valor_medido?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_medicao?: string
          descricao?: string | null
          foto_url?: string | null
          id?: string
          medicao_pdf_url?: string | null
          obra_id?: string
          percentual?: number
          relatorio_fotografico_pdf_url?: string | null
          valor_medido?: number
        }
        Relationships: [
          {
            foreignKeyName: "obra_medicoes_obra_id_fkey"
            columns: ["obra_id"]
            isOneToOne: false
            referencedRelation: "obras"
            referencedColumns: ["id"]
          },
        ]
      }
      obras: {
        Row: {
          cnpj_contratada: string | null
          created_at: string
          created_by: string | null
          data_conclusao: string | null
          data_inicio: string | null
          data_prevista_termino: string | null
          descricao: string | null
          emenda_id: string | null
          empresa_contratada: string | null
          fiscal_responsavel: string | null
          fonte_recurso: string | null
          id: string
          latitude: number | null
          localizacao: string | null
          longitude: number | null
          modalidade_licitacao: string | null
          motivo_paralisacao: string | null
          numero_contrato: string | null
          numero_processo_licitatorio: string | null
          objeto: string
          percentual_execucao: number
          prefeitura_id: string
          situacao: Database["public"]["Enums"]["situacao_obra"]
          updated_at: string
          valor_aditivos: number
          valor_contratado: number
          valor_pago: number
        }
        ComputedFields: never
        Insert: {
          cnpj_contratada?: string | null
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          data_prevista_termino?: string | null
          descricao?: string | null
          emenda_id?: string | null
          empresa_contratada?: string | null
          fiscal_responsavel?: string | null
          fonte_recurso?: string | null
          id?: string
          latitude?: number | null
          localizacao?: string | null
          longitude?: number | null
          modalidade_licitacao?: string | null
          motivo_paralisacao?: string | null
          numero_contrato?: string | null
          numero_processo_licitatorio?: string | null
          objeto: string
          percentual_execucao?: number
          prefeitura_id: string
          situacao?: Database["public"]["Enums"]["situacao_obra"]
          updated_at?: string
          valor_aditivos?: number
          valor_contratado?: number
          valor_pago?: number
        }
        Update: {
          cnpj_contratada?: string | null
          created_at?: string
          created_by?: string | null
          data_conclusao?: string | null
          data_inicio?: string | null
          data_prevista_termino?: string | null
          descricao?: string | null
          emenda_id?: string | null
          empresa_contratada?: string | null
          fiscal_responsavel?: string | null
          fonte_recurso?: string | null
          id?: string
          latitude?: number | null
          localizacao?: string | null
          longitude?: number | null
          modalidade_licitacao?: string | null
          motivo_paralisacao?: string | null
          numero_contrato?: string | null
          numero_processo_licitatorio?: string | null
          objeto?: string
          percentual_execucao?: number
          prefeitura_id?: string
          situacao?: Database["public"]["Enums"]["situacao_obra"]
          updated_at?: string
          valor_aditivos?: number
          valor_contratado?: number
          valor_pago?: number
        }
        Relationships: [
          {
            foreignKeyName: "obras_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas_publicas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "obras_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras_publicas"
            referencedColumns: ["id"]
          },
        ]
      }
      pagamentos: {
        Row: {
          created_at: string
          created_by: string | null
          data_pagamento: string
          descricao: string | null
          empresa_id: string
          id: string
          numero_empenho: string | null
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          data_pagamento: string
          descricao?: string | null
          empresa_id: string
          id?: string
          numero_empenho?: string | null
          updated_at?: string
          valor: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          data_pagamento?: string
          descricao?: string | null
          empresa_id?: string
          id?: string
          numero_empenho?: string | null
          updated_at?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagamentos_empresa_id_fkey"
            columns: ["empresa_id"]
            isOneToOne: false
            referencedRelation: "empresas_licitacao"
            referencedColumns: ["id"]
          },
        ]
      }
      planos_trabalho: {
        Row: {
          created_at: string
          created_by: string | null
          emenda_id: string
          estimativa_recursos: number
          finalidade: string
          id: string
          objeto: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          emenda_id: string
          estimativa_recursos: number
          finalidade: string
          id?: string
          objeto: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          emenda_id?: string
          estimativa_recursos?: number
          finalidade?: string
          id?: string
          objeto?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "planos_trabalho_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "planos_trabalho_emenda_id_fkey"
            columns: ["emenda_id"]
            isOneToOne: false
            referencedRelation: "emendas_publicas"
            referencedColumns: ["id"]
          },
        ]
      }
      prefeituras: {
        Row: {
          asaas_customer_id: string | null
          ativo: boolean
          cnpj: string | null
          created_at: string
          estado: string
          id: string
          is_teste: boolean
          logo_url: string | null
          mostrar_obras_publico: boolean
          municipio: string
          nome: string
          slug: string
          updated_at: string
          valor_plano: number | null
        }
        ComputedFields: never
        Insert: {
          asaas_customer_id?: string | null
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          estado?: string
          id?: string
          is_teste?: boolean
          logo_url?: string | null
          mostrar_obras_publico?: boolean
          municipio: string
          nome: string
          slug: string
          updated_at?: string
          valor_plano?: number | null
        }
        Update: {
          asaas_customer_id?: string | null
          ativo?: boolean
          cnpj?: string | null
          created_at?: string
          estado?: string
          id?: string
          is_teste?: boolean
          logo_url?: string | null
          mostrar_obras_publico?: boolean
          municipio?: string
          nome?: string
          slug?: string
          updated_at?: string
          valor_plano?: number | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          cargo: string | null
          created_at: string
          email: string | null
          id: string
          nome_completo: string
          orgao_setor: string | null
          telefone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cargo?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome_completo: string
          orgao_setor?: string | null
          telefone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          cargo?: string | null
          created_at?: string
          email?: string | null
          id?: string
          nome_completo?: string
          orgao_setor?: string | null
          telefone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value: string
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          prefeitura_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          prefeitura_id?: string | null
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          prefeitura_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_roles_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_roles_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras_publicas"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      emendas_publicas: {
        Row: {
          anuencia_previa_sus: boolean | null
          cnpj_recebedor: string | null
          contrapartida: number | null
          created_at: string | null
          data_disponibilizacao: string | null
          data_fim_vigencia: string | null
          data_inicio_vigencia: string | null
          especial: boolean | null
          estado: string | null
          forma_repasse:
            | Database["public"]["Enums"]["forma_repasse_emenda"]
            | null
          gestor_responsavel: string | null
          grupo_natureza_despesa: string | null
          id: string | null
          municipio: string | null
          nome_concedente: string | null
          nome_parlamentar: string | null
          nome_recebedor: string | null
          numero: string | null
          numero_convenio: string | null
          numero_plano_acao: string | null
          numero_proposta: string | null
          objeto: string | null
          prefeitura_id: string | null
          programa: boolean | null
          status: Database["public"]["Enums"]["status_emenda"] | null
          tipo_concedente: Database["public"]["Enums"]["tipo_concedente"] | null
          tipo_recebedor: Database["public"]["Enums"]["tipo_recebedor"] | null
          updated_at: string | null
          valor: number | null
          valor_executado: number | null
        }
        ComputedFields: never
        Insert: {
          anuencia_previa_sus?: boolean | null
          cnpj_recebedor?: string | null
          contrapartida?: number | null
          created_at?: string | null
          data_disponibilizacao?: string | null
          data_fim_vigencia?: string | null
          data_inicio_vigencia?: string | null
          especial?: boolean | null
          estado?: string | null
          forma_repasse?:
            | Database["public"]["Enums"]["forma_repasse_emenda"]
            | null
          gestor_responsavel?: string | null
          grupo_natureza_despesa?: string | null
          id?: string | null
          municipio?: string | null
          nome_concedente?: string | null
          nome_parlamentar?: string | null
          nome_recebedor?: string | null
          numero?: string | null
          numero_convenio?: string | null
          numero_plano_acao?: string | null
          numero_proposta?: string | null
          objeto?: string | null
          prefeitura_id?: string | null
          programa?: boolean | null
          status?: Database["public"]["Enums"]["status_emenda"] | null
          tipo_concedente?:
            | Database["public"]["Enums"]["tipo_concedente"]
            | null
          tipo_recebedor?: Database["public"]["Enums"]["tipo_recebedor"] | null
          updated_at?: string | null
          valor?: number | null
          valor_executado?: number | null
        }
        Update: {
          anuencia_previa_sus?: boolean | null
          cnpj_recebedor?: string | null
          contrapartida?: number | null
          created_at?: string | null
          data_disponibilizacao?: string | null
          data_fim_vigencia?: string | null
          data_inicio_vigencia?: string | null
          especial?: boolean | null
          estado?: string | null
          forma_repasse?:
            | Database["public"]["Enums"]["forma_repasse_emenda"]
            | null
          gestor_responsavel?: string | null
          grupo_natureza_despesa?: string | null
          id?: string | null
          municipio?: string | null
          nome_concedente?: string | null
          nome_parlamentar?: string | null
          nome_recebedor?: string | null
          numero?: string | null
          numero_convenio?: string | null
          numero_plano_acao?: string | null
          numero_proposta?: string | null
          objeto?: string | null
          prefeitura_id?: string | null
          programa?: boolean | null
          status?: Database["public"]["Enums"]["status_emenda"] | null
          tipo_concedente?:
            | Database["public"]["Enums"]["tipo_concedente"]
            | null
          tipo_recebedor?: Database["public"]["Enums"]["tipo_recebedor"] | null
          updated_at?: string | null
          valor?: number | null
          valor_executado?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "emendas_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "emendas_prefeitura_id_fkey"
            columns: ["prefeitura_id"]
            isOneToOne: false
            referencedRelation: "prefeituras_publicas"
            referencedColumns: ["id"]
          },
        ]
      }
      prefeituras_publicas: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          estado: string | null
          id: string | null
          is_teste: boolean | null
          logo_url: string | null
          municipio: string | null
          nome: string | null
          slug: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          estado?: string | null
          id?: string | null
          is_teste?: boolean | null
          logo_url?: string | null
          municipio?: string | null
          nome?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          estado?: string | null
          id?: string | null
          is_teste?: boolean | null
          logo_url?: string | null
          municipio?: string | null
          nome?: string | null
          slug?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      configurar_menu_obras: {
        Args: { _mostrar: boolean; _prefeitura_id: string }
        Returns: boolean
      }
      get_user_prefeitura: { Args: { _user_id: string }; Returns: string }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      salvar_execucao_itens: {
        Args: { _itens: Json; _obra_id: string }
        Returns: undefined
      }
      salvar_medicao_itens: {
        Args: {
          _data: string
          _descricao: string
          _foto: string
          _itens: Json
          _medicao_id: string
          _obra_id: string
          _percentual: number
        }
        Returns: string
      }
      substituir_itens_obra: {
        Args: { _itens: Json; _obra_id: string }
        Returns: undefined
      }
      user_belongs_to_prefeitura: {
        Args: { _prefeitura_id: string; _user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "super_admin" | "prefeitura_admin" | "prefeitura_user"
      esfera_emenda: "federal" | "estadual" | "municipal"
      forma_repasse_emenda:
        | "transferencia_especial"
        | "convenio"
        | "fundo_a_fundo"
      situacao_obra:
        | "nao_iniciada"
        | "em_andamento"
        | "paralisada"
        | "concluida"
        | "cancelada"
      status_emenda:
        | "pendente"
        | "aprovado"
        | "em_execucao"
        | "concluido"
        | "cancelado"
      tipo_concedente: "parlamentar" | "comissao" | "bancada" | "outro"
      tipo_recebedor:
        | "administracao_publica"
        | "entidade_sem_fins_lucrativos"
        | "consorcio_publico"
        | "pessoa_juridica_privada"
        | "outro"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["super_admin", "prefeitura_admin", "prefeitura_user"],
      esfera_emenda: ["federal", "estadual", "municipal"],
      forma_repasse_emenda: [
        "transferencia_especial",
        "convenio",
        "fundo_a_fundo",
      ],
      situacao_obra: [
        "nao_iniciada",
        "em_andamento",
        "paralisada",
        "concluida",
        "cancelada",
      ],
      status_emenda: [
        "pendente",
        "aprovado",
        "em_execucao",
        "concluido",
        "cancelado",
      ],
      tipo_concedente: ["parlamentar", "comissao", "bancada", "outro"],
      tipo_recebedor: [
        "administracao_publica",
        "entidade_sem_fins_lucrativos",
        "consorcio_publico",
        "pessoa_juridica_privada",
        "outro",
      ],
    },
  },
} as const
