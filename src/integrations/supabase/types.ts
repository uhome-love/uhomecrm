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
      _pilot_backfill_2026_07_26: {
        Row: {
          complexidade_after: number | null
          complexidade_before: number | null
          emp_canonico_after: string | null
          emp_canonico_before: string | null
          empreendimento: string | null
          id: string
          oportunidade_after: number | null
          oportunidade_before: number | null
        }
        ComputedFields: never
        Insert: {
          complexidade_after?: number | null
          complexidade_before?: number | null
          emp_canonico_after?: string | null
          emp_canonico_before?: string | null
          empreendimento?: string | null
          id: string
          oportunidade_after?: number | null
          oportunidade_before?: number | null
        }
        Update: {
          complexidade_after?: number | null
          complexidade_before?: number | null
          emp_canonico_after?: string | null
          emp_canonico_before?: string | null
          empreendimento?: string | null
          id?: string
          oportunidade_after?: number | null
          oportunidade_before?: number | null
        }
        Relationships: []
      }
      _rollback_andressa_2026_08_12: {
        Row: {
          arquivado: boolean | null
          criado_em: string
          lead_id: string
          stage_id: string | null
          tipo_descarte: string | null
        }
        ComputedFields: never
        Insert: {
          arquivado?: boolean | null
          criado_em?: string
          lead_id: string
          stage_id?: string | null
          tipo_descarte?: string | null
        }
        Update: {
          arquivado?: boolean | null
          criado_em?: string
          lead_id?: string
          stage_id?: string | null
          tipo_descarte?: string | null
        }
        Relationships: []
      }
      _rollback_leo_2026_08_12: {
        Row: {
          arquivado: boolean | null
          corretor_id: string | null
          criado_em: string
          flag_status: Json | null
          id: string
          motivo_descarte: string | null
          stage_id: string | null
          tipo_descarte: string | null
        }
        ComputedFields: never
        Insert: {
          arquivado?: boolean | null
          corretor_id?: string | null
          criado_em?: string
          flag_status?: Json | null
          id: string
          motivo_descarte?: string | null
          stage_id?: string | null
          tipo_descarte?: string | null
        }
        Update: {
          arquivado?: boolean | null
          corretor_id?: string | null
          criado_em?: string
          flag_status?: Json | null
          id?: string
          motivo_descarte?: string | null
          stage_id?: string | null
          tipo_descarte?: string | null
        }
        Relationships: []
      }
      _rollback_pos_visita_2026_08_12: {
        Row: {
          backed_up_at: string
          corretor_id: string | null
          flag_status: Json | null
          id: string
          motivo_descarte: string | null
          motivo_descarte_code: string | null
          nome: string | null
          stage_changed_at: string | null
          stage_id: string | null
          tipo_descarte: string | null
          ultimo_toque_at: string | null
        }
        ComputedFields: never
        Insert: {
          backed_up_at?: string
          corretor_id?: string | null
          flag_status?: Json | null
          id: string
          motivo_descarte?: string | null
          motivo_descarte_code?: string | null
          nome?: string | null
          stage_changed_at?: string | null
          stage_id?: string | null
          tipo_descarte?: string | null
          ultimo_toque_at?: string | null
        }
        Update: {
          backed_up_at?: string
          corretor_id?: string | null
          flag_status?: Json | null
          id?: string
          motivo_descarte?: string | null
          motivo_descarte_code?: string | null
          nome?: string | null
          stage_changed_at?: string | null
          stage_id?: string | null
          tipo_descarte?: string | null
          ultimo_toque_at?: string | null
        }
        Relationships: []
      }
      academia_aulas: {
        Row: {
          conteudo: Json | null
          conteudo_url: string | null
          created_at: string | null
          descricao: string | null
          duracao_minutos: number | null
          id: string
          obrigatoria: boolean | null
          ordem: number | null
          tipo: string
          titulo: string
          trilha_id: string | null
          xp_recompensa: number | null
          youtube_id: string | null
        }
        ComputedFields: never
        Insert: {
          conteudo?: Json | null
          conteudo_url?: string | null
          created_at?: string | null
          descricao?: string | null
          duracao_minutos?: number | null
          id?: string
          obrigatoria?: boolean | null
          ordem?: number | null
          tipo: string
          titulo: string
          trilha_id?: string | null
          xp_recompensa?: number | null
          youtube_id?: string | null
        }
        Update: {
          conteudo?: Json | null
          conteudo_url?: string | null
          created_at?: string | null
          descricao?: string | null
          duracao_minutos?: number | null
          id?: string
          obrigatoria?: boolean | null
          ordem?: number | null
          tipo?: string
          titulo?: string
          trilha_id?: string | null
          xp_recompensa?: number | null
          youtube_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academia_aulas_trilha_id_fkey"
            columns: ["trilha_id"]
            isOneToOne: false
            referencedRelation: "academia_trilhas"
            referencedColumns: ["id"]
          },
        ]
      }
      academia_certificados: {
        Row: {
          auth_user_id: string | null
          codigo: string | null
          corretor_id: string | null
          emitido_at: string | null
          id: string
          trilha_id: string | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          codigo?: string | null
          corretor_id?: string | null
          emitido_at?: string | null
          id?: string
          trilha_id?: string | null
        }
        Update: {
          auth_user_id?: string | null
          codigo?: string | null
          corretor_id?: string | null
          emitido_at?: string | null
          id?: string
          trilha_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "academia_certificados_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academia_certificados_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "academia_certificados_trilha_id_fkey"
            columns: ["trilha_id"]
            isOneToOne: false
            referencedRelation: "academia_trilhas"
            referencedColumns: ["id"]
          },
        ]
      }
      academia_checklist: {
        Row: {
          aula_id: string | null
          id: string
          item: string
          ordem: number | null
        }
        ComputedFields: never
        Insert: {
          aula_id?: string | null
          id?: string
          item: string
          ordem?: number | null
        }
        Update: {
          aula_id?: string | null
          id?: string
          item?: string
          ordem?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "academia_checklist_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "academia_aulas"
            referencedColumns: ["id"]
          },
        ]
      }
      academia_progresso: {
        Row: {
          aula_id: string | null
          auth_user_id: string | null
          checklist_items: Json | null
          concluida_at: string | null
          corretor_id: string | null
          created_at: string | null
          id: string
          quiz_score: number | null
          status: string | null
          trilha_id: string | null
          xp_ganho: number | null
        }
        ComputedFields: never
        Insert: {
          aula_id?: string | null
          auth_user_id?: string | null
          checklist_items?: Json | null
          concluida_at?: string | null
          corretor_id?: string | null
          created_at?: string | null
          id?: string
          quiz_score?: number | null
          status?: string | null
          trilha_id?: string | null
          xp_ganho?: number | null
        }
        Update: {
          aula_id?: string | null
          auth_user_id?: string | null
          checklist_items?: Json | null
          concluida_at?: string | null
          corretor_id?: string | null
          created_at?: string | null
          id?: string
          quiz_score?: number | null
          status?: string | null
          trilha_id?: string | null
          xp_ganho?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "academia_progresso_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "academia_aulas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academia_progresso_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academia_progresso_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "academia_progresso_trilha_id_fkey"
            columns: ["trilha_id"]
            isOneToOne: false
            referencedRelation: "academia_trilhas"
            referencedColumns: ["id"]
          },
        ]
      }
      academia_quiz: {
        Row: {
          aula_id: string | null
          explicacao: string | null
          id: string
          opcoes: NonNullable<Json>
          ordem: number | null
          pergunta: string
        }
        ComputedFields: never
        Insert: {
          aula_id?: string | null
          explicacao?: string | null
          id?: string
          opcoes: NonNullable<Json>
          ordem?: number | null
          pergunta: string
        }
        Update: {
          aula_id?: string | null
          explicacao?: string | null
          id?: string
          opcoes?: NonNullable<Json>
          ordem?: number | null
          pergunta?: string
        }
        Relationships: [
          {
            foreignKeyName: "academia_quiz_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "academia_aulas"
            referencedColumns: ["id"]
          },
        ]
      }
      academia_quiz_perguntas: {
        Row: {
          aula_id: string | null
          explicacao: string | null
          id: string
          opcao_a: string
          opcao_b: string
          opcao_c: string
          opcao_d: string
          ordem: number | null
          pergunta: string
          resposta_correta: string
        }
        ComputedFields: never
        Insert: {
          aula_id?: string | null
          explicacao?: string | null
          id?: string
          opcao_a: string
          opcao_b: string
          opcao_c: string
          opcao_d: string
          ordem?: number | null
          pergunta: string
          resposta_correta: string
        }
        Update: {
          aula_id?: string | null
          explicacao?: string | null
          id?: string
          opcao_a?: string
          opcao_b?: string
          opcao_c?: string
          opcao_d?: string
          ordem?: number | null
          pergunta?: string
          resposta_correta?: string
        }
        Relationships: [
          {
            foreignKeyName: "academia_quiz_perguntas_aula_id_fkey"
            columns: ["aula_id"]
            isOneToOne: false
            referencedRelation: "academia_aulas"
            referencedColumns: ["id"]
          },
        ]
      }
      academia_trilhas: {
        Row: {
          categoria: string | null
          created_at: string | null
          criado_por: string | null
          descricao: string | null
          id: string
          nivel: string | null
          ordem: number | null
          publicada: boolean | null
          thumbnail_url: string | null
          titulo: string
          visibilidade: string | null
          xp_total: number | null
        }
        ComputedFields: never
        Insert: {
          categoria?: string | null
          created_at?: string | null
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nivel?: string | null
          ordem?: number | null
          publicada?: boolean | null
          thumbnail_url?: string | null
          titulo: string
          visibilidade?: string | null
          xp_total?: number | null
        }
        Update: {
          categoria?: string | null
          created_at?: string | null
          criado_por?: string | null
          descricao?: string | null
          id?: string
          nivel?: string | null
          ordem?: number | null
          publicada?: boolean | null
          thumbnail_url?: string | null
          titulo?: string
          visibilidade?: string | null
          xp_total?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "academia_trilhas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "academia_trilhas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      acervo_mercado: {
        Row: {
          area_max: number | null
          area_min: number | null
          ativo: boolean | null
          atualizado_em: string | null
          bairro: string | null
          cidade: string | null
          comissao_corretor_pct: number | null
          created_at: string | null
          destaque: boolean | null
          diferenciais: string | null
          dorm_max: number | null
          dorm_min: number | null
          entrega: string | null
          estoque: number | null
          incorporadora: string | null
          link_orulo: string | null
          nome: string
          orulo_id: string
          preco_min: number | null
          pronto: boolean | null
          segmento: string | null
          status: string | null
          suites_max: number | null
          tipo: string | null
          vagas_max: number | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          area_max?: number | null
          area_min?: number | null
          ativo?: boolean | null
          atualizado_em?: string | null
          bairro?: string | null
          cidade?: string | null
          comissao_corretor_pct?: number | null
          created_at?: string | null
          destaque?: boolean | null
          diferenciais?: string | null
          dorm_max?: number | null
          dorm_min?: number | null
          entrega?: string | null
          estoque?: number | null
          incorporadora?: string | null
          link_orulo?: string | null
          nome: string
          orulo_id: string
          preco_min?: number | null
          pronto?: boolean | null
          segmento?: string | null
          status?: string | null
          suites_max?: number | null
          tipo?: string | null
          vagas_max?: number | null
          zona?: string | null
        }
        Update: {
          area_max?: number | null
          area_min?: number | null
          ativo?: boolean | null
          atualizado_em?: string | null
          bairro?: string | null
          cidade?: string | null
          comissao_corretor_pct?: number | null
          created_at?: string | null
          destaque?: boolean | null
          diferenciais?: string | null
          dorm_max?: number | null
          dorm_min?: number | null
          entrega?: string | null
          estoque?: number | null
          incorporadora?: string | null
          link_orulo?: string | null
          nome?: string
          orulo_id?: string
          preco_min?: number | null
          pronto?: boolean | null
          segmento?: string | null
          status?: string | null
          suites_max?: number | null
          tipo?: string | null
          vagas_max?: number | null
          zona?: string | null
        }
        Relationships: []
      }
      ai_call_sessions: {
        Row: {
          created_at: string | null
          created_by: string
          current_index: number | null
          delay_seconds: number | null
          id: string
          lista_ids: string[]
          queue_lead_ids: string[]
          result_filter: string | null
          status: string
          total_leads: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          created_by: string
          current_index?: number | null
          delay_seconds?: number | null
          id?: string
          lista_ids?: string[]
          queue_lead_ids?: string[]
          result_filter?: string | null
          status?: string
          total_leads?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          created_by?: string
          current_index?: number | null
          delay_seconds?: number | null
          id?: string
          lista_ids?: string[]
          queue_lead_ids?: string[]
          result_filter?: string | null
          status?: string
          total_leads?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      ai_calls: {
        Row: {
          agent_id: string | null
          contexto: string | null
          created_at: string
          duracao_segundos: number | null
          elevenlabs_conversation_id: string | null
          empreendimento: string | null
          finalizado_at: string | null
          id: string
          iniciado_por: string
          lead_id: string | null
          nome_lead: string | null
          resultado: string | null
          resumo_ia: string | null
          status: string
          telefone: string
          twilio_call_sid: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          contexto?: string | null
          created_at?: string
          duracao_segundos?: number | null
          elevenlabs_conversation_id?: string | null
          empreendimento?: string | null
          finalizado_at?: string | null
          id?: string
          iniciado_por: string
          lead_id?: string | null
          nome_lead?: string | null
          resultado?: string | null
          resumo_ia?: string | null
          status?: string
          telefone: string
          twilio_call_sid?: string | null
          updated_at?: string
        }
        Update: {
          agent_id?: string | null
          contexto?: string | null
          created_at?: string
          duracao_segundos?: number | null
          elevenlabs_conversation_id?: string | null
          empreendimento?: string | null
          finalizado_at?: string | null
          id?: string
          iniciado_por?: string
          lead_id?: string | null
          nome_lead?: string | null
          resultado?: string | null
          resumo_ia?: string | null
          status?: string
          telefone?: string
          twilio_call_sid?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "ai_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "ai_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "ai_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "ai_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "ai_calls_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      alertas_busca: {
        Row: {
          ativo: boolean
          canais: NonNullable<Json>
          corretor_id: string
          created_at: string
          filtros: NonNullable<Json>
          frequencia: string
          id: string
          nome: string
          query_ia: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          canais?: NonNullable<Json>
          corretor_id: string
          created_at?: string
          filtros?: NonNullable<Json>
          frequencia?: string
          id?: string
          nome: string
          query_ia?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          canais?: NonNullable<Json>
          corretor_id?: string
          created_at?: string
          filtros?: NonNullable<Json>
          frequencia?: string
          id?: string
          nome?: string
          query_ia?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      anuncio_materiais: {
        Row: {
          created_at: string
          empreendimento_codigo: string
          empreendimento_nome: string
          id: string
          mime_type: string | null
          nome_arquivo: string
          segmento: string
          tipo: string
          uploaded_by: string | null
          url: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empreendimento_codigo: string
          empreendimento_nome: string
          id?: string
          mime_type?: string | null
          nome_arquivo: string
          segmento: string
          tipo?: string
          uploaded_by?: string | null
          url: string
        }
        Update: {
          created_at?: string
          empreendimento_codigo?: string
          empreendimento_nome?: string
          id?: string
          mime_type?: string | null
          nome_arquivo?: string
          segmento?: string
          tipo?: string
          uploaded_by?: string | null
          url?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          acao: string
          antes: Json | null
          chave_unica: string | null
          created_at: string
          depois: Json | null
          descricao: string | null
          id: string
          modulo: string
          origem: string | null
          request_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          antes?: Json | null
          chave_unica?: string | null
          created_at?: string
          depois?: Json | null
          descricao?: string | null
          id?: string
          modulo: string
          origem?: string | null
          request_id?: string | null
          user_id: string
        }
        Update: {
          acao?: string
          antes?: Json | null
          chave_unica?: string | null
          created_at?: string
          depois?: Json | null
          descricao?: string | null
          id?: string
          modulo?: string
          origem?: string | null
          request_id?: string | null
          user_id?: string
        }
        Relationships: []
      }
      auth_telemetry: {
        Row: {
          build_hash: string | null
          created_at: string
          event_type: string
          extra: Json | null
          id: string
          ip: unknown
          origin: string | null
          raw_len: number | null
          reason: string | null
          session_id: string | null
          storage_key: string | null
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          build_hash?: string | null
          created_at?: string
          event_type: string
          extra?: Json | null
          id?: string
          ip?: unknown
          origin?: string | null
          raw_len?: number | null
          reason?: string | null
          session_id?: string | null
          storage_key?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          build_hash?: string | null
          created_at?: string
          event_type?: string
          extra?: Json | null
          id?: string
          ip?: unknown
          origin?: string | null
          raw_len?: number | null
          reason?: string | null
          session_id?: string | null
          storage_key?: string | null
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      backoffice_tasks: {
        Row: {
          categoria: string
          concluida_em: string | null
          created_at: string
          data: string
          id: string
          pontos: number
          status: string
          titulo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          concluida_em?: string | null
          created_at?: string
          data?: string
          id?: string
          pontos?: number
          status?: string
          titulo: string
          user_id: string
        }
        Update: {
          categoria?: string
          concluida_em?: string | null
          created_at?: string
          data?: string
          id?: string
          pontos?: number
          status?: string
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      bairros_zonas: {
        Row: {
          bairro: string
          bairro_norm: string
          cidade: string
          created_at: string
          id: string
          updated_at: string
          zona: string
        }
        ComputedFields: never
        Insert: {
          bairro: string
          bairro_norm: string
          cidade?: string
          created_at?: string
          id?: string
          updated_at?: string
          zona: string
        }
        Update: {
          bairro?: string
          bairro_norm?: string
          cidade?: string
          created_at?: string
          id?: string
          updated_at?: string
          zona?: string
        }
        Relationships: []
      }
      base_leads: {
        Row: {
          campanha: string | null
          created_at: string
          email: string | null
          email_key: string | null
          empreendimento_canonico_id: string | null
          empreendimento_texto: string | null
          external_id: string | null
          fonte_dado: string
          id: string
          nome: string | null
          observacoes: string | null
          oferta_ativa_lead_id: string | null
          opt_out: boolean
          opt_out_motivo: string | null
          pipeline_lead_id: string | null
          primeira_conversao_em: string | null
          primeiro_formulario: string | null
          produto_extinto: boolean
          situacao_crm: string
          sobrenome: string | null
          telefone: string | null
          telefone_key: string | null
          telefone_normalizado: string | null
          total_conversoes: number
          ultima_campanha_oa_id: string | null
          ultima_conversao_em: string | null
          ultima_liberacao_em: string | null
          ultimo_formulario: string | null
          updated_at: string
          vezes_trabalhado: number
        }
        ComputedFields: never
        Insert: {
          campanha?: string | null
          created_at?: string
          email?: string | null
          email_key?: string | null
          empreendimento_canonico_id?: string | null
          empreendimento_texto?: string | null
          external_id?: string | null
          fonte_dado?: string
          id?: string
          nome?: string | null
          observacoes?: string | null
          oferta_ativa_lead_id?: string | null
          opt_out?: boolean
          opt_out_motivo?: string | null
          pipeline_lead_id?: string | null
          primeira_conversao_em?: string | null
          primeiro_formulario?: string | null
          produto_extinto?: boolean
          situacao_crm?: string
          sobrenome?: string | null
          telefone?: string | null
          telefone_key?: string | null
          telefone_normalizado?: string | null
          total_conversoes?: number
          ultima_campanha_oa_id?: string | null
          ultima_conversao_em?: string | null
          ultima_liberacao_em?: string | null
          ultimo_formulario?: string | null
          updated_at?: string
          vezes_trabalhado?: number
        }
        Update: {
          campanha?: string | null
          created_at?: string
          email?: string | null
          email_key?: string | null
          empreendimento_canonico_id?: string | null
          empreendimento_texto?: string | null
          external_id?: string | null
          fonte_dado?: string
          id?: string
          nome?: string | null
          observacoes?: string | null
          oferta_ativa_lead_id?: string | null
          opt_out?: boolean
          opt_out_motivo?: string | null
          pipeline_lead_id?: string | null
          primeira_conversao_em?: string | null
          primeiro_formulario?: string | null
          produto_extinto?: boolean
          situacao_crm?: string
          sobrenome?: string | null
          telefone?: string | null
          telefone_key?: string | null
          telefone_normalizado?: string | null
          total_conversoes?: number
          ultima_campanha_oa_id?: string | null
          ultima_conversao_em?: string | null
          ultima_liberacao_em?: string | null
          ultimo_formulario?: string | null
          updated_at?: string
          vezes_trabalhado?: number
        }
        Relationships: [
          {
            foreignKeyName: "base_leads_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
        ]
      }
      base_leads_conversoes: {
        Row: {
          base_lead_id: string
          campanha: string | null
          convertido_em: string | null
          created_at: string
          empreendimento_canonico_id: string | null
          fonte_dado: string
          formulario: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          base_lead_id: string
          campanha?: string | null
          convertido_em?: string | null
          created_at?: string
          empreendimento_canonico_id?: string | null
          fonte_dado?: string
          formulario?: string | null
          id?: string
        }
        Update: {
          base_lead_id?: string
          campanha?: string | null
          convertido_em?: string | null
          created_at?: string
          empreendimento_canonico_id?: string | null
          fonte_dado?: string
          formulario?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "base_leads_conversoes_base_lead_id_fkey"
            columns: ["base_lead_id"]
            isOneToOne: false
            referencedRelation: "base_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "base_leads_conversoes_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
        ]
      }
      base_leads_form_map: {
        Row: {
          created_at: string
          empreendimento_canonico_id: string | null
          empreendimento_texto: string | null
          extinto: boolean
          formulario: string
          id: string
          revisado: boolean
          revisado_por: string | null
          total_leads: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empreendimento_canonico_id?: string | null
          empreendimento_texto?: string | null
          extinto?: boolean
          formulario: string
          id?: string
          revisado?: boolean
          revisado_por?: string | null
          total_leads?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          empreendimento_canonico_id?: string | null
          empreendimento_texto?: string | null
          extinto?: boolean
          formulario?: string
          id?: string
          revisado?: boolean
          revisado_por?: string | null
          total_leads?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "base_leads_form_map_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
        ]
      }
      base_leads_import_runs: {
        Row: {
          arquivo: string | null
          atualizados: number
          created_at: string
          criado_por: string | null
          duplicados_arquivo: number
          erro: string | null
          fonte_dado: string
          id: string
          ignorados: number
          novos: number
          status: string
          total_linhas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo?: string | null
          atualizados?: number
          created_at?: string
          criado_por?: string | null
          duplicados_arquivo?: number
          erro?: string | null
          fonte_dado?: string
          id?: string
          ignorados?: number
          novos?: number
          status?: string
          total_linhas?: number
          updated_at?: string
        }
        Update: {
          arquivo?: string | null
          atualizados?: number
          created_at?: string
          criado_por?: string | null
          duplicados_arquivo?: number
          erro?: string | null
          fonte_dado?: string
          id?: string
          ignorados?: number
          novos?: number
          status?: string
          total_linhas?: number
          updated_at?: string
        }
        Relationships: []
      }
      blocked_templates: {
        Row: {
          blocked_at: string
          blocked_by: string | null
          reason: string
          template_name: string
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string
          blocked_by?: string | null
          reason: string
          template_name: string
        }
        Update: {
          blocked_at?: string
          blocked_by?: string | null
          reason?: string
          template_name?: string
        }
        Relationships: []
      }
      bolsao_reservas: {
        Row: {
          cooldown_ate: string | null
          corretor_id: string | null
          created_at: string
          pipeline_lead_id: string
          porta: string
          reservado_ate: string | null
          tentativas: number
          ultimo_resultado: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cooldown_ate?: string | null
          corretor_id?: string | null
          created_at?: string
          pipeline_lead_id: string
          porta?: string
          reservado_ate?: string | null
          tentativas?: number
          ultimo_resultado?: string | null
          updated_at?: string
        }
        Update: {
          cooldown_ate?: string | null
          corretor_id?: string | null
          created_at?: string
          pipeline_lead_id?: string
          porta?: string
          reservado_ate?: string | null
          tentativas?: number
          ultimo_resultado?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      brevo_contacts: {
        Row: {
          brevo_id: string | null
          conversao_recente: string | null
          created_at: string | null
          data_conversao_recente: string | null
          data_criacao: string | null
          email: string | null
          id: string
          nome: string | null
          nome_completo: string | null
          primeira_conversao: string | null
          sobrenome: string | null
          telefone: string | null
          telefone_normalizado: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          brevo_id?: string | null
          conversao_recente?: string | null
          created_at?: string | null
          data_conversao_recente?: string | null
          data_criacao?: string | null
          email?: string | null
          id?: string
          nome?: string | null
          nome_completo?: string | null
          primeira_conversao?: string | null
          sobrenome?: string | null
          telefone?: string | null
          telefone_normalizado?: string | null
          updated_at?: string | null
        }
        Update: {
          brevo_id?: string | null
          conversao_recente?: string | null
          created_at?: string | null
          data_conversao_recente?: string | null
          data_criacao?: string | null
          email?: string | null
          id?: string
          nome?: string | null
          nome_completo?: string | null
          primeira_conversao?: string | null
          sobrenome?: string | null
          telefone?: string | null
          telefone_normalizado?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cadencia_sem_contato_passos: {
        Row: {
          acao: string
          canal: string
          created_at: string
          descartar: boolean
          espera_minutos: number
          numero: number
          texto_app: string
          texto_whatsapp: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          canal: string
          created_at?: string
          descartar?: boolean
          espera_minutos: number
          numero: number
          texto_app: string
          texto_whatsapp: string
          updated_at?: string
        }
        Update: {
          acao?: string
          canal?: string
          created_at?: string
          descartar?: boolean
          espera_minutos?: number
          numero?: number
          texto_app?: string
          texto_whatsapp?: string
          updated_at?: string
        }
        Relationships: []
      }
      campaign_clicks: {
        Row: {
          campanha: string
          canal: string
          created_at: string
          email: string | null
          error_message: string | null
          id: string
          ip_address: string | null
          lead_action: string | null
          nome: string | null
          origem: string
          pipeline_lead_id: string | null
          redirect_url: string | null
          redirected: boolean | null
          status: string
          tags: string[] | null
          telefone: string | null
          telefone_normalizado: string | null
          user_agent: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          campanha?: string
          canal?: string
          created_at?: string
          email?: string | null
          error_message?: string | null
          id?: string
          ip_address?: string | null
          lead_action?: string | null
          nome?: string | null
          origem?: string
          pipeline_lead_id?: string | null
          redirect_url?: string | null
          redirected?: boolean | null
          status?: string
          tags?: string[] | null
          telefone?: string | null
          telefone_normalizado?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          campanha?: string
          canal?: string
          created_at?: string
          email?: string | null
          error_message?: string | null
          id?: string
          ip_address?: string | null
          lead_action?: string | null
          nome?: string | null
          origem?: string
          pipeline_lead_id?: string | null
          redirect_url?: string | null
          redirected?: boolean | null
          status?: string
          tags?: string[] | null
          telefone?: string | null
          telefone_normalizado?: string | null
          user_agent?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaign_clicks_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "campaign_clicks_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "campaign_clicks_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_clicks_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "campaign_clicks_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "campaign_clicks_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "campaign_clicks_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      campanha_natal_metas: {
        Row: {
          meta_vgv: number
          meta_visitas_semana: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          meta_vgv?: number
          meta_visitas_semana?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          meta_vgv?: number
          meta_visitas_semana?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      campanha_summer_metas: {
        Row: {
          meta_vgv: number
          meta_visitas_semana: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          meta_vgv?: number
          meta_visitas_semana?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          meta_vgv?: number
          meta_visitas_semana?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      ceo_metas_mensais: {
        Row: {
          created_at: string
          gerente_id: string
          id: string
          mes: string
          meta_aproveitados: number | null
          meta_assinados: number | null
          meta_contratos: number | null
          meta_leads: number
          meta_ligacoes: number
          meta_negocios: number
          meta_propostas: number | null
          meta_vgv_assinado: number
          meta_visitas_marcadas: number
          meta_visitas_realizadas: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          gerente_id: string
          id?: string
          mes: string
          meta_aproveitados?: number | null
          meta_assinados?: number | null
          meta_contratos?: number | null
          meta_leads?: number
          meta_ligacoes?: number
          meta_negocios?: number
          meta_propostas?: number | null
          meta_vgv_assinado?: number
          meta_visitas_marcadas?: number
          meta_visitas_realizadas?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          gerente_id?: string
          id?: string
          mes?: string
          meta_aproveitados?: number | null
          meta_assinados?: number | null
          meta_contratos?: number | null
          meta_leads?: number
          meta_ligacoes?: number
          meta_negocios?: number
          meta_propostas?: number | null
          meta_vgv_assinado?: number
          meta_visitas_marcadas?: number
          meta_visitas_realizadas?: number
          updated_at?: string
        }
        Relationships: []
      }
      checkpoint_diario: {
        Row: {
          auth_user_id: string | null
          corretor_id: string
          created_at: string | null
          data: string
          id: string
          meta_aproveitados: number | null
          meta_ligacoes: number | null
          meta_visitas_marcar: number | null
          obs_dia: string | null
          obs_gerente: string | null
          presenca: string
          publicado: boolean | null
          res_aproveitados: number | null
          res_ligacoes: number | null
          res_propostas: number | null
          res_vgv: number | null
          res_visitas_marcadas: number | null
          res_visitas_realizadas: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          corretor_id: string
          created_at?: string | null
          data: string
          id?: string
          meta_aproveitados?: number | null
          meta_ligacoes?: number | null
          meta_visitas_marcar?: number | null
          obs_dia?: string | null
          obs_gerente?: string | null
          presenca?: string
          publicado?: boolean | null
          res_aproveitados?: number | null
          res_ligacoes?: number | null
          res_propostas?: number | null
          res_vgv?: number | null
          res_visitas_marcadas?: number | null
          res_visitas_realizadas?: number | null
          updated_at?: string | null
        }
        Update: {
          auth_user_id?: string | null
          corretor_id?: string
          created_at?: string | null
          data?: string
          id?: string
          meta_aproveitados?: number | null
          meta_ligacoes?: number | null
          meta_visitas_marcar?: number | null
          obs_dia?: string | null
          obs_gerente?: string | null
          presenca?: string
          publicado?: boolean | null
          res_aproveitados?: number | null
          res_ligacoes?: number | null
          res_propostas?: number | null
          res_vgv?: number | null
          res_visitas_marcadas?: number | null
          res_visitas_realizadas?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "checkpoint_diario_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoint_diario_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      checkpoint_lines: {
        Row: {
          checkpoint_id: string
          corretor_id: string
          created_at: string
          id: string
          meta_leads: number | null
          meta_ligacoes: number | null
          meta_presenca: string | null
          meta_propostas: number | null
          meta_vgv_assinado: number | null
          meta_vgv_gerado: number | null
          meta_visitas_marcadas: number | null
          meta_visitas_realizadas: number | null
          obs_dia: string | null
          obs_gerente: string | null
          real_leads: number | null
          real_ligacoes: number | null
          real_presenca: string | null
          real_propostas: number | null
          real_vgv_assinado: number | null
          real_vgv_gerado: number | null
          real_visitas_marcadas: number | null
          real_visitas_realizadas: number | null
          status_dia: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          checkpoint_id: string
          corretor_id: string
          created_at?: string
          id?: string
          meta_leads?: number | null
          meta_ligacoes?: number | null
          meta_presenca?: string | null
          meta_propostas?: number | null
          meta_vgv_assinado?: number | null
          meta_vgv_gerado?: number | null
          meta_visitas_marcadas?: number | null
          meta_visitas_realizadas?: number | null
          obs_dia?: string | null
          obs_gerente?: string | null
          real_leads?: number | null
          real_ligacoes?: number | null
          real_presenca?: string | null
          real_propostas?: number | null
          real_vgv_assinado?: number | null
          real_vgv_gerado?: number | null
          real_visitas_marcadas?: number | null
          real_visitas_realizadas?: number | null
          status_dia?: string | null
          updated_at?: string
        }
        Update: {
          checkpoint_id?: string
          corretor_id?: string
          created_at?: string
          id?: string
          meta_leads?: number | null
          meta_ligacoes?: number | null
          meta_presenca?: string | null
          meta_propostas?: number | null
          meta_vgv_assinado?: number | null
          meta_vgv_gerado?: number | null
          meta_visitas_marcadas?: number | null
          meta_visitas_realizadas?: number | null
          obs_dia?: string | null
          obs_gerente?: string | null
          real_leads?: number | null
          real_ligacoes?: number | null
          real_presenca?: string | null
          real_propostas?: number | null
          real_vgv_assinado?: number | null
          real_vgv_gerado?: number | null
          real_visitas_marcadas?: number | null
          real_visitas_realizadas?: number | null
          status_dia?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "checkpoint_lines_checkpoint_id_fkey"
            columns: ["checkpoint_id"]
            isOneToOne: false
            referencedRelation: "checkpoints"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoint_lines_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoint_lines_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["team_member_id"]
          },
        ]
      }
      checkpoints: {
        Row: {
          created_at: string
          data: string
          gerente_id: string
          id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data: string
          gerente_id: string
          id?: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          data?: string
          gerente_id?: string
          id?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      coaching_sessions: {
        Row: {
          corretor_id: string
          created_at: string
          duracao_segundos: number
          feedback_ia: string | null
          id: string
          lista_id: string | null
          media_corretor_30d: Json | null
          media_time_hoje: Json | null
          metricas: Json | null
          session_end: string
          session_start: string
          taxa_aproveitamento: number | null
          taxa_atendimento: number | null
          total_aproveitados: number
          total_atenderam: number
          total_tentativas: number
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          duracao_segundos?: number
          feedback_ia?: string | null
          id?: string
          lista_id?: string | null
          media_corretor_30d?: Json | null
          media_time_hoje?: Json | null
          metricas?: Json | null
          session_end?: string
          session_start: string
          taxa_aproveitamento?: number | null
          taxa_atendimento?: number | null
          total_aproveitados?: number
          total_atenderam?: number
          total_tentativas?: number
        }
        Update: {
          corretor_id?: string
          created_at?: string
          duracao_segundos?: number
          feedback_ia?: string | null
          id?: string
          lista_id?: string | null
          media_corretor_30d?: Json | null
          media_time_hoje?: Json | null
          metricas?: Json | null
          session_end?: string
          session_start?: string
          taxa_aproveitamento?: number | null
          taxa_atendimento?: number | null
          total_aproveitados?: number
          total_atenderam?: number
          total_tentativas?: number
        }
        Relationships: [
          {
            foreignKeyName: "coaching_sessions_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_listas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coaching_sessions_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_campanha_resultado"
            referencedColumns: ["lista_id"]
          },
          {
            foreignKeyName: "coaching_sessions_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_lista_potencial"
            referencedColumns: ["lista_id"]
          },
        ]
      }
      cobrancas_enviadas: {
        Row: {
          created_at: string | null
          destinatarios: Json | null
          enviado_por: string
          id: string
          leads_afetados: Json | null
          mensagem: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          destinatarios?: Json | null
          enviado_por: string
          id?: string
          leads_afetados?: Json | null
          mensagem?: string | null
          tipo: string
        }
        Update: {
          created_at?: string | null
          destinatarios?: Json | null
          enviado_por?: string
          id?: string
          leads_afetados?: Json | null
          mensagem?: string | null
          tipo?: string
        }
        Relationships: []
      }
      comissao_faixas: {
        Row: {
          created_at: string
          id: string
          nome: string
          percentual: number
          updated_at: string
          vgv_max: number | null
          vgv_min: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          nome?: string
          percentual?: number
          updated_at?: string
          vgv_max?: number | null
          vgv_min?: number
        }
        Update: {
          created_at?: string
          id?: string
          nome?: string
          percentual?: number
          updated_at?: string
          vgv_max?: number | null
          vgv_min?: number
        }
        Relationships: []
      }
      comunicacao_historico: {
        Row: {
          canal: string
          corretor_id: string | null
          created_at: string | null
          id: string
          lead_id: string | null
          mensagem_enviada: string | null
          personalizado_homi: boolean | null
          template_id: string | null
        }
        ComputedFields: never
        Insert: {
          canal: string
          corretor_id?: string | null
          created_at?: string | null
          id?: string
          lead_id?: string | null
          mensagem_enviada?: string | null
          personalizado_homi?: boolean | null
          template_id?: string | null
        }
        Update: {
          canal?: string
          corretor_id?: string | null
          created_at?: string | null
          id?: string
          lead_id?: string | null
          mensagem_enviada?: string | null
          personalizado_homi?: boolean | null
          template_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comunicacao_historico_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "comunicacao_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      comunicacao_templates: {
        Row: {
          ativo: boolean | null
          campanha: string | null
          canal: string
          conteudo: string
          created_at: string | null
          criado_por: string | null
          empreendimento: string | null
          id: string
          tipo: string
          titulo: string
          uso_count: number | null
          variaveis: Json | null
          visivel_para: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          campanha?: string | null
          canal: string
          conteudo: string
          created_at?: string | null
          criado_por?: string | null
          empreendimento?: string | null
          id?: string
          tipo: string
          titulo: string
          uso_count?: number | null
          variaveis?: Json | null
          visivel_para?: string | null
        }
        Update: {
          ativo?: boolean | null
          campanha?: string | null
          canal?: string
          conteudo?: string
          created_at?: string | null
          criado_por?: string | null
          empreendimento?: string | null
          id?: string
          tipo?: string
          titulo?: string
          uso_count?: number | null
          variaveis?: Json | null
          visivel_para?: string | null
        }
        Relationships: []
      }
      conteudos_marketing: {
        Row: {
          aprovado_at: string | null
          aprovado_por: string | null
          brief: Json | null
          created_at: string
          criado_por: string
          data_publicacao: string | null
          descricao: string | null
          id: string
          plataforma: string[]
          status: string
          tema: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_at?: string | null
          aprovado_por?: string | null
          brief?: Json | null
          created_at?: string
          criado_por: string
          data_publicacao?: string | null
          descricao?: string | null
          id?: string
          plataforma?: string[]
          status?: string
          tema: string
          tipo?: string
          updated_at?: string
        }
        Update: {
          aprovado_at?: string | null
          aprovado_por?: string | null
          brief?: Json | null
          created_at?: string
          criado_por?: string
          data_publicacao?: string | null
          descricao?: string | null
          id?: string
          plataforma?: string[]
          status?: string
          tema?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: []
      }
      corretor_alocacao: {
        Row: {
          atualizado_em: string
          atualizado_por: string | null
          created_at: string
          empreendimentos: string[]
          observacao: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          atualizado_por?: string | null
          created_at?: string
          empreendimentos?: string[]
          observacao?: string | null
          user_id: string
        }
        Update: {
          atualizado_em?: string
          atualizado_por?: string | null
          created_at?: string
          empreendimentos?: string[]
          observacao?: string | null
          user_id?: string
        }
        Relationships: []
      }
      corretor_calendar_integrations: {
        Row: {
          access_token: string | null
          account_email: string | null
          connected_at: string
          corretor_id: string
          created_at: string
          id: string
          last_error: string | null
          last_used_at: string | null
          provider: string
          refresh_token: string | null
          scopes: string[] | null
          status: string
          token_expires_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          account_email?: string | null
          connected_at?: string
          corretor_id: string
          created_at?: string
          id?: string
          last_error?: string | null
          last_used_at?: string | null
          provider?: string
          refresh_token?: string | null
          scopes?: string[] | null
          status?: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Update: {
          access_token?: string | null
          account_email?: string | null
          connected_at?: string
          corretor_id?: string
          created_at?: string
          id?: string
          last_error?: string | null
          last_used_at?: string | null
          provider?: string
          refresh_token?: string | null
          scopes?: string[] | null
          status?: string
          token_expires_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      corretor_conquistas: {
        Row: {
          conquista_id: string
          desbloqueada_em: string
          id: string
          notificado: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conquista_id: string
          desbloqueada_em?: string
          id?: string
          notificado?: boolean
          user_id: string
        }
        Update: {
          conquista_id?: string
          desbloqueada_em?: string
          id?: string
          notificado?: boolean
          user_id?: string
        }
        Relationships: []
      }
      corretor_daily_goals: {
        Row: {
          aprovado_por: string | null
          corretor_id: string
          created_at: string
          data: string
          feedback_gerente: string | null
          id: string
          meta_aproveitados: number
          meta_aproveitados_aprovada: number | null
          meta_ligacoes: number
          meta_ligacoes_aprovada: number | null
          meta_visitas_marcadas: number
          observacao: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_por?: string | null
          corretor_id: string
          created_at?: string
          data?: string
          feedback_gerente?: string | null
          id?: string
          meta_aproveitados?: number
          meta_aproveitados_aprovada?: number | null
          meta_ligacoes?: number
          meta_ligacoes_aprovada?: number | null
          meta_visitas_marcadas?: number
          observacao?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          aprovado_por?: string | null
          corretor_id?: string
          created_at?: string
          data?: string
          feedback_gerente?: string | null
          id?: string
          meta_aproveitados?: number
          meta_aproveitados_aprovada?: number | null
          meta_ligacoes?: number
          meta_ligacoes_aprovada?: number | null
          meta_visitas_marcadas?: number
          observacao?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      corretor_disponibilidade: {
        Row: {
          created_at: string
          entrada_em: string | null
          id: string
          leads_recebidos_turno: number
          na_roleta: boolean
          saida_em: string | null
          segmentos: string[]
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entrada_em?: string | null
          id?: string
          leads_recebidos_turno?: number
          na_roleta?: boolean
          saida_em?: string | null
          segmentos?: string[]
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          entrada_em?: string | null
          id?: string
          leads_recebidos_turno?: number
          na_roleta?: boolean
          saida_em?: string | null
          segmentos?: string[]
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      corretor_metas_mensais: {
        Row: {
          created_at: string
          id: string
          mes: string
          meta_vgv: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mes: string
          meta_vgv?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          mes?: string
          meta_vgv?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      corretor_motivations: {
        Row: {
          autor: string | null
          created_at: string
          criado_por: string | null
          data: string
          fixada: boolean
          id: string
          mensagem: string
        }
        ComputedFields: never
        Insert: {
          autor?: string | null
          created_at?: string
          criado_por?: string | null
          data?: string
          fixada?: boolean
          id?: string
          mensagem: string
        }
        Update: {
          autor?: string | null
          created_at?: string
          criado_por?: string | null
          data?: string
          fixada?: boolean
          id?: string
          mensagem?: string
        }
        Relationships: []
      }
      corretor_onboarding: {
        Row: {
          completed: boolean
          completed_at: string | null
          created_at: string
          id: string
          step_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          step_id: string
          user_id: string
        }
        Update: {
          completed?: boolean
          completed_at?: string | null
          created_at?: string
          id?: string
          step_id?: string
          user_id?: string
        }
        Relationships: []
      }
      corretor_reports: {
        Row: {
          auth_user_id: string | null
          conteudo_relatorio: string
          contexto_gerente: string
          corretor_id: string
          corretor_nome: string
          created_at: string
          dados_metricas: NonNullable<Json>
          gerente_id: string
          id: string
          observacoes: string | null
          periodo_fim: string
          periodo_inicio: string
          periodo_tipo: string
          score_performance: number | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          conteudo_relatorio: string
          contexto_gerente: string
          corretor_id: string
          corretor_nome: string
          created_at?: string
          dados_metricas?: NonNullable<Json>
          gerente_id: string
          id?: string
          observacoes?: string | null
          periodo_fim: string
          periodo_inicio: string
          periodo_tipo?: string
          score_performance?: number | null
        }
        Update: {
          auth_user_id?: string | null
          conteudo_relatorio?: string
          contexto_gerente?: string
          corretor_id?: string
          corretor_nome?: string
          created_at?: string
          dados_metricas?: NonNullable<Json>
          gerente_id?: string
          id?: string
          observacoes?: string | null
          periodo_fim?: string
          periodo_inicio?: string
          periodo_tipo?: string
          score_performance?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "corretor_reports_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "corretor_reports_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["team_member_id"]
          },
        ]
      }
      cron_health: {
        Row: {
          created_at: string
          cron_name: string
          duration_ms: number | null
          error_message: string | null
          finished_at: string | null
          id: string
          metadata: Json | null
          started_at: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          cron_name: string
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          metadata?: Json | null
          started_at?: string
          status?: string
        }
        Update: {
          created_at?: string
          cron_name?: string
          duration_ms?: number | null
          error_message?: string | null
          finished_at?: string | null
          id?: string
          metadata?: Json | null
          started_at?: string
          status?: string
        }
        Relationships: []
      }
      custom_list_sessions: {
        Row: {
          aproveitados: number
          corretor_id: string
          encerrada_at: string | null
          id: string
          iniciada_at: string
          ligacoes: number
          lista_id: string
          pts_ganhos: number
        }
        ComputedFields: never
        Insert: {
          aproveitados?: number
          corretor_id: string
          encerrada_at?: string | null
          id?: string
          iniciada_at?: string
          ligacoes?: number
          lista_id: string
          pts_ganhos?: number
        }
        Update: {
          aproveitados?: number
          corretor_id?: string
          encerrada_at?: string | null
          id?: string
          iniciada_at?: string
          ligacoes?: number
          lista_id?: string
          pts_ganhos?: number
        }
        Relationships: [
          {
            foreignKeyName: "custom_list_sessions_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "custom_lists"
            referencedColumns: ["id"]
          },
        ]
      }
      custom_lists: {
        Row: {
          corretor_id: string
          criada_at: string
          filtros: NonNullable<Json>
          id: string
          nome: string
          ultima_usada_at: string | null
          vezes_usada: number
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          criada_at?: string
          filtros?: NonNullable<Json>
          id?: string
          nome?: string
          ultima_usada_at?: string | null
          vezes_usada?: number
        }
        Update: {
          corretor_id?: string
          criada_at?: string
          filtros?: NonNullable<Json>
          id?: string
          nome?: string
          ultima_usada_at?: string | null
          vezes_usada?: number
        }
        Relationships: []
      }
      custos_fixos: {
        Row: {
          categoria: string
          competencia: string
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          categoria: string
          competencia: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          valor?: number
        }
        Update: {
          categoria?: string
          competencia?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          valor?: number
        }
        Relationships: []
      }
      custos_midia_manual: {
        Row: {
          canal: string
          competencia: string
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          canal?: string
          competencia: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          valor?: number
        }
        Update: {
          canal?: string
          competencia?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          valor?: number
        }
        Relationships: []
      }
      diretoria_equipes: {
        Row: {
          created_at: string
          diretor_auth_id: string
          gerente_auth_id: string
          id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          diretor_auth_id: string
          gerente_auth_id: string
          id?: string
        }
        Update: {
          created_at?: string
          diretor_auth_id?: string
          gerente_auth_id?: string
          id?: string
        }
        Relationships: []
      }
      distribuicao_historico: {
        Row: {
          acao: string
          corretor_id: string | null
          created_at: string
          empreendimento_canonico_id: string | null
          id: string
          motivo_rejeicao: string | null
          pipeline_lead_id: string
          pool: string | null
          pool_size: number | null
          recebidos_no_produto: number | null
          segmento_id: string | null
          tempo_resposta_seg: number | null
        }
        ComputedFields: never
        Insert: {
          acao?: string
          corretor_id?: string | null
          created_at?: string
          empreendimento_canonico_id?: string | null
          id?: string
          motivo_rejeicao?: string | null
          pipeline_lead_id: string
          pool?: string | null
          pool_size?: number | null
          recebidos_no_produto?: number | null
          segmento_id?: string | null
          tempo_resposta_seg?: number | null
        }
        Update: {
          acao?: string
          corretor_id?: string | null
          created_at?: string
          empreendimento_canonico_id?: string | null
          id?: string
          motivo_rejeicao?: string | null
          pipeline_lead_id?: string
          pool?: string | null
          pool_size?: number | null
          recebidos_no_produto?: number | null
          segmento_id?: string | null
          tempo_resposta_seg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "distribuicao_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "distribuicao_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "distribuicao_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "distribuicao_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "distribuicao_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "distribuicao_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "distribuicao_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      email_campaign_recipients: {
        Row: {
          aberto_at: string | null
          aberturas: number | null
          campaign_id: string
          clicado_at: string | null
          cliques: number | null
          created_at: string | null
          email: string
          entregue_at: string | null
          enviado_at: string | null
          erro: string | null
          id: string
          lead_id: string | null
          mailgun_message_id: string | null
          nome: string | null
          processing_started_at: string | null
          status: string | null
          variaveis: Json | null
        }
        ComputedFields: never
        Insert: {
          aberto_at?: string | null
          aberturas?: number | null
          campaign_id: string
          clicado_at?: string | null
          cliques?: number | null
          created_at?: string | null
          email: string
          entregue_at?: string | null
          enviado_at?: string | null
          erro?: string | null
          id?: string
          lead_id?: string | null
          mailgun_message_id?: string | null
          nome?: string | null
          processing_started_at?: string | null
          status?: string | null
          variaveis?: Json | null
        }
        Update: {
          aberto_at?: string | null
          aberturas?: number | null
          campaign_id?: string
          clicado_at?: string | null
          cliques?: number | null
          created_at?: string | null
          email?: string
          entregue_at?: string | null
          enviado_at?: string | null
          erro?: string | null
          id?: string
          lead_id?: string | null
          mailgun_message_id?: string | null
          nome?: string | null
          processing_started_at?: string | null
          status?: string | null
          variaveis?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "email_campaign_recipients_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "email_campaign_recipients_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      email_campaigns: {
        Row: {
          agendado_para: string | null
          assunto: string
          created_at: string | null
          criado_por: string
          filtros: Json | null
          html_content: string | null
          id: string
          nome: string
          preview_text: string | null
          remetente: string | null
          status: string | null
          template_id: string | null
          text_content: string | null
          total_aberturas: number | null
          total_bounces: number | null
          total_cliques: number | null
          total_destinatarios: number | null
          total_entregues: number | null
          total_enviados: number | null
          total_erros: number | null
          total_unsubscribes: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          assunto: string
          created_at?: string | null
          criado_por: string
          filtros?: Json | null
          html_content?: string | null
          id?: string
          nome: string
          preview_text?: string | null
          remetente?: string | null
          status?: string | null
          template_id?: string | null
          text_content?: string | null
          total_aberturas?: number | null
          total_bounces?: number | null
          total_cliques?: number | null
          total_destinatarios?: number | null
          total_entregues?: number | null
          total_enviados?: number | null
          total_erros?: number | null
          total_unsubscribes?: number | null
          updated_at?: string | null
        }
        Update: {
          agendado_para?: string | null
          assunto?: string
          created_at?: string | null
          criado_por?: string
          filtros?: Json | null
          html_content?: string | null
          id?: string
          nome?: string
          preview_text?: string | null
          remetente?: string | null
          status?: string | null
          template_id?: string | null
          text_content?: string | null
          total_aberturas?: number | null
          total_bounces?: number | null
          total_cliques?: number | null
          total_destinatarios?: number | null
          total_entregues?: number | null
          total_enviados?: number | null
          total_erros?: number | null
          total_unsubscribes?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_campaigns_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "email_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      email_events: {
        Row: {
          campaign_id: string | null
          created_at: string | null
          event_data: Json | null
          event_type: string
          id: string
          ip: string | null
          lead_id: string | null
          mailgun_message_id: string | null
          recipient_id: string | null
          url: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string | null
          event_data?: Json | null
          event_type: string
          id?: string
          ip?: string | null
          lead_id?: string | null
          mailgun_message_id?: string | null
          recipient_id?: string | null
          url?: string | null
          user_agent?: string | null
        }
        Update: {
          campaign_id?: string | null
          created_at?: string | null
          event_data?: Json | null
          event_type?: string
          id?: string
          ip?: string | null
          lead_id?: string | null
          mailgun_message_id?: string | null
          recipient_id?: string | null
          url?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_events_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "email_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "email_events_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "email_campaign_recipients"
            referencedColumns: ["id"]
          },
        ]
      }
      email_settings: {
        Row: {
          created_at: string | null
          id: string
          key: string
          updated_at: string | null
          value: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          key: string
          updated_at?: string | null
          value?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          key?: string
          updated_at?: string | null
          value?: string | null
        }
        Relationships: []
      }
      email_suppression_list: {
        Row: {
          campaign_id: string | null
          created_at: string | null
          email: string
          id: string
          motivo: string
          origem: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string | null
          email: string
          id?: string
          motivo: string
          origem?: string | null
        }
        Update: {
          campaign_id?: string | null
          created_at?: string | null
          email?: string
          id?: string
          motivo?: string
          origem?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "email_suppression_list_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "email_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      email_templates: {
        Row: {
          assunto: string
          ativo: boolean | null
          categoria: string | null
          created_at: string | null
          criado_por: string | null
          html_content: string
          id: string
          nome: string
          placeholders: string[] | null
          text_content: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assunto: string
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          criado_por?: string | null
          html_content?: string
          id?: string
          nome: string
          placeholders?: string[] | null
          text_content?: string | null
          updated_at?: string | null
        }
        Update: {
          assunto?: string
          ativo?: boolean | null
          categoria?: string | null
          created_at?: string | null
          criado_por?: string | null
          html_content?: string
          id?: string
          nome?: string
          placeholders?: string[] | null
          text_content?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      empreendimento_aliases: {
        Row: {
          alias_norm: string
          alias_raw: string
          created_at: string
          created_by: string | null
          empreendimento_id: string
          id: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          alias_norm: string
          alias_raw: string
          created_at?: string
          created_by?: string | null
          empreendimento_id: string
          id?: string
          tipo: string
        }
        Update: {
          alias_norm?: string
          alias_raw?: string
          created_at?: string
          created_by?: string | null
          empreendimento_id?: string
          id?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "empreendimento_aliases_empreendimento_id_fkey"
            columns: ["empreendimento_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
        ]
      }
      empreendimento_fichas: {
        Row: {
          atualizado_por: string | null
          auth_user_id: string | null
          desconto: string | null
          empreendimento: string
          entrada: string | null
          entrega: string | null
          id: string
          localizacao: string | null
          metragens: string | null
          notas: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_por?: string | null
          auth_user_id?: string | null
          desconto?: string | null
          empreendimento: string
          entrada?: string | null
          entrega?: string | null
          id?: string
          localizacao?: string | null
          metragens?: string | null
          notas?: string | null
          updated_at?: string | null
        }
        Update: {
          atualizado_por?: string | null
          auth_user_id?: string | null
          desconto?: string | null
          empreendimento?: string
          entrada?: string | null
          entrega?: string | null
          id?: string
          localizacao?: string | null
          metragens?: string | null
          notas?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "empreendimento_fichas_atualizado_por_fkey"
            columns: ["atualizado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "empreendimento_fichas_atualizado_por_fkey"
            columns: ["atualizado_por"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      empreendimento_overrides: {
        Row: {
          area_privativa: number | null
          argumentos_venda: string | null
          bairro: string | null
          codigo: string
          cor_primaria: string | null
          created_at: string | null
          descricao: string | null
          descricao_completa: string | null
          diferenciais: string[] | null
          dormitorios: number | null
          estrategia_conversao: string | null
          fotos: string[] | null
          hashtags: string[] | null
          id: string
          landing_subtitulo: string | null
          landing_titulo: string | null
          mapa_url: string | null
          nome: string | null
          objecoes: Json | null
          perfil_cliente: string | null
          plantas: string[] | null
          previsao_entrega: string | null
          segmento_comercial: string | null
          status_obra: string | null
          suites: number | null
          tipologias: Json | null
          updated_at: string | null
          updated_by: string | null
          vagas: number | null
          valor_max: number | null
          valor_min: number | null
          valor_venda: number | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          area_privativa?: number | null
          argumentos_venda?: string | null
          bairro?: string | null
          codigo: string
          cor_primaria?: string | null
          created_at?: string | null
          descricao?: string | null
          descricao_completa?: string | null
          diferenciais?: string[] | null
          dormitorios?: number | null
          estrategia_conversao?: string | null
          fotos?: string[] | null
          hashtags?: string[] | null
          id?: string
          landing_subtitulo?: string | null
          landing_titulo?: string | null
          mapa_url?: string | null
          nome?: string | null
          objecoes?: Json | null
          perfil_cliente?: string | null
          plantas?: string[] | null
          previsao_entrega?: string | null
          segmento_comercial?: string | null
          status_obra?: string | null
          suites?: number | null
          tipologias?: Json | null
          updated_at?: string | null
          updated_by?: string | null
          vagas?: number | null
          valor_max?: number | null
          valor_min?: number | null
          valor_venda?: number | null
          video_url?: string | null
        }
        Update: {
          area_privativa?: number | null
          argumentos_venda?: string | null
          bairro?: string | null
          codigo?: string
          cor_primaria?: string | null
          created_at?: string | null
          descricao?: string | null
          descricao_completa?: string | null
          diferenciais?: string[] | null
          dormitorios?: number | null
          estrategia_conversao?: string | null
          fotos?: string[] | null
          hashtags?: string[] | null
          id?: string
          landing_subtitulo?: string | null
          landing_titulo?: string | null
          mapa_url?: string | null
          nome?: string | null
          objecoes?: Json | null
          perfil_cliente?: string | null
          plantas?: string[] | null
          previsao_entrega?: string | null
          segmento_comercial?: string | null
          status_obra?: string | null
          suites?: number | null
          tipologias?: Json | null
          updated_at?: string | null
          updated_by?: string | null
          vagas?: number | null
          valor_max?: number | null
          valor_min?: number | null
          valor_venda?: number | null
          video_url?: string | null
        }
        Relationships: []
      }
      empreendimentos_canonicos: {
        Row: {
          ativo: boolean
          construtora: string | null
          created_at: string
          created_by: string | null
          id: string
          nome: string
          ordem: number
          origem: string
          segmento_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          construtora?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nome: string
          ordem?: number
          origem?: string
          segmento_id: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          construtora?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          nome?: string
          ordem?: number
          origem?: string
          segmento_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "empreendimentos_canonicos_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      empreendimentos_favoritos: {
        Row: {
          created_at: string
          empreendimento_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empreendimento_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          empreendimento_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "empreendimentos_favoritos_empreendimento_id_fkey"
            columns: ["empreendimento_id"]
            isOneToOne: false
            referencedRelation: "materiais_empreendimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      empresa_metas_mensais: {
        Row: {
          created_at: string
          id: string
          mes: string
          meta_vgv: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          mes: string
          meta_vgv?: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          mes?: string
          meta_vgv?: number
          updated_at?: string
        }
        Relationships: []
      }
      equipe_historico: {
        Row: {
          corretor_auth_id: string
          created_at: string
          equipe: string
          gerente_auth_id: string | null
          id: string
          observacao: string | null
          updated_at: string
          vigencia_fim: string | null
          vigencia_inicio: string
        }
        ComputedFields: never
        Insert: {
          corretor_auth_id: string
          created_at?: string
          equipe: string
          gerente_auth_id?: string | null
          id?: string
          observacao?: string | null
          updated_at?: string
          vigencia_fim?: string | null
          vigencia_inicio?: string
        }
        Update: {
          corretor_auth_id?: string
          created_at?: string
          equipe?: string
          gerente_auth_id?: string | null
          id?: string
          observacao?: string | null
          updated_at?: string
          vigencia_fim?: string | null
          vigencia_inicio?: string
        }
        Relationships: []
      }
      executive_reports: {
        Row: {
          campanhas: Json | null
          comparativo: Json | null
          conteudo_completo: string | null
          created_at: string
          diagnostico_ia: string | null
          funil: Json | null
          id: string
          mes: string
          metricas: Json | null
          ranking_corretores: Json | null
          ranking_equipes: Json | null
          status: string
          sumario_executivo: string | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campanhas?: Json | null
          comparativo?: Json | null
          conteudo_completo?: string | null
          created_at?: string
          diagnostico_ia?: string | null
          funil?: Json | null
          id?: string
          mes: string
          metricas?: Json | null
          ranking_corretores?: Json | null
          ranking_equipes?: Json | null
          status?: string
          sumario_executivo?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          campanhas?: Json | null
          comparativo?: Json | null
          conteudo_completo?: string | null
          created_at?: string
          diagnostico_ia?: string | null
          funil?: Json | null
          id?: string
          mes?: string
          metricas?: Json | null
          ranking_corretores?: Json | null
          ranking_equipes?: Json | null
          status?: string
          sumario_executivo?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      feriados: {
        Row: {
          data: string
          descricao: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          data: string
          descricao?: string | null
          id?: string
        }
        Update: {
          data?: string
          descricao?: string | null
          id?: string
        }
        Relationships: []
      }
      financeiro_historico: {
        Row: {
          acao: string
          antes: Json | null
          created_at: string
          depois: Json | null
          entidade: string
          entidade_id: string
          id: string
          transacao: number
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          antes?: Json | null
          created_at?: string
          depois?: Json | null
          entidade: string
          entidade_id: string
          id?: string
          transacao?: number
          user_id?: string | null
        }
        Update: {
          acao?: string
          antes?: Json | null
          created_at?: string
          depois?: Json | null
          entidade?: string
          entidade_id?: string
          id?: string
          transacao?: number
          user_id?: string | null
        }
        Relationships: []
      }
      financeiro_repasses: {
        Row: {
          beneficiario_id: string
          comprovante_path: string
          created_at: string
          created_by: string | null
          id: string
          pago_em: string
          recebimento_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          beneficiario_id: string
          comprovante_path: string
          created_at?: string
          created_by?: string | null
          id?: string
          pago_em: string
          recebimento_id: string
          valor: number
        }
        Update: {
          beneficiario_id?: string
          comprovante_path?: string
          created_at?: string
          created_by?: string | null
          id?: string
          pago_em?: string
          recebimento_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "financeiro_repasses_beneficiario_id_fkey"
            columns: ["beneficiario_id"]
            isOneToOne: false
            referencedRelation: "intermediacao_beneficiarios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "financeiro_repasses_recebimento_id_fkey"
            columns: ["recebimento_id"]
            isOneToOne: false
            referencedRelation: "negocios_recebimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      funnel_entries: {
        Row: {
          analise_ia: string | null
          cac_estimado: number | null
          corretor_nome: string | null
          cpl_real: number | null
          created_at: string
          custo_medio_lead: number
          gerente_id: string
          id: string
          investimento_midia: number
          leads_gerados: number
          observacoes: string | null
          periodo_fim: string
          periodo_inicio: string
          periodo_tipo: string
          propostas_geradas: number
          taxa_fechamento: number | null
          taxa_proposta: number | null
          taxa_venda: number | null
          updated_at: string
          vendas_fechadas: number
          vgv_vendido: number
        }
        ComputedFields: never
        Insert: {
          analise_ia?: string | null
          cac_estimado?: never
          corretor_nome?: string | null
          cpl_real?: never
          created_at?: string
          custo_medio_lead?: number
          gerente_id: string
          id?: string
          investimento_midia?: number
          leads_gerados?: number
          observacoes?: string | null
          periodo_fim: string
          periodo_inicio: string
          periodo_tipo?: string
          propostas_geradas?: number
          taxa_fechamento?: never
          taxa_proposta?: never
          taxa_venda?: never
          updated_at?: string
          vendas_fechadas?: number
          vgv_vendido?: number
        }
        Update: {
          analise_ia?: string | null
          cac_estimado?: never
          corretor_nome?: string | null
          cpl_real?: never
          created_at?: string
          custo_medio_lead?: number
          gerente_id?: string
          id?: string
          investimento_midia?: number
          leads_gerados?: number
          observacoes?: string | null
          periodo_fim?: string
          periodo_inicio?: string
          periodo_tipo?: string
          propostas_geradas?: number
          taxa_fechamento?: never
          taxa_proposta?: never
          taxa_venda?: never
          updated_at?: string
          vendas_fechadas?: number
          vgv_vendido?: number
        }
        Relationships: []
      }
      google_ads_conversoes: {
        Row: {
          conversao_em: string
          created_at: string
          enviado_em: string | null
          gclid: string
          id: string
          pipeline_lead_id: string
          resposta: Json | null
          status: string
          tentativas: number
          valor: number
          visita_id: string | null
        }
        ComputedFields: never
        Insert: {
          conversao_em: string
          created_at?: string
          enviado_em?: string | null
          gclid: string
          id?: string
          pipeline_lead_id: string
          resposta?: Json | null
          status?: string
          tentativas?: number
          valor?: number
          visita_id?: string | null
        }
        Update: {
          conversao_em?: string
          created_at?: string
          enviado_em?: string | null
          gclid?: string
          id?: string
          pipeline_lead_id?: string
          resposta?: Json | null
          status?: string
          tentativas?: number
          valor?: number
          visita_id?: string | null
        }
        Relationships: []
      }
      homi_alerts: {
        Row: {
          contexto: Json | null
          created_at: string
          dedup_key: string
          destinatario_id: string
          dispensada: boolean
          id: string
          lida: boolean
          mensagem: string
          prioridade: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          contexto?: Json | null
          created_at?: string
          dedup_key: string
          destinatario_id: string
          dispensada?: boolean
          id?: string
          lida?: boolean
          mensagem: string
          prioridade?: string
          tipo: string
        }
        Update: {
          contexto?: Json | null
          created_at?: string
          dedup_key?: string
          destinatario_id?: string
          dispensada?: boolean
          id?: string
          lida?: boolean
          mensagem?: string
          prioridade?: string
          tipo?: string
        }
        Relationships: []
      }
      homi_briefing_diario: {
        Row: {
          acao_prioritaria: string | null
          alertas: Json | null
          dados_contexto: Json | null
          data: string
          destaques: Json | null
          frase_do_dia: string | null
          gerado_em: string | null
          id: string
          previsao: string | null
          status_geral: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao_prioritaria?: string | null
          alertas?: Json | null
          dados_contexto?: Json | null
          data?: string
          destaques?: Json | null
          frase_do_dia?: string | null
          gerado_em?: string | null
          id?: string
          previsao?: string | null
          status_geral?: string | null
          user_id: string
        }
        Update: {
          acao_prioritaria?: string | null
          alertas?: Json | null
          dados_contexto?: Json | null
          data?: string
          destaques?: Json | null
          frase_do_dia?: string | null
          gerado_em?: string | null
          id?: string
          previsao?: string | null
          status_geral?: string | null
          user_id?: string
        }
        Relationships: []
      }
      homi_chunks: {
        Row: {
          content: string
          created_at: string | null
          document_id: string | null
          embedding: string | null
          id: string
          metadata: Json | null
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string | null
          document_id?: string | null
          embedding?: string | null
          id?: string
          metadata?: Json | null
        }
        Update: {
          content?: string
          created_at?: string | null
          document_id?: string | null
          embedding?: string | null
          id?: string
          metadata?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "homi_chunks_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "homi_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      homi_consulta_log: {
        Row: {
          consulta: string | null
          created_at: string
          id: string
          ip: string | null
          papel: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          consulta?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          papel?: string | null
          user_agent?: string | null
        }
        Update: {
          consulta?: string | null
          created_at?: string
          id?: string
          ip?: string | null
          papel?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      homi_consulta_segredo: {
        Row: {
          atualizado_em: string
          chave_sha256: string
          id: number
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          chave_sha256: string
          id?: number
        }
        Update: {
          atualizado_em?: string
          chave_sha256?: string
          id?: number
        }
        Relationships: []
      }
      homi_conversations: {
        Row: {
          acao: string | null
          arquivada: boolean
          created_at: string
          empreendimento: string | null
          id: string
          mensagens: NonNullable<Json>
          objetivo: string | null
          pinned: boolean
          resultado: string | null
          situacao: string | null
          tipo: string
          titulo: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao?: string | null
          arquivada?: boolean
          created_at?: string
          empreendimento?: string | null
          id?: string
          mensagens?: NonNullable<Json>
          objetivo?: string | null
          pinned?: boolean
          resultado?: string | null
          situacao?: string | null
          tipo?: string
          titulo?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          acao?: string | null
          arquivada?: boolean
          created_at?: string
          empreendimento?: string | null
          id?: string
          mensagens?: NonNullable<Json>
          objetivo?: string | null
          pinned?: boolean
          resultado?: string | null
          situacao?: string | null
          tipo?: string
          titulo?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      homi_documents: {
        Row: {
          category: string
          chunk_count: number | null
          content: string | null
          created_at: string | null
          created_by: string | null
          empreendimento: string | null
          file_type: string | null
          file_url: string | null
          id: string
          priority: number
          source_id: string | null
          source_type: string
          source_url: string | null
          status: string | null
          subcategory: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          chunk_count?: number | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          empreendimento?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          priority?: number
          source_id?: string | null
          source_type?: string
          source_url?: string | null
          status?: string | null
          subcategory?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          chunk_count?: number | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          empreendimento?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          priority?: number
          source_id?: string | null
          source_type?: string
          source_url?: string | null
          status?: string | null
          subcategory?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      homi_ia_uso: {
        Row: {
          created_at: string
          custo_estimado_usd: number
          erro: string | null
          funcao: string
          id: string
          latencia_ms: number | null
          lead_id: string | null
          missao: string | null
          modelo: string
          papel: string | null
          sucesso: boolean
          tokens_cache: number
          tokens_entrada: number
          tokens_raciocinio: number
          tokens_saida: number
          user_id: string | null
          versao_prompt: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          custo_estimado_usd?: number
          erro?: string | null
          funcao: string
          id?: string
          latencia_ms?: number | null
          lead_id?: string | null
          missao?: string | null
          modelo: string
          papel?: string | null
          sucesso?: boolean
          tokens_cache?: number
          tokens_entrada?: number
          tokens_raciocinio?: number
          tokens_saida?: number
          user_id?: string | null
          versao_prompt?: string | null
        }
        Update: {
          created_at?: string
          custo_estimado_usd?: number
          erro?: string | null
          funcao?: string
          id?: string
          latencia_ms?: number | null
          lead_id?: string | null
          missao?: string | null
          modelo?: string
          papel?: string | null
          sucesso?: boolean
          tokens_cache?: number
          tokens_entrada?: number
          tokens_raciocinio?: number
          tokens_saida?: number
          user_id?: string | null
          versao_prompt?: string | null
        }
        Relationships: []
      }
      homi_memoria_lead: {
        Row: {
          chave: string
          created_at: string
          id: string
          lead_id: string
          updated_at: string
          user_id: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          created_at?: string
          id?: string
          lead_id: string
          updated_at?: string
          user_id: string
          valor: string
        }
        Update: {
          chave?: string
          created_at?: string
          id?: string
          lead_id?: string
          updated_at?: string
          user_id?: string
          valor?: string
        }
        Relationships: []
      }
      homi_memoria_usuario: {
        Row: {
          categoria: string
          chave: string
          created_at: string
          id: string
          origem: string
          updated_at: string
          user_id: string
          valor: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          chave: string
          created_at?: string
          id?: string
          origem?: string
          updated_at?: string
          user_id: string
          valor: string
        }
        Update: {
          categoria?: string
          chave?: string
          created_at?: string
          id?: string
          origem?: string
          updated_at?: string
          user_id?: string
          valor?: string
        }
        Relationships: []
      }
      homi_missao_eventos: {
        Row: {
          acao: string | null
          created_at: string
          detalhes: NonNullable<Json>
          evento: string
          id: string
          idempotency_key: string | null
          lead_id: string | null
          missao: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao?: string | null
          created_at?: string
          detalhes?: NonNullable<Json>
          evento: string
          id?: string
          idempotency_key?: string | null
          lead_id?: string | null
          missao: string
          user_id?: string
        }
        Update: {
          acao?: string | null
          created_at?: string
          detalhes?: NonNullable<Json>
          evento?: string
          id?: string
          idempotency_key?: string | null
          lead_id?: string | null
          missao?: string
          user_id?: string
        }
        Relationships: []
      }
      ia_apresentacoes: {
        Row: {
          aceite_em: string | null
          conduzida_por: string | null
          confirmada_em: string | null
          created_at: string
          data_hora: string | null
          ia_lead_id: string
          id: string
          lia_responsavel: boolean
          link: string | null
          observacoes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aceite_em?: string | null
          conduzida_por?: string | null
          confirmada_em?: string | null
          created_at?: string
          data_hora?: string | null
          ia_lead_id: string
          id?: string
          lia_responsavel?: boolean
          link?: string | null
          observacoes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          aceite_em?: string | null
          conduzida_por?: string | null
          confirmada_em?: string | null
          created_at?: string
          data_hora?: string | null
          ia_lead_id?: string
          id?: string
          lia_responsavel?: boolean
          link?: string | null
          observacoes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_apresentacoes_ia_lead_id_fkey"
            columns: ["ia_lead_id"]
            isOneToOne: false
            referencedRelation: "ia_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_call_results: {
        Row: {
          created_at: string
          faixa_investimento: string | null
          finalidade: string | null
          id: string
          lead_id: string
          prazo_compra: string | null
          prioridade: string
          proxima_acao: string
          regiao_interesse: string | null
          resumo: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          faixa_investimento?: string | null
          finalidade?: string | null
          id?: string
          lead_id: string
          prazo_compra?: string | null
          prioridade: string
          proxima_acao: string
          regiao_interesse?: string | null
          resumo: string
          status: string
        }
        Update: {
          created_at?: string
          faixa_investimento?: string | null
          finalidade?: string | null
          id?: string
          lead_id?: string
          prazo_compra?: string | null
          prioridade?: string
          proxima_acao?: string
          regiao_interesse?: string | null
          resumo?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_call_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "ia_call_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "ia_call_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ia_call_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "ia_call_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "ia_call_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "ia_call_results_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      ia_config: {
        Row: {
          agenda_antecedencia_horas: number
          agenda_fim: string
          agenda_inicio: string
          captura_lia: NonNullable<Json>
          debounce_segundos: number
          debounce_teto_segundos: number
          enviar_habilitado: boolean
          id: boolean
          instancia: string
          janela_envio_fim: string
          janela_envio_inicio: string
          lia_envio_programado: Json | null
          lia_model: string
          max_mensagens_turno: number
          max_midias_conversa: number
          modo_liberacao: string
          modo_teste: boolean
          modo_teste_alterado_em: string | null
          modo_teste_alterado_por: string | null
          notificacao_canal: NonNullable<Json>
          numero_teste: string | null
          prompt_versao: string
          updated_at: string
          webhook_secret: string | null
          webhook_secret_anterior: string | null
        }
        ComputedFields: never
        Insert: {
          agenda_antecedencia_horas?: number
          agenda_fim?: string
          agenda_inicio?: string
          captura_lia?: NonNullable<Json>
          debounce_segundos?: number
          debounce_teto_segundos?: number
          enviar_habilitado?: boolean
          id?: boolean
          instancia?: string
          janela_envio_fim?: string
          janela_envio_inicio?: string
          lia_envio_programado?: Json | null
          lia_model?: string
          max_mensagens_turno?: number
          max_midias_conversa?: number
          modo_liberacao?: string
          modo_teste?: boolean
          modo_teste_alterado_em?: string | null
          modo_teste_alterado_por?: string | null
          notificacao_canal?: NonNullable<Json>
          numero_teste?: string | null
          prompt_versao?: string
          updated_at?: string
          webhook_secret?: string | null
          webhook_secret_anterior?: string | null
        }
        Update: {
          agenda_antecedencia_horas?: number
          agenda_fim?: string
          agenda_inicio?: string
          captura_lia?: NonNullable<Json>
          debounce_segundos?: number
          debounce_teto_segundos?: number
          enviar_habilitado?: boolean
          id?: boolean
          instancia?: string
          janela_envio_fim?: string
          janela_envio_inicio?: string
          lia_envio_programado?: Json | null
          lia_model?: string
          max_mensagens_turno?: number
          max_midias_conversa?: number
          modo_liberacao?: string
          modo_teste?: boolean
          modo_teste_alterado_em?: string | null
          modo_teste_alterado_por?: string | null
          notificacao_canal?: NonNullable<Json>
          numero_teste?: string | null
          prompt_versao?: string
          updated_at?: string
          webhook_secret?: string | null
          webhook_secret_anterior?: string | null
        }
        Relationships: []
      }
      ia_eventos: {
        Row: {
          ator: string
          ator_user_id: string | null
          created_at: string
          detalhe: Json | null
          etapa_de: Database["public"]["Enums"]["ia_etapa"] | null
          etapa_para: Database["public"]["Enums"]["ia_etapa"] | null
          ia_lead_id: string | null
          id: string
          motivo: string | null
          tipo: string
          trecho: string | null
        }
        ComputedFields: never
        Insert: {
          ator?: string
          ator_user_id?: string | null
          created_at?: string
          detalhe?: Json | null
          etapa_de?: Database["public"]["Enums"]["ia_etapa"] | null
          etapa_para?: Database["public"]["Enums"]["ia_etapa"] | null
          ia_lead_id?: string | null
          id?: string
          motivo?: string | null
          tipo: string
          trecho?: string | null
        }
        Update: {
          ator?: string
          ator_user_id?: string | null
          created_at?: string
          detalhe?: Json | null
          etapa_de?: Database["public"]["Enums"]["ia_etapa"] | null
          etapa_para?: Database["public"]["Enums"]["ia_etapa"] | null
          ia_lead_id?: string | null
          id?: string
          motivo?: string | null
          tipo?: string
          trecho?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ia_eventos_ia_lead_id_fkey"
            columns: ["ia_lead_id"]
            isOneToOne: false
            referencedRelation: "ia_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_followups: {
        Row: {
          agendado_para: string
          cancelado_motivo: string | null
          created_at: string
          enviado_em: string | null
          ia_lead_id: string
          id: string
          numero_toque: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendado_para: string
          cancelado_motivo?: string | null
          created_at?: string
          enviado_em?: string | null
          ia_lead_id: string
          id?: string
          numero_toque: number
          status?: string
          updated_at?: string
        }
        Update: {
          agendado_para?: string
          cancelado_motivo?: string | null
          created_at?: string
          enviado_em?: string | null
          ia_lead_id?: string
          id?: string
          numero_toque?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_followups_ia_lead_id_fkey"
            columns: ["ia_lead_id"]
            isOneToOne: false
            referencedRelation: "ia_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_leads: {
        Row: {
          ad_id: string | null
          adset_id: string | null
          assumido_em: string | null
          assumido_por: string | null
          campaign_id: string | null
          checagem_detalhe: Json | null
          checagem_resultado: string | null
          created_at: string
          email: string | null
          etapa: Database["public"]["Enums"]["ia_etapa"]
          etapa_motivo: string | null
          form_id: string
          id: string
          meta_lead_id: string
          migrado_em: string | null
          nome: string | null
          opt_out: boolean
          opt_out_at: string | null
          origem: string
          pausado: boolean
          payload_bruto: Json | null
          pipeline_lead_id: string | null
          telefone: string | null
          telefone_last8: string | null
          telefone_normalizado: string | null
          toques_enviados: number
          ultima_mensagem_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          adset_id?: string | null
          assumido_em?: string | null
          assumido_por?: string | null
          campaign_id?: string | null
          checagem_detalhe?: Json | null
          checagem_resultado?: string | null
          created_at?: string
          email?: string | null
          etapa?: Database["public"]["Enums"]["ia_etapa"]
          etapa_motivo?: string | null
          form_id: string
          id?: string
          meta_lead_id: string
          migrado_em?: string | null
          nome?: string | null
          opt_out?: boolean
          opt_out_at?: string | null
          origem?: string
          pausado?: boolean
          payload_bruto?: Json | null
          pipeline_lead_id?: string | null
          telefone?: string | null
          telefone_last8?: string | null
          telefone_normalizado?: string | null
          toques_enviados?: number
          ultima_mensagem_em?: string | null
          updated_at?: string
        }
        Update: {
          ad_id?: string | null
          adset_id?: string | null
          assumido_em?: string | null
          assumido_por?: string | null
          campaign_id?: string | null
          checagem_detalhe?: Json | null
          checagem_resultado?: string | null
          created_at?: string
          email?: string | null
          etapa?: Database["public"]["Enums"]["ia_etapa"]
          etapa_motivo?: string | null
          form_id?: string
          id?: string
          meta_lead_id?: string
          migrado_em?: string | null
          nome?: string | null
          opt_out?: boolean
          opt_out_at?: string | null
          origem?: string
          pausado?: boolean
          payload_bruto?: Json | null
          pipeline_lead_id?: string | null
          telefone?: string | null
          telefone_last8?: string | null
          telefone_normalizado?: string | null
          toques_enviados?: number
          ultima_mensagem_em?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      ia_mensagens: {
        Row: {
          autor: string
          conteudo: string | null
          created_at: string
          delivery_status: string | null
          direcao: string
          erro: string | null
          evolution_message_id: string | null
          ia_lead_id: string
          id: string
          idempotency_key: string
          media_url: string | null
          timestamp_origem: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          autor?: string
          conteudo?: string | null
          created_at?: string
          delivery_status?: string | null
          direcao: string
          erro?: string | null
          evolution_message_id?: string | null
          ia_lead_id: string
          id?: string
          idempotency_key: string
          media_url?: string | null
          timestamp_origem?: string | null
          tipo?: string
        }
        Update: {
          autor?: string
          conteudo?: string | null
          created_at?: string
          delivery_status?: string | null
          direcao?: string
          erro?: string | null
          evolution_message_id?: string | null
          ia_lead_id?: string
          id?: string
          idempotency_key?: string
          media_url?: string | null
          timestamp_origem?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_mensagens_ia_lead_id_fkey"
            columns: ["ia_lead_id"]
            isOneToOne: false
            referencedRelation: "ia_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_midias: {
        Row: {
          ativo: boolean
          created_at: string
          gatilho: string
          id: string
          ordem: number
          produto_slug: string | null
          rotulo: string
          tipo: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          gatilho: string
          id?: string
          ordem?: number
          produto_slug?: string | null
          rotulo: string
          tipo?: string
          updated_at?: string
          url: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          gatilho?: string
          id?: string
          ordem?: number
          produto_slug?: string | null
          rotulo?: string
          tipo?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      ia_perfil_busca: {
        Row: {
          autorizou_repasse: boolean
          created_at: string
          dormitorios: string | null
          encaminhado_em: string | null
          faixa_valor: string | null
          finalidade: string | null
          ia_lead_id: string
          id: string
          observacoes: string | null
          prazo: string | null
          regioes: string | null
          tipo_imovel: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          autorizou_repasse?: boolean
          created_at?: string
          dormitorios?: string | null
          encaminhado_em?: string | null
          faixa_valor?: string | null
          finalidade?: string | null
          ia_lead_id: string
          id?: string
          observacoes?: string | null
          prazo?: string | null
          regioes?: string | null
          tipo_imovel?: string | null
          updated_at?: string
        }
        Update: {
          autorizou_repasse?: boolean
          created_at?: string
          dormitorios?: string | null
          encaminhado_em?: string | null
          faixa_valor?: string | null
          finalidade?: string | null
          ia_lead_id?: string
          id?: string
          observacoes?: string | null
          prazo?: string | null
          regioes?: string | null
          tipo_imovel?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_perfil_busca_ia_lead_id_fkey"
            columns: ["ia_lead_id"]
            isOneToOne: false
            referencedRelation: "ia_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ia_prompt_versoes: {
        Row: {
          arquivo: string
          ativa: boolean
          ativada_em: string | null
          ativada_por: string | null
          created_at: string
          hash_sha256: string | null
          id: string
          observacoes: string | null
          versao: string
        }
        ComputedFields: never
        Insert: {
          arquivo: string
          ativa?: boolean
          ativada_em?: string | null
          ativada_por?: string | null
          created_at?: string
          hash_sha256?: string | null
          id?: string
          observacoes?: string | null
          versao: string
        }
        Update: {
          arquivo?: string
          ativa?: boolean
          ativada_em?: string | null
          ativada_por?: string | null
          created_at?: string
          hash_sha256?: string | null
          id?: string
          observacoes?: string | null
          versao?: string
        }
        Relationships: []
      }
      ia_turnos: {
        Row: {
          bloqueado_por: string | null
          contexto: Json | null
          created_at: string
          editado: boolean
          enviado_em: string | null
          enviado_por: string | null
          etapa_aplicada: boolean
          etapa_proposta: string | null
          horarios_ofertados: NonNullable<Json>
          ia_lead_id: string
          id: string
          midias: NonNullable<Json>
          modelo: string | null
          prompt_versao: string | null
          status: string
          texto_editado: string | null
          texto_proposto: string
          travas: NonNullable<Json>
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bloqueado_por?: string | null
          contexto?: Json | null
          created_at?: string
          editado?: boolean
          enviado_em?: string | null
          enviado_por?: string | null
          etapa_aplicada?: boolean
          etapa_proposta?: string | null
          horarios_ofertados?: NonNullable<Json>
          ia_lead_id: string
          id?: string
          midias?: NonNullable<Json>
          modelo?: string | null
          prompt_versao?: string | null
          status?: string
          texto_editado?: string | null
          texto_proposto: string
          travas?: NonNullable<Json>
          updated_at?: string
        }
        Update: {
          bloqueado_por?: string | null
          contexto?: Json | null
          created_at?: string
          editado?: boolean
          enviado_em?: string | null
          enviado_por?: string | null
          etapa_aplicada?: boolean
          etapa_proposta?: string | null
          horarios_ofertados?: NonNullable<Json>
          ia_lead_id?: string
          id?: string
          midias?: NonNullable<Json>
          modelo?: string | null
          prompt_versao?: string | null
          status?: string
          texto_editado?: string | null
          texto_proposto?: string
          travas?: NonNullable<Json>
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ia_turnos_ia_lead_id_fkey"
            columns: ["ia_lead_id"]
            isOneToOne: false
            referencedRelation: "ia_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      imoveis_interesse: {
        Row: {
          created_at: string | null
          favoritado_em: string | null
          id: string
          imovel_bairro: string | null
          imovel_codigo: string | null
          imovel_id_site: string
          imovel_preco: number | null
          imovel_titulo: string | null
          lead_id: string
          pipeline_lead_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          favoritado_em?: string | null
          id?: string
          imovel_bairro?: string | null
          imovel_codigo?: string | null
          imovel_id_site: string
          imovel_preco?: number | null
          imovel_titulo?: string | null
          lead_id: string
          pipeline_lead_id?: string | null
        }
        Update: {
          created_at?: string | null
          favoritado_em?: string | null
          id?: string
          imovel_bairro?: string | null
          imovel_codigo?: string | null
          imovel_id_site?: string
          imovel_preco?: number | null
          imovel_titulo?: string | null
          lead_id?: string
          pipeline_lead_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "imoveis_interesse_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imoveis_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "imoveis_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "imoveis_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "imoveis_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "imoveis_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "imoveis_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "imoveis_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      integracao_field_mappings: {
        Row: {
          ativo: boolean
          categoria: string
          id: string
          jetimob_description: string | null
          jetimob_field: string
          notes: string | null
          ordem: number
          status: string
          transform: string | null
          uhome_field: string
          uhome_table: string
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          categoria: string
          id?: string
          jetimob_description?: string | null
          jetimob_field: string
          notes?: string | null
          ordem?: number
          status?: string
          transform?: string | null
          uhome_field?: string
          uhome_table?: string
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          ativo?: boolean
          categoria?: string
          id?: string
          jetimob_description?: string | null
          jetimob_field?: string
          notes?: string | null
          ordem?: number
          status?: string
          transform?: string | null
          uhome_field?: string
          uhome_table?: string
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      integration_settings: {
        Row: {
          id: string
          key: string
          label: string | null
          updated_at: string
          updated_by: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          key: string
          label?: string | null
          updated_at?: string
          updated_by?: string | null
          value: string
        }
        Update: {
          id?: string
          key?: string
          label?: string | null
          updated_at?: string
          updated_by?: string | null
          value?: string
        }
        Relationships: []
      }
      intermediacao_beneficiarios: {
        Row: {
          created_at: string
          desconto: number
          id: string
          intermediacao_id: string
          nome: string
          papel: string
          percentual: number | null
          user_id: string | null
          valor_bruto: number
          valor_liquido: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          desconto?: number
          id?: string
          intermediacao_id: string
          nome: string
          papel: string
          percentual?: number | null
          user_id?: string | null
          valor_bruto?: number
          valor_liquido?: number
        }
        Update: {
          created_at?: string
          desconto?: number
          id?: string
          intermediacao_id?: string
          nome?: string
          papel?: string
          percentual?: number | null
          user_id?: string | null
          valor_bruto?: number
          valor_liquido?: number
        }
        Relationships: [
          {
            foreignKeyName: "intermediacao_beneficiarios_intermediacao_id_fkey"
            columns: ["intermediacao_id"]
            isOneToOne: false
            referencedRelation: "intermediacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      intermediacoes: {
        Row: {
          arquivo_path: string
          comprador_nome: string
          corretores: string[]
          created_at: string
          created_by: string
          desconto_nf_pct: number | null
          empreendimento: string
          filename: string
          forma_pagamento: string | null
          id: string
          negocio_id: string | null
          origem: string
          parcelas: Json | null
          payload: Json | null
          pipeline_lead_id: string | null
          status: string
          tipo_pessoa: string
          unidade: string
          valor_bruto: number | null
          valor_comissao: number
          valor_liquido: number | null
          vgv: number
        }
        ComputedFields: never
        Insert: {
          arquivo_path: string
          comprador_nome: string
          corretores: string[]
          created_at?: string
          created_by: string
          desconto_nf_pct?: number | null
          empreendimento: string
          filename: string
          forma_pagamento?: string | null
          id?: string
          negocio_id?: string | null
          origem?: string
          parcelas?: Json | null
          payload?: Json | null
          pipeline_lead_id?: string | null
          status?: string
          tipo_pessoa: string
          unidade: string
          valor_bruto?: number | null
          valor_comissao: number
          valor_liquido?: number | null
          vgv: number
        }
        Update: {
          arquivo_path?: string
          comprador_nome?: string
          corretores?: string[]
          created_at?: string
          created_by?: string
          desconto_nf_pct?: number | null
          empreendimento?: string
          filename?: string
          forma_pagamento?: string | null
          id?: string
          negocio_id?: string | null
          origem?: string
          parcelas?: Json | null
          payload?: Json | null
          pipeline_lead_id?: string | null
          status?: string
          tipo_pessoa?: string
          unidade?: string
          valor_bruto?: number | null
          valor_comissao?: number
          valor_liquido?: number | null
          vgv?: number
        }
        Relationships: [
          {
            foreignKeyName: "intermediacoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "intermediacoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "intermediacoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
        ]
      }
      jetimob_campaign_map: {
        Row: {
          campaign_id: string
          created_at: string
          empreendimento: string
          id: string
          notas: string | null
          segmento: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          created_at?: string
          empreendimento: string
          id?: string
          notas?: string | null
          segmento?: string | null
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          empreendimento?: string
          id?: string
          notas?: string | null
          segmento?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      jetimob_corretores: {
        Row: {
          avatar_url: string | null
          cargo: string | null
          cidade: string | null
          created_at: string
          creci: string | null
          email: string | null
          equipe: string | null
          estado: string | null
          id_jetimob: number
          mostrar_site: boolean | null
          nome: string
          payload: Json | null
          synced_at: string
          telefone: string | null
          telefone2: string | null
          updated_at: string
          whatsapp: boolean | null
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          cargo?: string | null
          cidade?: string | null
          created_at?: string
          creci?: string | null
          email?: string | null
          equipe?: string | null
          estado?: string | null
          id_jetimob: number
          mostrar_site?: boolean | null
          nome: string
          payload?: Json | null
          synced_at?: string
          telefone?: string | null
          telefone2?: string | null
          updated_at?: string
          whatsapp?: boolean | null
        }
        Update: {
          avatar_url?: string | null
          cargo?: string | null
          cidade?: string | null
          created_at?: string
          creci?: string | null
          email?: string | null
          equipe?: string | null
          estado?: string | null
          id_jetimob?: number
          mostrar_site?: boolean | null
          nome?: string
          payload?: Json | null
          synced_at?: string
          telefone?: string | null
          telefone2?: string | null
          updated_at?: string
          whatsapp?: boolean | null
        }
        Relationships: []
      }
      jetimob_processed: {
        Row: {
          created_at: string
          jetimob_lead_id: string
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          jetimob_lead_id: string
          telefone?: string | null
        }
        Update: {
          created_at?: string
          jetimob_lead_id?: string
          telefone?: string | null
        }
        Relationships: []
      }
      lead_cadencia_sem_contato: {
        Row: {
          corretor_id: string | null
          created_at: string
          id: string
          iniciada_em: string
          pipeline_lead_id: string
          proxima_em: string | null
          status: string
          tentativa_atual: number
          tentativas_log: NonNullable<Json>
          ultima_acao_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretor_id?: string | null
          created_at?: string
          id?: string
          iniciada_em?: string
          pipeline_lead_id: string
          proxima_em?: string | null
          status?: string
          tentativa_atual?: number
          tentativas_log?: NonNullable<Json>
          ultima_acao_em?: string | null
          updated_at?: string
        }
        Update: {
          corretor_id?: string | null
          created_at?: string
          id?: string
          iniciada_em?: string
          pipeline_lead_id?: string
          proxima_em?: string | null
          status?: string
          tentativa_atual?: number
          tentativas_log?: NonNullable<Json>
          ultima_acao_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_cadencia_sem_contato_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_cadencia_sem_contato_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_cadencia_sem_contato_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_cadencia_sem_contato_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_cadencia_sem_contato_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_cadencia_sem_contato_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_cadencia_sem_contato_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_descarte_eventos: {
        Row: {
          corretor_id: string | null
          created_at: string
          id: string
          movido_por: string | null
          origem: string
          pipeline_lead_id: string
        }
        ComputedFields: never
        Insert: {
          corretor_id?: string | null
          created_at?: string
          id?: string
          movido_por?: string | null
          origem?: string
          pipeline_lead_id: string
        }
        Update: {
          corretor_id?: string | null
          created_at?: string
          id?: string
          movido_por?: string | null
          origem?: string
          pipeline_lead_id?: string
        }
        Relationships: []
      }
      lead_imoveis_indicados: {
        Row: {
          criado_em: string
          criado_por: string
          id: string
          imovel_codigo: string
          lead_id: string
          observacao: string | null
        }
        ComputedFields: never
        Insert: {
          criado_em?: string
          criado_por: string
          id?: string
          imovel_codigo: string
          lead_id: string
          observacao?: string | null
        }
        Update: {
          criado_em?: string
          criado_por?: string
          id?: string
          imovel_codigo?: string
          lead_id?: string
          observacao?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_imoveis_indicados_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_imoveis_indicados_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_imoveis_indicados_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_imoveis_indicados_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_imoveis_indicados_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_imoveis_indicados_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_imoveis_indicados_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_imovel_events: {
        Row: {
          corretor_id: string
          created_at: string
          event_type: string
          id: string
          imovel_codigo: string | null
          lead_id: string
          payload: Json | null
          search_query: string | null
          vitrine_id: string | null
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          event_type: string
          id?: string
          imovel_codigo?: string | null
          lead_id: string
          payload?: Json | null
          search_query?: string | null
          vitrine_id?: string | null
        }
        Update: {
          corretor_id?: string
          created_at?: string
          event_type?: string
          id?: string
          imovel_codigo?: string | null
          lead_id?: string
          payload?: Json | null
          search_query?: string | null
          vitrine_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_imovel_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_imovel_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_imovel_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_imovel_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_imovel_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_imovel_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_imovel_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_messages: {
        Row: {
          canal: Database["public"]["Enums"]["message_channel"]
          enviado_em: string
          erro: string | null
          id: string
          lead_id: string
          mensagem: string
          status: Database["public"]["Enums"]["message_status"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          canal: Database["public"]["Enums"]["message_channel"]
          enviado_em?: string
          erro?: string | null
          id?: string
          lead_id: string
          mensagem: string
          status?: Database["public"]["Enums"]["message_status"]
          user_id: string
        }
        Update: {
          canal?: Database["public"]["Enums"]["message_channel"]
          enviado_em?: string
          erro?: string | null
          id?: string
          lead_id?: string
          mensagem?: string
          status?: Database["public"]["Enums"]["message_status"]
          user_id?: string
        }
        Relationships: []
      }
      lead_nurturing_sequences: {
        Row: {
          canal: string
          created_at: string
          error_message: string | null
          id: string
          mensagem: string | null
          pipeline_lead_id: string
          scheduled_at: string
          sent_at: string | null
          stage_tipo: string
          status: string
          step_key: string
          template_key: string | null
          template_name: string | null
          vitrine_url: string | null
        }
        ComputedFields: never
        Insert: {
          canal?: string
          created_at?: string
          error_message?: string | null
          id?: string
          mensagem?: string | null
          pipeline_lead_id: string
          scheduled_at: string
          sent_at?: string | null
          stage_tipo: string
          status?: string
          step_key: string
          template_key?: string | null
          template_name?: string | null
          vitrine_url?: string | null
        }
        Update: {
          canal?: string
          created_at?: string
          error_message?: string | null
          id?: string
          mensagem?: string | null
          pipeline_lead_id?: string
          scheduled_at?: string
          sent_at?: string | null
          stage_tipo?: string
          status?: string
          step_key?: string
          template_key?: string | null
          template_name?: string | null
          vitrine_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_nurturing_sequences_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_sequences_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_sequences_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_nurturing_sequences_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_sequences_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_sequences_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_sequences_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_nurturing_state: {
        Row: {
          canal_ultimo: string | null
          created_at: string | null
          id: string
          lead_score: number | null
          metadata: Json | null
          pipeline_lead_id: string
          proximo_step_at: string | null
          sequencia_ativa: string
          status: string | null
          step_atual: number | null
          tentativas_contato: number | null
          tentativas_voz: number | null
          ultimo_evento: string | null
          ultimo_evento_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          canal_ultimo?: string | null
          created_at?: string | null
          id?: string
          lead_score?: number | null
          metadata?: Json | null
          pipeline_lead_id: string
          proximo_step_at?: string | null
          sequencia_ativa?: string
          status?: string | null
          step_atual?: number | null
          tentativas_contato?: number | null
          tentativas_voz?: number | null
          ultimo_evento?: string | null
          ultimo_evento_at?: string | null
          updated_at?: string | null
        }
        Update: {
          canal_ultimo?: string | null
          created_at?: string | null
          id?: string
          lead_score?: number | null
          metadata?: Json | null
          pipeline_lead_id?: string
          proximo_step_at?: string | null
          sequencia_ativa?: string
          status?: string | null
          step_atual?: number | null
          tentativas_contato?: number | null
          tentativas_voz?: number | null
          ultimo_evento?: string | null
          ultimo_evento_at?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_nurturing_state_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_state_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_state_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_nurturing_state_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_state_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_state_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_nurturing_state_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_progressao: {
        Row: {
          auth_user_id: string | null
          corretor_id: string | null
          created_at: string | null
          fase_destino: string | null
          fase_origem: string | null
          id: string
          lead_id: string | null
          modulo_destino: string
          modulo_origem: string
          negocio_id: string | null
          triggered_by: string | null
          visita_id: string | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          corretor_id?: string | null
          created_at?: string | null
          fase_destino?: string | null
          fase_origem?: string | null
          id?: string
          lead_id?: string | null
          modulo_destino: string
          modulo_origem: string
          negocio_id?: string | null
          triggered_by?: string | null
          visita_id?: string | null
        }
        Update: {
          auth_user_id?: string | null
          corretor_id?: string | null
          created_at?: string | null
          fase_destino?: string | null
          fase_origem?: string | null
          id?: string
          lead_id?: string | null
          modulo_destino?: string
          modulo_origem?: string
          negocio_id?: string | null
          triggered_by?: string | null
          visita_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_progressao_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_progressao_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "lead_progressao_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_progressao_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "lead_progressao_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "lead_progressao_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "v_fato_visita"
            referencedColumns: ["visita_id"]
          },
          {
            foreignKeyName: "lead_progressao_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "v_kpi_visitas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_progressao_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "visitas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_progressao_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "visitas_unicas"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_property_interactions: {
        Row: {
          acao: string
          canal_envio: string | null
          corretor_id: string
          created_at: string | null
          feedback_lead: string | null
          id: string
          lead_id: string
          motivo_descarte: string | null
          notas: string | null
          property_code: string
        }
        ComputedFields: never
        Insert: {
          acao: string
          canal_envio?: string | null
          corretor_id: string
          created_at?: string | null
          feedback_lead?: string | null
          id?: string
          lead_id: string
          motivo_descarte?: string | null
          notas?: string | null
          property_code: string
        }
        Update: {
          acao?: string
          canal_envio?: string | null
          corretor_id?: string
          created_at?: string | null
          feedback_lead?: string | null
          id?: string
          lead_id?: string
          motivo_descarte?: string | null
          notas?: string | null
          property_code?: string
        }
        Relationships: [
          {
            foreignKeyName: "lead_property_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_property_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_interactions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_property_matches: {
        Row: {
          created_at: string | null
          id: string
          lead_id: string
          notified: boolean | null
          property_id: string
          score: number
          score_breakdown: Json | null
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          lead_id: string
          notified?: boolean | null
          property_id: string
          score?: number
          score_breakdown?: Json | null
          status?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          lead_id?: string
          notified?: boolean | null
          property_id?: string
          score?: number
          score_breakdown?: Json | null
          status?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_property_matches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_matches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_matches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_property_matches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_matches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_matches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_matches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_matches_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      lead_property_profiles: {
        Row: {
          aceita_financiamento: boolean | null
          area_max: number | null
          area_min: number | null
          bairros: string[] | null
          created_at: string | null
          created_by: string | null
          dormitorios_min: number | null
          id: string
          itens_desejaveis: string[] | null
          itens_obrigatorios: string[] | null
          lead_id: string
          momento_compra: string | null
          objetivo: string[] | null
          observacoes: string | null
          possui_imovel_troca: boolean | null
          regioes: string[] | null
          rejeicoes: string[] | null
          renda_familiar: number | null
          suites_min: number | null
          tipos: string[] | null
          updated_at: string | null
          urgencia: string | null
          vagas_min: number | null
          valor_ideal: number | null
          valor_max: number | null
          valor_min: number | null
        }
        ComputedFields: never
        Insert: {
          aceita_financiamento?: boolean | null
          area_max?: number | null
          area_min?: number | null
          bairros?: string[] | null
          created_at?: string | null
          created_by?: string | null
          dormitorios_min?: number | null
          id?: string
          itens_desejaveis?: string[] | null
          itens_obrigatorios?: string[] | null
          lead_id: string
          momento_compra?: string | null
          objetivo?: string[] | null
          observacoes?: string | null
          possui_imovel_troca?: boolean | null
          regioes?: string[] | null
          rejeicoes?: string[] | null
          renda_familiar?: number | null
          suites_min?: number | null
          tipos?: string[] | null
          updated_at?: string | null
          urgencia?: string | null
          vagas_min?: number | null
          valor_ideal?: number | null
          valor_max?: number | null
          valor_min?: number | null
        }
        Update: {
          aceita_financiamento?: boolean | null
          area_max?: number | null
          area_min?: number | null
          bairros?: string[] | null
          created_at?: string | null
          created_by?: string | null
          dormitorios_min?: number | null
          id?: string
          itens_desejaveis?: string[] | null
          itens_obrigatorios?: string[] | null
          lead_id?: string
          momento_compra?: string | null
          objetivo?: string[] | null
          observacoes?: string | null
          possui_imovel_troca?: boolean | null
          regioes?: string[] | null
          rejeicoes?: string[] | null
          renda_familiar?: number | null
          suites_min?: number | null
          tipos?: string[] | null
          updated_at?: string | null
          urgencia?: string | null
          vagas_min?: number | null
          valor_ideal?: number | null
          valor_max?: number | null
          valor_min?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_property_profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_property_profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_profiles_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_property_searches: {
        Row: {
          corretor_id: string
          created_at: string | null
          filters: Json | null
          id: string
          lead_id: string
          query_text: string | null
          result_codes: string[] | null
          sort_by: string | null
          total_results: number | null
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string | null
          filters?: Json | null
          id?: string
          lead_id: string
          query_text?: string | null
          result_codes?: string[] | null
          sort_by?: string | null
          total_results?: number | null
        }
        Update: {
          corretor_id?: string
          created_at?: string | null
          filters?: Json | null
          id?: string
          lead_id?: string
          query_text?: string | null
          result_codes?: string[] | null
          sort_by?: string | null
          total_results?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "lead_property_searches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_searches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_searches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "lead_property_searches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "lead_property_searches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_searches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "lead_property_searches_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      lead_tasks: {
        Row: {
          concluida_em: string | null
          created_at: string
          descricao: string | null
          id: string
          lead_id: string
          prioridade: Database["public"]["Enums"]["lead_priority"] | null
          status: Database["public"]["Enums"]["task_status"]
          titulo: string
          updated_at: string
          user_id: string
          vence_em: string | null
        }
        ComputedFields: never
        Insert: {
          concluida_em?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          lead_id: string
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null
          status?: Database["public"]["Enums"]["task_status"]
          titulo: string
          updated_at?: string
          user_id: string
          vence_em?: string | null
        }
        Update: {
          concluida_em?: string | null
          created_at?: string
          descricao?: string | null
          id?: string
          lead_id?: string
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null
          status?: Database["public"]["Enums"]["task_status"]
          titulo?: string
          updated_at?: string
          user_id?: string
          vence_em?: string | null
        }
        Relationships: []
      }
      leads: {
        Row: {
          atribuido_para: string | null
          bairro_interesse: string | null
          created_at: string | null
          dados_site: Json | null
          email: string | null
          id: string
          imovel_codigo: string | null
          imovel_id_site: string | null
          imovel_interesse: string | null
          imovel_slug: string | null
          is_teste: boolean
          nome: string
          observacoes: string | null
          origem: string | null
          origem_detalhe: string | null
          pipeline_lead_id: string | null
          preco_interesse: number | null
          site_lead_id: string | null
          site_pedido_notas: NonNullable<Json>
          site_user_id: string | null
          status: string | null
          telefone: string
          updated_at: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          atribuido_para?: string | null
          bairro_interesse?: string | null
          created_at?: string | null
          dados_site?: Json | null
          email?: string | null
          id?: string
          imovel_codigo?: string | null
          imovel_id_site?: string | null
          imovel_interesse?: string | null
          imovel_slug?: string | null
          is_teste?: boolean
          nome: string
          observacoes?: string | null
          origem?: string | null
          origem_detalhe?: string | null
          pipeline_lead_id?: string | null
          preco_interesse?: number | null
          site_lead_id?: string | null
          site_pedido_notas?: NonNullable<Json>
          site_user_id?: string | null
          status?: string | null
          telefone: string
          updated_at?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          atribuido_para?: string | null
          bairro_interesse?: string | null
          created_at?: string | null
          dados_site?: Json | null
          email?: string | null
          id?: string
          imovel_codigo?: string | null
          imovel_id_site?: string | null
          imovel_interesse?: string | null
          imovel_slug?: string | null
          is_teste?: boolean
          nome?: string
          observacoes?: string | null
          origem?: string | null
          origem_detalhe?: string | null
          pipeline_lead_id?: string | null
          preco_interesse?: number | null
          site_lead_id?: string | null
          site_pedido_notas?: NonNullable<Json>
          site_user_id?: string | null
          status?: string | null
          telefone?: string
          updated_at?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "leads_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "leads_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "leads_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "leads_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "leads_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      leads_backup: {
        Row: {
          atualizado_em: string | null
          corretor_responsavel: string | null
          dias_parado: number | null
          email: string | null
          id: string | null
          imovel_codigo: string | null
          imovel_data: Json | null
          importado_em: string | null
          interesse: string | null
          mensagem_gerada: string | null
          modulo_atual: string | null
          negocio_id: string | null
          nome: string | null
          observacoes: string | null
          origem: string | null
          pipeline_fase: string | null
          prioridade: Database["public"]["Enums"]["lead_priority"] | null
          recovery_score: number | null
          roleta_distribuido_em: string | null
          roleta_expira_em: string | null
          roleta_respondido_em: string | null
          roleta_status: string | null
          status: string | null
          status_recuperacao: string | null
          telefone: string | null
          tipo_situacao: string | null
          ultima_acao_at: string | null
          ultimo_contato: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string | null
          corretor_responsavel?: string | null
          dias_parado?: number | null
          email?: string | null
          id?: string | null
          imovel_codigo?: string | null
          imovel_data?: Json | null
          importado_em?: string | null
          interesse?: string | null
          mensagem_gerada?: string | null
          modulo_atual?: string | null
          negocio_id?: string | null
          nome?: string | null
          observacoes?: string | null
          origem?: string | null
          pipeline_fase?: string | null
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null
          recovery_score?: number | null
          roleta_distribuido_em?: string | null
          roleta_expira_em?: string | null
          roleta_respondido_em?: string | null
          roleta_status?: string | null
          status?: string | null
          status_recuperacao?: string | null
          telefone?: string | null
          tipo_situacao?: string | null
          ultima_acao_at?: string | null
          ultimo_contato?: string | null
          user_id?: string | null
        }
        Update: {
          atualizado_em?: string | null
          corretor_responsavel?: string | null
          dias_parado?: number | null
          email?: string | null
          id?: string | null
          imovel_codigo?: string | null
          imovel_data?: Json | null
          importado_em?: string | null
          interesse?: string | null
          mensagem_gerada?: string | null
          modulo_atual?: string | null
          negocio_id?: string | null
          nome?: string | null
          observacoes?: string | null
          origem?: string | null
          pipeline_fase?: string | null
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null
          recovery_score?: number | null
          roleta_distribuido_em?: string | null
          roleta_expira_em?: string | null
          roleta_respondido_em?: string | null
          roleta_status?: string | null
          status?: string | null
          status_recuperacao?: string | null
          telefone?: string | null
          tipo_situacao?: string | null
          ultima_acao_at?: string | null
          ultimo_contato?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      leads_legado: {
        Row: {
          atualizado_em: string
          corretor_responsavel: string | null
          dias_parado: number | null
          email: string | null
          id: string
          imovel_codigo: string | null
          imovel_data: Json | null
          importado_em: string
          interesse: string | null
          mensagem_gerada: string | null
          modulo_atual: string | null
          negocio_id: string | null
          nome: string
          observacoes: string | null
          origem: string | null
          pipeline_fase: string | null
          prioridade: Database["public"]["Enums"]["lead_priority"] | null
          recovery_score: number | null
          roleta_distribuido_em: string | null
          roleta_expira_em: string | null
          roleta_respondido_em: string | null
          roleta_status: string | null
          status: string | null
          status_recuperacao: string | null
          telefone: string | null
          tipo_situacao: string | null
          ultima_acao_at: string | null
          ultimo_contato: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          corretor_responsavel?: string | null
          dias_parado?: number | null
          email?: string | null
          id?: string
          imovel_codigo?: string | null
          imovel_data?: Json | null
          importado_em?: string
          interesse?: string | null
          mensagem_gerada?: string | null
          modulo_atual?: string | null
          negocio_id?: string | null
          nome: string
          observacoes?: string | null
          origem?: string | null
          pipeline_fase?: string | null
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null
          recovery_score?: number | null
          roleta_distribuido_em?: string | null
          roleta_expira_em?: string | null
          roleta_respondido_em?: string | null
          roleta_status?: string | null
          status?: string | null
          status_recuperacao?: string | null
          telefone?: string | null
          tipo_situacao?: string | null
          ultima_acao_at?: string | null
          ultimo_contato?: string | null
          user_id: string
        }
        Update: {
          atualizado_em?: string
          corretor_responsavel?: string | null
          dias_parado?: number | null
          email?: string | null
          id?: string
          imovel_codigo?: string | null
          imovel_data?: Json | null
          importado_em?: string
          interesse?: string | null
          mensagem_gerada?: string | null
          modulo_atual?: string | null
          negocio_id?: string | null
          nome?: string
          observacoes?: string | null
          origem?: string | null
          pipeline_fase?: string | null
          prioridade?: Database["public"]["Enums"]["lead_priority"] | null
          recovery_score?: number | null
          roleta_distribuido_em?: string | null
          roleta_expira_em?: string | null
          roleta_respondido_em?: string | null
          roleta_status?: string | null
          status?: string | null
          status_recuperacao?: string | null
          telefone?: string | null
          tipo_situacao?: string | null
          ultima_acao_at?: string | null
          ultimo_contato?: string | null
          user_id?: string
        }
        Relationships: []
      }
      lia_acervo: {
        Row: {
          ativo: boolean | null
          bairro: string | null
          cidade: string | null
          com_campanha: boolean | null
          construtora: string | null
          created_at: string | null
          diferencial: string | null
          dorms: number[] | null
          entrega: string | null
          id: string
          nome: string
          observacao: string | null
          perfil: string | null
          preco_max: number | null
          preco_min: number | null
          pronto: boolean | null
          slug: string | null
          status: string | null
          tipo: string | null
          updated_at: string | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          bairro?: string | null
          cidade?: string | null
          com_campanha?: boolean | null
          construtora?: string | null
          created_at?: string | null
          diferencial?: string | null
          dorms?: number[] | null
          entrega?: string | null
          id?: string
          nome: string
          observacao?: string | null
          perfil?: string | null
          preco_max?: number | null
          preco_min?: number | null
          pronto?: boolean | null
          slug?: string | null
          status?: string | null
          tipo?: string | null
          updated_at?: string | null
          zona?: string | null
        }
        Update: {
          ativo?: boolean | null
          bairro?: string | null
          cidade?: string | null
          com_campanha?: boolean | null
          construtora?: string | null
          created_at?: string | null
          diferencial?: string | null
          dorms?: number[] | null
          entrega?: string | null
          id?: string
          nome?: string
          observacao?: string | null
          perfil?: string | null
          preco_max?: number | null
          preco_min?: number | null
          pronto?: boolean | null
          slug?: string | null
          status?: string | null
          tipo?: string | null
          updated_at?: string | null
          zona?: string | null
        }
        Relationships: []
      }
      lia_conversas: {
        Row: {
          conteudo: string | null
          created_at: string
          id: string
          role: string
          telefone: string
          wa_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          conteudo?: string | null
          created_at?: string
          id?: string
          role: string
          telefone: string
          wa_message_id?: string | null
        }
        Update: {
          conteudo?: string | null
          created_at?: string
          id?: string
          role?: string
          telefone?: string
          wa_message_id?: string | null
        }
        Relationships: []
      }
      lia_envio_reservas: {
        Row: {
          chave: string
          criado_em: string
          dia: string
          id: string
          origem: string
          status: string
          telefone: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          criado_em?: string
          dia: string
          id?: string
          origem: string
          status?: string
          telefone: string
        }
        Update: {
          chave?: string
          criado_em?: string
          dia?: string
          id?: string
          origem?: string
          status?: string
          telefone?: string
        }
        Relationships: []
      }
      lia_estado: {
        Row: {
          agendamento: string | null
          agendou: boolean
          agendou_em: string | null
          created_at: string
          descartado_em: string | null
          fila_ceo_em: string | null
          followup_count: number
          last_msg_em: string | null
          last_user_at: string | null
          lead_id: string | null
          motivo: string | null
          nivel: string | null
          nome: string | null
          optout: boolean
          produto_slug: string | null
          qualificado_em: string | null
          reaviso_em: string | null
          reaviso_previsto_em: string | null
          recuperacao: boolean
          reengajado_em: string | null
          reengajado2_em: string | null
          referral: Json | null
          repassado_em: string | null
          resposta_recuperacao_em: string | null
          resumo: string | null
          status: string
          telefone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendamento?: string | null
          agendou?: boolean
          agendou_em?: string | null
          created_at?: string
          descartado_em?: string | null
          fila_ceo_em?: string | null
          followup_count?: number
          last_msg_em?: string | null
          last_user_at?: string | null
          lead_id?: string | null
          motivo?: string | null
          nivel?: string | null
          nome?: string | null
          optout?: boolean
          produto_slug?: string | null
          qualificado_em?: string | null
          reaviso_em?: string | null
          reaviso_previsto_em?: string | null
          recuperacao?: boolean
          reengajado_em?: string | null
          reengajado2_em?: string | null
          referral?: Json | null
          repassado_em?: string | null
          resposta_recuperacao_em?: string | null
          resumo?: string | null
          status?: string
          telefone: string
          updated_at?: string
        }
        Update: {
          agendamento?: string | null
          agendou?: boolean
          agendou_em?: string | null
          created_at?: string
          descartado_em?: string | null
          fila_ceo_em?: string | null
          followup_count?: number
          last_msg_em?: string | null
          last_user_at?: string | null
          lead_id?: string | null
          motivo?: string | null
          nivel?: string | null
          nome?: string | null
          optout?: boolean
          produto_slug?: string | null
          qualificado_em?: string | null
          reaviso_em?: string | null
          reaviso_previsto_em?: string | null
          recuperacao?: boolean
          reengajado_em?: string | null
          reengajado2_em?: string | null
          referral?: Json | null
          repassado_em?: string | null
          resposta_recuperacao_em?: string | null
          resumo?: string | null
          status?: string
          telefone?: string
          updated_at?: string
        }
        Relationships: []
      }
      lia_followups: {
        Row: {
          agendado_para: string | null
          created_at: string
          dentro_24h: boolean
          enviado_em: string | null
          id: string
          lead_id: string | null
          mensagem: string
          motivo: string | null
          status: string
          telefone: string
          template_key: string | null
          tentativa: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          created_at?: string
          dentro_24h?: boolean
          enviado_em?: string | null
          id?: string
          lead_id?: string | null
          mensagem: string
          motivo?: string | null
          status?: string
          telefone: string
          template_key?: string | null
          tentativa?: number
          updated_at?: string
        }
        Update: {
          agendado_para?: string | null
          created_at?: string
          dentro_24h?: boolean
          enviado_em?: string | null
          id?: string
          lead_id?: string | null
          mensagem?: string
          motivo?: string | null
          status?: string
          telefone?: string
          template_key?: string | null
          tentativa?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lia_followups_template_key_fkey"
            columns: ["template_key"]
            isOneToOne: false
            referencedRelation: "lia_templates"
            referencedColumns: ["key"]
          },
        ]
      }
      lia_laboratorio_execucoes: {
        Row: {
          avaliacao: string | null
          avaliado_em: string | null
          avaliado_por: string | null
          cenario_id: string
          comentario: string | null
          conferencias: NonNullable<Json>
          conversa: NonNullable<Json>
          created_at: string
          criado_por: string | null
          ficha_hash: string | null
          ficha_versao: string | null
          id: string
          passou_automatico: boolean
          produto_slug: string | null
          sinal_final: string | null
        }
        ComputedFields: never
        Insert: {
          avaliacao?: string | null
          avaliado_em?: string | null
          avaliado_por?: string | null
          cenario_id: string
          comentario?: string | null
          conferencias?: NonNullable<Json>
          conversa?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          ficha_hash?: string | null
          ficha_versao?: string | null
          id?: string
          passou_automatico?: boolean
          produto_slug?: string | null
          sinal_final?: string | null
        }
        Update: {
          avaliacao?: string | null
          avaliado_em?: string | null
          avaliado_por?: string | null
          cenario_id?: string
          comentario?: string | null
          conferencias?: NonNullable<Json>
          conversa?: NonNullable<Json>
          created_at?: string
          criado_por?: string | null
          ficha_hash?: string | null
          ficha_versao?: string | null
          id?: string
          passou_automatico?: boolean
          produto_slug?: string | null
          sinal_final?: string | null
        }
        Relationships: []
      }
      lia_produtos: {
        Row: {
          ativo: boolean
          campanha_ids: string[]
          created_at: string
          empreendimento: string
          empreendimento_canonico_id: string | null
          ficha: string | null
          id: string
          midias: NonNullable<Json>
          nome: string
          nome_publico: string | null
          perguntar_se_sem_anuncio: boolean
          slug: string
          template_primeiro_contato: string | null
          template_reativacao: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          campanha_ids?: string[]
          created_at?: string
          empreendimento: string
          empreendimento_canonico_id?: string | null
          ficha?: string | null
          id?: string
          midias?: NonNullable<Json>
          nome: string
          nome_publico?: string | null
          perguntar_se_sem_anuncio?: boolean
          slug: string
          template_primeiro_contato?: string | null
          template_reativacao?: string | null
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          campanha_ids?: string[]
          created_at?: string
          empreendimento?: string
          empreendimento_canonico_id?: string | null
          ficha?: string | null
          id?: string
          midias?: NonNullable<Json>
          nome?: string
          nome_publico?: string | null
          perguntar_se_sem_anuncio?: boolean
          slug?: string
          template_primeiro_contato?: string | null
          template_reativacao?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "lia_produtos_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
        ]
      }
      lia_reengajamento_fila: {
        Row: {
          agendado_para: string | null
          balde: string | null
          criado_em: string
          entregue_em: string | null
          enviado_em: string | null
          erro: string | null
          falha_motivo: string | null
          falhou_em: string | null
          id: string
          lido_em: string | null
          nome: string | null
          pipeline_lead_id: string | null
          produto_slug: string | null
          respondeu_em: string | null
          resposta_tipo: string | null
          run_id: string
          status: string
          tel8: string | null
          telefone: string
          template_key: string
          wa_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          balde?: string | null
          criado_em?: string
          entregue_em?: string | null
          enviado_em?: string | null
          erro?: string | null
          falha_motivo?: string | null
          falhou_em?: string | null
          id?: string
          lido_em?: string | null
          nome?: string | null
          pipeline_lead_id?: string | null
          produto_slug?: string | null
          respondeu_em?: string | null
          resposta_tipo?: string | null
          run_id: string
          status?: string
          tel8?: string | null
          telefone: string
          template_key: string
          wa_message_id?: string | null
        }
        Update: {
          agendado_para?: string | null
          balde?: string | null
          criado_em?: string
          entregue_em?: string | null
          enviado_em?: string | null
          erro?: string | null
          falha_motivo?: string | null
          falhou_em?: string | null
          id?: string
          lido_em?: string | null
          nome?: string | null
          pipeline_lead_id?: string | null
          produto_slug?: string | null
          respondeu_em?: string | null
          resposta_tipo?: string | null
          run_id?: string
          status?: string
          tel8?: string | null
          telefone?: string
          template_key?: string
          wa_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "lia_reengajamento_fila_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_resultados"
            referencedColumns: ["run_id"]
          },
          {
            foreignKeyName: "lia_reengajamento_fila_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      lia_reengajamento_runs: {
        Row: {
          cap_dia: number
          concluido_em: string | null
          criado_em: string
          criado_por: string | null
          filtro: NonNullable<Json>
          id: string
          iniciado_em: string | null
          lote_total: number
          modo: string
          nome: string | null
          produto_slug: string | null
          status: string
          template_key: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cap_dia?: number
          concluido_em?: string | null
          criado_em?: string
          criado_por?: string | null
          filtro?: NonNullable<Json>
          id?: string
          iniciado_em?: string | null
          lote_total?: number
          modo?: string
          nome?: string | null
          produto_slug?: string | null
          status?: string
          template_key: string
          updated_at?: string
        }
        Update: {
          cap_dia?: number
          concluido_em?: string | null
          criado_em?: string
          criado_por?: string | null
          filtro?: NonNullable<Json>
          id?: string
          iniciado_em?: string | null
          lote_total?: number
          modo?: string
          nome?: string | null
          produto_slug?: string | null
          status?: string
          template_key?: string
          updated_at?: string
        }
        Relationships: []
      }
      lia_templates: {
        Row: {
          ativo: boolean
          corpo: string
          created_at: string
          dentro_24h: boolean
          descricao: string | null
          key: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          corpo: string
          created_at?: string
          dentro_24h?: boolean
          descricao?: string | null
          key: string
          nome: string
        }
        Update: {
          ativo?: boolean
          corpo?: string
          created_at?: string
          dentro_24h?: boolean
          descricao?: string | null
          key?: string
          nome?: string
        }
        Relationships: []
      }
      marketing_entries: {
        Row: {
          anuncio: string | null
          campanha: string | null
          canal: string
          cliques: number | null
          conversoes: number | null
          cpc: number | null
          cpl: number | null
          created_at: string
          ctr: number | null
          empreendimento: string | null
          id: string
          impressoes: number | null
          investimento: number | null
          leads_gerados: number | null
          periodo: string | null
          propostas: number | null
          report_id: string | null
          updated_at: string
          user_id: string
          vendas: number | null
          visitas: number | null
        }
        ComputedFields: never
        Insert: {
          anuncio?: string | null
          campanha?: string | null
          canal?: string
          cliques?: number | null
          conversoes?: number | null
          cpc?: never
          cpl?: never
          created_at?: string
          ctr?: never
          empreendimento?: string | null
          id?: string
          impressoes?: number | null
          investimento?: number | null
          leads_gerados?: number | null
          periodo?: string | null
          propostas?: number | null
          report_id?: string | null
          updated_at?: string
          user_id: string
          vendas?: number | null
          visitas?: number | null
        }
        Update: {
          anuncio?: string | null
          campanha?: string | null
          canal?: string
          cliques?: number | null
          conversoes?: number | null
          cpc?: never
          cpl?: never
          created_at?: string
          ctr?: never
          empreendimento?: string | null
          id?: string
          impressoes?: number | null
          investimento?: number | null
          leads_gerados?: number | null
          periodo?: string | null
          propostas?: number | null
          report_id?: string | null
          updated_at?: string
          user_id?: string
          vendas?: number | null
          visitas?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "marketing_entries_report_id_fkey"
            columns: ["report_id"]
            isOneToOne: false
            referencedRelation: "marketing_reports"
            referencedColumns: ["id"]
          },
        ]
      }
      marketing_entries_ad: {
        Row: {
          ad_format: string | null
          ad_id: string
          ad_name: string | null
          adset_id: string
          adset_name: string | null
          campaign_id: string
          campaign_name: string | null
          cliques: number | null
          cpc: number | null
          cpl: number | null
          created_at: string
          creative_type: string | null
          ctr: number | null
          date_start: string
          date_stop: string
          id: string
          impressoes: number | null
          leads: number | null
          platform_position: string | null
          publisher_platform: string | null
          spend: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ad_format?: string | null
          ad_id: string
          ad_name?: string | null
          adset_id: string
          adset_name?: string | null
          campaign_id: string
          campaign_name?: string | null
          cliques?: number | null
          cpc?: number | null
          cpl?: number | null
          created_at?: string
          creative_type?: string | null
          ctr?: number | null
          date_start: string
          date_stop: string
          id?: string
          impressoes?: number | null
          leads?: number | null
          platform_position?: string | null
          publisher_platform?: string | null
          spend?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          ad_format?: string | null
          ad_id?: string
          ad_name?: string | null
          adset_id?: string
          adset_name?: string | null
          campaign_id?: string
          campaign_name?: string | null
          cliques?: number | null
          cpc?: number | null
          cpl?: number | null
          created_at?: string
          creative_type?: string | null
          ctr?: number | null
          date_start?: string
          date_stop?: string
          id?: string
          impressoes?: number | null
          leads?: number | null
          platform_position?: string | null
          publisher_platform?: string | null
          spend?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      marketing_entries_adset: {
        Row: {
          adset_id: string
          adset_name: string | null
          campaign_id: string
          campaign_name: string | null
          cliques: number | null
          cpc: number | null
          cpl: number | null
          created_at: string
          ctr: number | null
          date_start: string
          date_stop: string
          id: string
          impressoes: number | null
          leads: number | null
          spend: number | null
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          adset_id: string
          adset_name?: string | null
          campaign_id: string
          campaign_name?: string | null
          cliques?: number | null
          cpc?: number | null
          cpl?: number | null
          created_at?: string
          ctr?: number | null
          date_start: string
          date_stop: string
          id?: string
          impressoes?: number | null
          leads?: number | null
          spend?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          adset_id?: string
          adset_name?: string | null
          campaign_id?: string
          campaign_name?: string | null
          cliques?: number | null
          cpc?: number | null
          cpl?: number | null
          created_at?: string
          ctr?: number | null
          date_start?: string
          date_stop?: string
          id?: string
          impressoes?: number | null
          leads?: number | null
          spend?: number | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      marketing_reports: {
        Row: {
          canal: string
          created_at: string
          dados_brutos: Json | null
          id: string
          nome_arquivo: string
          periodo_fim: string | null
          periodo_inicio: string | null
          resumo_ia: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          canal?: string
          created_at?: string
          dados_brutos?: Json | null
          id?: string
          nome_arquivo: string
          periodo_fim?: string | null
          periodo_inicio?: string | null
          resumo_ia?: string | null
          user_id: string
        }
        Update: {
          canal?: string
          created_at?: string
          dados_brutos?: Json | null
          id?: string
          nome_arquivo?: string
          periodo_fim?: string | null
          periodo_inicio?: string | null
          resumo_ia?: string | null
          user_id?: string
        }
        Relationships: []
      }
      marketplace_items: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          autor_id: string
          autor_nome: string
          categoria: string
          conteudo: string
          created_at: string
          id: string
          media_avaliacao: number | null
          origem: string | null
          status: string
          tags: string[] | null
          titulo: string
          total_avaliacoes: number | null
          total_usos: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          autor_id: string
          autor_nome?: string
          categoria?: string
          conteudo: string
          created_at?: string
          id?: string
          media_avaliacao?: number | null
          origem?: string | null
          status?: string
          tags?: string[] | null
          titulo: string
          total_avaliacoes?: number | null
          total_usos?: number | null
          updated_at?: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          autor_id?: string
          autor_nome?: string
          categoria?: string
          conteudo?: string
          created_at?: string
          id?: string
          media_avaliacao?: number | null
          origem?: string | null
          status?: string
          tags?: string[] | null
          titulo?: string
          total_avaliacoes?: number | null
          total_usos?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      marketplace_ratings: {
        Row: {
          comentario: string | null
          created_at: string
          id: string
          item_id: string
          nota: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comentario?: string | null
          created_at?: string
          id?: string
          item_id: string
          nota: number
          user_id: string
        }
        Update: {
          comentario?: string | null
          created_at?: string
          id?: string
          item_id?: string
          nota?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_ratings_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "marketplace_items"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_usage: {
        Row: {
          id: string
          item_id: string
          used_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          item_id: string
          used_at?: string
          user_id: string
        }
        Update: {
          id?: string
          item_id?: string
          used_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_usage_item_id_fkey"
            columns: ["item_id"]
            isOneToOne: false
            referencedRelation: "marketplace_items"
            referencedColumns: ["id"]
          },
        ]
      }
      materiais_chunks: {
        Row: {
          chunk_idx: number
          content: string
          created_at: string
          embedding: string
          id: string
          material_id: string
        }
        ComputedFields: never
        Insert: {
          chunk_idx: number
          content: string
          created_at?: string
          embedding: string
          id?: string
          material_id: string
        }
        Update: {
          chunk_idx?: number
          content?: string
          created_at?: string
          embedding?: string
          id?: string
          material_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "materiais_chunks_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiais_links"
            referencedColumns: ["id"]
          },
        ]
      }
      materiais_empreendimentos: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          empreendimento_ref: string | null
          id: string
          logo_url: string | null
          nome: string
          ordem: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          empreendimento_ref?: string | null
          id?: string
          logo_url?: string | null
          nome: string
          ordem?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          empreendimento_ref?: string | null
          id?: string
          logo_url?: string | null
          nome?: string
          ordem?: number
          updated_at?: string
        }
        Relationships: []
      }
      materiais_links: {
        Row: {
          categoria: string
          created_at: string
          created_by: string | null
          descricao: string | null
          empreendimento_id: string
          id: string
          ingest_error: string | null
          ingest_status: string
          ingested_at: string | null
          mime_type: string | null
          ordem: number
          origem: string
          resumo_ia: string | null
          size_bytes: number | null
          storage_path: string | null
          tags: string[]
          thumb_url: string | null
          titulo: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          categoria?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empreendimento_id: string
          id?: string
          ingest_error?: string | null
          ingest_status?: string
          ingested_at?: string | null
          mime_type?: string | null
          ordem?: number
          origem?: string
          resumo_ia?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          tags?: string[]
          thumb_url?: string | null
          titulo: string
          updated_at?: string
          url: string
        }
        Update: {
          categoria?: string
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          empreendimento_id?: string
          id?: string
          ingest_error?: string | null
          ingest_status?: string
          ingested_at?: string | null
          mime_type?: string | null
          ordem?: number
          origem?: string
          resumo_ia?: string | null
          size_bytes?: number | null
          storage_path?: string | null
          tags?: string[]
          thumb_url?: string | null
          titulo?: string
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "materiais_links_empreendimento_id_fkey"
            columns: ["empreendimento_id"]
            isOneToOne: false
            referencedRelation: "materiais_empreendimentos"
            referencedColumns: ["id"]
          },
        ]
      }
      materiais_recentes: {
        Row: {
          acao: string
          count: number
          id: string
          last_at: string
          material_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acao?: string
          count?: number
          id?: string
          last_at?: string
          material_id: string
          user_id: string
        }
        Update: {
          acao?: string
          count?: number
          id?: string
          last_at?: string
          material_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "materiais_recentes_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "materiais_links"
            referencedColumns: ["id"]
          },
        ]
      }
      melnick_campaign_analytics: {
        Row: {
          campaign: string
          created_at: string | null
          id: string
          lead_id: string | null
          origem_canal: string | null
          pipeline_lead_id: string | null
          rule_applied: string | null
          telefone: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          campaign?: string
          created_at?: string | null
          id?: string
          lead_id?: string | null
          origem_canal?: string | null
          pipeline_lead_id?: string | null
          rule_applied?: string | null
          telefone?: string | null
          tipo: string
        }
        Update: {
          campaign?: string
          created_at?: string | null
          id?: string
          lead_id?: string | null
          origem_canal?: string | null
          pipeline_lead_id?: string | null
          rule_applied?: string | null
          telefone?: string | null
          tipo?: string
        }
        Relationships: []
      }
      melnick_metas_diarias: {
        Row: {
          created_at: string | null
          data: string
          gerente_id: string
          gerente_nome: string | null
          id: string
          interessados: number | null
          negocios_projetados: number | null
          observacao: string | null
          pastas_completas: number | null
          pastas_montagem: number | null
          prospects: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          data: string
          gerente_id: string
          gerente_nome?: string | null
          id?: string
          interessados?: number | null
          negocios_projetados?: number | null
          observacao?: string | null
          pastas_completas?: number | null
          pastas_montagem?: number | null
          prospects?: number | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          data?: string
          gerente_id?: string
          gerente_nome?: string | null
          id?: string
          interessados?: number | null
          negocios_projetados?: number | null
          observacao?: string | null
          pastas_completas?: number | null
          pastas_montagem?: number | null
          prospects?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      meta_audience_runs: {
        Row: {
          audience_id: string | null
          created_at: string
          detalhes: NonNullable<Json>
          dry_run: boolean
          duracao_ms: number | null
          enviados: number
          erro: string | null
          id: string
          invalidos: number | null
          recebidos: number | null
          segmento_chave: string
          total_elegivel: number
        }
        ComputedFields: never
        Insert: {
          audience_id?: string | null
          created_at?: string
          detalhes?: NonNullable<Json>
          dry_run?: boolean
          duracao_ms?: number | null
          enviados?: number
          erro?: string | null
          id?: string
          invalidos?: number | null
          recebidos?: number | null
          segmento_chave: string
          total_elegivel?: number
        }
        Update: {
          audience_id?: string | null
          created_at?: string
          detalhes?: NonNullable<Json>
          dry_run?: boolean
          duracao_ms?: number | null
          enviados?: number
          erro?: string | null
          id?: string
          invalidos?: number | null
          recebidos?: number | null
          segmento_chave?: string
          total_elegivel?: number
        }
        Relationships: [
          {
            foreignKeyName: "meta_audience_runs_audience_id_fkey"
            columns: ["audience_id"]
            isOneToOne: false
            referencedRelation: "meta_audiences"
            referencedColumns: ["id"]
          },
        ]
      }
      meta_audiences: {
        Row: {
          ad_account_id: string | null
          ativo: boolean
          auto_sync: boolean
          created_at: string
          definicao: NonNullable<Json>
          id: string
          meta_custom_audience_id: string | null
          nome: string
          segmento_chave: string
          ultima_sync_at: string | null
          ultimo_total_elegivel: number
          ultimo_total_enviado: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ad_account_id?: string | null
          ativo?: boolean
          auto_sync?: boolean
          created_at?: string
          definicao?: NonNullable<Json>
          id?: string
          meta_custom_audience_id?: string | null
          nome: string
          segmento_chave: string
          ultima_sync_at?: string | null
          ultimo_total_elegivel?: number
          ultimo_total_enviado?: number
          updated_at?: string
        }
        Update: {
          ad_account_id?: string | null
          ativo?: boolean
          auto_sync?: boolean
          created_at?: string
          definicao?: NonNullable<Json>
          id?: string
          meta_custom_audience_id?: string | null
          nome?: string
          segmento_chave?: string
          ultima_sync_at?: string | null
          ultimo_total_elegivel?: number
          ultimo_total_enviado?: number
          updated_at?: string
        }
        Relationships: []
      }
      meta_capi_queue: {
        Row: {
          attempts: number
          created_at: string
          event_id: string
          event_name: string
          event_time: string
          fbtrace_id: string | null
          last_error: string | null
          lead_id: string | null
          payload: NonNullable<Json>
          sent_at: string | null
          status: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          event_id: string
          event_name: string
          event_time?: string
          fbtrace_id?: string | null
          last_error?: string | null
          lead_id?: string | null
          payload: NonNullable<Json>
          sent_at?: string | null
          status?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          event_id?: string
          event_name?: string
          event_time?: string
          fbtrace_id?: string | null
          last_error?: string | null
          lead_id?: string | null
          payload?: NonNullable<Json>
          sent_at?: string | null
          status?: string
        }
        Relationships: []
      }
      meta_form_names: {
        Row: {
          created_at: string
          encontrado: boolean
          fonte: string
          form_id: string
          form_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encontrado?: boolean
          fonte?: string
          form_id: string
          form_name?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          encontrado?: boolean
          fonte?: string
          form_id?: string
          form_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      meta_supressao: {
        Row: {
          canal_pedido: string | null
          codigo: string | null
          created_at: string
          id: string
          mensagem_pedido: string | null
          motivo: string
          ocorrencias: number
          pedido_em: string | null
          retorno_cliente_em: string | null
          suprimir_ate: string | null
          telefone: string
          telefone_last8: string
          template_name: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          canal_pedido?: string | null
          codigo?: string | null
          created_at?: string
          id?: string
          mensagem_pedido?: string | null
          motivo: string
          ocorrencias?: number
          pedido_em?: string | null
          retorno_cliente_em?: string | null
          suprimir_ate?: string | null
          telefone: string
          telefone_last8: string
          template_name?: string | null
          updated_at?: string
        }
        Update: {
          canal_pedido?: string | null
          codigo?: string | null
          created_at?: string
          id?: string
          mensagem_pedido?: string | null
          motivo?: string
          ocorrencias?: number
          pedido_em?: string | null
          retorno_cliente_em?: string | null
          suprimir_ate?: string | null
          telefone?: string
          telefone_last8?: string
          template_name?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      midia_criativos: {
        Row: {
          ad_id: string
          ad_name: string | null
          ad_status: string | null
          adset_id: string | null
          adset_name: string | null
          atualizado_em: string | null
          campaign_id: string | null
          campaign_name: string | null
          canal: string
          classificado_em: string | null
          classificado_por: string | null
          corpo: string | null
          creative_id: string | null
          criado_em: string | null
          cta: string | null
          effective_status: string | null
          familia: string | null
          form_id: string | null
          formato: string | null
          gancho: string | null
          image_hash: string | null
          image_url: string | null
          link_url: string | null
          raw: Json | null
          sincronizado_em: string
          tags: string[]
          thumbnail_url: string | null
          tipo: string | null
          titulo: string | null
          video_id: string | null
        }
        ComputedFields: never
        Insert: {
          ad_id: string
          ad_name?: string | null
          ad_status?: string | null
          adset_id?: string | null
          adset_name?: string | null
          atualizado_em?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          canal?: string
          classificado_em?: string | null
          classificado_por?: string | null
          corpo?: string | null
          creative_id?: string | null
          criado_em?: string | null
          cta?: string | null
          effective_status?: string | null
          familia?: string | null
          form_id?: string | null
          formato?: string | null
          gancho?: string | null
          image_hash?: string | null
          image_url?: string | null
          link_url?: string | null
          raw?: Json | null
          sincronizado_em?: string
          tags?: string[]
          thumbnail_url?: string | null
          tipo?: string | null
          titulo?: string | null
          video_id?: string | null
        }
        Update: {
          ad_id?: string
          ad_name?: string | null
          ad_status?: string | null
          adset_id?: string | null
          adset_name?: string | null
          atualizado_em?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          canal?: string
          classificado_em?: string | null
          classificado_por?: string | null
          corpo?: string | null
          creative_id?: string | null
          criado_em?: string | null
          cta?: string | null
          effective_status?: string | null
          familia?: string | null
          form_id?: string | null
          formato?: string | null
          gancho?: string | null
          image_hash?: string | null
          image_url?: string | null
          link_url?: string | null
          raw?: Json | null
          sincronizado_em?: string
          tags?: string[]
          thumbnail_url?: string | null
          tipo?: string | null
          titulo?: string | null
          video_id?: string | null
        }
        Relationships: []
      }
      midia_decisoes: {
        Row: {
          acao: string
          antes: Json | null
          canal: string
          created_by: string | null
          depois: Json | null
          efeito_14d: Json | null
          efeito_7d: Json | null
          entidade_id: string | null
          entidade_nome: string | null
          entidade_tipo: string | null
          id: string
          motivo: string | null
          origem: string
          quando: string
          recomendacao_id: string | null
        }
        ComputedFields: never
        Insert: {
          acao: string
          antes?: Json | null
          canal?: string
          created_by?: string | null
          depois?: Json | null
          efeito_14d?: Json | null
          efeito_7d?: Json | null
          entidade_id?: string | null
          entidade_nome?: string | null
          entidade_tipo?: string | null
          id?: string
          motivo?: string | null
          origem: string
          quando?: string
          recomendacao_id?: string | null
        }
        Update: {
          acao?: string
          antes?: Json | null
          canal?: string
          created_by?: string | null
          depois?: Json | null
          efeito_14d?: Json | null
          efeito_7d?: Json | null
          entidade_id?: string | null
          entidade_nome?: string | null
          entidade_tipo?: string | null
          id?: string
          motivo?: string | null
          origem?: string
          quando?: string
          recomendacao_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "midia_decisoes_recomendacao_id_fkey"
            columns: ["recomendacao_id"]
            isOneToOne: false
            referencedRelation: "midia_recomendacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      midia_lead_jornada: {
        Row: {
          ad_id: string | null
          anuncio: string | null
          arquivado: boolean | null
          campaign_id: string | null
          campanha: string | null
          canal: string | null
          capi_enviados: string[] | null
          capi_falhas: number | null
          conjunto_anuncio: string | null
          corretor_ativo: boolean | null
          corretor_id: string | null
          corretor_nome: string | null
          created_at: string | null
          ctwa_clid: string | null
          descartado: boolean | null
          descartado_em: string | null
          dia: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          form_id: string | null
          form_name: string | null
          formulario: string | null
          imoveis_vistos: Json | null
          lead_id: string
          lead_score: number | null
          lead_temperatura: string | null
          lia_agendou: boolean | null
          lia_descartado_em: string | null
          lia_motivo: string | null
          lia_nivel: string | null
          lia_qualificado_em: string | null
          lia_repassado_em: string | null
          lia_status: string | null
          meta_lead_id: string | null
          minutos_ate_contato: number | null
          motivo_descarte: string | null
          motivo_descarte_code: string | null
          negocio_em: string | null
          origem: string | null
          origem_detalhe: string | null
          pedido_site: Json | null
          plataforma: string | null
          primeira_origem: Json | null
          primeiro_contato_em: string | null
          qualificado_em: string | null
          refreshed_at: string | null
          resultado_visita: string | null
          saude: string | null
          sem_contato: boolean | null
          stage_changed_at: string | null
          stage_id: string | null
          stage_nome: string | null
          stage_tipo: string | null
          temperatura: string | null
          teve_no_show: boolean | null
          teve_visita_realizada: boolean | null
          tipo_descarte: string | null
          toques: number | null
          ultima_origem: Json | null
          ultimo_toque_em: string | null
          venda_em: string | null
          vgv_rateado: number | null
          visita_marcada_em: string | null
          visita_realizada_em: string | null
          visitas_qtd: number | null
          visitas_site: number | null
        }
        ComputedFields: never
        Insert: {
          ad_id?: string | null
          anuncio?: string | null
          arquivado?: boolean | null
          campaign_id?: string | null
          campanha?: string | null
          canal?: string | null
          capi_enviados?: string[] | null
          capi_falhas?: number | null
          conjunto_anuncio?: string | null
          corretor_ativo?: boolean | null
          corretor_id?: string | null
          corretor_nome?: string | null
          created_at?: string | null
          ctwa_clid?: string | null
          descartado?: boolean | null
          descartado_em?: string | null
          dia?: string | null
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          form_id?: string | null
          form_name?: string | null
          formulario?: string | null
          imoveis_vistos?: Json | null
          lead_id: string
          lead_score?: number | null
          lead_temperatura?: string | null
          lia_agendou?: boolean | null
          lia_descartado_em?: string | null
          lia_motivo?: string | null
          lia_nivel?: string | null
          lia_qualificado_em?: string | null
          lia_repassado_em?: string | null
          lia_status?: string | null
          meta_lead_id?: string | null
          minutos_ate_contato?: number | null
          motivo_descarte?: string | null
          motivo_descarte_code?: string | null
          negocio_em?: string | null
          origem?: string | null
          origem_detalhe?: string | null
          pedido_site?: Json | null
          plataforma?: string | null
          primeira_origem?: Json | null
          primeiro_contato_em?: string | null
          qualificado_em?: string | null
          refreshed_at?: string | null
          resultado_visita?: string | null
          saude?: string | null
          sem_contato?: boolean | null
          stage_changed_at?: string | null
          stage_id?: string | null
          stage_nome?: string | null
          stage_tipo?: string | null
          temperatura?: string | null
          teve_no_show?: boolean | null
          teve_visita_realizada?: boolean | null
          tipo_descarte?: string | null
          toques?: number | null
          ultima_origem?: Json | null
          ultimo_toque_em?: string | null
          venda_em?: string | null
          vgv_rateado?: number | null
          visita_marcada_em?: string | null
          visita_realizada_em?: string | null
          visitas_qtd?: number | null
          visitas_site?: number | null
        }
        Update: {
          ad_id?: string | null
          anuncio?: string | null
          arquivado?: boolean | null
          campaign_id?: string | null
          campanha?: string | null
          canal?: string | null
          capi_enviados?: string[] | null
          capi_falhas?: number | null
          conjunto_anuncio?: string | null
          corretor_ativo?: boolean | null
          corretor_id?: string | null
          corretor_nome?: string | null
          created_at?: string | null
          ctwa_clid?: string | null
          descartado?: boolean | null
          descartado_em?: string | null
          dia?: string | null
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          form_id?: string | null
          form_name?: string | null
          formulario?: string | null
          imoveis_vistos?: Json | null
          lead_id?: string
          lead_score?: number | null
          lead_temperatura?: string | null
          lia_agendou?: boolean | null
          lia_descartado_em?: string | null
          lia_motivo?: string | null
          lia_nivel?: string | null
          lia_qualificado_em?: string | null
          lia_repassado_em?: string | null
          lia_status?: string | null
          meta_lead_id?: string | null
          minutos_ate_contato?: number | null
          motivo_descarte?: string | null
          motivo_descarte_code?: string | null
          negocio_em?: string | null
          origem?: string | null
          origem_detalhe?: string | null
          pedido_site?: Json | null
          plataforma?: string | null
          primeira_origem?: Json | null
          primeiro_contato_em?: string | null
          qualificado_em?: string | null
          refreshed_at?: string | null
          resultado_visita?: string | null
          saude?: string | null
          sem_contato?: boolean | null
          stage_changed_at?: string | null
          stage_id?: string | null
          stage_nome?: string | null
          stage_tipo?: string | null
          temperatura?: string | null
          teve_no_show?: boolean | null
          teve_visita_realizada?: boolean | null
          tipo_descarte?: string | null
          toques?: number | null
          ultima_origem?: Json | null
          ultimo_toque_em?: string | null
          venda_em?: string | null
          vgv_rateado?: number | null
          visita_marcada_em?: string | null
          visita_realizada_em?: string | null
          visitas_qtd?: number | null
          visitas_site?: number | null
        }
        Relationships: []
      }
      midia_recomendacoes: {
        Row: {
          acao: Json | null
          canal: string
          created_at: string
          decidido_em: string | null
          decidido_via: string | null
          dia: string
          entidade_id: string | null
          entidade_nome: string | null
          entidade_tipo: string | null
          evidencia: Json | null
          executado_em: string | null
          id: string
          motivo_rejeicao: string | null
          prioridade: number
          resultado: Json | null
          resumo: string | null
          status: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          acao?: Json | null
          canal?: string
          created_at?: string
          decidido_em?: string | null
          decidido_via?: string | null
          dia?: string
          entidade_id?: string | null
          entidade_nome?: string | null
          entidade_tipo?: string | null
          evidencia?: Json | null
          executado_em?: string | null
          id?: string
          motivo_rejeicao?: string | null
          prioridade?: number
          resultado?: Json | null
          resumo?: string | null
          status?: string
          tipo: string
          titulo: string
        }
        Update: {
          acao?: Json | null
          canal?: string
          created_at?: string
          decidido_em?: string | null
          decidido_via?: string | null
          dia?: string
          entidade_id?: string | null
          entidade_nome?: string | null
          entidade_tipo?: string | null
          evidencia?: Json | null
          executado_em?: string | null
          id?: string
          motivo_rejeicao?: string | null
          prioridade?: number
          resultado?: Json | null
          resumo?: string | null
          status?: string
          tipo?: string
          titulo?: string
        }
        Relationships: []
      }
      midia_snapshot_diario: {
        Row: {
          actions: Json | null
          ad_id: string
          ad_name: string | null
          adset_id: string | null
          adset_name: string | null
          campaign_id: string | null
          campaign_name: string | null
          canal: string
          clicks: number
          cost_per_action: Json | null
          cpc: number | null
          cpm: number | null
          ctr: number | null
          dia: string
          frequency: number | null
          impressions: number
          lead_qualificado_meta: number
          leads_meta: number
          link_clicks: number
          objective: string | null
          optimization_goal: string | null
          reach: number
          sincronizado_em: string
          spend: number
          thruplays: number
          video_3s: number
          video_avg_time: number | null
          video_p100: number
          video_p25: number
          video_p50: number
          video_p75: number
          video_plays: number
          visita_marcada_meta: number
        }
        ComputedFields: never
        Insert: {
          actions?: Json | null
          ad_id: string
          ad_name?: string | null
          adset_id?: string | null
          adset_name?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          canal?: string
          clicks?: number
          cost_per_action?: Json | null
          cpc?: number | null
          cpm?: number | null
          ctr?: number | null
          dia: string
          frequency?: number | null
          impressions?: number
          lead_qualificado_meta?: number
          leads_meta?: number
          link_clicks?: number
          objective?: string | null
          optimization_goal?: string | null
          reach?: number
          sincronizado_em?: string
          spend?: number
          thruplays?: number
          video_3s?: number
          video_avg_time?: number | null
          video_p100?: number
          video_p25?: number
          video_p50?: number
          video_p75?: number
          video_plays?: number
          visita_marcada_meta?: number
        }
        Update: {
          actions?: Json | null
          ad_id?: string
          ad_name?: string | null
          adset_id?: string | null
          adset_name?: string | null
          campaign_id?: string | null
          campaign_name?: string | null
          canal?: string
          clicks?: number
          cost_per_action?: Json | null
          cpc?: number | null
          cpm?: number | null
          ctr?: number | null
          dia?: string
          frequency?: number | null
          impressions?: number
          lead_qualificado_meta?: number
          leads_meta?: number
          link_clicks?: number
          objective?: string | null
          optimization_goal?: string | null
          reach?: number
          sincronizado_em?: string
          spend?: number
          thruplays?: number
          video_3s?: number
          video_avg_time?: number | null
          video_p100?: number
          video_p25?: number
          video_p50?: number
          video_p75?: number
          video_plays?: number
          visita_marcada_meta?: number
        }
        Relationships: []
      }
      midia_sync_runs: {
        Row: {
          detalhe: Json | null
          erro: string | null
          funcao: string
          id: number
          iniciado_em: string
          linhas: number | null
          modo: string | null
          ok: boolean | null
          since: string | null
          terminado_em: string | null
          until: string | null
        }
        ComputedFields: never
        Insert: {
          detalhe?: Json | null
          erro?: string | null
          funcao: string
          id?: never
          iniciado_em?: string
          linhas?: number | null
          modo?: string | null
          ok?: boolean | null
          since?: string | null
          terminado_em?: string | null
          until?: string | null
        }
        Update: {
          detalhe?: Json | null
          erro?: string | null
          funcao?: string
          id?: never
          iniciado_em?: string
          linhas?: number | null
          modo?: string | null
          ok?: boolean | null
          since?: string | null
          terminado_em?: string | null
          until?: string | null
        }
        Relationships: []
      }
      natal_materiais: {
        Row: {
          arquivo_path: string
          ativo: boolean
          chave: string
          created_at: string
          created_by: string | null
          id: string
          mime: string | null
          ordem: number
          secao: string
          tamanho_bytes: number | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          arquivo_path: string
          ativo?: boolean
          chave: string
          created_at?: string
          created_by?: string | null
          id?: string
          mime?: string | null
          ordem?: number
          secao: string
          tamanho_bytes?: number | null
          titulo: string
          updated_at?: string
        }
        Update: {
          arquivo_path?: string
          ativo?: boolean
          chave?: string
          created_at?: string
          created_by?: string | null
          id?: string
          mime?: string | null
          ordem?: number
          secao?: string
          tamanho_bytes?: number | null
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      negocios: {
        Row: {
          auth_user_id: string | null
          comprovante_ato_path: string | null
          construtora: string | null
          contrato_situacao: string | null
          corretor_id: string | null
          created_at: string | null
          data_assinatura: string | null
          distrato_em: string | null
          distrato_motivo: string | null
          distrato_por: string | null
          documentacao_situacao: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          equipe_gerente_auth_id: string | null
          fase: string | null
          fase_changed_at: string | null
          gerente_id: string | null
          id: string
          imovel_interesse: string | null
          intermediacao_id: string | null
          jornada: Json | null
          lead_id: string | null
          lead_id_match_metodo: string | null
          lead_id_match_score: number | null
          lead_id_proposto: string | null
          motivo_queda: string | null
          negociacao_contra_proposta: string | null
          negociacao_pendencia: string | null
          negociacao_situacao: string | null
          nome_cliente: string | null
          observacoes: string | null
          origem: string | null
          pipeline_lead_id: string | null
          proposta_imovel: string | null
          proposta_situacao: string | null
          proposta_valor: number | null
          requer_aprovacao_ceo: boolean
          status: string | null
          telefone: string | null
          unidade: string | null
          updated_at: string | null
          vgv_estimado: number | null
          vgv_final: number | null
          visita_id: string | null
          validar_venda_completa: undefined | null
          venda_ato_excecao_autorizada: boolean | null
        }
        ComputedFields:
          | "validar_venda_completa"
          | "venda_ato_excecao_autorizada"
        Insert: {
          auth_user_id?: string | null
          comprovante_ato_path?: string | null
          construtora?: string | null
          contrato_situacao?: string | null
          corretor_id?: string | null
          created_at?: string | null
          data_assinatura?: string | null
          distrato_em?: string | null
          distrato_motivo?: string | null
          distrato_por?: string | null
          documentacao_situacao?: string | null
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          equipe_gerente_auth_id?: string | null
          fase?: string | null
          fase_changed_at?: string | null
          gerente_id?: string | null
          id?: string
          imovel_interesse?: string | null
          intermediacao_id?: string | null
          jornada?: Json | null
          lead_id?: string | null
          lead_id_match_metodo?: string | null
          lead_id_match_score?: number | null
          lead_id_proposto?: string | null
          motivo_queda?: string | null
          negociacao_contra_proposta?: string | null
          negociacao_pendencia?: string | null
          negociacao_situacao?: string | null
          nome_cliente?: string | null
          observacoes?: string | null
          origem?: string | null
          pipeline_lead_id?: string | null
          proposta_imovel?: string | null
          proposta_situacao?: string | null
          proposta_valor?: number | null
          requer_aprovacao_ceo?: boolean
          status?: string | null
          telefone?: string | null
          unidade?: string | null
          updated_at?: string | null
          vgv_estimado?: number | null
          vgv_final?: number | null
          visita_id?: string | null
        }
        Update: {
          auth_user_id?: string | null
          comprovante_ato_path?: string | null
          construtora?: string | null
          contrato_situacao?: string | null
          corretor_id?: string | null
          created_at?: string | null
          data_assinatura?: string | null
          distrato_em?: string | null
          distrato_motivo?: string | null
          distrato_por?: string | null
          documentacao_situacao?: string | null
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          equipe_gerente_auth_id?: string | null
          fase?: string | null
          fase_changed_at?: string | null
          gerente_id?: string | null
          id?: string
          imovel_interesse?: string | null
          intermediacao_id?: string | null
          jornada?: Json | null
          lead_id?: string | null
          lead_id_match_metodo?: string | null
          lead_id_match_score?: number | null
          lead_id_proposto?: string | null
          motivo_queda?: string | null
          negociacao_contra_proposta?: string | null
          negociacao_pendencia?: string | null
          negociacao_situacao?: string | null
          nome_cliente?: string | null
          observacoes?: string | null
          origem?: string | null
          pipeline_lead_id?: string | null
          proposta_imovel?: string | null
          proposta_situacao?: string | null
          proposta_valor?: number | null
          requer_aprovacao_ceo?: boolean
          status?: string | null
          telefone?: string | null
          unidade?: string | null
          updated_at?: string | null
          vgv_estimado?: number | null
          vgv_final?: number | null
          visita_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_negocios_lead_id_proposto"
            columns: ["lead_id_proposto"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "fk_negocios_lead_id_proposto"
            columns: ["lead_id_proposto"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "fk_negocios_lead_id_proposto"
            columns: ["lead_id_proposto"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_negocios_lead_id_proposto"
            columns: ["lead_id_proposto"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "fk_negocios_lead_id_proposto"
            columns: ["lead_id_proposto"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "fk_negocios_lead_id_proposto"
            columns: ["lead_id_proposto"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "fk_negocios_lead_id_proposto"
            columns: ["lead_id_proposto"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "negocios_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negocios_intermediacao_id_fkey"
            columns: ["intermediacao_id"]
            isOneToOne: false
            referencedRelation: "intermediacoes"
            referencedColumns: ["id"]
          },
        ]
      }
      negocios_atividades: {
        Row: {
          created_at: string
          created_by: string | null
          descricao: string | null
          id: string
          negocio_id: string
          resultado: string | null
          tipo: string
          titulo: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          negocio_id: string
          resultado?: string | null
          tipo: string
          titulo?: string | null
        }
        Update: {
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          id?: string
          negocio_id?: string
          resultado?: string | null
          tipo?: string
          titulo?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "negocios_atividades_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negocios_atividades_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "negocios_atividades_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
        ]
      }
      negocios_recebimentos: {
        Row: {
          comprovante_path: string | null
          created_at: string
          created_by: string | null
          forma: string | null
          id: string
          intermediacao_id: string | null
          negocio_id: string | null
          observacao: string | null
          parcela_num: number
          recebido_em: string | null
          status: string
          updated_at: string
          valor: number
          vencimento: string | null
        }
        ComputedFields: never
        Insert: {
          comprovante_path?: string | null
          created_at?: string
          created_by?: string | null
          forma?: string | null
          id?: string
          intermediacao_id?: string | null
          negocio_id?: string | null
          observacao?: string | null
          parcela_num?: number
          recebido_em?: string | null
          status?: string
          updated_at?: string
          valor?: number
          vencimento?: string | null
        }
        Update: {
          comprovante_path?: string | null
          created_at?: string
          created_by?: string | null
          forma?: string | null
          id?: string
          intermediacao_id?: string | null
          negocio_id?: string | null
          observacao?: string | null
          parcela_num?: number
          recebido_em?: string | null
          status?: string
          updated_at?: string
          valor?: number
          vencimento?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "negocios_recebimentos_intermediacao_id_fkey"
            columns: ["intermediacao_id"]
            isOneToOne: false
            referencedRelation: "intermediacoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negocios_recebimentos_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negocios_recebimentos_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "negocios_recebimentos_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
        ]
      }
      negocios_tarefas: {
        Row: {
          concluida_em: string | null
          created_at: string
          created_by: string | null
          descricao: string | null
          hora_vencimento: string | null
          id: string
          negocio_id: string
          prioridade: string
          responsavel_id: string | null
          status: string
          tipo: string
          titulo: string
          updated_at: string
          vence_em: string | null
        }
        ComputedFields: never
        Insert: {
          concluida_em?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          hora_vencimento?: string | null
          id?: string
          negocio_id: string
          prioridade?: string
          responsavel_id?: string | null
          status?: string
          tipo?: string
          titulo: string
          updated_at?: string
          vence_em?: string | null
        }
        Update: {
          concluida_em?: string | null
          created_at?: string
          created_by?: string | null
          descricao?: string | null
          hora_vencimento?: string | null
          id?: string
          negocio_id?: string
          prioridade?: string
          responsavel_id?: string | null
          status?: string
          tipo?: string
          titulo?: string
          updated_at?: string
          vence_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "negocios_tarefas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "negocios_tarefas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "negocios_tarefas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
        ]
      }
      network_telemetry: {
        Row: {
          cf_ray: string | null
          connection_type: string | null
          created_at: string
          duration_ms: number | null
          error_message: string | null
          error_name: string | null
          id: string
          method: string | null
          online: boolean | null
          origin_host: string | null
          profile_role: string | null
          retry_count: number
          session_id: string | null
          url: string
          user_agent: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          cf_ray?: string | null
          connection_type?: string | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          error_name?: string | null
          id?: string
          method?: string | null
          online?: boolean | null
          origin_host?: string | null
          profile_role?: string | null
          retry_count?: number
          session_id?: string | null
          url: string
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          cf_ray?: string | null
          connection_type?: string | null
          created_at?: string
          duration_ms?: number | null
          error_message?: string | null
          error_name?: string | null
          id?: string
          method?: string | null
          online?: boolean | null
          origin_host?: string | null
          profile_role?: string | null
          retry_count?: number
          session_id?: string | null
          url?: string
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      notification_preferences: {
        Row: {
          agrupar_similares: boolean
          categorias_silenciadas: string[]
          dashboard_alerts_enabled: boolean
          horario_silencio_fim: string | null
          horario_silencio_inicio: string | null
          id: string
          intervalo_minimo_minutos: number
          popup_enabled: boolean
          push_enabled: boolean
          updated_at: string
          user_id: string
          whatsapp_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          agrupar_similares?: boolean
          categorias_silenciadas?: string[]
          dashboard_alerts_enabled?: boolean
          horario_silencio_fim?: string | null
          horario_silencio_inicio?: string | null
          id?: string
          intervalo_minimo_minutos?: number
          popup_enabled?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id: string
          whatsapp_enabled?: boolean
        }
        Update: {
          agrupar_similares?: boolean
          categorias_silenciadas?: string[]
          dashboard_alerts_enabled?: boolean
          horario_silencio_fim?: string | null
          horario_silencio_inicio?: string | null
          id?: string
          intervalo_minimo_minutos?: number
          popup_enabled?: boolean
          push_enabled?: boolean
          updated_at?: string
          user_id?: string
          whatsapp_enabled?: boolean
        }
        Relationships: []
      }
      notifications: {
        Row: {
          agrupamento_count: number
          agrupamento_key: string | null
          cargo_destino: string[] | null
          categoria: string
          created_at: string
          dados: Json | null
          id: string
          lida: boolean
          lida_em: string | null
          mensagem: string
          tipo: string
          titulo: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agrupamento_count?: number
          agrupamento_key?: string | null
          cargo_destino?: string[] | null
          categoria: string
          created_at?: string
          dados?: Json | null
          id?: string
          lida?: boolean
          lida_em?: string | null
          mensagem: string
          tipo: string
          titulo: string
          user_id: string
        }
        Update: {
          agrupamento_count?: number
          agrupamento_key?: string | null
          cargo_destino?: string[] | null
          categoria?: string
          created_at?: string
          dados?: Json | null
          id?: string
          lida?: boolean
          lida_em?: string | null
          mensagem?: string
          tipo?: string
          titulo?: string
          user_id?: string
        }
        Relationships: []
      }
      nurturing_cadencias: {
        Row: {
          canal: string
          created_at: string
          delay_dias: number
          descricao: string | null
          id: string
          is_active: boolean
          stage_tipo: string
          step_number: number
          template_name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          created_at?: string
          delay_dias?: number
          descricao?: string | null
          id?: string
          is_active?: boolean
          stage_tipo: string
          step_number: number
          template_name: string
          updated_at?: string
        }
        Update: {
          canal?: string
          created_at?: string
          delay_dias?: number
          descricao?: string | null
          id?: string
          is_active?: boolean
          stage_tipo?: string
          step_number?: number
          template_name?: string
          updated_at?: string
        }
        Relationships: []
      }
      oa_events: {
        Row: {
          attempt_id: string | null
          created_at: string
          event_type: string
          id: string
          lead_id: string | null
          lista_id: string | null
          metadata: Json | null
          session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attempt_id?: string | null
          created_at?: string
          event_type: string
          id?: string
          lead_id?: string | null
          lista_id?: string | null
          metadata?: Json | null
          session_id?: string | null
          user_id: string
        }
        Update: {
          attempt_id?: string | null
          created_at?: string
          event_type?: string
          id?: string
          lead_id?: string | null
          lista_id?: string | null
          metadata?: Json | null
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oa_events_attempt_id_fkey"
            columns: ["attempt_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_tentativas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oa_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oa_events_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_listas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oa_events_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_campanha_resultado"
            referencedColumns: ["lista_id"]
          },
          {
            foreignKeyName: "oa_events_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_lista_potencial"
            referencedColumns: ["lista_id"]
          },
        ]
      }
      oferta_ativa_cooldowns: {
        Row: {
          cooldown_ate: string | null
          created_at: string
          criado_por: string
          id: string
          lista_id: string | null
          motivo: string | null
          mutirao_bypass: boolean
          observacao: string | null
          pipeline_lead_id: string
          resultado: string
          sessao_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cooldown_ate?: string | null
          created_at?: string
          criado_por: string
          id?: string
          lista_id?: string | null
          motivo?: string | null
          mutirao_bypass?: boolean
          observacao?: string | null
          pipeline_lead_id: string
          resultado: string
          sessao_id?: string | null
          updated_at?: string
        }
        Update: {
          cooldown_ate?: string | null
          created_at?: string
          criado_por?: string
          id?: string
          lista_id?: string | null
          motivo?: string | null
          mutirao_bypass?: boolean
          observacao?: string | null
          pipeline_lead_id?: string
          resultado?: string
          sessao_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      oferta_ativa_fila: {
        Row: {
          balde: string
          bucket_order: number
          claimed_by: string | null
          claimed_until: string | null
          cooldown_ate: string | null
          created_at: string
          empreendimento_id: string | null
          id: string
          locked_by: string | null
          locked_until: string | null
          motivo_descarte_raw: string | null
          pipeline_lead_id: string
          reengajamento_status_raw: string | null
          segmento_id: string | null
          sessao_id: string
          ultimo_corretor_id: string | null
          ultimo_oferecido_em: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balde: string
          bucket_order?: number
          claimed_by?: string | null
          claimed_until?: string | null
          cooldown_ate?: string | null
          created_at?: string
          empreendimento_id?: string | null
          id?: string
          locked_by?: string | null
          locked_until?: string | null
          motivo_descarte_raw?: string | null
          pipeline_lead_id: string
          reengajamento_status_raw?: string | null
          segmento_id?: string | null
          sessao_id: string
          ultimo_corretor_id?: string | null
          ultimo_oferecido_em?: string | null
          updated_at?: string
        }
        Update: {
          balde?: string
          bucket_order?: number
          claimed_by?: string | null
          claimed_until?: string | null
          cooldown_ate?: string | null
          created_at?: string
          empreendimento_id?: string | null
          id?: string
          locked_by?: string | null
          locked_until?: string | null
          motivo_descarte_raw?: string | null
          pipeline_lead_id?: string
          reengajamento_status_raw?: string | null
          segmento_id?: string | null
          sessao_id?: string
          ultimo_corretor_id?: string | null
          ultimo_oferecido_em?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_fila_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_claimed_by_fkey"
            columns: ["claimed_by"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_empreendimento_id_fkey"
            columns: ["empreendimento_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_locked_by_fkey"
            columns: ["locked_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_locked_by_fkey"
            columns: ["locked_by"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_sessao_id_fkey"
            columns: ["sessao_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_sessoes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_ultimo_corretor_id_fkey"
            columns: ["ultimo_corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_fila_ultimo_corretor_id_fkey"
            columns: ["ultimo_corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      oferta_ativa_leads: {
        Row: {
          base_lead_id: string | null
          cadastrado_jetimob: boolean
          cadastrado_jetimob_em: string | null
          campanha: string | null
          corretor_id: string | null
          created_at: string
          data_lead: string | null
          em_atendimento_ate: string | null
          em_atendimento_por: string | null
          email: string | null
          empreendimento: string | null
          id: string
          interesse_tipo: string | null
          jetimob_id: string | null
          lista_id: string
          motivo_descarte: string | null
          nome: string
          observacoes: string | null
          origem: string | null
          proxima_tentativa_apos: string | null
          status: string
          telefone: string | null
          telefone_normalizado: string | null
          telefone2: string | null
          tentativas_count: number
          ultima_tentativa: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_lead_id?: string | null
          cadastrado_jetimob?: boolean
          cadastrado_jetimob_em?: string | null
          campanha?: string | null
          corretor_id?: string | null
          created_at?: string
          data_lead?: string | null
          em_atendimento_ate?: string | null
          em_atendimento_por?: string | null
          email?: string | null
          empreendimento?: string | null
          id?: string
          interesse_tipo?: string | null
          jetimob_id?: string | null
          lista_id: string
          motivo_descarte?: string | null
          nome: string
          observacoes?: string | null
          origem?: string | null
          proxima_tentativa_apos?: string | null
          status?: string
          telefone?: string | null
          telefone_normalizado?: string | null
          telefone2?: string | null
          tentativas_count?: number
          ultima_tentativa?: string | null
          updated_at?: string
        }
        Update: {
          base_lead_id?: string | null
          cadastrado_jetimob?: boolean
          cadastrado_jetimob_em?: string | null
          campanha?: string | null
          corretor_id?: string | null
          created_at?: string
          data_lead?: string | null
          em_atendimento_ate?: string | null
          em_atendimento_por?: string | null
          email?: string | null
          empreendimento?: string | null
          id?: string
          interesse_tipo?: string | null
          jetimob_id?: string | null
          lista_id?: string
          motivo_descarte?: string | null
          nome?: string
          observacoes?: string | null
          origem?: string | null
          proxima_tentativa_apos?: string | null
          status?: string
          telefone?: string | null
          telefone_normalizado?: string | null
          telefone2?: string | null
          tentativas_count?: number
          ultima_tentativa?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_leads_base_lead_id_fkey"
            columns: ["base_lead_id"]
            isOneToOne: false
            referencedRelation: "base_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_leads_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_listas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_leads_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_campanha_resultado"
            referencedColumns: ["lista_id"]
          },
          {
            foreignKeyName: "oferta_ativa_leads_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_lista_potencial"
            referencedColumns: ["lista_id"]
          },
        ]
      }
      oferta_ativa_ligacoes: {
        Row: {
          corretor_id: string
          created_at: string
          id: string
          motivo_perda: string | null
          observacao: string | null
          origem: string
          pipeline_lead_id: string | null
          pontos: number
          prospecto: Json | null
          resultado: string
          sessao_id: string
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          id?: string
          motivo_perda?: string | null
          observacao?: string | null
          origem?: string
          pipeline_lead_id?: string | null
          pontos?: number
          prospecto?: Json | null
          resultado: string
          sessao_id: string
        }
        Update: {
          corretor_id?: string
          created_at?: string
          id?: string
          motivo_perda?: string | null
          observacao?: string | null
          origem?: string
          pipeline_lead_id?: string | null
          pontos?: number
          prospecto?: Json | null
          resultado?: string
          sessao_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_ligacoes_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_ligacoes_sessao_id_fkey"
            columns: ["sessao_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_sessoes"
            referencedColumns: ["id"]
          },
        ]
      }
      oferta_ativa_listas: {
        Row: {
          campanha: string | null
          cooldown_dias: number
          created_at: string
          criado_por: string
          empreendimento: string
          empreendimento_canonico_id: string | null
          encerrada_em: string | null
          escopo: NonNullable<Json>
          expira_em: string | null
          filtro: Json | null
          id: string
          is_base_semana: boolean
          liberada_em: string | null
          max_tentativas: number
          nome: string
          observacao: string | null
          ordem_selecao: string
          origem: string | null
          origem_base: boolean
          segmento_id: string | null
          status: string
          template_id: string | null
          tipo: string
          total_leads: number
          ultima_higienizacao_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campanha?: string | null
          cooldown_dias?: number
          created_at?: string
          criado_por: string
          empreendimento: string
          empreendimento_canonico_id?: string | null
          encerrada_em?: string | null
          escopo?: NonNullable<Json>
          expira_em?: string | null
          filtro?: Json | null
          id?: string
          is_base_semana?: boolean
          liberada_em?: string | null
          max_tentativas?: number
          nome: string
          observacao?: string | null
          ordem_selecao?: string
          origem?: string | null
          origem_base?: boolean
          segmento_id?: string | null
          status?: string
          template_id?: string | null
          tipo?: string
          total_leads?: number
          ultima_higienizacao_at?: string | null
          updated_at?: string
        }
        Update: {
          campanha?: string | null
          cooldown_dias?: number
          created_at?: string
          criado_por?: string
          empreendimento?: string
          empreendimento_canonico_id?: string | null
          encerrada_em?: string | null
          escopo?: NonNullable<Json>
          expira_em?: string | null
          filtro?: Json | null
          id?: string
          is_base_semana?: boolean
          liberada_em?: string | null
          max_tentativas?: number
          nome?: string
          observacao?: string | null
          ordem_selecao?: string
          origem?: string | null
          origem_base?: boolean
          segmento_id?: string | null
          status?: string
          template_id?: string | null
          tipo?: string
          total_leads?: number
          ultima_higienizacao_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_listas_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_listas_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      oferta_ativa_metas: {
        Row: {
          corretor_id: string
          created_at: string
          id: string
          meta_aproveitamentos: number
          meta_ligacoes: number
          meta_visitas: number
          sessao_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          id?: string
          meta_aproveitamentos?: number
          meta_ligacoes?: number
          meta_visitas?: number
          sessao_id: string
          updated_at?: string
        }
        Update: {
          corretor_id?: string
          created_at?: string
          id?: string
          meta_aproveitamentos?: number
          meta_ligacoes?: number
          meta_visitas?: number
          sessao_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_metas_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_metas_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "oferta_ativa_metas_sessao_id_fkey"
            columns: ["sessao_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_sessoes"
            referencedColumns: ["id"]
          },
        ]
      }
      oferta_ativa_participantes: {
        Row: {
          aproveitamentos_count: number
          corretor_id: string
          created_at: string
          equipe_text: string | null
          gerente_id: string | null
          id: string
          ligacoes_count: number
          meta_aproveitamentos: number
          meta_ligacoes: number
          meta_visitas: number
          pontos: number
          sessao_id: string
          status_online: string
          ultima_acao_at: string | null
          ultimo_heartbeat_at: string | null
          updated_at: string
          visitas_count: number
        }
        ComputedFields: never
        Insert: {
          aproveitamentos_count?: number
          corretor_id: string
          created_at?: string
          equipe_text?: string | null
          gerente_id?: string | null
          id?: string
          ligacoes_count?: number
          meta_aproveitamentos?: number
          meta_ligacoes?: number
          meta_visitas?: number
          pontos?: number
          sessao_id: string
          status_online?: string
          ultima_acao_at?: string | null
          ultimo_heartbeat_at?: string | null
          updated_at?: string
          visitas_count?: number
        }
        Update: {
          aproveitamentos_count?: number
          corretor_id?: string
          created_at?: string
          equipe_text?: string | null
          gerente_id?: string | null
          id?: string
          ligacoes_count?: number
          meta_aproveitamentos?: number
          meta_ligacoes?: number
          meta_visitas?: number
          pontos?: number
          sessao_id?: string
          status_online?: string
          ultima_acao_at?: string | null
          ultimo_heartbeat_at?: string | null
          updated_at?: string
          visitas_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_participantes_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_participantes_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "oferta_ativa_participantes_gerente_id_fkey"
            columns: ["gerente_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_participantes_gerente_id_fkey"
            columns: ["gerente_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "oferta_ativa_participantes_sessao_id_fkey"
            columns: ["sessao_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_sessoes"
            referencedColumns: ["id"]
          },
        ]
      }
      oferta_ativa_reservados: {
        Row: {
          agendado_para: string | null
          corretor_id: string
          created_at: string
          devolvido_at: string | null
          devolvido_motivo: string | null
          id: string
          lista_id: string | null
          observacao: string | null
          pipeline_lead_id: string
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          agendado_para?: string | null
          corretor_id: string
          created_at?: string
          devolvido_at?: string | null
          devolvido_motivo?: string | null
          id?: string
          lista_id?: string | null
          observacao?: string | null
          pipeline_lead_id: string
          tipo: string
          updated_at?: string
        }
        Update: {
          agendado_para?: string | null
          corretor_id?: string
          created_at?: string
          devolvido_at?: string | null
          devolvido_motivo?: string | null
          id?: string
          lista_id?: string | null
          observacao?: string | null
          pipeline_lead_id?: string
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_reservados_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_listas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_campanha_resultado"
            referencedColumns: ["lista_id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_lista_potencial"
            referencedColumns: ["lista_id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "oferta_ativa_reservados_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      oferta_ativa_sessoes: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          created_by: string | null
          data: string
          fim_at: string
          id: string
          inicio_at: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          data: string
          fim_at: string
          id?: string
          inicio_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          created_by?: string | null
          data?: string
          fim_at?: string
          id?: string
          inicio_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_sessoes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_sessoes_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      oferta_ativa_templates: {
        Row: {
          canal: string
          conteudo: string
          created_at: string
          criado_por: string
          empreendimento: string | null
          id: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          conteudo: string
          created_at?: string
          criado_por: string
          empreendimento?: string | null
          id?: string
          tipo: string
          titulo: string
        }
        Update: {
          canal?: string
          conteudo?: string
          created_at?: string
          criado_por?: string
          empreendimento?: string | null
          id?: string
          tipo?: string
          titulo?: string
        }
        Relationships: []
      }
      oferta_ativa_tentativas: {
        Row: {
          canal: string
          corretor_id: string
          created_at: string
          empreendimento: string | null
          feedback: string
          id: string
          idempotency_key: string | null
          lead_id: string
          lista_id: string | null
          pontos: number
          resultado: string
        }
        ComputedFields: never
        Insert: {
          canal: string
          corretor_id: string
          created_at?: string
          empreendimento?: string | null
          feedback: string
          id?: string
          idempotency_key?: string | null
          lead_id: string
          lista_id?: string | null
          pontos?: number
          resultado: string
        }
        Update: {
          canal?: string
          corretor_id?: string
          created_at?: string
          empreendimento?: string | null
          feedback?: string
          id?: string
          idempotency_key?: string | null
          lead_id?: string
          lista_id?: string | null
          pontos?: number
          resultado?: string
        }
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_tentativas_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_listas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_tentativas_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_campanha_resultado"
            referencedColumns: ["lista_id"]
          },
          {
            foreignKeyName: "oferta_ativa_tentativas_lista_id_fkey"
            columns: ["lista_id"]
            isOneToOne: false
            referencedRelation: "v_oa_lista_potencial"
            referencedColumns: ["lista_id"]
          },
        ]
      }
      one_on_one_reports: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          conteudo_relatorio: string | null
          contexto_auto: string | null
          corretor_id: string
          corretor_nome: string
          created_at: string
          dados_semana: NonNullable<Json>
          gerente_id: string
          id: string
          periodo_fim: string
          periodo_inicio: string
          score_performance: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          conteudo_relatorio?: string | null
          contexto_auto?: string | null
          corretor_id: string
          corretor_nome?: string
          created_at?: string
          dados_semana?: NonNullable<Json>
          gerente_id: string
          id?: string
          periodo_fim: string
          periodo_inicio: string
          score_performance?: number | null
          status?: string
          updated_at?: string
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          conteudo_relatorio?: string | null
          contexto_auto?: string | null
          corretor_id?: string
          corretor_nome?: string
          created_at?: string
          dados_semana?: NonNullable<Json>
          gerente_id?: string
          id?: string
          periodo_fim?: string
          periodo_inicio?: string
          score_performance?: number | null
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      ops_events: {
        Row: {
          category: string | null
          created_at: string
          ctx: Json | null
          error_detail: string | null
          fn: string
          id: string
          level: string
          message: string
          trace_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          ctx?: Json | null
          error_detail?: string | null
          fn: string
          id?: string
          level?: string
          message: string
          trace_id?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          ctx?: Json | null
          error_detail?: string | null
          fn?: string
          id?: string
          level?: string
          message?: string
          trace_id?: string | null
        }
        Relationships: []
      }
      pagadoria_config: {
        Row: {
          config: NonNullable<Json>
          id: string
          tipo: string
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          id?: string
          tipo: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          config?: NonNullable<Json>
          id?: string
          tipo?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      pagadoria_credores: {
        Row: {
          created_at: string
          credor_id: string | null
          credor_nome: string
          credor_tipo: string
          id: string
          pagadoria_id: string
          parcelas: Json | null
          percentual: number
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credor_id?: string | null
          credor_nome: string
          credor_tipo?: string
          id?: string
          pagadoria_id: string
          parcelas?: Json | null
          percentual?: number
          valor?: number
        }
        Update: {
          created_at?: string
          credor_id?: string | null
          credor_nome?: string
          credor_tipo?: string
          id?: string
          pagadoria_id?: string
          parcelas?: Json | null
          percentual?: number
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "pagadoria_credores_pagadoria_id_fkey"
            columns: ["pagadoria_id"]
            isOneToOne: false
            referencedRelation: "pagadorias"
            referencedColumns: ["id"]
          },
        ]
      }
      pagadoria_solicitacoes: {
        Row: {
          comprovante_residencia_url: string | null
          contrato_pdf_url: string | null
          cpf: string | null
          cpf_url: string | null
          created_at: string
          email: string | null
          empreendimento: string | null
          ficha_construtora_url: string | null
          id: string
          negocio_id: string
          nome_cliente: string
          obs_backoffice: string | null
          observacoes: string | null
          percentual_comissao: number | null
          rg: string | null
          rg_url: string | null
          solicitante_id: string
          status: string
          telefone: string | null
          unidade: string | null
          updated_at: string
          vgv_contrato: number | null
        }
        ComputedFields: never
        Insert: {
          comprovante_residencia_url?: string | null
          contrato_pdf_url?: string | null
          cpf?: string | null
          cpf_url?: string | null
          created_at?: string
          email?: string | null
          empreendimento?: string | null
          ficha_construtora_url?: string | null
          id?: string
          negocio_id: string
          nome_cliente: string
          obs_backoffice?: string | null
          observacoes?: string | null
          percentual_comissao?: number | null
          rg?: string | null
          rg_url?: string | null
          solicitante_id: string
          status?: string
          telefone?: string | null
          unidade?: string | null
          updated_at?: string
          vgv_contrato?: number | null
        }
        Update: {
          comprovante_residencia_url?: string | null
          contrato_pdf_url?: string | null
          cpf?: string | null
          cpf_url?: string | null
          created_at?: string
          email?: string | null
          empreendimento?: string | null
          ficha_construtora_url?: string | null
          id?: string
          negocio_id?: string
          nome_cliente?: string
          obs_backoffice?: string | null
          observacoes?: string | null
          percentual_comissao?: number | null
          rg?: string | null
          rg_url?: string | null
          solicitante_id?: string
          status?: string
          telefone?: string | null
          unidade?: string | null
          updated_at?: string
          vgv_contrato?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pagadoria_solicitacoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pagadoria_solicitacoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "pagadoria_solicitacoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
        ]
      }
      pagadorias: {
        Row: {
          cliente_cpf: string | null
          cliente_email: string | null
          cliente_endereco: string | null
          cliente_nome: string
          cliente_telefone: string | null
          comissao_pct: number | null
          comissao_total: number | null
          contrato_gerado_em: string | null
          created_at: string
          criada_por: string
          data_venda: string
          docusign_link: string | null
          empreendimento: string
          forma_pagamento: string
          id: string
          notas: string | null
          parcelas_config: Json | null
          status: string
          unidade: string | null
          updated_at: string
          vgv: number
        }
        ComputedFields: never
        Insert: {
          cliente_cpf?: string | null
          cliente_email?: string | null
          cliente_endereco?: string | null
          cliente_nome: string
          cliente_telefone?: string | null
          comissao_pct?: number | null
          comissao_total?: number | null
          contrato_gerado_em?: string | null
          created_at?: string
          criada_por: string
          data_venda?: string
          docusign_link?: string | null
          empreendimento: string
          forma_pagamento?: string
          id?: string
          notas?: string | null
          parcelas_config?: Json | null
          status?: string
          unidade?: string | null
          updated_at?: string
          vgv?: number
        }
        Update: {
          cliente_cpf?: string | null
          cliente_email?: string | null
          cliente_endereco?: string | null
          cliente_nome?: string
          cliente_telefone?: string | null
          comissao_pct?: number | null
          comissao_total?: number | null
          contrato_gerado_em?: string | null
          created_at?: string
          criada_por?: string
          data_venda?: string
          docusign_link?: string | null
          empreendimento?: string
          forma_pagamento?: string
          id?: string
          notas?: string | null
          parcelas_config?: Json | null
          status?: string
          unidade?: string | null
          updated_at?: string
          vgv?: number
        }
        Relationships: []
      }
      page_views: {
        Row: {
          duration_ms: number | null
          id: string
          referrer_route: string | null
          role: string
          route: string
          route_pattern: string
          session_id: string
          user_id: string
          viewed_at: string
          viewport_width: number | null
        }
        ComputedFields: never
        Insert: {
          duration_ms?: number | null
          id?: string
          referrer_route?: string | null
          role: string
          route: string
          route_pattern: string
          session_id: string
          user_id: string
          viewed_at?: string
          viewport_width?: number | null
        }
        Update: {
          duration_ms?: number | null
          id?: string
          referrer_route?: string | null
          role?: string
          route?: string
          route_pattern?: string
          session_id?: string
          user_id?: string
          viewed_at?: string
          viewport_width?: number | null
        }
        Relationships: []
      }
      pagina_empreendimento_respostas: {
        Row: {
          created_at: string
          empreendimento_slug: string
          form_ref: string | null
          id: string
          ip_hash: string | null
          lead_id: string | null
          periodo_visita: string
          respostas: NonNullable<Json>
          status: string
          telefone_digitado: string
          telefone_normalizado: string | null
          updated_at: string
          user_agent: string | null
          utm: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          empreendimento_slug: string
          form_ref?: string | null
          id?: string
          ip_hash?: string | null
          lead_id?: string | null
          periodo_visita: string
          respostas?: NonNullable<Json>
          status?: string
          telefone_digitado: string
          telefone_normalizado?: string | null
          updated_at?: string
          user_agent?: string | null
          utm?: NonNullable<Json>
        }
        Update: {
          created_at?: string
          empreendimento_slug?: string
          form_ref?: string | null
          id?: string
          ip_hash?: string | null
          lead_id?: string | null
          periodo_visita?: string
          respostas?: NonNullable<Json>
          status?: string
          telefone_digitado?: string
          telefone_normalizado?: string | null
          updated_at?: string
          user_agent?: string | null
          utm?: NonNullable<Json>
        }
        Relationships: []
      }
      pdn_entries: {
        Row: {
          corretor_avisado_em: string | null
          corretor_avisado_etapa: string | null
          created_at: string
          gerente_id: string
          id: string
          mes: string
          negocio_id: string | null
          observacoes: string | null
          pipeline_lead_id: string | null
          prioridade: string | null
          proxima_acao: string | null
          proxima_acao_data: string | null
          risco_manual: boolean
          risco_motivo: string | null
          status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretor_avisado_em?: string | null
          corretor_avisado_etapa?: string | null
          created_at?: string
          gerente_id: string
          id?: string
          mes: string
          negocio_id?: string | null
          observacoes?: string | null
          pipeline_lead_id?: string | null
          prioridade?: string | null
          proxima_acao?: string | null
          proxima_acao_data?: string | null
          risco_manual?: boolean
          risco_motivo?: string | null
          status?: string | null
          updated_at?: string
        }
        Update: {
          corretor_avisado_em?: string | null
          corretor_avisado_etapa?: string | null
          created_at?: string
          gerente_id?: string
          id?: string
          mes?: string
          negocio_id?: string | null
          observacoes?: string | null
          pipeline_lead_id?: string | null
          prioridade?: string | null
          proxima_acao?: string | null
          proxima_acao_data?: string | null
          risco_manual?: boolean
          risco_motivo?: string | null
          status?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pdn_entries_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pdn_entries_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "pdn_entries_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "pdn_entries_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pdn_entries_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pdn_entries_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pdn_entries_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pdn_entries_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pdn_entries_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pdn_entries_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      pdn_entries_legado: {
        Row: {
          caiu: boolean
          construtora: string | null
          corretor: string | null
          corretor_avisado_em: string | null
          corretor_avisado_etapa: string | null
          created_at: string
          created_from_visit: boolean
          data_proxima_acao: string | null
          data_visita: string | null
          docs_status: string
          empreendimento: string | null
          equipe: string | null
          gerente_id: string
          grupo_override: string | null
          id: string
          linked_visit_id: string | null
          mes: string
          motivo_queda: string | null
          negocio_id: string | null
          nome: string | null
          objecao_cliente: string | null
          observacoes: string | null
          oculto: boolean
          pipeline_lead_id: string | null
          prioridade: string | null
          proxima_acao: string | null
          proxima_acao_data: string | null
          quando_assina: string | null
          risco_manual: boolean
          risco_motivo: string | null
          situacao: string
          status: string | null
          status_pagamento: string | null
          temperatura: string
          tipo_visita: string | null
          ultimo_contato: string | null
          und: string | null
          updated_at: string
          valor_potencial: number | null
          vgv: number | null
        }
        ComputedFields: never
        Insert: {
          caiu: boolean
          construtora?: string | null
          corretor?: string | null
          corretor_avisado_em?: string | null
          corretor_avisado_etapa?: string | null
          created_at: string
          created_from_visit: boolean
          data_proxima_acao?: string | null
          data_visita?: string | null
          docs_status: string
          empreendimento?: string | null
          equipe?: string | null
          gerente_id: string
          grupo_override?: string | null
          id: string
          linked_visit_id?: string | null
          mes: string
          motivo_queda?: string | null
          negocio_id?: string | null
          nome?: string | null
          objecao_cliente?: string | null
          observacoes?: string | null
          oculto: boolean
          pipeline_lead_id?: string | null
          prioridade?: string | null
          proxima_acao?: string | null
          proxima_acao_data?: string | null
          quando_assina?: string | null
          risco_manual: boolean
          risco_motivo?: string | null
          situacao: string
          status?: string | null
          status_pagamento?: string | null
          temperatura: string
          tipo_visita?: string | null
          ultimo_contato?: string | null
          und?: string | null
          updated_at: string
          valor_potencial?: number | null
          vgv?: number | null
        }
        Update: {
          caiu?: boolean
          construtora?: string | null
          corretor?: string | null
          corretor_avisado_em?: string | null
          corretor_avisado_etapa?: string | null
          created_at?: string
          created_from_visit?: boolean
          data_proxima_acao?: string | null
          data_visita?: string | null
          docs_status?: string
          empreendimento?: string | null
          equipe?: string | null
          gerente_id?: string
          grupo_override?: string | null
          id?: string
          linked_visit_id?: string | null
          mes?: string
          motivo_queda?: string | null
          negocio_id?: string | null
          nome?: string | null
          objecao_cliente?: string | null
          observacoes?: string | null
          oculto?: boolean
          pipeline_lead_id?: string | null
          prioridade?: string | null
          proxima_acao?: string | null
          proxima_acao_data?: string | null
          quando_assina?: string | null
          risco_manual?: boolean
          risco_motivo?: string | null
          situacao?: string
          status?: string | null
          status_pagamento?: string | null
          temperatura?: string
          tipo_visita?: string | null
          ultimo_contato?: string | null
          und?: string | null
          updated_at?: string
          valor_potencial?: number | null
          vgv?: number | null
        }
        Relationships: []
      }
      perf_thresholds: {
        Row: {
          atualizado_em: string
          chave: string
          valor: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string
          chave: string
          valor: NonNullable<Json>
        }
        Update: {
          atualizado_em?: string
          chave?: string
          valor?: NonNullable<Json>
        }
        Relationships: []
      }
      perfil_interesse: {
        Row: {
          alerta_ativo: boolean | null
          bairros: string[] | null
          created_at: string | null
          diferenciais: string[] | null
          id: string
          lead_id: string
          pipeline_lead_id: string | null
          preco_max: number | null
          preco_min: number | null
          quartos_min: number | null
          query_ia: string | null
          tipo_imovel: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          alerta_ativo?: boolean | null
          bairros?: string[] | null
          created_at?: string | null
          diferenciais?: string[] | null
          id?: string
          lead_id: string
          pipeline_lead_id?: string | null
          preco_max?: number | null
          preco_min?: number | null
          quartos_min?: number | null
          query_ia?: string | null
          tipo_imovel?: string | null
          updated_at?: string | null
        }
        Update: {
          alerta_ativo?: boolean | null
          bairros?: string[] | null
          created_at?: string | null
          diferenciais?: string[] | null
          id?: string
          lead_id?: string
          pipeline_lead_id?: string | null
          preco_max?: number | null
          preco_min?: number | null
          quartos_min?: number | null
          query_ia?: string | null
          tipo_imovel?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "perfil_interesse_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: true
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "perfil_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "perfil_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "perfil_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "perfil_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "perfil_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "perfil_interesse_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      pipeline_anotacoes: {
        Row: {
          autor_id: string
          autor_nome: string | null
          conteudo: string
          created_at: string
          fixada: boolean
          id: string
          pipeline_lead_id: string
        }
        ComputedFields: never
        Insert: {
          autor_id: string
          autor_nome?: string | null
          conteudo: string
          created_at?: string
          fixada?: boolean
          id?: string
          pipeline_lead_id: string
        }
        Update: {
          autor_id?: string
          autor_nome?: string | null
          conteudo?: string
          created_at?: string
          fixada?: boolean
          id?: string
          pipeline_lead_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_anotacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_anotacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_anotacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_anotacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_anotacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_anotacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_anotacoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      pipeline_atividades: {
        Row: {
          created_at: string
          created_by: string
          data: string
          descricao: string | null
          hora: string | null
          id: string
          pipeline_lead_id: string
          prioridade: string
          responsavel_id: string | null
          resultado: string | null
          site_pedido_id: string | null
          status: string
          tipo: string
          tipo_contato: string | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          data?: string
          descricao?: string | null
          hora?: string | null
          id?: string
          pipeline_lead_id: string
          prioridade?: string
          responsavel_id?: string | null
          resultado?: string | null
          site_pedido_id?: string | null
          status?: string
          tipo?: string
          tipo_contato?: string | null
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          data?: string
          descricao?: string | null
          hora?: string | null
          id?: string
          pipeline_lead_id?: string
          prioridade?: string
          responsavel_id?: string | null
          resultado?: string | null
          site_pedido_id?: string | null
          status?: string
          tipo?: string
          tipo_contato?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_atividades_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_atividades_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_atividades_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_atividades_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_atividades_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_atividades_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_atividades_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      pipeline_comissoes: {
        Row: {
          corretor_id: string
          created_at: string
          id: string
          papel: string
          percentual: number
          pipeline_lead_id: string
          registrado_por: string
          valor_comissao: number | null
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          id?: string
          papel?: string
          percentual?: number
          pipeline_lead_id: string
          registrado_por: string
          valor_comissao?: number | null
        }
        Update: {
          corretor_id?: string
          created_at?: string
          id?: string
          papel?: string
          percentual?: number
          pipeline_lead_id?: string
          registrado_por?: string
          valor_comissao?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_comissoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_comissoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_comissoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_comissoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_comissoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_comissoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_comissoes_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      pipeline_estagnacao_config: {
        Row: {
          ativo: boolean
          created_at: string
          dias_limite: number
          id: string
          limite_backfill_dia: number
          stage_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          dias_limite?: number
          id?: string
          limite_backfill_dia?: number
          stage_id: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          dias_limite?: number
          id?: string
          limite_backfill_dia?: number
          stage_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_estagnacao_config_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: true
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_historico: {
        Row: {
          created_at: string
          id: string
          movido_por: string
          observacao: string | null
          pipeline_lead_id: string
          stage_anterior_id: string | null
          stage_novo_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          movido_por: string
          observacao?: string | null
          pipeline_lead_id: string
          stage_anterior_id?: string | null
          stage_novo_id?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          movido_por?: string
          observacao?: string | null
          pipeline_lead_id?: string
          stage_anterior_id?: string | null
          stage_novo_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_stage_anterior_id_fkey"
            columns: ["stage_anterior_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_historico_stage_novo_id_fkey"
            columns: ["stage_novo_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_lead_sequencias: {
        Row: {
          concluida_em: string | null
          created_at: string
          id: string
          iniciada_em: string
          passo_atual: number
          pausada_em: string | null
          pipeline_lead_id: string
          proximo_envio_em: string | null
          sequencia_id: string
          status: string
        }
        ComputedFields: never
        Insert: {
          concluida_em?: string | null
          created_at?: string
          id?: string
          iniciada_em?: string
          passo_atual?: number
          pausada_em?: string | null
          pipeline_lead_id: string
          proximo_envio_em?: string | null
          sequencia_id: string
          status?: string
        }
        Update: {
          concluida_em?: string | null
          created_at?: string
          id?: string
          iniciada_em?: string
          passo_atual?: number
          pausada_em?: string | null
          pipeline_lead_id?: string
          proximo_envio_em?: string | null
          sequencia_id?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_lead_sequencias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_lead_sequencias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_lead_sequencias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_lead_sequencias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_lead_sequencias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_lead_sequencias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_lead_sequencias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_lead_sequencias_sequencia_id_fkey"
            columns: ["sequencia_id"]
            isOneToOne: false
            referencedRelation: "pipeline_sequencias"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_leads: {
        Row: {
          aceite_expira_em: string | null
          aceite_status: string
          aceito_em: string | null
          ad_format: string | null
          ad_id: string | null
          adset_id: string | null
          ai_replied: boolean | null
          anuncio: string | null
          arquivado: boolean
          bairro_regiao: string | null
          campanha: string | null
          campanha_id: string | null
          capi_enviado_at: string | null
          cep: string | null
          client_ip_address: string | null
          client_user_agent: string | null
          complexidade_score: number
          conjunto_anuncio: string | null
          conversation_window_until: string | null
          corretor_anterior_id: string | null
          corretor_id: string | null
          created_at: string
          created_by: string | null
          ctwa_clid: string | null
          dados_site: Json | null
          data_proxima_acao: string | null
          dedup_grupo_id: string | null
          distribuido_em: string | null
          email: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          escalation_level: number | null
          estagnacao_carencia_ate: string | null
          estagnado: boolean
          estagnado_aviso_em: string | null
          estagnado_aviso2_em: string | null
          estagnado_em: string | null
          estagnado_prazo_em: string | null
          event_source_url: string | null
          faixa_valor: string | null
          fbc: string | null
          fbp: string | null
          flag_status: Json | null
          form_id: string | null
          form_name: string | null
          form_respostas: Json | null
          forma_pagamento: string | null
          formulario: string | null
          gclid: string | null
          gerente_id: string | null
          herdado_de_corretor_id: string | null
          herdado_decidido_em: string | null
          herdado_em: string | null
          hora_proxima_acao: string | null
          id: string
          imovel_codigo: string | null
          imovel_troca: boolean | null
          imovel_url: string | null
          is_redistribuicao: boolean
          is_teste: boolean
          jetimob_lead_id: string | null
          last_escalation_at: string | null
          lead_score: number | null
          lead_score_at: string | null
          lead_temperatura: string | null
          meta_lead_id: string | null
          modo_conducao: string
          modulo_atual: string
          motivo_descarte: string | null
          motivo_descarte_code: string | null
          motivo_pendencia: string | null
          motivo_redistribuicao: string | null
          motivo_rejeicao: string | null
          negocio_id: string | null
          nivel_interesse: string | null
          nome: string
          objetivo_cliente: string | null
          observacoes: string | null
          oportunidade_score: number | null
          ordem_no_stage: number
          origem: string | null
          origem_detalhe: string | null
          origem_ref: string | null
          placement: string | null
          plataforma: string | null
          prazo_decisao: string | null
          primeiro_contato_em: string | null
          prioridade_acao: string | null
          prioridade_lead: string
          produto_id: string | null
          proxima_acao: string | null
          radar_atualizado_em: string | null
          radar_bairros: string[] | null
          radar_quartos: number | null
          radar_status_imovel: string | null
          radar_tipologia: string | null
          radar_valor_max: number | null
          reaproveitado_em: string | null
          reativado_em: string | null
          reativado_por_nutricao: boolean
          reciclagem_aviso_at: string | null
          reengajamento_enviado_at: string | null
          reengajamento_status: string | null
          reengajamento_wave2_at: string | null
          requer_revisao_dedup: boolean
          roleta_distribuido_em: string | null
          segmento_id: string | null
          stage_changed_at: string
          stage_id: string
          tags: string[] | null
          telefone: string | null
          telefone_normalizado: string | null
          telefone2: string | null
          temperatura: string | null
          tipo_acao: string | null
          tipo_descarte: string | null
          ultima_acao_at: string | null
          ultimo_toque_at: string | null
          updated_at: string
          valor_estimado: number | null
          visita_amanha_resposta: string | null
        }
        ComputedFields: never
        Insert: {
          aceite_expira_em?: string | null
          aceite_status?: string
          aceito_em?: string | null
          ad_format?: string | null
          ad_id?: string | null
          adset_id?: string | null
          ai_replied?: boolean | null
          anuncio?: string | null
          arquivado?: boolean
          bairro_regiao?: string | null
          campanha?: string | null
          campanha_id?: string | null
          capi_enviado_at?: string | null
          cep?: string | null
          client_ip_address?: string | null
          client_user_agent?: string | null
          complexidade_score?: number
          conjunto_anuncio?: string | null
          conversation_window_until?: string | null
          corretor_anterior_id?: string | null
          corretor_id?: string | null
          created_at?: string
          created_by?: string | null
          ctwa_clid?: string | null
          dados_site?: Json | null
          data_proxima_acao?: string | null
          dedup_grupo_id?: string | null
          distribuido_em?: string | null
          email?: string | null
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          escalation_level?: number | null
          estagnacao_carencia_ate?: string | null
          estagnado?: boolean
          estagnado_aviso_em?: string | null
          estagnado_aviso2_em?: string | null
          estagnado_em?: string | null
          estagnado_prazo_em?: string | null
          event_source_url?: string | null
          faixa_valor?: string | null
          fbc?: string | null
          fbp?: string | null
          flag_status?: Json | null
          form_id?: string | null
          form_name?: string | null
          form_respostas?: Json | null
          forma_pagamento?: string | null
          formulario?: string | null
          gclid?: string | null
          gerente_id?: string | null
          herdado_de_corretor_id?: string | null
          herdado_decidido_em?: string | null
          herdado_em?: string | null
          hora_proxima_acao?: string | null
          id?: string
          imovel_codigo?: string | null
          imovel_troca?: boolean | null
          imovel_url?: string | null
          is_redistribuicao?: boolean
          is_teste?: boolean
          jetimob_lead_id?: string | null
          last_escalation_at?: string | null
          lead_score?: number | null
          lead_score_at?: string | null
          lead_temperatura?: never
          meta_lead_id?: string | null
          modo_conducao?: string
          modulo_atual?: string
          motivo_descarte?: string | null
          motivo_descarte_code?: string | null
          motivo_pendencia?: string | null
          motivo_redistribuicao?: string | null
          motivo_rejeicao?: string | null
          negocio_id?: string | null
          nivel_interesse?: string | null
          nome: string
          objetivo_cliente?: string | null
          observacoes?: string | null
          oportunidade_score?: number | null
          ordem_no_stage?: number
          origem?: string | null
          origem_detalhe?: string | null
          origem_ref?: string | null
          placement?: string | null
          plataforma?: string | null
          prazo_decisao?: string | null
          primeiro_contato_em?: string | null
          prioridade_acao?: string | null
          prioridade_lead?: string
          produto_id?: string | null
          proxima_acao?: string | null
          radar_atualizado_em?: string | null
          radar_bairros?: string[] | null
          radar_quartos?: number | null
          radar_status_imovel?: string | null
          radar_tipologia?: string | null
          radar_valor_max?: number | null
          reaproveitado_em?: string | null
          reativado_em?: string | null
          reativado_por_nutricao?: boolean
          reciclagem_aviso_at?: string | null
          reengajamento_enviado_at?: string | null
          reengajamento_status?: string | null
          reengajamento_wave2_at?: string | null
          requer_revisao_dedup?: boolean
          roleta_distribuido_em?: string | null
          segmento_id?: string | null
          stage_changed_at?: string
          stage_id: string
          tags?: string[] | null
          telefone?: string | null
          telefone_normalizado?: string | null
          telefone2?: string | null
          temperatura?: string | null
          tipo_acao?: string | null
          tipo_descarte?: string | null
          ultima_acao_at?: string | null
          ultimo_toque_at?: string | null
          updated_at?: string
          valor_estimado?: number | null
          visita_amanha_resposta?: string | null
        }
        Update: {
          aceite_expira_em?: string | null
          aceite_status?: string
          aceito_em?: string | null
          ad_format?: string | null
          ad_id?: string | null
          adset_id?: string | null
          ai_replied?: boolean | null
          anuncio?: string | null
          arquivado?: boolean
          bairro_regiao?: string | null
          campanha?: string | null
          campanha_id?: string | null
          capi_enviado_at?: string | null
          cep?: string | null
          client_ip_address?: string | null
          client_user_agent?: string | null
          complexidade_score?: number
          conjunto_anuncio?: string | null
          conversation_window_until?: string | null
          corretor_anterior_id?: string | null
          corretor_id?: string | null
          created_at?: string
          created_by?: string | null
          ctwa_clid?: string | null
          dados_site?: Json | null
          data_proxima_acao?: string | null
          dedup_grupo_id?: string | null
          distribuido_em?: string | null
          email?: string | null
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          escalation_level?: number | null
          estagnacao_carencia_ate?: string | null
          estagnado?: boolean
          estagnado_aviso_em?: string | null
          estagnado_aviso2_em?: string | null
          estagnado_em?: string | null
          estagnado_prazo_em?: string | null
          event_source_url?: string | null
          faixa_valor?: string | null
          fbc?: string | null
          fbp?: string | null
          flag_status?: Json | null
          form_id?: string | null
          form_name?: string | null
          form_respostas?: Json | null
          forma_pagamento?: string | null
          formulario?: string | null
          gclid?: string | null
          gerente_id?: string | null
          herdado_de_corretor_id?: string | null
          herdado_decidido_em?: string | null
          herdado_em?: string | null
          hora_proxima_acao?: string | null
          id?: string
          imovel_codigo?: string | null
          imovel_troca?: boolean | null
          imovel_url?: string | null
          is_redistribuicao?: boolean
          is_teste?: boolean
          jetimob_lead_id?: string | null
          last_escalation_at?: string | null
          lead_score?: number | null
          lead_score_at?: string | null
          lead_temperatura?: never
          meta_lead_id?: string | null
          modo_conducao?: string
          modulo_atual?: string
          motivo_descarte?: string | null
          motivo_descarte_code?: string | null
          motivo_pendencia?: string | null
          motivo_redistribuicao?: string | null
          motivo_rejeicao?: string | null
          negocio_id?: string | null
          nivel_interesse?: string | null
          nome?: string
          objetivo_cliente?: string | null
          observacoes?: string | null
          oportunidade_score?: number | null
          ordem_no_stage?: number
          origem?: string | null
          origem_detalhe?: string | null
          origem_ref?: string | null
          placement?: string | null
          plataforma?: string | null
          prazo_decisao?: string | null
          primeiro_contato_em?: string | null
          prioridade_acao?: string | null
          prioridade_lead?: string
          produto_id?: string | null
          proxima_acao?: string | null
          radar_atualizado_em?: string | null
          radar_bairros?: string[] | null
          radar_quartos?: number | null
          radar_status_imovel?: string | null
          radar_tipologia?: string | null
          radar_valor_max?: number | null
          reaproveitado_em?: string | null
          reativado_em?: string | null
          reativado_por_nutricao?: boolean
          reciclagem_aviso_at?: string | null
          reengajamento_enviado_at?: string | null
          reengajamento_status?: string | null
          reengajamento_wave2_at?: string | null
          requer_revisao_dedup?: boolean
          roleta_distribuido_em?: string | null
          segmento_id?: string | null
          stage_changed_at?: string
          stage_id?: string
          tags?: string[] | null
          telefone?: string | null
          telefone_normalizado?: string | null
          telefone2?: string | null
          temperatura?: string | null
          tipo_acao?: string | null
          tipo_descarte?: string | null
          ultima_acao_at?: string | null
          ultimo_toque_at?: string | null
          updated_at?: string
          valor_estimado?: number | null
          visita_amanha_resposta?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_leads_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "pipeline_leads_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "pipeline_leads_produto_id_fkey"
            columns: ["produto_id"]
            isOneToOne: false
            referencedRelation: "pipeline_produtos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "pipeline_segmentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_materiais: {
        Row: {
          arquivo_nome: string | null
          ativo: boolean
          categoria: string
          created_at: string
          criado_por: string
          descricao: string | null
          empreendimento: string | null
          id: string
          tamanho_bytes: number | null
          tipo: string
          titulo: string
          updated_at: string
          url: string
        }
        ComputedFields: never
        Insert: {
          arquivo_nome?: string | null
          ativo?: boolean
          categoria?: string
          created_at?: string
          criado_por: string
          descricao?: string | null
          empreendimento?: string | null
          id?: string
          tamanho_bytes?: number | null
          tipo?: string
          titulo: string
          updated_at?: string
          url: string
        }
        Update: {
          arquivo_nome?: string | null
          ativo?: boolean
          categoria?: string
          created_at?: string
          criado_por?: string
          descricao?: string | null
          empreendimento?: string | null
          id?: string
          tamanho_bytes?: number | null
          tipo?: string
          titulo?: string
          updated_at?: string
          url?: string
        }
        Relationships: []
      }
      pipeline_parcerias: {
        Row: {
          corretor_parceiro_id: string
          corretor_principal_id: string
          created_at: string
          criado_por: string
          divisao_parceiro: number
          divisao_principal: number
          encerrada_em: string | null
          id: string
          motivo: string | null
          pipeline_lead_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretor_parceiro_id: string
          corretor_principal_id: string
          created_at?: string
          criado_por: string
          divisao_parceiro?: number
          divisao_principal?: number
          encerrada_em?: string | null
          id?: string
          motivo?: string | null
          pipeline_lead_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          corretor_parceiro_id?: string
          corretor_principal_id?: string
          created_at?: string
          criado_por?: string
          divisao_parceiro?: number
          divisao_principal?: number
          encerrada_em?: string | null
          id?: string
          motivo?: string | null
          pipeline_lead_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      pipeline_playbook_tarefas: {
        Row: {
          dias_offset: number
          hora_sugerida: string | null
          id: string
          ordem: number
          playbook_id: string
          prioridade: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          dias_offset?: number
          hora_sugerida?: string | null
          id?: string
          ordem?: number
          playbook_id: string
          prioridade?: string
          tipo?: string
          titulo: string
        }
        Update: {
          dias_offset?: number
          hora_sugerida?: string | null
          id?: string
          ordem?: number
          playbook_id?: string
          prioridade?: string
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_playbook_tarefas_playbook_id_fkey"
            columns: ["playbook_id"]
            isOneToOne: false
            referencedRelation: "pipeline_playbooks"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_playbooks: {
        Row: {
          ativo: boolean
          created_at: string
          created_by: string | null
          id: string
          nome: string
          stage_gatilho_tipo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          nome: string
          stage_gatilho_tipo: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          created_by?: string | null
          id?: string
          nome?: string
          stage_gatilho_tipo?: string
        }
        Relationships: []
      }
      pipeline_produtos: {
        Row: {
          ativo: boolean
          created_at: string
          descricao: string | null
          id: string
          nome: string
          segmento_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome: string
          segmento_id: string
        }
        Update: {
          ativo?: boolean
          created_at?: string
          descricao?: string | null
          id?: string
          nome?: string
          segmento_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_produtos_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "pipeline_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_segmentos: {
        Row: {
          ativo: boolean
          cor: string | null
          created_at: string
          descricao: string | null
          empreendimentos: string[]
          id: string
          max_leads_ativos: number
          nome: string
          ordem: number
          roleta_fim: string | null
          roleta_inicio: string | null
          sla_minutos: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empreendimentos?: string[]
          id?: string
          max_leads_ativos?: number
          nome: string
          ordem?: number
          roleta_fim?: string | null
          roleta_inicio?: string | null
          sla_minutos?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          created_at?: string
          descricao?: string | null
          empreendimentos?: string[]
          id?: string
          max_leads_ativos?: number
          nome?: string
          ordem?: number
          roleta_fim?: string | null
          roleta_inicio?: string | null
          sla_minutos?: number
          updated_at?: string
        }
        Relationships: []
      }
      pipeline_sequencia_passos: {
        Row: {
          ativo: boolean
          canal: string
          conteudo: string | null
          created_at: string
          dias_apos_inicio: number
          id: string
          material_id: string | null
          ordem: number
          sequencia_id: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          canal?: string
          conteudo?: string | null
          created_at?: string
          dias_apos_inicio?: number
          id?: string
          material_id?: string | null
          ordem?: number
          sequencia_id: string
          tipo?: string
          titulo: string
        }
        Update: {
          ativo?: boolean
          canal?: string
          conteudo?: string | null
          created_at?: string
          dias_apos_inicio?: number
          id?: string
          material_id?: string | null
          ordem?: number
          sequencia_id?: string
          tipo?: string
          titulo?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_sequencia_passos_material_id_fkey"
            columns: ["material_id"]
            isOneToOne: false
            referencedRelation: "pipeline_materiais"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_sequencia_passos_sequencia_id_fkey"
            columns: ["sequencia_id"]
            isOneToOne: false
            referencedRelation: "pipeline_sequencias"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_sequencias: {
        Row: {
          ativa: boolean
          created_at: string
          criado_por: string
          descricao: string | null
          empreendimento: string | null
          id: string
          nome: string
          segmento_id: string | null
          stage_gatilho: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativa?: boolean
          created_at?: string
          criado_por: string
          descricao?: string | null
          empreendimento?: string | null
          id?: string
          nome: string
          segmento_id?: string | null
          stage_gatilho?: string
          updated_at?: string
        }
        Update: {
          ativa?: boolean
          created_at?: string
          criado_por?: string
          descricao?: string | null
          empreendimento?: string | null
          id?: string
          nome?: string
          segmento_id?: string | null
          stage_gatilho?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_sequencias_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "pipeline_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_stages: {
        Row: {
          ativo: boolean
          cor: string | null
          id: string
          nome: string
          ordem: number
          pipeline_tipo: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cor?: string | null
          id?: string
          nome: string
          ordem?: number
          pipeline_tipo?: string
          tipo: string
        }
        Update: {
          ativo?: boolean
          cor?: string | null
          id?: string
          nome?: string
          ordem?: number
          pipeline_tipo?: string
          tipo?: string
        }
        Relationships: []
      }
      pipeline_tarefas: {
        Row: {
          adiamentos_count: number
          concluida_em: string | null
          created_at: string
          created_by: string
          descricao: string | null
          hora_vencimento: string | null
          id: string
          origem: string | null
          origem_ref: string | null
          pipeline_lead_id: string | null
          prioridade: string
          responsavel_id: string | null
          retries_count: number
          status: string
          subtipo: string | null
          tipo: string | null
          titulo: string
          updated_at: string
          vence_em: string | null
        }
        ComputedFields: never
        Insert: {
          adiamentos_count?: number
          concluida_em?: string | null
          created_at?: string
          created_by: string
          descricao?: string | null
          hora_vencimento?: string | null
          id?: string
          origem?: string | null
          origem_ref?: string | null
          pipeline_lead_id?: string | null
          prioridade?: string
          responsavel_id?: string | null
          retries_count?: number
          status?: string
          subtipo?: string | null
          tipo?: string | null
          titulo: string
          updated_at?: string
          vence_em?: string | null
        }
        Update: {
          adiamentos_count?: number
          concluida_em?: string | null
          created_at?: string
          created_by?: string
          descricao?: string | null
          hora_vencimento?: string | null
          id?: string
          origem?: string | null
          origem_ref?: string | null
          pipeline_lead_id?: string | null
          prioridade?: string
          responsavel_id?: string | null
          retries_count?: number
          status?: string
          subtipo?: string | null
          tipo?: string | null
          titulo?: string
          updated_at?: string
          vence_em?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_tarefas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_tarefas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_tarefas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_tarefas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_tarefas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_tarefas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_tarefas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      profiles: {
        Row: {
          ativo: boolean | null
          avatar_gamificado_url: string | null
          avatar_preview_url: string | null
          avatar_updated_at: string | null
          avatar_url: string | null
          cargo: string | null
          cpf: string | null
          created_at: string
          creci: string | null
          de_plantao: boolean | null
          email: string | null
          id: string
          jetimob_user_id: string | null
          nome: string
          slug_ref: string | null
          status_online: string | null
          status_updated_at: string | null
          telefone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          avatar_gamificado_url?: string | null
          avatar_preview_url?: string | null
          avatar_updated_at?: string | null
          avatar_url?: string | null
          cargo?: string | null
          cpf?: string | null
          created_at?: string
          creci?: string | null
          de_plantao?: boolean | null
          email?: string | null
          id?: string
          jetimob_user_id?: string | null
          nome?: string
          slug_ref?: string | null
          status_online?: string | null
          status_updated_at?: string | null
          telefone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          ativo?: boolean | null
          avatar_gamificado_url?: string | null
          avatar_preview_url?: string | null
          avatar_updated_at?: string | null
          avatar_url?: string | null
          cargo?: string | null
          cpf?: string | null
          created_at?: string
          creci?: string | null
          de_plantao?: boolean | null
          email?: string | null
          id?: string
          jetimob_user_id?: string | null
          nome?: string
          slug_ref?: string | null
          status_online?: string | null
          status_updated_at?: string | null
          telefone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      properties: {
        Row: {
          aceita_financiamento: boolean | null
          andar: number | null
          area_privativa: number | null
          area_total: number | null
          ativo: boolean | null
          bairro: string | null
          banheiros: number | null
          campanha_ativa: string | null
          cep: string | null
          cidade: string | null
          codigo: string
          comissao_percentual: number | null
          comodidades: string[] | null
          condominio_nome: string | null
          construtora: string | null
          contrato: string | null
          created_at: string | null
          descricao: string | null
          dormitorios: number | null
          empreendimento: string | null
          endereco: string | null
          entrega_ano: number | null
          entrega_mes: number | null
          estado: string | null
          estoque_status: string | null
          features: Json | null
          finalidade: string[] | null
          financiavel: boolean | null
          fotos: string[] | null
          fotos_full: string[] | null
          id: string
          inativado_at: string | null
          is_destaque: boolean | null
          is_exclusivo: boolean | null
          is_mcmv: boolean | null
          is_uhome: boolean | null
          jetimob_id: string | null
          jetimob_raw: Json | null
          latitude: number | null
          longitude: number | null
          mobiliado: boolean | null
          numero: string | null
          peso_comercial: number | null
          posicao_solar: string | null
          regiao: string | null
          situacao: string | null
          status_imovel: string | null
          suites: number | null
          sync_hash: string | null
          synced_at: string | null
          tags: string[] | null
          tipo: string | null
          titulo: string | null
          tour_virtual_url: string | null
          updated_at: string | null
          vagas: number | null
          valor_condominio: number | null
          valor_iptu: number | null
          valor_locacao: number | null
          valor_venda: number | null
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          aceita_financiamento?: boolean | null
          andar?: number | null
          area_privativa?: number | null
          area_total?: number | null
          ativo?: boolean | null
          bairro?: string | null
          banheiros?: number | null
          campanha_ativa?: string | null
          cep?: string | null
          cidade?: string | null
          codigo: string
          comissao_percentual?: number | null
          comodidades?: string[] | null
          condominio_nome?: string | null
          construtora?: string | null
          contrato?: string | null
          created_at?: string | null
          descricao?: string | null
          dormitorios?: number | null
          empreendimento?: string | null
          endereco?: string | null
          entrega_ano?: number | null
          entrega_mes?: number | null
          estado?: string | null
          estoque_status?: string | null
          features?: Json | null
          finalidade?: string[] | null
          financiavel?: boolean | null
          fotos?: string[] | null
          fotos_full?: string[] | null
          id?: string
          inativado_at?: string | null
          is_destaque?: boolean | null
          is_exclusivo?: boolean | null
          is_mcmv?: boolean | null
          is_uhome?: boolean | null
          jetimob_id?: string | null
          jetimob_raw?: Json | null
          latitude?: number | null
          longitude?: number | null
          mobiliado?: boolean | null
          numero?: string | null
          peso_comercial?: number | null
          posicao_solar?: string | null
          regiao?: string | null
          situacao?: string | null
          status_imovel?: string | null
          suites?: number | null
          sync_hash?: string | null
          synced_at?: string | null
          tags?: string[] | null
          tipo?: string | null
          titulo?: string | null
          tour_virtual_url?: string | null
          updated_at?: string | null
          vagas?: number | null
          valor_condominio?: number | null
          valor_iptu?: number | null
          valor_locacao?: number | null
          valor_venda?: number | null
          video_url?: string | null
        }
        Update: {
          aceita_financiamento?: boolean | null
          andar?: number | null
          area_privativa?: number | null
          area_total?: number | null
          ativo?: boolean | null
          bairro?: string | null
          banheiros?: number | null
          campanha_ativa?: string | null
          cep?: string | null
          cidade?: string | null
          codigo?: string
          comissao_percentual?: number | null
          comodidades?: string[] | null
          condominio_nome?: string | null
          construtora?: string | null
          contrato?: string | null
          created_at?: string | null
          descricao?: string | null
          dormitorios?: number | null
          empreendimento?: string | null
          endereco?: string | null
          entrega_ano?: number | null
          entrega_mes?: number | null
          estado?: string | null
          estoque_status?: string | null
          features?: Json | null
          finalidade?: string[] | null
          financiavel?: boolean | null
          fotos?: string[] | null
          fotos_full?: string[] | null
          id?: string
          inativado_at?: string | null
          is_destaque?: boolean | null
          is_exclusivo?: boolean | null
          is_mcmv?: boolean | null
          is_uhome?: boolean | null
          jetimob_id?: string | null
          jetimob_raw?: Json | null
          latitude?: number | null
          longitude?: number | null
          mobiliado?: boolean | null
          numero?: string | null
          peso_comercial?: number | null
          posicao_solar?: string | null
          regiao?: string | null
          situacao?: string | null
          status_imovel?: string | null
          suites?: number | null
          sync_hash?: string | null
          synced_at?: string | null
          tags?: string[] | null
          tipo?: string | null
          titulo?: string | null
          tour_virtual_url?: string | null
          updated_at?: string | null
          vagas?: number | null
          valor_condominio?: number | null
          valor_iptu?: number | null
          valor_locacao?: number | null
          valor_venda?: number | null
          video_url?: string | null
        }
        Relationships: []
      }
      property_price_history: {
        Row: {
          campo: string
          created_at: string | null
          id: string
          property_id: string
          valor_anterior: number | null
          valor_novo: number | null
          variacao_pct: number | null
        }
        ComputedFields: never
        Insert: {
          campo: string
          created_at?: string | null
          id?: string
          property_id: string
          valor_anterior?: number | null
          valor_novo?: number | null
          variacao_pct?: number | null
        }
        Update: {
          campo?: string
          created_at?: string | null
          id?: string
          property_id?: string
          valor_anterior?: number | null
          valor_novo?: number | null
          variacao_pct?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "property_price_history_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      property_sync_log: {
        Row: {
          atualizados: number | null
          detalhes: Json | null
          duracao_ms: number | null
          erros: number | null
          finished_at: string | null
          id: string
          inativados: number | null
          novos: number | null
          started_at: string | null
          status: string
          tipo: string
          total_api: number | null
        }
        ComputedFields: never
        Insert: {
          atualizados?: number | null
          detalhes?: Json | null
          duracao_ms?: number | null
          erros?: number | null
          finished_at?: string | null
          id?: string
          inativados?: number | null
          novos?: number | null
          started_at?: string | null
          status?: string
          tipo: string
          total_api?: number | null
        }
        Update: {
          atualizados?: number | null
          detalhes?: Json | null
          duracao_ms?: number | null
          erros?: number | null
          finished_at?: string | null
          id?: string
          inativados?: number | null
          novos?: number | null
          started_at?: string | null
          status?: string
          tipo?: string
          total_api?: number | null
        }
        Relationships: []
      }
      pulse_desafio_contribuicoes: {
        Row: {
          corretor_id: string
          created_at: string | null
          desafio_id: string
          event_id: string | null
          id: string
          quantidade: number
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string | null
          desafio_id: string
          event_id?: string | null
          id?: string
          quantidade?: number
        }
        Update: {
          corretor_id?: string
          created_at?: string | null
          desafio_id?: string
          event_id?: string | null
          id?: string
          quantidade?: number
        }
        Relationships: [
          {
            foreignKeyName: "pulse_desafio_contribuicoes_desafio_id_fkey"
            columns: ["desafio_id"]
            isOneToOne: false
            referencedRelation: "pulse_desafios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pulse_desafio_contribuicoes_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "pulse_events"
            referencedColumns: ["id"]
          },
        ]
      }
      pulse_desafios: {
        Row: {
          created_at: string | null
          criado_por: string
          data_fim: string
          data_inicio: string
          descricao: string | null
          id: string
          meta: number
          metrica: string
          progresso_atual: number | null
          recompensa_badge: string | null
          status: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          criado_por: string
          data_fim: string
          data_inicio: string
          descricao?: string | null
          id?: string
          meta: number
          metrica: string
          progresso_atual?: number | null
          recompensa_badge?: string | null
          status?: string
          tipo?: string
          titulo: string
        }
        Update: {
          created_at?: string | null
          criado_por?: string
          data_fim?: string
          data_inicio?: string
          descricao?: string | null
          id?: string
          meta?: number
          metrica?: string
          progresso_atual?: number | null
          recompensa_badge?: string | null
          status?: string
          tipo?: string
          titulo?: string
        }
        Relationships: []
      }
      pulse_events: {
        Row: {
          agrupamento_key: string | null
          corretor_id: string
          created_at: string | null
          desafio_id: string | null
          descricao: string | null
          gerente_id: string | null
          id: string
          metadata: Json | null
          prioridade: string
          tipo: string
          titulo: string
        }
        ComputedFields: never
        Insert: {
          agrupamento_key?: string | null
          corretor_id: string
          created_at?: string | null
          desafio_id?: string | null
          descricao?: string | null
          gerente_id?: string | null
          id?: string
          metadata?: Json | null
          prioridade?: string
          tipo: string
          titulo: string
        }
        Update: {
          agrupamento_key?: string | null
          corretor_id?: string
          created_at?: string | null
          desafio_id?: string | null
          descricao?: string | null
          gerente_id?: string | null
          id?: string
          metadata?: Json | null
          prioridade?: string
          tipo?: string
          titulo?: string
        }
        Relationships: []
      }
      pulse_reactions: {
        Row: {
          created_at: string | null
          emoji: string
          event_id: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          emoji: string
          event_id: string
          id?: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          emoji?: string
          event_id?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pulse_reactions_event_id_fkey"
            columns: ["event_id"]
            isOneToOne: false
            referencedRelation: "pulse_events"
            referencedColumns: ["id"]
          },
        ]
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      reengajamento_config: {
        Row: {
          canal: string
          daily_limit: number
          delay_max_seconds: number
          delay_min_seconds: number
          dias_semana: number[]
          enabled: boolean
          evolution_instance: string
          freq_cooldown_dias: number
          guard_reset_at: string | null
          horario_fim: string
          horario_inicio: string
          id: string
          lookback_days: number
          mensagem_template: string
          mensagem_template_2: string | null
          mensagens_variantes: string[]
          mensagens_variantes_2: string[] | null
          meta_header_image_url: string | null
          meta_header_image_url_2: string | null
          meta_template_language: string
          meta_template_name: string | null
          meta_template_name_2: string | null
          pausa_longa_a_cada: number
          pausa_longa_max_seconds: number
          pausa_longa_min_seconds: number
          paused: boolean
          paused_at_brt: string | null
          paused_reason: string | null
          paused_until_release: boolean
          retry_131049_dias: number
          retry_max_tentativas: number
          throttle_level: number
          throttle_updated_at: string | null
          ultimo_envio_at: string | null
          updated_at: string
          validar_numero: boolean
          warmup_incremento_pct: number
          warmup_inicial: number
          warmup_pausado_ate: string | null
          warmup_started_at: string | null
          wave2_min_dias_apos_wave1: number | null
        }
        ComputedFields: never
        Insert: {
          canal?: string
          daily_limit?: number
          delay_max_seconds?: number
          delay_min_seconds?: number
          dias_semana?: number[]
          enabled?: boolean
          evolution_instance?: string
          freq_cooldown_dias?: number
          guard_reset_at?: string | null
          horario_fim?: string
          horario_inicio?: string
          id?: string
          lookback_days?: number
          mensagem_template?: string
          mensagem_template_2?: string | null
          mensagens_variantes?: string[]
          mensagens_variantes_2?: string[] | null
          meta_header_image_url?: string | null
          meta_header_image_url_2?: string | null
          meta_template_language?: string
          meta_template_name?: string | null
          meta_template_name_2?: string | null
          pausa_longa_a_cada?: number
          pausa_longa_max_seconds?: number
          pausa_longa_min_seconds?: number
          paused?: boolean
          paused_at_brt?: string | null
          paused_reason?: string | null
          paused_until_release?: boolean
          retry_131049_dias?: number
          retry_max_tentativas?: number
          throttle_level?: number
          throttle_updated_at?: string | null
          ultimo_envio_at?: string | null
          updated_at?: string
          validar_numero?: boolean
          warmup_incremento_pct?: number
          warmup_inicial?: number
          warmup_pausado_ate?: string | null
          warmup_started_at?: string | null
          wave2_min_dias_apos_wave1?: number | null
        }
        Update: {
          canal?: string
          daily_limit?: number
          delay_max_seconds?: number
          delay_min_seconds?: number
          dias_semana?: number[]
          enabled?: boolean
          evolution_instance?: string
          freq_cooldown_dias?: number
          guard_reset_at?: string | null
          horario_fim?: string
          horario_inicio?: string
          id?: string
          lookback_days?: number
          mensagem_template?: string
          mensagem_template_2?: string | null
          mensagens_variantes?: string[]
          mensagens_variantes_2?: string[] | null
          meta_header_image_url?: string | null
          meta_header_image_url_2?: string | null
          meta_template_language?: string
          meta_template_name?: string | null
          meta_template_name_2?: string | null
          pausa_longa_a_cada?: number
          pausa_longa_max_seconds?: number
          pausa_longa_min_seconds?: number
          paused?: boolean
          paused_at_brt?: string | null
          paused_reason?: string | null
          paused_until_release?: boolean
          retry_131049_dias?: number
          retry_max_tentativas?: number
          throttle_level?: number
          throttle_updated_at?: string | null
          ultimo_envio_at?: string | null
          updated_at?: string
          validar_numero?: boolean
          warmup_incremento_pct?: number
          warmup_inicial?: number
          warmup_pausado_ate?: string | null
          warmup_started_at?: string | null
          wave2_min_dias_apos_wave1?: number | null
        }
        Relationships: []
      }
      reengajamento_dispatch_queue: {
        Row: {
          attempts: number
          audience_source: string | null
          created_at: string
          email: string | null
          error_text: string | null
          id: string
          lead_id: string | null
          lead_ref: string
          locked_at: string | null
          locked_by: string | null
          nome: string | null
          phone_last8: string
          phone_normalized: string | null
          processed_at: string | null
          run_id: string
          status: string
          telefone: string | null
          template_language: string | null
          template_name: string | null
          updated_at: string
          wamid: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          audience_source?: string | null
          created_at?: string
          email?: string | null
          error_text?: string | null
          id?: string
          lead_id?: string | null
          lead_ref: string
          locked_at?: string | null
          locked_by?: string | null
          nome?: string | null
          phone_last8: string
          phone_normalized?: string | null
          processed_at?: string | null
          run_id: string
          status?: string
          telefone?: string | null
          template_language?: string | null
          template_name?: string | null
          updated_at?: string
          wamid?: string | null
        }
        Update: {
          attempts?: number
          audience_source?: string | null
          created_at?: string
          email?: string | null
          error_text?: string | null
          id?: string
          lead_id?: string | null
          lead_ref?: string
          locked_at?: string | null
          locked_by?: string | null
          nome?: string | null
          phone_last8?: string
          phone_normalized?: string | null
          processed_at?: string | null
          run_id?: string
          status?: string
          telefone?: string | null
          template_language?: string | null
          template_name?: string | null
          updated_at?: string
          wamid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reengajamento_dispatch_queue_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "reengajamento_dispatch_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      reengajamento_dispatch_runs: {
        Row: {
          audience_payload: Json | null
          audience_source: string | null
          cancel_requested: boolean
          created_at: string
          enviados: number
          erros: Json | null
          falhas: number
          finished_at: string | null
          id: string
          ignorados: number
          iniciado_por: string | null
          motivo_parada: string | null
          started_at: string
          status: string
          total_alvo: number
          ultimo_lead_id: string | null
          ultimo_lead_nome: string | null
        }
        ComputedFields: never
        Insert: {
          audience_payload?: Json | null
          audience_source?: string | null
          cancel_requested?: boolean
          created_at?: string
          enviados?: number
          erros?: Json | null
          falhas?: number
          finished_at?: string | null
          id?: string
          ignorados?: number
          iniciado_por?: string | null
          motivo_parada?: string | null
          started_at?: string
          status?: string
          total_alvo?: number
          ultimo_lead_id?: string | null
          ultimo_lead_nome?: string | null
        }
        Update: {
          audience_payload?: Json | null
          audience_source?: string | null
          cancel_requested?: boolean
          created_at?: string
          enviados?: number
          erros?: Json | null
          falhas?: number
          finished_at?: string | null
          id?: string
          ignorados?: number
          iniciado_por?: string | null
          motivo_parada?: string | null
          started_at?: string
          status?: string
          total_alvo?: number
          ultimo_lead_id?: string | null
          ultimo_lead_nome?: string | null
        }
        Relationships: []
      }
      reengajamento_eventos: {
        Row: {
          audience_source: string | null
          created_at: string
          detalhe: string | null
          id: string
          lead_id: string
          run_id: string | null
          tipo: string
        }
        ComputedFields: never
        Insert: {
          audience_source?: string | null
          created_at?: string
          detalhe?: string | null
          id?: string
          lead_id: string
          run_id?: string | null
          tipo: string
        }
        Update: {
          audience_source?: string | null
          created_at?: string
          detalhe?: string | null
          id?: string
          lead_id?: string
          run_id?: string | null
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "reengajamento_eventos_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "reengajamento_dispatch_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      reengajamento_meta_disparos: {
        Row: {
          audience_source: string | null
          button_response: string | null
          created_at: string
          delivered_at: string | null
          error_text: string | null
          id: string
          lead_id: string
          phone: string
          read_at: string | null
          responded_at: string | null
          response_text: string | null
          run_id: string | null
          sent_at: string | null
          status: string
          template_language: string
          template_name: string
          wamid: string | null
        }
        ComputedFields: never
        Insert: {
          audience_source?: string | null
          button_response?: string | null
          created_at?: string
          delivered_at?: string | null
          error_text?: string | null
          id?: string
          lead_id: string
          phone: string
          read_at?: string | null
          responded_at?: string | null
          response_text?: string | null
          run_id?: string | null
          sent_at?: string | null
          status?: string
          template_language?: string
          template_name: string
          wamid?: string | null
        }
        Update: {
          audience_source?: string | null
          button_response?: string | null
          created_at?: string
          delivered_at?: string | null
          error_text?: string | null
          id?: string
          lead_id?: string
          phone?: string
          read_at?: string | null
          responded_at?: string | null
          response_text?: string | null
          run_id?: string | null
          sent_at?: string | null
          status?: string
          template_language?: string
          template_name?: string
          wamid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reengajamento_meta_disparos_run_id_fkey"
            columns: ["run_id"]
            isOneToOne: false
            referencedRelation: "reengajamento_dispatch_runs"
            referencedColumns: ["id"]
          },
        ]
      }
      reengajamento_worker_heartbeat: {
        Row: {
          id: string
          last_batch_size: number | null
          last_error: string | null
          last_reason: string | null
          last_run_at: string | null
          last_sent: number | null
          last_status: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          last_batch_size?: number | null
          last_error?: string | null
          last_reason?: string | null
          last_run_at?: string | null
          last_sent?: number | null
          last_status?: string | null
          updated_at?: string
        }
        Update: {
          id?: string
          last_batch_size?: number | null
          last_error?: string | null
          last_reason?: string | null
          last_run_at?: string | null
          last_sent?: number | null
          last_status?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      referral_config: {
        Row: {
          ativo: boolean
          descricao_premiacao: string | null
          id: string
          regra_conversao: string
          tipo_premiacao: string
          updated_at: string
          updated_by: string | null
          valor_premiacao: number
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          descricao_premiacao?: string | null
          id?: string
          regra_conversao?: string
          tipo_premiacao?: string
          updated_at?: string
          updated_by?: string | null
          valor_premiacao?: number
        }
        Update: {
          ativo?: boolean
          descricao_premiacao?: string | null
          id?: string
          regra_conversao?: string
          tipo_premiacao?: string
          updated_at?: string
          updated_by?: string | null
          valor_premiacao?: number
        }
        Relationships: []
      }
      referral_leads: {
        Row: {
          convertido: boolean
          convertido_em: string | null
          created_at: string
          email: string | null
          id: string
          interesse: string | null
          nome: string
          pipeline_lead_id: string | null
          referral_id: string
          status: string
          telefone: string | null
        }
        ComputedFields: never
        Insert: {
          convertido?: boolean
          convertido_em?: string | null
          created_at?: string
          email?: string | null
          id?: string
          interesse?: string | null
          nome: string
          pipeline_lead_id?: string | null
          referral_id: string
          status?: string
          telefone?: string | null
        }
        Update: {
          convertido?: boolean
          convertido_em?: string | null
          created_at?: string
          email?: string | null
          id?: string
          interesse?: string | null
          nome?: string
          pipeline_lead_id?: string | null
          referral_id?: string
          status?: string
          telefone?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "referral_leads_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
        ]
      }
      referral_rewards: {
        Row: {
          created_at: string
          id: string
          processado_em: string | null
          referral_id: string
          referral_lead_id: string
          status: string
          tipo: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          processado_em?: string | null
          referral_id: string
          referral_lead_id: string
          status?: string
          tipo?: string
          valor?: number
        }
        Update: {
          created_at?: string
          id?: string
          processado_em?: string | null
          referral_id?: string
          referral_lead_id?: string
          status?: string
          tipo?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "referral_rewards_referral_id_fkey"
            columns: ["referral_id"]
            isOneToOne: false
            referencedRelation: "referrals"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "referral_rewards_referral_lead_id_fkey"
            columns: ["referral_lead_id"]
            isOneToOne: false
            referencedRelation: "referral_leads"
            referencedColumns: ["id"]
          },
        ]
      }
      referrals: {
        Row: {
          ativo: boolean
          cliente_email: string | null
          cliente_nome: string
          cliente_telefone: string | null
          codigo_unico: string
          corretor_id: string | null
          created_at: string
          created_by: string
          id: string
          indicacoes_convertidas: number
          pipeline_lead_id: string | null
          premiacao_acumulada: number
          total_indicacoes: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          cliente_email?: string | null
          cliente_nome: string
          cliente_telefone?: string | null
          codigo_unico: string
          corretor_id?: string | null
          created_at?: string
          created_by: string
          id?: string
          indicacoes_convertidas?: number
          pipeline_lead_id?: string | null
          premiacao_acumulada?: number
          total_indicacoes?: number
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          cliente_email?: string | null
          cliente_nome?: string
          cliente_telefone?: string | null
          codigo_unico?: string
          corretor_id?: string | null
          created_at?: string
          created_by?: string
          id?: string
          indicacoes_convertidas?: number
          pipeline_lead_id?: string | null
          premiacao_acumulada?: number
          total_indicacoes?: number
          updated_at?: string
        }
        Relationships: []
      }
      relatorios_1_1: {
        Row: {
          conteudo_json: NonNullable<Json>
          corretor_id: string
          created_at: string
          dados_periodo: Json | null
          gerado_em: string
          gerente_id: string
          id: string
          periodo_fim: string
          periodo_inicio: string
        }
        ComputedFields: never
        Insert: {
          conteudo_json?: NonNullable<Json>
          corretor_id: string
          created_at?: string
          dados_periodo?: Json | null
          gerado_em?: string
          gerente_id: string
          id?: string
          periodo_fim: string
          periodo_inicio: string
        }
        Update: {
          conteudo_json?: NonNullable<Json>
          corretor_id?: string
          created_at?: string
          dados_periodo?: Json | null
          gerado_em?: string
          gerente_id?: string
          id?: string
          periodo_fim?: string
          periodo_inicio?: string
        }
        Relationships: []
      }
      rh_candidato_anexos: {
        Row: {
          candidato_id: string
          created_at: string
          created_by: string | null
          id: string
          mime: string | null
          nome: string
          path: string
          tamanho: number | null
        }
        ComputedFields: never
        Insert: {
          candidato_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          mime?: string | null
          nome: string
          path: string
          tamanho?: number | null
        }
        Update: {
          candidato_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          mime?: string | null
          nome?: string
          path?: string
          tamanho?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "rh_candidato_anexos_candidato_id_fkey"
            columns: ["candidato_id"]
            isOneToOne: false
            referencedRelation: "rh_candidatos"
            referencedColumns: ["id"]
          },
        ]
      }
      rh_candidatos: {
        Row: {
          created_at: string
          created_by: string | null
          email: string | null
          etapa: string
          gerente_id: string | null
          id: string
          nome: string
          observacoes: string | null
          origem: string | null
          respostas: Json | null
          telefone: string | null
          temperatura: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          etapa?: string
          gerente_id?: string | null
          id?: string
          nome: string
          observacoes?: string | null
          origem?: string | null
          respostas?: Json | null
          telefone?: string | null
          temperatura?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          email?: string | null
          etapa?: string
          gerente_id?: string | null
          id?: string
          nome?: string
          observacoes?: string | null
          origem?: string | null
          respostas?: Json | null
          telefone?: string | null
          temperatura?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      rh_conversas: {
        Row: {
          colaborador_id: string
          colaborador_nome: string
          created_at: string
          created_by: string | null
          data_conversa: string
          excluida_em: string | null
          excluida_por: string | null
          id: string
          proxima_conversa: string | null
          proximos_passos: string | null
          resumo: string | null
          tipo: string
          updated_at: string | null
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          colaborador_id: string
          colaborador_nome: string
          created_at?: string
          created_by?: string | null
          data_conversa?: string
          excluida_em?: string | null
          excluida_por?: string | null
          id?: string
          proxima_conversa?: string | null
          proximos_passos?: string | null
          resumo?: string | null
          tipo?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Update: {
          colaborador_id?: string
          colaborador_nome?: string
          created_at?: string
          created_by?: string | null
          data_conversa?: string
          excluida_em?: string | null
          excluida_por?: string | null
          id?: string
          proxima_conversa?: string | null
          proximos_passos?: string | null
          resumo?: string | null
          tipo?: string
          updated_at?: string | null
          updated_by?: string | null
        }
        Relationships: []
      }
      rh_entrevistas: {
        Row: {
          cancelada_em: string | null
          cancelada_por: string | null
          candidato_id: string
          created_at: string
          created_by: string | null
          data_entrevista: string
          id: string
          local: string | null
          motivo_cancelamento: string | null
          observacoes: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancelada_em?: string | null
          cancelada_por?: string | null
          candidato_id: string
          created_at?: string
          created_by?: string | null
          data_entrevista: string
          id?: string
          local?: string | null
          motivo_cancelamento?: string | null
          observacoes?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          cancelada_em?: string | null
          cancelada_por?: string | null
          candidato_id?: string
          created_at?: string
          created_by?: string | null
          data_entrevista?: string
          id?: string
          local?: string | null
          motivo_cancelamento?: string | null
          observacoes?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rh_entrevistas_candidato_id_fkey"
            columns: ["candidato_id"]
            isOneToOne: false
            referencedRelation: "rh_candidatos"
            referencedColumns: ["id"]
          },
        ]
      }
      roleta_campanhas: {
        Row: {
          ativo: boolean | null
          empreendimento: string
          id: string
          ignorar_segmento: boolean
          segmento_id: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          empreendimento: string
          id?: string
          ignorar_segmento?: boolean
          segmento_id?: string | null
        }
        Update: {
          ativo?: boolean | null
          empreendimento?: string
          id?: string
          ignorar_segmento?: boolean
          segmento_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roleta_campanhas_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      roleta_config: {
        Row: {
          chave: string
          descricao: string | null
          id: string
          updated_at: string | null
          valor: string
        }
        ComputedFields: never
        Insert: {
          chave: string
          descricao?: string | null
          id?: string
          updated_at?: string | null
          valor: string
        }
        Update: {
          chave?: string
          descricao?: string | null
          id?: string
          updated_at?: string | null
          valor?: string
        }
        Relationships: []
      }
      roleta_config_auditoria: {
        Row: {
          alterado_por: string | null
          chave: string
          created_at: string
          id: string
          justificativa: string | null
          valor_anterior: string | null
          valor_novo: string | null
        }
        ComputedFields: never
        Insert: {
          alterado_por?: string | null
          chave: string
          created_at?: string
          id?: string
          justificativa?: string | null
          valor_anterior?: string | null
          valor_novo?: string | null
        }
        Update: {
          alterado_por?: string | null
          chave?: string
          created_at?: string
          id?: string
          justificativa?: string | null
          valor_anterior?: string | null
          valor_novo?: string | null
        }
        Relationships: []
      }
      roleta_credenciamentos: {
        Row: {
          aprovado_em: string | null
          aprovado_por: string | null
          auth_user_id: string | null
          corretor_id: string | null
          created_at: string | null
          data: string
          id: string
          janela: string
          saiu_em: string | null
          segmento_1_id: string | null
          segmento_2_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          auth_user_id?: string | null
          corretor_id?: string | null
          created_at?: string | null
          data?: string
          id?: string
          janela: string
          saiu_em?: string | null
          segmento_1_id?: string | null
          segmento_2_id?: string | null
          status?: string | null
        }
        Update: {
          aprovado_em?: string | null
          aprovado_por?: string | null
          auth_user_id?: string | null
          corretor_id?: string | null
          created_at?: string | null
          data?: string
          id?: string
          janela?: string
          saiu_em?: string | null
          segmento_1_id?: string | null
          segmento_2_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roleta_credenciamentos_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_credenciamentos_aprovado_por_fkey"
            columns: ["aprovado_por"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "roleta_credenciamentos_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_credenciamentos_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "roleta_credenciamentos_segmento_1_id_fkey"
            columns: ["segmento_1_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_credenciamentos_segmento_2_id_fkey"
            columns: ["segmento_2_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      roleta_desbloqueios: {
        Row: {
          corretor_id: string
          created_at: string
          desbloqueado_por: string
          id: string
          mes: string
          motivo: string | null
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          desbloqueado_por: string
          id?: string
          mes: string
          motivo?: string | null
        }
        Update: {
          corretor_id?: string
          created_at?: string
          desbloqueado_por?: string
          id?: string
          mes?: string
          motivo?: string | null
        }
        Relationships: []
      }
      roleta_distribuicoes: {
        Row: {
          aceito_em: string | null
          avisos_enviados: number | null
          corretor_id: string | null
          enviado_em: string | null
          expira_em: string | null
          id: string
          janela: string | null
          lead_id: string | null
          primeira_interacao_em: string | null
          segmento_id: string | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          aceito_em?: string | null
          avisos_enviados?: number | null
          corretor_id?: string | null
          enviado_em?: string | null
          expira_em?: string | null
          id?: string
          janela?: string | null
          lead_id?: string | null
          primeira_interacao_em?: string | null
          segmento_id?: string | null
          status?: string | null
        }
        Update: {
          aceito_em?: string | null
          avisos_enviados?: number | null
          corretor_id?: string | null
          enviado_em?: string | null
          expira_em?: string | null
          id?: string
          janela?: string | null
          lead_id?: string | null
          primeira_interacao_em?: string | null
          segmento_id?: string | null
          status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roleta_distribuicoes_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_distribuicoes_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "roleta_distribuicoes_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      roleta_fechamento_semanal: {
        Row: {
          corretor_id: string
          created_at: string
          crm_pct: number | null
          gerente_id: string | null
          id: string
          semana_inicio: string
          situacao: string
          um_a_um_pendente: boolean
          visitas_pontos: number | null
          visitas_validas: number
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          crm_pct?: number | null
          gerente_id?: string | null
          id?: string
          semana_inicio: string
          situacao: string
          um_a_um_pendente?: boolean
          visitas_pontos?: number | null
          visitas_validas?: number
        }
        Update: {
          corretor_id?: string
          created_at?: string
          crm_pct?: number | null
          gerente_id?: string | null
          id?: string
          semana_inicio?: string
          situacao?: string
          um_a_um_pendente?: boolean
          visitas_pontos?: number | null
          visitas_validas?: number
        }
        Relationships: []
      }
      roleta_fila: {
        Row: {
          ativo: boolean | null
          corretor_id: string | null
          credenciamento_id: string | null
          data: string
          id: string
          janela: string
          leads_recebidos: number | null
          posicao: number
          segmento_id: string | null
          ultima_distribuicao_at: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          corretor_id?: string | null
          credenciamento_id?: string | null
          data?: string
          id?: string
          janela: string
          leads_recebidos?: number | null
          posicao: number
          segmento_id?: string | null
          ultima_distribuicao_at?: string | null
        }
        Update: {
          ativo?: boolean | null
          corretor_id?: string | null
          credenciamento_id?: string | null
          data?: string
          id?: string
          janela?: string
          leads_recebidos?: number | null
          posicao?: number
          segmento_id?: string | null
          ultima_distribuicao_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roleta_fila_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_fila_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "roleta_fila_credenciamento_id_fkey"
            columns: ["credenciamento_id"]
            isOneToOne: false
            referencedRelation: "roleta_credenciamentos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_fila_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      roleta_presencas: {
        Row: {
          chegou_em: string | null
          corretor_id: string
          created_at: string
          data: string
          id: string
          observacao: string | null
          origem: string
          saiu_em: string | null
          status: string
          turno: string
          updated_at: string
          validado_em: string
          validado_por: string | null
        }
        ComputedFields: never
        Insert: {
          chegou_em?: string | null
          corretor_id: string
          created_at?: string
          data: string
          id?: string
          observacao?: string | null
          origem?: string
          saiu_em?: string | null
          status?: string
          turno: string
          updated_at?: string
          validado_em?: string
          validado_por?: string | null
        }
        Update: {
          chegou_em?: string | null
          corretor_id?: string
          created_at?: string
          data?: string
          id?: string
          observacao?: string | null
          origem?: string
          saiu_em?: string | null
          status?: string
          turno?: string
          updated_at?: string
          validado_em?: string
          validado_por?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "roleta_presencas_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_presencas_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "roleta_presencas_validado_por_fkey"
            columns: ["validado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "roleta_presencas_validado_por_fkey"
            columns: ["validado_por"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      roleta_segmentos: {
        Row: {
          ativo: boolean | null
          created_at: string | null
          descricao: string | null
          faixa_preco: string | null
          id: string
          nome: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          faixa_preco?: string | null
          id?: string
          nome: string
        }
        Update: {
          ativo?: boolean | null
          created_at?: string | null
          descricao?: string | null
          faixa_preco?: string | null
          id?: string
          nome?: string
        }
        Relationships: []
      }
      sala_reuniao_reservas: {
        Row: {
          assunto: string | null
          created_at: string
          created_by: string | null
          data: string
          hora_fim: string
          hora_inicio: string
          id: string
          observacao: string | null
          responsavel: string
          status: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          assunto?: string | null
          created_at?: string
          created_by?: string | null
          data: string
          hora_fim: string
          hora_inicio: string
          id?: string
          observacao?: string | null
          responsavel: string
          status?: string
          updated_at?: string | null
        }
        Update: {
          assunto?: string | null
          created_at?: string
          created_by?: string | null
          data?: string
          hora_fim?: string
          hora_inicio?: string
          id?: string
          observacao?: string | null
          responsavel?: string
          status?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      saved_scripts: {
        Row: {
          conteudo: string
          created_at: string
          empreendimento: string
          id: string
          objetivo: string | null
          situacao_lead: string | null
          tipo: string
          tipo_abordagem: string | null
          titulo: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          conteudo: string
          created_at?: string
          empreendimento: string
          id?: string
          objetivo?: string | null
          situacao_lead?: string | null
          tipo?: string
          tipo_abordagem?: string | null
          titulo?: string | null
          user_id: string
        }
        Update: {
          conteudo?: string
          created_at?: string
          empreendimento?: string
          id?: string
          objetivo?: string | null
          situacao_lead?: string | null
          tipo?: string
          tipo_abordagem?: string | null
          titulo?: string | null
          user_id?: string
        }
        Relationships: []
      }
      segmento_campanhas: {
        Row: {
          campanha_nome: string
          created_at: string
          id: string
          segmento_id: string
        }
        ComputedFields: never
        Insert: {
          campanha_nome: string
          created_at?: string
          id?: string
          segmento_id: string
        }
        Update: {
          campanha_nome?: string
          created_at?: string
          id?: string
          segmento_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "segmento_campanhas_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "pipeline_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      site_events: {
        Row: {
          created_at: string | null
          dados: Json | null
          email: string | null
          id: string
          lead_id: string | null
          pagina: string | null
          pipeline_lead_id: string | null
          session_id: string | null
          telefone: string | null
          tipo: string
          user_id: string | null
          utm_campaign: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          dados?: Json | null
          email?: string | null
          id?: string
          lead_id?: string | null
          pagina?: string | null
          pipeline_lead_id?: string | null
          session_id?: string | null
          telefone?: string | null
          tipo: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          created_at?: string | null
          dados?: Json | null
          email?: string | null
          id?: string
          lead_id?: string | null
          pagina?: string | null
          pipeline_lead_id?: string | null
          session_id?: string | null
          telefone?: string | null
          tipo?: string
          user_id?: string | null
          utm_campaign?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "site_events_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_events_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "site_events_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "site_events_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "site_events_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "site_events_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "site_events_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "site_events_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      summer_premios_equipe: {
        Row: {
          created_at: string
          criterio: string | null
          descricao: string | null
          encerrado_em: string | null
          gerente_id: string
          id: string
          status: string
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          criterio?: string | null
          descricao?: string | null
          encerrado_em?: string | null
          gerente_id: string
          id?: string
          status?: string
          titulo: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          criterio?: string | null
          descricao?: string | null
          encerrado_em?: string | null
          gerente_id?: string
          id?: string
          status?: string
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      summer_quiz_perguntas: {
        Row: {
          correta: string
          id: string
          opcoes: NonNullable<Json>
          ordem: number
          pergunta: string
          semana_origem: number
        }
        ComputedFields: never
        Insert: {
          correta: string
          id?: string
          opcoes: NonNullable<Json>
          ordem: number
          pergunta: string
          semana_origem: number
        }
        Update: {
          correta?: string
          id?: string
          opcoes?: NonNullable<Json>
          ordem?: number
          pergunta?: string
          semana_origem?: number
        }
        Relationships: [
          {
            foreignKeyName: "summer_quiz_perguntas_semana_origem_fkey"
            columns: ["semana_origem"]
            isOneToOne: false
            referencedRelation: "summer_quiz_semanas"
            referencedColumns: ["semana"]
          },
        ]
      }
      summer_quiz_respostas: {
        Row: {
          acertos: number | null
          enviado_em: string | null
          id: string
          iniciado_em: string
          respostas: Json | null
          semana: number
          tempo_ms: number | null
          total: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acertos?: number | null
          enviado_em?: string | null
          id?: string
          iniciado_em?: string
          respostas?: Json | null
          semana: number
          tempo_ms?: number | null
          total?: number | null
          user_id: string
        }
        Update: {
          acertos?: number | null
          enviado_em?: string | null
          id?: string
          iniciado_em?: string
          respostas?: Json | null
          semana?: number
          tempo_ms?: number | null
          total?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "summer_quiz_respostas_semana_fkey"
            columns: ["semana"]
            isOneToOne: false
            referencedRelation: "summer_quiz_semanas"
            referencedColumns: ["semana"]
          },
        ]
      }
      summer_quiz_semanas: {
        Row: {
          aberto_em: string | null
          aberto_por: string | null
          encerrado_em: string | null
          encerrado_por: string | null
          inicio: string
          perguntas_ids: string[]
          premio: string | null
          semana: number
          sortear_de: number[] | null
          sortear_qtd: number | null
          status: string
          tema: string
        }
        ComputedFields: never
        Insert: {
          aberto_em?: string | null
          aberto_por?: string | null
          encerrado_em?: string | null
          encerrado_por?: string | null
          inicio: string
          perguntas_ids?: string[]
          premio?: string | null
          semana: number
          sortear_de?: number[] | null
          sortear_qtd?: number | null
          status?: string
          tema: string
        }
        Update: {
          aberto_em?: string | null
          aberto_por?: string | null
          encerrado_em?: string | null
          encerrado_por?: string | null
          inicio?: string
          perguntas_ids?: string[]
          premio?: string | null
          semana?: number
          sortear_de?: number[] | null
          sortear_qtd?: number | null
          status?: string
          tema?: string
        }
        Relationships: []
      }
      system_flags: {
        Row: {
          flag_name: string
          flag_value: boolean
          reason: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          flag_name: string
          flag_value?: boolean
          reason?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          flag_name?: string
          flag_value?: boolean
          reason?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      tarefas: {
        Row: {
          anexo_url: string | null
          categoria: string | null
          concluida_em: string | null
          created_at: string | null
          criado_por: string | null
          descricao: string | null
          id: string
          observacoes: string | null
          prazo: string | null
          prazo_hora: string | null
          prioridade: string | null
          responsavel_id: string | null
          status: string | null
          titulo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          anexo_url?: string | null
          categoria?: string | null
          concluida_em?: string | null
          created_at?: string | null
          criado_por?: string | null
          descricao?: string | null
          id?: string
          observacoes?: string | null
          prazo?: string | null
          prazo_hora?: string | null
          prioridade?: string | null
          responsavel_id?: string | null
          status?: string | null
          titulo: string
          updated_at?: string | null
        }
        Update: {
          anexo_url?: string | null
          categoria?: string | null
          concluida_em?: string | null
          created_at?: string | null
          criado_por?: string | null
          descricao?: string | null
          id?: string
          observacoes?: string | null
          prazo?: string | null
          prazo_hora?: string | null
          prioridade?: string | null
          responsavel_id?: string | null
          status?: string | null
          titulo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tarefas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_criado_por_fkey"
            columns: ["criado_por"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "tarefas_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tarefas_responsavel_id_fkey"
            columns: ["responsavel_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      team_members: {
        Row: {
          created_at: string
          equipe: string | null
          gerente_id: string
          id: string
          nome: string
          status: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          equipe?: string | null
          gerente_id: string
          id?: string
          nome: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          created_at?: string
          equipe?: string | null
          gerente_id?: string
          id?: string
          nome?: string
          status?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      team_scripts: {
        Row: {
          ativo: boolean
          campanha: string | null
          created_at: string
          empreendimento: string
          gerente_id: string
          id: string
          script_email: string | null
          script_ligacao: string | null
          script_whatsapp: string | null
          titulo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ativo?: boolean
          campanha?: string | null
          created_at?: string
          empreendimento: string
          gerente_id: string
          id?: string
          script_email?: string | null
          script_ligacao?: string | null
          script_whatsapp?: string | null
          titulo?: string
          updated_at?: string
        }
        Update: {
          ativo?: boolean
          campanha?: string | null
          created_at?: string
          empreendimento?: string
          gerente_id?: string
          id?: string
          script_email?: string | null
          script_ligacao?: string | null
          script_whatsapp?: string | null
          titulo?: string
          updated_at?: string
        }
        Relationships: []
      }
      typesense_sync_state: {
        Row: {
          finished_at: string | null
          id: string
          last_indexed_at: string | null
          next_page: number | null
          started_at: string | null
          status: string | null
          total_errors: number
          total_indexed: number
          total_pages: number | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          finished_at?: string | null
          id?: string
          last_indexed_at?: string | null
          next_page?: number | null
          started_at?: string | null
          status?: string | null
          total_errors?: number
          total_indexed?: number
          total_pages?: number | null
          updated_at?: string | null
        }
        Update: {
          finished_at?: string | null
          id?: string
          last_indexed_at?: string | null
          next_page?: number | null
          started_at?: string | null
          status?: string | null
          total_errors?: number
          total_indexed?: number
          total_pages?: number | null
          updated_at?: string | null
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      venda_comissoes: {
        Row: {
          created_at: string
          id: string
          negocio_id: string
          updated_at: string
          user_id: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          negocio_id: string
          updated_at?: string
          user_id: string
          valor?: number
        }
        Update: {
          created_at?: string
          id?: string
          negocio_id?: string
          updated_at?: string
          user_id?: string
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "venda_comissoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venda_comissoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "venda_comissoes_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
        ]
      }
      vendas_atribuicao: {
        Row: {
          atualizado_em: string | null
          categoria_macro: string | null
          criado: string | null
          criativo: string | null
          empreendimento: string | null
          metodo: string | null
          nome: string | null
          pipeline_lead_id: string
          subcategoria: string | null
        }
        ComputedFields: never
        Insert: {
          atualizado_em?: string | null
          categoria_macro?: string | null
          criado?: string | null
          criativo?: string | null
          empreendimento?: string | null
          metodo?: string | null
          nome?: string | null
          pipeline_lead_id: string
          subcategoria?: string | null
        }
        Update: {
          atualizado_em?: string | null
          categoria_macro?: string | null
          criado?: string | null
          criativo?: string | null
          empreendimento?: string | null
          metodo?: string | null
          nome?: string | null
          pipeline_lead_id?: string
          subcategoria?: string | null
        }
        Relationships: []
      }
      visita_amanha_config: {
        Row: {
          daily_limit: number
          delay_max_seconds: number
          delay_min_seconds: number
          enabled: boolean
          horario_fim: string
          horario_inicio: string
          id: string
          meta_template_language: string
          meta_template_name: string
          pausa_longa_a_cada: number
          pausa_longa_max_seconds: number
          pausa_longa_min_seconds: number
          paused: boolean
          running_until: string | null
          stages_alvo: string[]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          daily_limit?: number
          delay_max_seconds?: number
          delay_min_seconds?: number
          enabled?: boolean
          horario_fim?: string
          horario_inicio?: string
          id?: string
          meta_template_language?: string
          meta_template_name?: string
          pausa_longa_a_cada?: number
          pausa_longa_max_seconds?: number
          pausa_longa_min_seconds?: number
          paused?: boolean
          running_until?: string | null
          stages_alvo?: string[]
          updated_at?: string
        }
        Update: {
          daily_limit?: number
          delay_max_seconds?: number
          delay_min_seconds?: number
          enabled?: boolean
          horario_fim?: string
          horario_inicio?: string
          id?: string
          meta_template_language?: string
          meta_template_name?: string
          pausa_longa_a_cada?: number
          pausa_longa_max_seconds?: number
          pausa_longa_min_seconds?: number
          paused?: boolean
          running_until?: string | null
          stages_alvo?: string[]
          updated_at?: string
        }
        Relationships: []
      }
      visita_amanha_disparos: {
        Row: {
          created_at: string
          id: string
          phone: string | null
          pipeline_lead_id: string
          resposta_at: string | null
          sent_at: string
          status: string
          wamid: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          phone?: string | null
          pipeline_lead_id: string
          resposta_at?: string | null
          sent_at?: string
          status?: string
          wamid?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          phone?: string | null
          pipeline_lead_id?: string
          resposta_at?: string | null
          sent_at?: string
          status?: string
          wamid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "visita_amanha_disparos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visita_amanha_disparos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visita_amanha_disparos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visita_amanha_disparos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visita_amanha_disparos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visita_amanha_disparos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visita_amanha_disparos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: true
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      visita_eventos: {
        Row: {
          ator_id: string | null
          created_at: string
          data_anterior: string | null
          data_nova: string | null
          id: string
          observacao: string | null
          pipeline_lead_id: string | null
          status_anterior: string | null
          status_novo: string | null
          tipo: string
          visita_id: string
        }
        ComputedFields: never
        Insert: {
          ator_id?: string | null
          created_at?: string
          data_anterior?: string | null
          data_nova?: string | null
          id?: string
          observacao?: string | null
          pipeline_lead_id?: string | null
          status_anterior?: string | null
          status_novo?: string | null
          tipo: string
          visita_id: string
        }
        Update: {
          ator_id?: string | null
          created_at?: string
          data_anterior?: string | null
          data_nova?: string | null
          id?: string
          observacao?: string | null
          pipeline_lead_id?: string | null
          status_anterior?: string | null
          status_novo?: string | null
          tipo?: string
          visita_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "visita_eventos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visita_eventos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visita_eventos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visita_eventos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visita_eventos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visita_eventos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visita_eventos_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visita_eventos_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "v_fato_visita"
            referencedColumns: ["visita_id"]
          },
          {
            foreignKeyName: "visita_eventos_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "v_kpi_visitas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visita_eventos_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "visitas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visita_eventos_visita_id_fkey"
            columns: ["visita_id"]
            isOneToOne: false
            referencedRelation: "visitas_unicas"
            referencedColumns: ["id"]
          },
        ]
      }
      visitas: {
        Row: {
          cancel_reason: string | null
          confirmacao_enviada_em: string | null
          confirmacao_status: string | null
          confirmation_token: string | null
          confirmed_at: string | null
          converted_to_pdn_at: string | null
          converted_to_pdn_by: string | null
          corretor_id: string
          created_at: string
          created_by: string
          data_visita: string
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          gerente_id: string | null
          google_event_id: string | null
          google_event_link: string | null
          hora_visita: string | null
          id: string
          invalidada_roleta_em: string | null
          invalidada_roleta_por: string | null
          lead_id: string | null
          lead_site_id: string | null
          linked_attempt_id: string | null
          linked_pdn_id: string | null
          local_visita: string | null
          motivo_invalida_roleta: string | null
          negocio_id: string | null
          nome_cliente: string
          objecao: string | null
          observacoes: string | null
          origem: string
          origem_detalhe: string | null
          pipeline_lead_id: string | null
          pos_visita_registro: Json | null
          responsavel_visita: string | null
          resposta_at: string | null
          resposta_texto: string | null
          resultado_visita: string | null
          risco_alertado_at: string | null
          status: string
          telefone: string | null
          tipo: string
          tipo_reuniao: string | null
          token_expires_at: string | null
          toque_d0_at: string | null
          toque_d1_at: string | null
          toque_marcacao_at: string | null
          updated_at: string
          valida_roleta: boolean
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string | null
          confirmacao_enviada_em?: string | null
          confirmacao_status?: string | null
          confirmation_token?: string | null
          confirmed_at?: string | null
          converted_to_pdn_at?: string | null
          converted_to_pdn_by?: string | null
          corretor_id: string
          created_at?: string
          created_by: string
          data_visita: string
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          gerente_id?: string | null
          google_event_id?: string | null
          google_event_link?: string | null
          hora_visita?: string | null
          id?: string
          invalidada_roleta_em?: string | null
          invalidada_roleta_por?: string | null
          lead_id?: string | null
          lead_site_id?: string | null
          linked_attempt_id?: string | null
          linked_pdn_id?: string | null
          local_visita?: string | null
          motivo_invalida_roleta?: string | null
          negocio_id?: string | null
          nome_cliente: string
          objecao?: string | null
          observacoes?: string | null
          origem?: string
          origem_detalhe?: string | null
          pipeline_lead_id?: string | null
          pos_visita_registro?: Json | null
          responsavel_visita?: string | null
          resposta_at?: string | null
          resposta_texto?: string | null
          resultado_visita?: string | null
          risco_alertado_at?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          tipo_reuniao?: string | null
          token_expires_at?: string | null
          toque_d0_at?: string | null
          toque_d1_at?: string | null
          toque_marcacao_at?: string | null
          updated_at?: string
          valida_roleta?: boolean
        }
        Update: {
          cancel_reason?: string | null
          confirmacao_enviada_em?: string | null
          confirmacao_status?: string | null
          confirmation_token?: string | null
          confirmed_at?: string | null
          converted_to_pdn_at?: string | null
          converted_to_pdn_by?: string | null
          corretor_id?: string
          created_at?: string
          created_by?: string
          data_visita?: string
          empreendimento?: string | null
          empreendimento_canonico_id?: string | null
          gerente_id?: string | null
          google_event_id?: string | null
          google_event_link?: string | null
          hora_visita?: string | null
          id?: string
          invalidada_roleta_em?: string | null
          invalidada_roleta_por?: string | null
          lead_id?: string | null
          lead_site_id?: string | null
          linked_attempt_id?: string | null
          linked_pdn_id?: string | null
          local_visita?: string | null
          motivo_invalida_roleta?: string | null
          negocio_id?: string | null
          nome_cliente?: string
          objecao?: string | null
          observacoes?: string | null
          origem?: string
          origem_detalhe?: string | null
          pipeline_lead_id?: string | null
          pos_visita_registro?: Json | null
          responsavel_visita?: string | null
          resposta_at?: string | null
          resposta_texto?: string | null
          resultado_visita?: string | null
          risco_alertado_at?: string | null
          status?: string
          telefone?: string | null
          tipo?: string
          tipo_reuniao?: string | null
          token_expires_at?: string | null
          toque_d0_at?: string | null
          toque_d1_at?: string | null
          toque_marcacao_at?: string | null
          updated_at?: string
          valida_roleta?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "visitas_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_lead_site_id_fkey"
            columns: ["lead_site_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_linked_attempt_id_fkey"
            columns: ["linked_attempt_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_tentativas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_linked_pdn_id_fkey"
            columns: ["linked_pdn_id"]
            isOneToOne: false
            referencedRelation: "pdn_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      vitrine_interacoes: {
        Row: {
          created_at: string
          id: string
          imovel_id: string
          lead_nome: string | null
          lead_telefone: string | null
          metadata: Json | null
          tipo: string
          vitrine_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          imovel_id: string
          lead_nome?: string | null
          lead_telefone?: string | null
          metadata?: Json | null
          tipo: string
          vitrine_id: string
        }
        Update: {
          created_at?: string
          id?: string
          imovel_id?: string
          lead_nome?: string | null
          lead_telefone?: string | null
          metadata?: Json | null
          tipo?: string
          vitrine_id?: string
        }
        Relationships: []
      }
      vitrines: {
        Row: {
          cliques_whatsapp: number | null
          corretor_id: string | null
          corretor_slug: string | null
          created_at: string | null
          created_by: string
          dados_custom: Json | null
          expires_at: string | null
          hero_url: string | null
          id: string
          imovel_codigos: string[] | null
          imovel_ids: NonNullable<Json>
          lead_nome: string | null
          lead_telefone: string | null
          mensagem: string | null
          mensagem_corretor: string | null
          slug: string | null
          subtitulo: string | null
          tema_visual: string | null
          tipo: string
          titulo: string
          updated_at: string | null
          visualizacoes: number | null
        }
        ComputedFields: never
        Insert: {
          cliques_whatsapp?: number | null
          corretor_id?: string | null
          corretor_slug?: string | null
          created_at?: string | null
          created_by: string
          dados_custom?: Json | null
          expires_at?: string | null
          hero_url?: string | null
          id?: string
          imovel_codigos?: string[] | null
          imovel_ids?: NonNullable<Json>
          lead_nome?: string | null
          lead_telefone?: string | null
          mensagem?: string | null
          mensagem_corretor?: string | null
          slug?: string | null
          subtitulo?: string | null
          tema_visual?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string | null
          visualizacoes?: number | null
        }
        Update: {
          cliques_whatsapp?: number | null
          corretor_id?: string | null
          corretor_slug?: string | null
          created_at?: string | null
          created_by?: string
          dados_custom?: Json | null
          expires_at?: string | null
          hero_url?: string | null
          id?: string
          imovel_codigos?: string[] | null
          imovel_ids?: NonNullable<Json>
          lead_nome?: string | null
          lead_telefone?: string | null
          mensagem?: string | null
          mensagem_corretor?: string | null
          slug?: string | null
          subtitulo?: string | null
          tema_visual?: string | null
          tipo?: string
          titulo?: string
          updated_at?: string | null
          visualizacoes?: number | null
        }
        Relationships: []
      }
      voice_call_logs: {
        Row: {
          campaign_id: string | null
          created_at: string | null
          duracao_segundos: number | null
          id: string
          pipeline_lead_id: string | null
          proximo_passo: string | null
          resultado: string | null
          resumo_ia: string | null
          sentimento: string | null
          status: string | null
          telefone: string
          transcricao: string | null
          twilio_call_sid: string | null
        }
        ComputedFields: never
        Insert: {
          campaign_id?: string | null
          created_at?: string | null
          duracao_segundos?: number | null
          id?: string
          pipeline_lead_id?: string | null
          proximo_passo?: string | null
          resultado?: string | null
          resumo_ia?: string | null
          sentimento?: string | null
          status?: string | null
          telefone: string
          transcricao?: string | null
          twilio_call_sid?: string | null
        }
        Update: {
          campaign_id?: string | null
          created_at?: string | null
          duracao_segundos?: number | null
          id?: string
          pipeline_lead_id?: string | null
          proximo_passo?: string | null
          resultado?: string | null
          resumo_ia?: string | null
          sentimento?: string | null
          status?: string | null
          telefone?: string
          transcricao?: string | null
          twilio_call_sid?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "voice_call_logs_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "voice_campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voice_call_logs_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "voice_call_logs_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "voice_call_logs_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voice_call_logs_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "voice_call_logs_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "voice_call_logs_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "voice_call_logs_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      voice_campaigns: {
        Row: {
          atendidas: number | null
          completed_at: string | null
          created_at: string | null
          criado_por: string
          id: string
          interessados: number | null
          lead_ids: string[]
          metadata: Json | null
          nao_atendidas: number | null
          nome: string
          pediu_remocao: number | null
          sem_interesse: number | null
          status: string | null
          template: string
          total: number | null
        }
        ComputedFields: never
        Insert: {
          atendidas?: number | null
          completed_at?: string | null
          created_at?: string | null
          criado_por: string
          id?: string
          interessados?: number | null
          lead_ids?: string[]
          metadata?: Json | null
          nao_atendidas?: number | null
          nome: string
          pediu_remocao?: number | null
          sem_interesse?: number | null
          status?: string | null
          template: string
          total?: number | null
        }
        Update: {
          atendidas?: number | null
          completed_at?: string | null
          created_at?: string | null
          criado_por?: string
          id?: string
          interessados?: number | null
          lead_ids?: string[]
          metadata?: Json | null
          nao_atendidas?: number | null
          nome?: string
          pediu_remocao?: number | null
          sem_interesse?: number | null
          status?: string | null
          template?: string
          total?: number | null
        }
        Relationships: []
      }
      waba_send_guards: {
        Row: {
          blocked_at: string
          blocked_until: string | null
          created_at: string
          guard_type: string
          id: string
          lead_id: string | null
          phone_e164: string | null
          reason: string
          source_event_id: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          blocked_at?: string
          blocked_until?: string | null
          created_at?: string
          guard_type: string
          id?: string
          lead_id?: string | null
          phone_e164?: string | null
          reason: string
          source_event_id?: string | null
          template_name?: string | null
        }
        Update: {
          blocked_at?: string
          blocked_until?: string | null
          created_at?: string
          guard_type?: string
          id?: string
          lead_id?: string | null
          phone_e164?: string | null
          reason?: string
          source_event_id?: string | null
          template_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "waba_send_guards_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "waba_send_guards_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "waba_send_guards_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "waba_send_guards_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "waba_send_guards_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "waba_send_guards_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "waba_send_guards_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      whatsapp_ai_log: {
        Row: {
          corretor_nome: string | null
          created_at: string | null
          erro_detalhe: string | null
          filtro_motivo: string | null
          filtro_resultado: string | null
          id: string
          lead_id: string | null
          mensagem_recebida: string | null
          nome_contato: string | null
          resposta_ia: string | null
          status: string | null
          telefone: string | null
          tipo_mensagem: string | null
        }
        ComputedFields: never
        Insert: {
          corretor_nome?: string | null
          created_at?: string | null
          erro_detalhe?: string | null
          filtro_motivo?: string | null
          filtro_resultado?: string | null
          id?: string
          lead_id?: string | null
          mensagem_recebida?: string | null
          nome_contato?: string | null
          resposta_ia?: string | null
          status?: string | null
          telefone?: string | null
          tipo_mensagem?: string | null
        }
        Update: {
          corretor_nome?: string | null
          created_at?: string | null
          erro_detalhe?: string | null
          filtro_motivo?: string | null
          filtro_resultado?: string | null
          id?: string
          lead_id?: string | null
          mensagem_recebida?: string | null
          nome_contato?: string | null
          resposta_ia?: string | null
          status?: string | null
          telefone?: string | null
          tipo_mensagem?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_ai_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_ai_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_ai_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_ai_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_ai_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "whatsapp_ai_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "whatsapp_ai_log_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      whatsapp_campaign_batches: {
        Row: {
          batch_size: number
          campanha: string | null
          completed_at: string | null
          created_at: string
          dispatched_by: string
          filtros: Json | null
          id: string
          interval_seconds: number
          nome: string
          oferta_id: string | null
          oferta_nome: string | null
          paused_at: string | null
          redirect_url: string | null
          started_at: string | null
          status: string
          template_language: string
          template_name: string
          template_params: Json | null
          total_aproveitado: number
          total_clicked: number
          total_delivered: number
          total_failed: number
          total_leads: number
          total_read: number
          total_replied: number
          total_sent: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          batch_size?: number
          campanha?: string | null
          completed_at?: string | null
          created_at?: string
          dispatched_by: string
          filtros?: Json | null
          id?: string
          interval_seconds?: number
          nome: string
          oferta_id?: string | null
          oferta_nome?: string | null
          paused_at?: string | null
          redirect_url?: string | null
          started_at?: string | null
          status?: string
          template_language?: string
          template_name: string
          template_params?: Json | null
          total_aproveitado?: number
          total_clicked?: number
          total_delivered?: number
          total_failed?: number
          total_leads?: number
          total_read?: number
          total_replied?: number
          total_sent?: number
          updated_at?: string
        }
        Update: {
          batch_size?: number
          campanha?: string | null
          completed_at?: string | null
          created_at?: string
          dispatched_by?: string
          filtros?: Json | null
          id?: string
          interval_seconds?: number
          nome?: string
          oferta_id?: string | null
          oferta_nome?: string | null
          paused_at?: string | null
          redirect_url?: string | null
          started_at?: string | null
          status?: string
          template_language?: string
          template_name?: string
          template_params?: Json | null
          total_aproveitado?: number
          total_clicked?: number
          total_delivered?: number
          total_failed?: number
          total_leads?: number
          total_read?: number
          total_replied?: number
          total_sent?: number
          updated_at?: string
        }
        Relationships: []
      }
      whatsapp_campaign_sends: {
        Row: {
          aproveitado_em: string | null
          batch_id: string
          bloco: string | null
          campanha: string | null
          clicked_at: string | null
          corretor_distribuido_id: string | null
          created_at: string
          delivered_at: string | null
          email: string | null
          enviado_para_roleta_em: string | null
          error_message: string | null
          id: string
          message_id: string | null
          nome: string | null
          origem: string | null
          pipeline_lead_id: string | null
          read_at: string | null
          replied_at: string | null
          response_payload: Json | null
          sent_at: string | null
          status_envio: string
          telefone: string | null
          telefone_normalizado: string | null
          template_name: string | null
        }
        ComputedFields: never
        Insert: {
          aproveitado_em?: string | null
          batch_id: string
          bloco?: string | null
          campanha?: string | null
          clicked_at?: string | null
          corretor_distribuido_id?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string | null
          enviado_para_roleta_em?: string | null
          error_message?: string | null
          id?: string
          message_id?: string | null
          nome?: string | null
          origem?: string | null
          pipeline_lead_id?: string | null
          read_at?: string | null
          replied_at?: string | null
          response_payload?: Json | null
          sent_at?: string | null
          status_envio?: string
          telefone?: string | null
          telefone_normalizado?: string | null
          template_name?: string | null
        }
        Update: {
          aproveitado_em?: string | null
          batch_id?: string
          bloco?: string | null
          campanha?: string | null
          clicked_at?: string | null
          corretor_distribuido_id?: string | null
          created_at?: string
          delivered_at?: string | null
          email?: string | null
          enviado_para_roleta_em?: string | null
          error_message?: string | null
          id?: string
          message_id?: string | null
          nome?: string | null
          origem?: string | null
          pipeline_lead_id?: string | null
          read_at?: string | null
          replied_at?: string | null
          response_payload?: Json | null
          sent_at?: string | null
          status_envio?: string
          telefone?: string | null
          telefone_normalizado?: string | null
          template_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_campaign_sends_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "whatsapp_campaign_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_sends_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_sends_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_sends_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_sends_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_sends_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_sends_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "whatsapp_campaign_sends_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      whatsapp_instancias: {
        Row: {
          corretor_id: string
          created_at: string
          id: string
          instance_name: string
          phone_number: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          corretor_id: string
          created_at?: string
          id?: string
          instance_name: string
          phone_number?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          corretor_id?: string
          created_at?: string
          id?: string
          instance_name?: string
          phone_number?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_instancias_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_instancias_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      whatsapp_mensagens: {
        Row: {
          body: string
          corretor_id: string
          created_at: string
          delivery_status: string | null
          direction: string
          id: string
          instance_name: string | null
          lead_id: string
          media_type: string | null
          media_url: string | null
          quoted_message_id: string | null
          timestamp: string
          whatsapp_message_id: string | null
        }
        ComputedFields: never
        Insert: {
          body?: string
          corretor_id: string
          created_at?: string
          delivery_status?: string | null
          direction: string
          id?: string
          instance_name?: string | null
          lead_id: string
          media_type?: string | null
          media_url?: string | null
          quoted_message_id?: string | null
          timestamp?: string
          whatsapp_message_id?: string | null
        }
        Update: {
          body?: string
          corretor_id?: string
          created_at?: string
          delivery_status?: string | null
          direction?: string
          id?: string
          instance_name?: string | null
          lead_id?: string
          media_type?: string | null
          media_url?: string | null
          quoted_message_id?: string | null
          timestamp?: string
          whatsapp_message_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "whatsapp_mensagens_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_corretor_id_fkey"
            columns: ["corretor_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "whatsapp_mensagens_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      whatsapp_respostas: {
        Row: {
          campanha: string | null
          created_at: string
          form_email: string | null
          form_phone: string | null
          id: string
          mensagem: string | null
          nome: string | null
          payload_raw: Json | null
          phone: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          campanha?: string | null
          created_at?: string
          form_email?: string | null
          form_phone?: string | null
          id?: string
          mensagem?: string | null
          nome?: string | null
          payload_raw?: Json | null
          phone: string
          tipo?: string
        }
        Update: {
          campanha?: string | null
          created_at?: string
          form_email?: string | null
          form_phone?: string | null
          id?: string
          mensagem?: string | null
          nome?: string | null
          payload_raw?: Json | null
          phone?: string
          tipo?: string
        }
        Relationships: []
      }
    }
    Views: {
      homi_corretores: {
        Row: {
          ativo: boolean | null
          auth_user_id: string | null
          cargo: string | null
          nome: string | null
        }
        ComputedFields: never
        Insert: {
          ativo?: never
          auth_user_id?: string | null
          cargo?: string | null
          nome?: string | null
        }
        Update: {
          ativo?: never
          auth_user_id?: string | null
          cargo?: string | null
          nome?: string | null
        }
        Relationships: []
      }
      homi_equipe: {
        Row: {
          corretor_ativo: boolean | null
          corretor_auth_id: string | null
          equipe: string | null
          gerente_auth_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      homi_leads_etapa: {
        Row: {
          auth_user_id: string | null
          data: string | null
          pipeline_lead_id: string | null
          pontos: number | null
          stage_nome: string | null
          stage_ordem: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      homi_negocios: {
        Row: {
          auth_user_id: string | null
          conta_perdido: number | null
          conta_proposta: number | null
          conta_venda: number | null
          data_assinatura: string | null
          data_criacao: string | null
          empreendimento: string | null
          equipe_gerente_auth_id: string | null
          fase: string | null
          id: string | null
          is_parceria: boolean | null
          vgv_efetivo: number | null
          vgv_estimado: number | null
          vgv_final: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      homi_saude_leads: {
        Row: {
          auth_user_id: string | null
          dias_sem_toque: number | null
          estagnado: boolean | null
          etapa: string | null
          etapa_tipo: string | null
          lead_nome: string | null
          pipeline_lead_id: string | null
          saude: string | null
          temperatura: string | null
          ultimo_toque_at: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      homi_vendas: {
        Row: {
          conta_como_venda: boolean | null
          corretor_ativo: boolean | null
          corretor_nome: string | null
          data_assinatura: string | null
          em_parceria: boolean | null
          empreendimento: string | null
          equipe: string | null
          mes_ref: string | null
          negocio_id: string | null
          valor_negocio: number | null
          vgv_rateado: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      homi_visitas: {
        Row: {
          auth_user_id: string | null
          cliente_key: string | null
          conta_marcada: number | null
          conta_no_show: number | null
          conta_realizada: number | null
          data_criacao: string | null
          data_visita: string | null
          empreendimento: string | null
          origem: string | null
          status: string | null
          visita_principal_dia: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      lia_reengajamento_elegiveis: {
        Row: {
          balde: string | null
          created_at: string | null
          empreendimento: string | null
          nome: string | null
          observacoes: string | null
          pipeline_lead_id: string | null
          produto_ativo: boolean | null
          produto_slug: string | null
          stage_changed_at: string | null
          tel8: string | null
          telefone: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      lia_reengajamento_resultados: {
        Row: {
          autorespostas: number | null
          balde: string | null
          cap_dia: number | null
          criado_em: string | null
          entregues: number | null
          enviados: number | null
          falhas: number | null
          geraram_visita: number | null
          iniciado_em: string | null
          lidos: number | null
          lote_total: number | null
          modo: string | null
          na_fila: number | null
          nome: string | null
          optouts: number | null
          pendentes: number | null
          produto_slug: string | null
          qualificados: number | null
          repassados: number | null
          responderam: number | null
          responderam_humano: number | null
          run_id: string | null
          run_status: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      lia_reengajamento_resumo: {
        Row: {
          balde: string | null
          n: number | null
          produto_ativo: boolean | null
          produto_slug: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      page_views_daily: {
        Row: {
          dia_brt: string | null
          median_duration_ms: number | null
          role: string | null
          route_pattern: string | null
          sessions: number | null
          unique_users: number | null
          visits: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_checkpoint_daily: {
        Row: {
          auth_user_id: string | null
          corretor_nome: string | null
          created_at: string | null
          data: string | null
          gerente_id: string | null
          id: string | null
          meta_aproveitados: number | null
          meta_ligacoes: number | null
          meta_visitas_marcar: number | null
          obs_dia: string | null
          obs_gerente: string | null
          presenca: string | null
          profile_id: string | null
          publicado: boolean | null
          res_aproveitados: number | null
          res_ligacoes: number | null
          res_propostas: number | null
          res_vgv: number | null
          res_visitas_marcadas: number | null
          res_visitas_realizadas: number | null
          team_member_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "checkpoint_diario_corretor_id_fkey"
            columns: ["auth_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoint_diario_corretor_id_fkey"
            columns: ["auth_user_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["profile_id"]
          },
        ]
      }
      v_checkpoint_lines_canonical: {
        Row: {
          auth_user_id: string | null
          checkpoint_date: string | null
          checkpoint_gerente_id: string | null
          checkpoint_id: string | null
          checkpoint_status: string | null
          corretor_nome: string | null
          created_at: string | null
          gerente_id: string | null
          id: string | null
          meta_leads: number | null
          meta_ligacoes: number | null
          meta_presenca: string | null
          meta_propostas: number | null
          meta_vgv_assinado: number | null
          meta_vgv_gerado: number | null
          meta_visitas_marcadas: number | null
          meta_visitas_realizadas: number | null
          obs_dia: string | null
          obs_gerente: string | null
          real_leads: number | null
          real_ligacoes: number | null
          real_presenca: string | null
          real_propostas: number | null
          real_vgv_assinado: number | null
          real_vgv_gerado: number | null
          real_visitas_marcadas: number | null
          real_visitas_realizadas: number | null
          status_dia: string | null
          team_member_id: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "checkpoint_lines_checkpoint_id_fkey"
            columns: ["checkpoint_id"]
            isOneToOne: false
            referencedRelation: "checkpoints"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoint_lines_corretor_id_fkey"
            columns: ["team_member_id"]
            isOneToOne: false
            referencedRelation: "team_members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "checkpoint_lines_corretor_id_fkey"
            columns: ["team_member_id"]
            isOneToOne: false
            referencedRelation: "v_checkpoint_daily"
            referencedColumns: ["team_member_id"]
          },
        ]
      }
      v_corretor_empreendimento_performance: {
        Row: {
          auth_user_id: string | null
          dia: string | null
          empreendimento_id: string | null
          leads_recebidos: number | null
          no_shows: number | null
          vendas: number | null
          vgv: number | null
          visitas_agendadas: number | null
          visitas_realizadas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_corretor_equipe: {
        Row: {
          corretor_ativo: boolean | null
          corretor_auth_id: string | null
          equipe: string | null
          gerente_auth_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_corretor_roleta_status: {
        Row: {
          corretor_id: string | null
          leads_desatualizados: number | null
          leads_quentes: number | null
          nome: string | null
          pode_entrar_roleta: boolean | null
          tarefas_atrasadas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_cron_health_summary: {
        Row: {
          cron_name: string | null
          last_run: string | null
          last_status: string | null
          recent_errors: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_descartes_recentes_90d: {
        Row: {
          descartado_em: string | null
          email: string | null
          empreendimento_canonico_id: string | null
          empreendimento_nome: string | null
          nome: string | null
          origem: string | null
          pipeline_lead_id: string | null
          segmento_id: string | null
          segmento_nome: string | null
          telefone: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "pipeline_leads_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "pipeline_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      v_fato_lead: {
        Row: {
          anuncio: string | null
          arquivado: boolean | null
          campanha: string | null
          conjunto_anuncio: string | null
          corretor_ativo: boolean | null
          corretor_auth_id: string | null
          corretor_nome: string | null
          created_at: string | null
          data_entrada: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          equipe: string | null
          gerente_auth_id: string | null
          lead_id: string | null
          mes_ref: string | null
          negocio_id: string | null
          nome: string | null
          origem: string | null
          origem_detalhe: string | null
          plataforma: string | null
          stage_id: string | null
          stage_nome: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "pipeline_leads_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "pipeline_leads_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "pipeline_leads_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      v_fato_venda: {
        Row: {
          conta_como_venda: boolean | null
          corretor_ativo: boolean | null
          corretor_auth_id: string | null
          corretor_nome: string | null
          data_assinatura: string | null
          em_parceria: boolean | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          equipe: string | null
          gerente_auth_id: string | null
          mes_ref: string | null
          negocio_id: string | null
          nome_cliente: string | null
          participacao: number | null
          pipeline_lead_id: string | null
          qtd_participantes: number | null
          valor_negocio: number | null
          vgv_rateado: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "negocios_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
        ]
      }
      v_fato_visita: {
        Row: {
          cliente_key: string | null
          conta_a_realizar: boolean | null
          conta_marcada: boolean | null
          conta_no_show: boolean | null
          conta_realizada: boolean | null
          corretor_ativo: boolean | null
          corretor_auth_id: string | null
          corretor_nome: string | null
          data_criacao: string | null
          data_visita: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          equipe: string | null
          gerente_auth_id: string | null
          mes_ref: string | null
          negocio_id: string | null
          nome_cliente: string | null
          pipeline_lead_id: string | null
          resultado_visita: string | null
          seq_dia: number | null
          status: string | null
          visita_id: string | null
          visita_principal_dia: boolean | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "visitas_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      v_kpi_disponibilidade: {
        Row: {
          auth_user_id: string | null
          entrada_em: string | null
          esta_disponivel: boolean | null
          leads_recebidos_turno: number | null
          na_roleta: boolean | null
          saida_em: string | null
          segmentos: string[] | null
          status: string | null
        }
        ComputedFields: never
        Insert: {
          auth_user_id?: string | null
          entrada_em?: string | null
          esta_disponivel?: never
          leads_recebidos_turno?: number | null
          na_roleta?: boolean | null
          saida_em?: string | null
          segmentos?: string[] | null
          status?: string | null
        }
        Update: {
          auth_user_id?: string | null
          entrada_em?: string | null
          esta_disponivel?: never
          leads_recebidos_turno?: number | null
          na_roleta?: boolean | null
          saida_em?: string | null
          segmentos?: string[] | null
          status?: string | null
        }
        Relationships: []
      }
      v_kpi_gestao_leads: {
        Row: {
          auth_user_id: string | null
          data: string | null
          historico_id: string | null
          pipeline_lead_id: string | null
          pontos: number | null
          raw_created_at: string | null
          stage_nome: string | null
          stage_ordem: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_historico_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      v_kpi_ligacoes: {
        Row: {
          aproveitado: number | null
          atendeu: number | null
          auth_user_id: string | null
          canal: string | null
          data: string | null
          raw_created_at: string | null
          resultado: string | null
          tentativa: number | null
        }
        ComputedFields: never
        Insert: {
          aproveitado?: never
          atendeu?: never
          auth_user_id?: string | null
          canal?: string | null
          data?: never
          raw_created_at?: string | null
          resultado?: string | null
          tentativa?: never
        }
        Update: {
          aproveitado?: never
          atendeu?: never
          auth_user_id?: string | null
          canal?: string | null
          data?: never
          raw_created_at?: string | null
          resultado?: string | null
          tentativa?: never
        }
        Relationships: []
      }
      v_kpi_negocios: {
        Row: {
          auth_user_id: string | null
          conta_perdido: number | null
          conta_proposta: number | null
          conta_venda: number | null
          data_assinatura: string | null
          data_criacao: string | null
          empreendimento: string | null
          equipe_gerente_auth_id: string | null
          fase: string | null
          fator_split: number | null
          id: string | null
          is_parceria: boolean | null
          parceria_id: string | null
          pipeline_lead_id: string | null
          profile_id: string | null
          vgv_efetivo: number | null
          vgv_estimado: number | null
          vgv_final: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_kpi_presenca: {
        Row: {
          auth_user_id: string | null
          data: string | null
          obs_dia: string | null
          obs_gerente: string | null
          presente: number | null
          real_ligacoes: number | null
          real_presenca: string | null
          real_propostas: number | null
          real_vgv_assinado: number | null
          real_visitas_marcadas: number | null
          real_visitas_realizadas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_kpi_visitas: {
        Row: {
          auth_user_id: string | null
          cliente_key: string | null
          conta_marcada: number | null
          conta_no_show: number | null
          conta_realizada: number | null
          data_criacao: string | null
          data_visita: string | null
          empreendimento: string | null
          id: string | null
          origem: string | null
          seq_dia: number | null
          status: string | null
          visita_principal_dia: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_lead_timeline: {
        Row: {
          ator_id: string | null
          categoria: string | null
          created_at: string | null
          descricao: string | null
          event_id: string | null
          lead_id: string | null
          ref_id: string | null
          tipo: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_meta_lead_performance: {
        Row: {
          ad_format: string | null
          ad_id: string | null
          ad_name: string | null
          adset_id: string | null
          adset_name: string | null
          campaign_id: string | null
          campaign_name: string | null
          cliques: number | null
          cpl_real: number | null
          custo_por_venda: number | null
          custo_por_visita: number | null
          descartes: number | null
          dia: string | null
          empreendimento: string | null
          impressoes: number | null
          leads: number | null
          leads_ativos: number | null
          plataforma: string | null
          platform_position: string | null
          publisher_platform: string | null
          spend: number | null
          vendas: number | null
          visitas: number | null
          visitas_realizadas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_midia_lead_jornada: {
        Row: {
          ad_id: string | null
          anuncio: string | null
          arquivado: boolean | null
          campaign_id: string | null
          campanha: string | null
          canal: string | null
          capi_enviados: string[] | null
          capi_falhas: number | null
          conjunto_anuncio: string | null
          corretor_ativo: boolean | null
          corretor_id: string | null
          corretor_nome: string | null
          created_at: string | null
          ctwa_clid: string | null
          descartado: boolean | null
          descartado_em: string | null
          dia: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          form_id: string | null
          form_name: string | null
          formulario: string | null
          lead_id: string | null
          lead_score: number | null
          lead_temperatura: string | null
          lia_agendou: boolean | null
          lia_descartado_em: string | null
          lia_motivo: string | null
          lia_nivel: string | null
          lia_qualificado_em: string | null
          lia_repassado_em: string | null
          lia_status: string | null
          meta_lead_id: string | null
          minutos_ate_contato: number | null
          motivo_descarte: string | null
          motivo_descarte_code: string | null
          negocio_em: string | null
          origem: string | null
          origem_detalhe: string | null
          plataforma: string | null
          primeiro_contato_em: string | null
          qualificado_em: string | null
          resultado_visita: string | null
          saude: string | null
          sem_contato: boolean | null
          stage_changed_at: string | null
          stage_id: string | null
          stage_nome: string | null
          stage_tipo: string | null
          temperatura: string | null
          teve_no_show: boolean | null
          teve_visita_realizada: boolean | null
          tipo_descarte: string | null
          toques: number | null
          ultimo_toque_em: string | null
          venda_em: string | null
          vgv_rateado: number | null
          visita_marcada_em: string | null
          visita_realizada_em: string | null
          visitas_qtd: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "pipeline_leads_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_leads_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      v_negocios_pipeline: {
        Row: {
          corretor_auth_id: string | null
          data_assinatura: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          etapa: string | null
          etapa_desde: string | null
          negocio_id: string | null
          nome_cliente: string | null
          pipeline_lead_id: string | null
          vgv: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_oa_campanha_resultado: {
        Row: {
          aproveitados: number | null
          conversao_pct: number | null
          descartados: number | null
          empreendimento: string | null
          encerrada_em: string | null
          expira_em: string | null
          liberada_em: string | null
          liberados: number | null
          lista_id: string | null
          na_fila: number | null
          nome: string | null
          status: string | null
          tentativas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_oa_lista_potencial: {
        Row: {
          aproveitados_90d: number | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          is_base_semana: boolean | null
          ligados_hoje: number | null
          lista_id: string | null
          na_fila: number | null
          nome: string | null
          pct_aproveitamento_90d: number | null
          potencial: string | null
          segmento_id: string | null
          tentativas_90d: number | null
          total_leads: number | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "oferta_ativa_listas_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "oferta_ativa_listas_segmento_id_fkey"
            columns: ["segmento_id"]
            isOneToOne: false
            referencedRelation: "roleta_segmentos"
            referencedColumns: ["id"]
          },
        ]
      }
      v_pdn_linhas: {
        Row: {
          corretor_auth_id: string | null
          data_assinatura: string | null
          empreendimento: string | null
          grupo: string | null
          negocio_id: string | null
          negocio_vendido: boolean | null
          nome: string | null
          observacoes_negocio: string | null
          pipeline_lead_id: string | null
          primeira_venda_em: string | null
          stage_changed_at: string | null
          stage_tipo: string | null
          vgv: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pipeline_ativo_contatos: {
        Row: {
          email: string | null
          telefone_last8: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pipeline_parcerias_visual: {
        Row: {
          corretor_parceiro_id: string | null
          corretor_principal_id: string | null
          divisao_parceiro: number | null
          divisao_principal: number | null
          parceiro_nome: string | null
          pipeline_lead_id: string | null
          principal_nome: string | null
        }
        ComputedFields: never
        Insert: {
          corretor_parceiro_id?: string | null
          corretor_principal_id?: string | null
          divisao_parceiro?: number | null
          divisao_principal?: number | null
          parceiro_nome?: never
          pipeline_lead_id?: string | null
          principal_nome?: never
        }
        Update: {
          corretor_parceiro_id?: string | null
          corretor_principal_id?: string | null
          divisao_parceiro?: number | null
          divisao_principal?: number | null
          parceiro_nome?: never
          pipeline_lead_id?: string | null
          principal_nome?: never
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      v_ultimo_marketing_por_telefone: {
        Row: {
          last8: string | null
          ultimo_envio: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_user_partner_leads: {
        Row: {
          outro_corretor_id: string | null
          papel_usuario: string | null
          parceria_id: string | null
          pipeline_lead_id: string | null
        }
        ComputedFields: never
        Insert: {
          outro_corretor_id?: never
          papel_usuario?: never
          parceria_id?: string | null
          pipeline_lead_id?: string | null
        }
        Update: {
          outro_corretor_id?: never
          papel_usuario?: never
          parceria_id?: string | null
          pipeline_lead_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "pipeline_parcerias_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
      visitas_unicas: {
        Row: {
          cancel_reason: string | null
          cliente_key: string | null
          confirmacao_enviada_em: string | null
          confirmacao_status: string | null
          confirmation_token: string | null
          confirmed_at: string | null
          converted_to_pdn_at: string | null
          converted_to_pdn_by: string | null
          corretor_id: string | null
          created_at: string | null
          created_by: string | null
          data_visita: string | null
          empreendimento: string | null
          empreendimento_canonico_id: string | null
          gerente_id: string | null
          google_event_id: string | null
          google_event_link: string | null
          hora_visita: string | null
          id: string | null
          lead_id: string | null
          lead_site_id: string | null
          linked_attempt_id: string | null
          linked_pdn_id: string | null
          local_visita: string | null
          negocio_id: string | null
          nome_cliente: string | null
          observacoes: string | null
          origem: string | null
          origem_detalhe: string | null
          pipeline_lead_id: string | null
          responsavel_visita: string | null
          resposta_at: string | null
          resposta_texto: string | null
          resultado_visita: string | null
          risco_alertado_at: string | null
          seq_dia: number | null
          status: string | null
          telefone: string | null
          tipo: string | null
          tipo_reuniao: string | null
          token_expires_at: string | null
          toque_d0_at: string | null
          toque_d1_at: string | null
          toque_marcacao_at: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Relationships: [
          {
            foreignKeyName: "visitas_empreendimento_canonico_id_fkey"
            columns: ["empreendimento_canonico_id"]
            isOneToOne: false
            referencedRelation: "empreendimentos_canonicos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_lead_site_id_fkey"
            columns: ["lead_site_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_linked_attempt_id_fkey"
            columns: ["linked_attempt_id"]
            isOneToOne: false
            referencedRelation: "oferta_ativa_tentativas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_linked_pdn_id_fkey"
            columns: ["linked_pdn_id"]
            isOneToOne: false
            referencedRelation: "pdn_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "negocios"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_fato_venda"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "visitas_negocio_id_fkey"
            columns: ["negocio_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["negocio_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "homi_saude_leads"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "lia_reengajamento_elegiveis"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "pipeline_leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_descartes_recentes_90d"
            referencedColumns: ["pipeline_lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_fato_lead"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_midia_lead_jornada"
            referencedColumns: ["lead_id"]
          },
          {
            foreignKeyName: "visitas_pipeline_lead_id_fkey"
            columns: ["pipeline_lead_id"]
            isOneToOne: false
            referencedRelation: "v_pdn_linhas"
            referencedColumns: ["pipeline_lead_id"]
          },
        ]
      }
    }
    Functions: {
      _capi_normalize_phone: { Args: { p_phone: string }; Returns: string }
      _capi_set_cron_secret: { Args: { _secret: string }; Returns: undefined }
      _capi_sha256: { Args: { p_input: string }; Returns: string }
      _capi_sha256_norm: { Args: { p_input: string }; Returns: string }
      _central_origem: { Args: { p_origem: string }; Returns: string }
      _central_segmento: {
        Args: { p_emp: string; p_seg: string }
        Returns: string
      }
      _kpi_team_window_core: {
        Args: {
          p_end: string
          p_include_partner_split?: boolean
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
          p_team_auth: string[]
          p_team_prof: string[]
        }
        Returns: Json
      }
      _meta_aud_phone_e164: { Args: { p_phone: string }; Returns: string }
      _oa_cliente_pipeline: {
        Args: { p_email: string; p_excluir: string; p_tel: string }
        Returns: {
          ativo: boolean
          corretor_id: string
          id: string
        }[]
      }
      _oa_nome_curto: { Args: { p_uid: string }; Returns: string }
      _oa_reativar_lead: {
        Args: { p_descricao: string; p_pl_id: string; p_uid: string }
        Returns: undefined
      }
      _pipeline_lead_so_campos_sistema: {
        Args: {
          p_new: Omit<
            Database["public"]["Tables"]["pipeline_leads"]["Row"],
            Database["public"]["Tables"]["pipeline_leads"]["ComputedFields"]
          >
          p_old: Omit<
            Database["public"]["Tables"]["pipeline_leads"]["Row"],
            Database["public"]["Tables"]["pipeline_leads"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      _pipeline_referencia_estagnacao: {
        Args: { _lead_id: string }
        Returns: string
      }
      _pipeline_tem_tarefa_pendente_futura: {
        Args: { _lead_id: string }
        Returns: boolean
      }
      _pipeline_ultima_acao_humana: {
        Args: { _lead_id: string }
        Returns: string
      }
      aceitar_lead: {
        Args: {
          p_corretor_id: string
          p_lead_id: string
          p_status_inicial?: string
        }
        Returns: Json
      }
      admin_delete_profile: {
        Args: { _profile_id: string }
        Returns: undefined
      }
      admin_update_profile: {
        Args: {
          _cpf?: string
          _creci?: string
          _email?: string
          _nome?: string
          _profile_id: string
          _telefone?: string
        }
        Returns: undefined
      }
      alterar_interesse_lead: {
        Args: { p_canonico_id?: string; p_lead_id: string; p_nome: string }
        Returns: string
      }
      anexar_documentos_venda: {
        Args: {
          p_comprovante_path?: string
          p_id: string
          p_intermediacao_id?: string
        }
        Returns: string
      }
      aprovar_lead_exclusivo: {
        Args: {
          p_canal: string
          p_corretor_id: string
          p_empreendimento?: string
          p_feedback: string
          p_lead_id: string
          p_lista_id?: string
        }
        Returns: Json
      }
      assert_acts_as: { Args: { p_corretor_id: string }; Returns: undefined }
      atividade_site_lead: {
        Args: { p_lead_id: string }
        Returns: {
          created_at: string
          dados: Json
          id: string
          pagina: string
          tipo: string
        }[]
      }
      atualizar_situacao_crm_base_leads: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      auto_arquivar_descartes_24h: {
        Args: Record<PropertyKey, never>
        Returns: {
          arquivados_count: number
        }[]
      }
      avisar_leads_sem_contato_iminente: {
        Args: Record<PropertyKey, never>
        Returns: {
          corretor_id: string
          horas_restantes: number
          lead_empreendimento: string
          lead_id: string
          lead_nome: string
        }[]
      }
      base_reengajamento_candidatos: {
        Args: { p_filtro: Json }
        Returns: {
          email: string
          empreendimento_texto: string
          f_descartado: boolean
          f_ganho: boolean
          f_ja_disparado: boolean
          f_oferta_ativa: boolean
          f_opt_out: boolean
          f_pipeline_ativo: boolean
          f_sem_telefone: boolean
          id: string
          nome: string
          situacao_crm: string
          telefone: string
          telefone_key: string
          ultima_conversao_em: string
          ultimo_formulario: string
        }[]
      }
      bolsao_contagens: {
        Args: { p_porta: string }
        Returns: {
          empreendimento: string
          total: number
        }[]
      }
      bolsao_elegiveis: {
        Args: { p_porta: string }
        Returns: {
          empreendimento_label: string
          lead_id: string
        }[]
      }
      bolsao_puxar: {
        Args: { p_empreendimentos?: string[]; p_porta: string }
        Returns: Json
      }
      bolsao_registrar: {
        Args: { p_lead_id: string; p_resultado: string }
        Returns: Json
      }
      buscar_conhecimento: {
        Args: {
          filter_empreendimento?: string
          filter_source_types?: string[]
          match_count?: number
          match_threshold?: number
          query_embedding: string
        }
        Returns: {
          category: string
          content: string
          document_id: string
          id: string
          metadata: Json
          priority: number
          similarity: number
          source_type: string
          source_url: string
          title: string
        }[]
      }
      buscar_leads_repasse_gestor: {
        Args: {
          p_data_fim?: string
          p_data_inicio?: string
          p_email?: string
          p_empreendimento?: string
          p_nome?: string
          p_origem?: string
          p_telefone?: string
        }
        Returns: {
          arquivado: boolean
          corretor_id: string
          corretor_nome: string
          created_at: string
          email: string
          empreendimento: string
          id: string
          nome: string
          observacoes: string
          origem: string
          stage_id: string
          stage_nome: string
          stage_tipo: string
          telefone: string
          updated_at: string
        }[]
      }
      cadencia_sc_descartar_reengajavel: {
        Args: { p_lead_id: string }
        Returns: undefined
      }
      calculate_recovery_score: {
        Args: {
          p_email: string
          p_interesse: string
          p_origem: string
          p_telefone: string
          p_ultimo_contato: string
        }
        Returns: number
      }
      can_access_lead: { Args: { p_lead_id: string }; Returns: boolean }
      can_access_negocio: { Args: { p_negocio_id: string }; Returns: boolean }
      cap_do_dia: { Args: Record<PropertyKey, never>; Returns: number }
      capi_guarda_selftest: { Args: Record<PropertyKey, never>; Returns: Json }
      capi_venda_cobertura_7d: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      check_descartes_excessivos: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      check_phone_duplicate: {
        Args: { p_telefone: string }
        Returns: {
          corretor_nome: string
          lead_empreendimento: string
          lead_id: string
          lead_nome: string
          lead_stage_id: string
          lead_telefone: string
        }[]
      }
      check_send_allowed: {
        Args: { p_lead_id: string; p_phone: string; p_template: string }
        Returns: Json
      }
      claim_email_campaign_recipients: {
        Args: { p_batch_size?: number; p_campaign_id: string }
        Returns: {
          campaign_id: string
          email: string
          id: string
          lead_id: string
          nome: string
          status: string
          variaveis: Json
        }[]
      }
      claim_meta_capi_batch: {
        Args: { _limit?: number }
        Returns: {
          attempts: number
          event_id: string
          payload: Json
        }[]
      }
      claim_reengajamento_dispatch_queue: {
        Args: { p_batch_size: number; p_run_id: string; p_worker_id: string }
        Returns: {
          attempts: number
          audience_source: string | null
          created_at: string
          email: string | null
          error_text: string | null
          id: string
          lead_id: string | null
          lead_ref: string
          locked_at: string | null
          locked_by: string | null
          nome: string | null
          phone_last8: string
          phone_normalized: string | null
          processed_at: string | null
          run_id: string
          status: string
          telefone: string | null
          template_language: string | null
          template_name: string | null
          updated_at: string
          wamid: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "reengajamento_dispatch_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      cleanup_audit_log: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_coaching_sessions: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_expired_locks: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      cleanup_homi_alerts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_homi_briefings: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_homi_conversations: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_jetimob_processed: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_old_network_telemetry: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      cleanup_ops_events: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      conector_pre_request: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      conector_sessao_ativa: { Args: { p_sessao: string }; Returns: boolean }
      confirmar_venda: {
        Args: {
          p_comprovante_path: string
          p_data: string
          p_empreendimento_id: string
          p_intermediacao_id: string
          p_lead_id: string
          p_observacao?: string
          p_unidade: string
          p_vgv: number
        }
        Returns: Json
      }
      consolidar_lead_ganho: { Args: { p_negocio_id: string }; Returns: Json }
      contar_leads_desatualizados: {
        Args: { p_corretor_id: string }
        Returns: number
      }
      contar_leads_vermelhos: {
        Args: { p_corretor_id: string }
        Returns: number
      }
      contato_bloqueado: { Args: { p_telefone: string }; Returns: boolean }
      corretor_pode_entrar_roleta: {
        Args: { p_corretor_id: string; p_janela?: string }
        Returns: boolean
      }
      corretor_pode_entrar_roleta_noturna: {
        Args: { p_corretor_id: string }
        Returns: boolean
      }
      count_imoveis: {
        Args: { p_bairro?: string; p_cidade?: string; p_tipo?: string }
        Returns: number
      }
      credenciar_na_roleta: {
        Args: {
          p_auth_user_id: string
          p_corretor_id: string
          p_janela: string
          p_segmento_1_id: string
          p_segmento_2_id?: string
        }
        Returns: Json
      }
      credenciar_por_alocacao: { Args: { p_janela: string }; Returns: Json }
      criar_campanha_da_base: {
        Args: {
          p_expira_em: string
          p_filtro: Json
          p_liberar?: boolean
          p_limite?: number
          p_nome: string
        }
        Returns: Json
      }
      criar_campanha_da_base_v2: {
        Args: { p_config: Json; p_filtro: Json; p_nome: string }
        Returns: Json
      }
      criar_empreendimento_venda: {
        Args: { p_construtora: string; p_nome: string; p_tipo: string }
        Returns: string
      }
      criar_notificacao: {
        Args: {
          p_agrupamento_key?: string
          p_categoria: string
          p_dados?: Json
          p_mensagem: string
          p_tipo: string
          p_titulo: string
          p_user_id: string
        }
        Returns: string
      }
      criar_pulse_event: {
        Args: {
          p_corretor_id: string
          p_descricao?: string
          p_metadata?: Json
          p_prioridade?: string
          p_tipo: string
          p_titulo: string
        }
        Returns: string
      }
      crm_saude_corretor: { Args: { p_auth_user_id: string }; Returns: Json }
      decidir_lead_estagnado: {
        Args: {
          p_acao: string
          p_corretor_destino?: string
          p_lead_id: string
          p_motivo?: string
        }
        Returns: Json
      }
      decidir_lead_herdado_manter: {
        Args: { p_lead_id: string }
        Returns: boolean
      }
      detectar_leads_parados: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      distribuir_lead_atomico: {
        Args: {
          p_exclude_auth_user_id?: string
          p_force?: boolean
          p_janela?: string
          p_lead_id: string
        }
        Returns: Json
      }
      distribuir_lead_roleta: {
        Args: { p_pipeline_lead_id: string; p_segmento_id?: string }
        Returns: Json
      }
      edge_health_aggregate: {
        Args: { p_hours?: number; p_min_calls?: number }
        Returns: {
          error_calls: number
          error_rate: number
          fn: string
          total_calls: number
        }[]
      }
      editar_venda: {
        Args: {
          p_data: string
          p_empreendimento: string
          p_id: string
          p_nome: string
          p_observacoes?: string
          p_unidade: string
          p_vgv: number
        }
        Returns: string
      }
      elegivel_roleta_domingo: {
        Args: { p_corretor_id: string; p_domingo: string }
        Returns: {
          elegivel: boolean
          presencas_semana: number
          visitas_semana: number
        }[]
      }
      encerrar_campanhas_expiradas: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      encerrar_nova_negociacao: {
        Args: { p_lead_id: string; p_motivo: string }
        Returns: Json
      }
      encerrar_parceria: {
        Args: { p_motivo: string; p_parceria_id: string }
        Returns: undefined
      }
      enqueue_meta_capi_event: {
        Args: {
          p_action_source?: string
          p_custom_data?: Json
          p_event_name: string
          p_event_source_url?: string
          p_event_time?: string
          p_lead_event_source?: string
          p_lead_id: string
        }
        Returns: string
      }
      enqueue_meta_capi_event_lia: {
        Args: {
          p_event_name: string
          p_event_time?: string
          p_ia_lead_id: string
        }
        Returns: string
      }
      enviados_hoje_reengajamento: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      escalonar_notificacoes_leads: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      expirar_aceites_roleta: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      fetch_next_lead: {
        Args: {
          p_corretor_id: string
          p_empreendimentos?: string[]
          p_lista_id: string
          p_lock_minutes?: number
        }
        Returns: Json
      }
      fetch_next_lead_campaign: {
        Args: {
          p_corretor_id: string
          p_lista_ids: string[]
          p_lock_minutes?: number
        }
        Returns: Json
      }
      finalizar_tentativa_v2: {
        Args: {
          p_canal: string
          p_corretor_id: string
          p_empreendimento?: string
          p_feedback: string
          p_idempotency_key?: string
          p_interesse_tipo?: string
          p_lead_id: string
          p_lista_id?: string
          p_resultado: string
          p_visita_marcada?: boolean
        }
        Returns: Json
      }
      finalizar_trabalho_corretor: {
        Args: { p_user_id: string }
        Returns: Json
      }
      financeiro_alertar_parcelas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      financeiro_dados: {
        Args: { p_fim: string; p_inicio: string }
        Returns: Json
      }
      financeiro_exigir_acesso: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      financeiro_gerar_parcelas_intermediacao: {
        Args: { p_negocio_id: string }
        Returns: number
      }
      financeiro_receber_parcela: {
        Args: { p_data: string; p_id: string; p_path: string }
        Returns: string
      }
      financeiro_registrar_repasse: {
        Args: {
          p_beneficiario: string
          p_data: string
          p_path: string
          p_recebimento: string
        }
        Returns: string
      }
      financeiro_salvar_parcela: {
        Args: {
          p_forma: string
          p_id: string
          p_intermediacao: string
          p_observacao?: string
          p_valor: number
          p_vencimento: string
        }
        Returns: string
      }
      financeiro_validar_comprovante: {
        Args: { p_negocio: string; p_path: string }
        Returns: undefined
      }
      flush_page_views: { Args: { payload: Json }; Returns: undefined }
      fn_cadencia_sc_recalcular_por_tarefas: {
        Args: { p_lead_id: string }
        Returns: undefined
      }
      fn_equipe_na_data: {
        Args: { p_corretor: string; p_data: string }
        Returns: {
          corretor_ativo: boolean
          equipe: string
          equipe_atual: string
          gerente_auth_id: string
        }[]
      }
      fn_reconciliar_visita_auto: {
        Args: Record<PropertyKey, never>
        Returns: {
          criadas: number
          subtipo: string
        }[]
      }
      fn_site_registrar_historico: {
        Args: { _lead_id: string }
        Returns: undefined
      }
      fn_site_resumo: {
        Args: { _dados: Json; _emp: string; _obs: string }
        Returns: Record<string, unknown>
      }
      fn_site_texto_entrada: {
        Args: { _lead_id: string }
        Returns: Record<string, unknown>
      }
      fn_url_param: { Args: { _k: string; _url: string }; Returns: string }
      get_academia_time: {
        Args: Record<PropertyKey, never>
        Returns: {
          aulas_feitas: number
          avatar_url: string
          corretor_id: string
          nivel_atual: string
          nome: string
          ultima_atividade: string
          xp: number
        }[]
      }
      get_bairros_disponiveis: {
        Args: { p_cidade?: string; p_cidades?: string[] }
        Returns: {
          bairro: string
          count: number
        }[]
      }
      get_batch_lista_stats: {
        Args: { p_corretor_id?: string; p_lista_ids: string[] }
        Returns: Json
      }
      get_checkpoint_summary: {
        Args: { p_date: string; p_user_ids?: string[] }
        Returns: {
          auth_user_id: string
          corretor_nome: string
          gerente_id: string
          live_aproveitados: number
          live_ligacoes: number
          live_visitas_marcadas: number
          live_visitas_realizadas: number
          meta_aproveitados: number
          meta_ligacoes: number
          meta_visitas_marcar: number
          obs_dia: string
          obs_gerente: string
          presenca: string
          publicado: boolean
          saved_res_aproveitados: number
          saved_res_ligacoes: number
          saved_res_propostas: number
          saved_res_visitas_marcadas: number
          saved_res_visitas_realizadas: number
          team_member_id: string
        }[]
      }
      get_corretor_daily_visitas: {
        Args: { p_user_id?: string }
        Returns: number
      }
      get_corretor_pre_estagnacao: {
        Args: Record<PropertyKey, never>
        Returns: {
          categoria: string
          dias_limite: number
          dias_para_estagnar: number
          dias_sem_acao: number
          empreendimento: string
          etapa: string
          lead_id: string
          nome: string
          prazo_em: string
          stage_id: string
        }[]
      }
      get_corretores_intermediacao: {
        Args: Record<PropertyKey, never>
        Returns: {
          cpf: string
          creci: string
          email: string
          nome: string
          user_id: string
        }[]
      }
      get_dashboard_gerente: {
        Args: { p_gestor_id: string; p_periodo?: string }
        Returns: Json
      }
      get_dashboard_gerente_cockpit: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_dashboard_gerente_v4_dia: {
        Args: { p_gestor_id: string; p_visitas_range?: string }
        Returns: Json
      }
      get_dashboard_gerente_v4_kpis: {
        Args: { p_gestor_id: string; p_periodo?: string }
        Returns: Json
      }
      get_dashboard_sem_contato: {
        Args: Record<PropertyKey, never>
        Returns: {
          atrasado: number
          avatar_url: string
          corretor_id: string
          corretor_nome: string
          no_prazo: number
          risco: number
          total: number
        }[]
      }
      get_distribuicao_performance: {
        Args: { p_periodo?: string }
        Returns: Json
      }
      get_elegibilidade_roleta: {
        Args: { p_corretor_id: string }
        Returns: Json
      }
      get_gerente_alertas: { Args: Record<PropertyKey, never>; Returns: Json }
      get_gerente_fila_pos_visita: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_gerentes_recrutamento: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          nome: string
          user_id: string
        }[]
      }
      get_individual_oa_ranking: {
        Args: { p_end?: string; p_period?: string; p_start?: string }
        Returns: Json
      }
      get_kpis_por_periodo: {
        Args: { p_end: string; p_start: string; p_user_id?: string }
        Returns: {
          auth_user_id: string
          dias_presente: number
          perdidos: number
          perdidos_unicos: number
          pontos_gestao: number
          propostas: number
          taxa_aproveitamento: number
          total_aproveitados: number
          total_ligacoes: number
          vendas: number
          vgv_assinado: number
          vgv_gerado: number
          visitas_marcadas: number
          visitas_no_show: number
          visitas_realizadas: number
        }[]
      }
      get_lead_estagnacao_status: { Args: { p_lead_id: string }; Returns: Json }
      get_leads_atrasados: {
        Args: { p_corretor_id: string }
        Returns: {
          horas_atrasado: number
          lead_id: string
          lead_nome: string
          lead_score: number
          lead_telefone: string
          lead_temperatura: string
          stage_nome: string
          tarefa_descricao: string
          tarefa_id: string
          tarefa_vencimento: string
        }[]
      }
      get_lia_cron_secret: { Args: Record<PropertyKey, never>; Returns: string }
      get_map_pins: {
        Args: {
          lat_max?: number
          lat_min?: number
          lng_max?: number
          lng_min?: number
          p_area_max?: number
          p_area_min?: number
          p_bairro?: string
          p_bairros?: string[]
          p_banheiros?: number
          p_cidade?: string
          p_cidades?: string[]
          p_limite?: number
          p_preco_max?: number
          p_preco_min?: number
          p_quartos?: number
          p_tipo?: string
          p_vagas?: number
        }
        Returns: {
          area_total: number
          bairro: string
          codigo: string
          foto_principal: string
          id: string
          latitude: number
          longitude: number
          preco: number
          quartos: number
          tipo: string
        }[]
      }
      get_meta_ads_status: { Args: Record<PropertyKey, never>; Returns: Json }
      get_meta_ads_token_internal: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_my_calendar_integration: {
        Args: Record<PropertyKey, never>
        Returns: {
          account_email: string
          connected_at: string
          status: string
        }[]
      }
      get_my_profile_full: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_preview_url: string
          avatar_url: string
          cargo: string
          cpf: string
          creci: string
          email: string
          id: string
          nome: string
          telefone: string
          user_id: string
        }[]
      }
      get_network_telemetry_summary: {
        Args: { p_horas: number }
        Returns: Json
      }
      get_oportunidades_do_dia: {
        Args: { p_corretor_id: string }
        Returns: {
          acao_sugerida: string
          created_at: string
          descricao: string
          lead_etapa: string
          lead_id: string
          lead_nome: string
          lead_score: number
          lead_telefone: string
          lead_temperatura: string
          prioridade: number
          tipo: string
        }[]
      }
      get_page_views_stats: {
        Args: { p_role?: string; p_since: string }
        Returns: Json
      }
      get_page_views_table: {
        Args: { p_role?: string; p_since: string }
        Returns: {
          last_viewed: string
          median_duration_ms: number
          route_pattern: string
          unique_users: number
          visits: number
        }[]
      }
      get_perf_empreendimento: {
        Args: {
          p_end: string
          p_gerente_id?: string
          p_start: string
          p_user_id?: string
        }
        Returns: Json
      }
      get_pipeline_equipes_overview: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      get_pipeline_estagnacao: {
        Args: Record<PropertyKey, never>
        Returns: {
          bolsao_em: string
          categoria: string
          corretor_id: string
          corretor_nome: string
          dias_limite: number
          dias_sem_acao: number
          empreendimento: string
          estagnado_prazo_em: string
          etapa: string
          lead_id: string
          motivo: string
          nome: string
          stage_id: string
          ultima_acao_humana: string
        }[]
      }
      get_presenca_agregada: {
        Args: {
          _corretor_id?: string
          _data_fim: string
          _data_inicio: string
          _gestor_id?: string
        }
        Returns: {
          auth_user_id: string
          avatar_url: string
          corretor_id: string
          dias_ativos: number
          diurnas: number
          domingos: number
          faltas: number
          gerente_nome: string
          manha: number
          nome: string
          noturnas: number
          saidas: number
          tarde: number
          total_presencas: number
        }[]
      }
      get_presenca_hoje: {
        Args: { _data?: string }
        Returns: {
          auth_user_id: string
          avatar_url: string
          chegou_em: string
          corretor_id: string
          cred_status: string
          credenciado: boolean
          gerente_id: string
          gerente_nome: string
          nome: string
          origem: string
          saiu_em: string
          status: string
          turno: string
        }[]
      }
      get_produtividade_gerente_dia: {
        Args: { p_data?: string }
        Returns: Json
      }
      get_profile_id_for_auth: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      get_ranking_central: {
        Args: { p_end: string; p_gestor_id: string; p_start: string }
        Returns: Json
      }
      get_ranking_gestao_leads: {
        Args: { p_end?: string; p_periodo?: string; p_start?: string }
        Returns: {
          contatos: number
          corretor_id: string
          corretor_nome: string
          pontos_total: number
          qualificados: number
          visitas_marcadas: number
          visitas_realizadas: number
        }[]
      }
      get_ranking_pipeline_leads: {
        Args: { p_periodo?: string }
        Returns: {
          contatos: number
          corretor_id: string
          corretor_nome: string
          novos: number
          pontos_total: number
          possiveis_visitas: number
          qualificados: number
          visitas_marcadas: number
          visitas_realizadas: number
        }[]
      }
      get_reengajamento_fila_bases: {
        Args: Record<PropertyKey, never>
        Returns: {
          motivo_predominante: string
          telefones: number
          template_name: string
          total: number
          ultima: string
        }[]
      }
      get_relatorio_cohort: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_equipes: {
        Args: { p_end: string; p_gestor_id: string; p_start: string }
        Returns: Json
      }
      get_relatorio_funil: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_metas: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_negocios: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_oferta_ativa: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_origem_performance: {
        Args: { p_corretor_ids?: string[]; p_end: string; p_start: string }
        Returns: {
          anuncio: string
          campanha: string
          conjunto_anuncio: string
          corretor_id: string
          corretor_nome: string
          created_at: string
          empreendimento: string
          lead_id: string
          motivo_descarte: string
          nome: string
          origem: string
          origem_primeiro_contato: string
          plataforma: string
          primeiro_contato_em: string
          primeiro_contato_em_v1: string
          stage_nome: string
          stage_ordem: number
          tem_venda: boolean
          tem_visita_realizada: boolean
          tempo_ate_primeiro_contato_min: number
          teve_contato_v3: boolean
          tipo_descarte: string
          vgv: number
        }[]
      }
      get_relatorio_pipeline_leads: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_sla: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_vendas: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_relatorio_visitas: {
        Args: {
          p_end: string
          p_gestor_id: string
          p_prev_end?: string
          p_prev_start?: string
          p_start: string
        }
        Returns: Json
      }
      get_team_contacts: {
        Args: { _user_ids: string[] }
        Returns: {
          avatar_gamificado_url: string
          avatar_url: string
          cargo: string
          email: string
          nome: string
          status_online: string
          telefone: string
          user_id: string
        }[]
      }
      get_team_oa_ranking: { Args: { p_period?: string }; Returns: Json }
      get_team_visitas: {
        Args: { p_date_from?: string; p_date_to?: string }
        Returns: {
          corretor_id: string
          corretor_nome: string
          data_visita: string
          empreendimento: string
          hora_visita: string
          id: string
          local_visita: string
          nome_cliente: string
          observacoes: string
          status: string
        }[]
      }
      get_time_agregado: {
        Args: { p_gestor_id: string }
        Returns: {
          alerta_principal: string
          atrasados: number
          avatar_url: string
          conversao_pct: number
          corretor_id: string
          em_dia: number
          negocios: number
          nome: string
          para_hoje: number
          segmento_principal: string
          sem_contato_5d: number
          sem_tarefa: number
          total_leads: number
          total_recebidos: number
          vgv_pipeline: number
        }[]
      }
      get_visitas_kpis: {
        Args: { p_corretores?: string[]; p_end: string; p_start: string }
        Returns: Json
      }
      get_widget_corretor_semana: {
        Args: { _corretor_id?: string; _periodo?: string }
        Returns: Json
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      higienizar_lead: {
        Args: {
          p_acao: string
          p_admin_id?: string
          p_corretor_id?: string
          p_lead_id: string
          p_motivo?: string
        }
        Returns: Json
      }
      homi_base_status: {
        Args: Record<PropertyKey, never>
        Returns: {
          chunks: number
          docs: number
          source_type: string
          ultima_atualizacao: string
        }[]
      }
      homi_bloco: { Args: { d: Json }; Returns: Json }
      homi_briefing_corretor: {
        Args: { p_chave: string; p_momento?: string; p_telefone: string }
        Returns: Json
      }
      homi_buscar_imovel: {
        Args: {
          p_bairro?: string
          p_chave: string
          p_cidade?: string
          p_dorm_min?: number
          p_limite?: number
          p_preco_max?: number
          p_pronto?: boolean
          p_vagas_min?: number
        }
        Returns: Json
      }
      homi_buscar_lead: {
        Args: { p_chave: string; p_telefone: string; p_termo: string }
        Returns: Json
      }
      homi_campos: { Args: { campos: string[]; j: Json }; Returns: Json }
      homi_consulta: { Args: { p_chave: string; p_sql: string }; Returns: Json }
      homi_consulta_chave_ok: { Args: { p_chave: string }; Returns: boolean }
      homi_consulta_registrar: {
        Args: { p_consulta: string }
        Returns: undefined
      }
      homi_criar_lembrete: {
        Args: {
          p_chave: string
          p_data: string
          p_descricao?: string
          p_hora: string
          p_lead_id: string
          p_telefone: string
          p_titulo: string
        }
        Returns: Json
      }
      homi_dossie_lead: { Args: { p_lead: string }; Returns: Json }
      homi_f_equipe: {
        Args: Record<PropertyKey, never>
        Returns: {
          corretor_ativo: boolean
          corretor_auth_id: string
          equipe: string
          gerente_auth_id: string
        }[]
      }
      homi_f_leads_etapa: {
        Args: Record<PropertyKey, never>
        Returns: {
          auth_user_id: string
          data: string
          pipeline_lead_id: string
          pontos: number
          stage_nome: string
          stage_ordem: number
        }[]
      }
      homi_f_vendas: {
        Args: Record<PropertyKey, never>
        Returns: {
          conta_como_venda: boolean
          corretor_ativo: boolean
          corretor_nome: string
          data_assinatura: string
          em_parceria: boolean
          empreendimento: string
          equipe: string
          mes_ref: string
          negocio_id: string
          valor_negocio: number
          vgv_rateado: number
        }[]
      }
      homi_fato: {
        Args: { a: string; c: string; d: string; f: string; r: string }
        Returns: Json
      }
      homi_historia_lead: {
        Args: { p_chave: string; p_lead_id: string; p_telefone: string }
        Returns: Json
      }
      homi_id_corretor: { Args: { p_telefone: string }; Returns: string }
      homi_lacunas: { Args: { j: Json }; Returns: Json }
      homi_memoria_confirmar: {
        Args: {
          p_chave: string
          p_confirmado?: boolean
          p_lead: string
          p_valor: string
        }
        Returns: string
      }
      homi_meus_leads: {
        Args: {
          p_chave: string
          p_filtro?: string
          p_limite?: number
          p_telefone: string
        }
        Returns: Json
      }
      homi_normaliza_tel: { Args: { p_tel: string }; Returns: string }
      homi_quem_e: {
        Args: { p_chave: string; p_telefone: string }
        Returns: Json
      }
      homi_registrar_atividade: {
        Args: {
          p_chave: string
          p_descricao?: string
          p_lead_id: string
          p_resultado?: string
          p_telefone: string
          p_tipo: string
          p_titulo: string
        }
        Returns: Json
      }
      ids_gerentes: { Args: Record<PropertyKey, never>; Returns: string[] }
      increment_comunicacao_usage: {
        Args: { p_template_id: string }
        Returns: undefined
      }
      increment_marketplace_usage: {
        Args: { p_item_id: string }
        Returns: undefined
      }
      increment_referral_count: {
        Args: { p_referral_id: string }
        Returns: undefined
      }
      increment_roleta_fila: {
        Args: {
          p_corretor_profile_id: string
          p_data: string
          p_segmento_id: string
        }
        Returns: undefined
      }
      intermediacao_documento_acessivel: {
        Args: { p_name: string }
        Returns: boolean
      }
      intermediacao_documento_pode_excluir: {
        Args: { p_name: string }
        Returns: boolean
      }
      intermediacao_gerentes: {
        Args: Record<PropertyKey, never>
        Returns: {
          nome: string
          user_id: string
        }[]
      }
      intermediacao_salvar: {
        Args: { p_beneficiarios: Json; p_parcelas: Json; p_registro: Json }
        Returns: string
      }
      intermediacao_validar_alocacoes: {
        Args: { p_beneficiarios: Json; p_registro: Json }
        Returns: undefined
      }
      is_corretor_in_my_team: {
        Args: { p_corretor_id: string }
        Returns: boolean
      }
      is_gerente_or_above: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_lead_in_my_team: { Args: { p_corretor_id: string }; Returns: boolean }
      is_my_partner_lead: {
        Args: { p_pipeline_lead_id: string }
        Returns: boolean
      }
      is_my_partner_negocio: {
        Args: { p_pipeline_lead_id: string }
        Returns: boolean
      }
      lead_em_estado_final: { Args: { p_lead_id: string }; Returns: boolean }
      lead_estagnado_vai_fila_ceo: {
        Args: { p_lead_id: string }
        Returns: boolean
      }
      lead_livre_para_repasse: { Args: { p_lead_id: string }; Returns: boolean }
      lead_saude_acao:
        | {
            Args: {
              p_lead_id: string
              p_ref: string
              p_stage_tipo: string
              p_ultimo_toque: string
            }
            Returns: string
          }
        | {
            Args: {
              p_carencia_ate: string
              p_lead_id: string
              p_ref: string
              p_stage_tipo: string
              p_ultimo_toque: string
            }
            Returns: string
          }
      lead_saude_status:
        | {
            Args: {
              p_ref: string
              p_stage_tipo: string
              p_ultimo_toque: string
            }
            Returns: string
          }
        | {
            Args: {
              p_carencia_ate: string
              p_ref: string
              p_stage_tipo: string
              p_ultimo_toque: string
            }
            Returns: string
          }
      lead_tem_acao_futura: { Args: { p_lead_id: string }; Returns: boolean }
      lead_teve_contato_v3: { Args: { p_lead_id: string }; Returns: boolean }
      leads_com_acao_futura: { Args: { p_ids: string[] }; Returns: string[] }
      ler_dados_site_lead: {
        Args: { p_lead_id: string }
        Returns: {
          dados_site: Json
          observacoes: string
        }[]
      }
      lia_avaliar_cenario: {
        Args: { p_avaliacao: string; p_comentario?: string; p_id: string }
        Returns: undefined
      }
      lia_ler_configuracoes: { Args: Record<PropertyKey, never>; Returns: Json }
      lia_prazo_reaviso: { Args: { p_entrada: string }; Returns: string }
      lia_reavisar_fila_ceo: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      lia_recuperar_para_fila_ceo: {
        Args: {
          p_lead_id: string
          p_nivel: string
          p_resumo: string
          p_telefone: string
        }
        Returns: Json
      }
      lia_reservar_envio: {
        Args: { p_chave: string; p_origem: string; p_telefone: string }
        Returns: Json
      }
      lia_salvar_configuracoes: {
        Args: { p_config: Json; p_versao: string }
        Returns: Json
      }
      lia_salvar_ficha: {
        Args: { p_ficha: string; p_id: string; p_versao: string }
        Returns: Json
      }
      lia_salvar_modo_teste: {
        Args: { p_ligado: boolean; p_numero: string }
        Returns: Json
      }
      list_empreendimentos_nao_resolvidos: {
        Args: { p_dias?: number }
        Returns: {
          leads_count: number
          texto: string
          tipo: string
          ultimo_lead_at: string
        }[]
      }
      list_manageable_users: {
        Args: Record<PropertyKey, never>
        Returns: {
          ativo: boolean
          cpf: string
          creci: string
          email: string
          equipe: string
          gerente_id: string
          gerente_nome: string
          jetimob_user_id: string
          nome: string
          role: string
          status: string
          telefone: string
          user_id: string
        }[]
      }
      list_profiles_admin: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          cargo: string
          cpf: string
          creci: string
          email: string
          equipe: string
          gerente_nome: string
          id: string
          nome: string
          telefone: string
        }[]
      }
      list_profiles_admin_with_jetimob: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          jetimob_user_id: string
          nome: string
          user_id: string
        }[]
      }
      lock_lead_atomic: {
        Args: {
          p_corretor_id: string
          p_lead_id: string
          p_lock_minutes?: number
        }
        Returns: Json
      }
      log_cron_run: {
        Args: {
          p_cron_name: string
          p_error?: string
          p_metadata?: Json
          p_started_at?: string
          p_status?: string
        }
        Returns: string
      }
      marcar_todas_notificacoes_lidas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      mark_meta_capi_failed: {
        Args: { _error: string; _event_ids: string[]; _max_attempts?: number }
        Returns: undefined
      }
      mark_meta_capi_sent: {
        Args: { _event_ids: string[]; _fbtrace_id: string }
        Returns: undefined
      }
      match_homi_chunks: {
        Args: {
          filter_category?: string
          match_count?: number
          query_embedding: string
        }
        Returns: {
          content: string
          document_id: string
          id: string
          metadata: Json
          similarity: number
        }[]
      }
      match_materiais: {
        Args: { match_count?: number; query_embedding: string }
        Returns: {
          chunk_id: string
          content: string
          material_id: string
          similarity: number
        }[]
      }
      mcp_buscar_lead: {
        Args: { p_lead_id?: string; p_termo?: string }
        Returns: Json
      }
      mcp_contexto: {
        Args: Record<PropertyKey, never>
        Returns: {
          auth_id: string
          cargo: string
          corretores: string[]
          nome: string
          papeis: string[]
          papel: string
          profile_id: string
        }[]
      }
      mcp_meu_dia: { Args: { p_corretor_id?: string }; Returns: Json }
      mcp_quem_sou_eu: { Args: Record<PropertyKey, never>; Returns: Json }
      midia_funil: {
        Args: {
          p_canal?: string
          p_janela_dias?: number
          p_nivel?: string
          p_since: string
          p_until: string
        }
        Returns: {
          ad_id: string
          adset_id: string
          campaign_id: string
          chave: string
          contatados: number
          cpl: number
          custo_por_venda: number
          custo_por_visita: number
          descartados: number
          impressions: number
          leads: number
          negocios: number
          no_shows: number
          nome: string
          qualificados: number
          sem_contato: number
          spend: number
          taxa_visita: number
          vendas: number
          vgv: number
          visitas_marcadas: number
          visitas_realizadas: number
        }[]
      }
      midia_refresh_jornada: { Args: { p_dias?: number }; Returns: number }
      monitor_primeiro_contato_v1_coverage: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      natal_central_desagendar: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      natal_mural_vendas: {
        Args: Record<PropertyKey, never>
        Returns: {
          assinado_em: string
          corretores: Json
          data_assinatura: string
          empreendimento: string
          equipe: string
          negocio_id: string
        }[]
      }
      norm_empreendimento: { Args: { s: string }; Returns: string }
      normalizar_bairro: { Args: { _txt: string }; Returns: string }
      normalize_alias: { Args: { input: string }; Returns: string }
      normalize_telefone: { Args: { raw: string }; Returns: string }
      oa_anotar_pipeline: {
        Args: { p_lead_id: string; p_nota: string; p_titulo: string }
        Returns: Json
      }
      oa_ao_vivo_is_gestor_of: {
        Args: { _profile_id: string }
        Returns: boolean
      }
      oa_ao_vivo_my_profile_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      oa_aproveitar: {
        Args: { p_lead_id: string; p_origem: string; p_via?: string }
        Returns: Json
      }
      oa_historico_aproveitar: { Args: { p_lead_id: string }; Returns: Json }
      oa_historico_bolsao: {
        Args: Record<PropertyKey, never>
        Returns: {
          empreendimento: string
          lead_id: string
          no_meu_pipeline: boolean
          nome: string
          porta: string
          quando: string
          resultado: string
          telefone: string
        }[]
      }
      oa_liberar_lead: { Args: { p_lead_id: string }; Returns: Json }
      oa_lista_empreendimentos: {
        Args: { p_lista_id: string }
        Returns: {
          disponiveis: number
          empreendimento: string
        }[]
      }
      oa_ranking_ligacoes: {
        Args: { p_periodo?: string }
        Returns: {
          aproveitados: number
          avatar_url: string
          ligacoes: number
          nome: string
          posicao: number
          user_id: string
          visitas: number
        }[]
      }
      oa_telefone_com_dono_pipeline: {
        Args: { p_tel: string; p_tel2?: string }
        Returns: boolean
      }
      oferta_ativa_esta_em_cooldown: {
        Args: { p_corretor_id: string; p_pipeline_lead_id: string }
        Returns: boolean
      }
      oferta_ativa_lock_next_lead: {
        Args: {
          p_corretor_id: string
          p_empreendimento_ids?: string[]
          p_lock?: boolean
          p_segmento_ids?: string[]
          p_sessao_id: string
        }
        Returns: {
          balde: string
          bucket_order: number
          empreendimento_id: string
          empreendimento_nome: string
          empreendimento_segmento_id: string
          id: string
          lead_campanha: string
          lead_created_at: string
          lead_dias_desde_descarte: number
          lead_email: string
          lead_empreendimento_raw: string
          lead_motivo_descarte: string
          lead_nome: string
          lead_origem: string
          lead_reengajamento_status: string
          lead_score: number
          lead_stage_changed_at: string
          lead_telefone: string
          lead_telefone_normalizado: string
          lead_temperatura: string
          locked_until: string
          motivo_descarte_raw: string
          pipeline_lead_id: string
          reengajamento_status_raw: string
          segmento_cor: string
          segmento_id: string
          segmento_nome: string
        }[]
      }
      perf_atividade_humana: { Args: { p_tipo: string }; Returns: boolean }
      presenca_role_scope: { Args: { _user_id: string }; Returns: string }
      preview_campanha_da_base: { Args: { p_filtro: Json }; Returns: number }
      preview_campanha_da_base_v2: { Args: { p_filtro: Json }; Returns: Json }
      preview_reengajamento_base: { Args: { p_filtro: Json }; Returns: Json }
      processar_cadencia_sem_contato: {
        Args: Record<PropertyKey, never>
        Returns: {
          acao: string
          corretor_id: string
          empreendimento: string
          lead_id: string
          lead_nome: string
          proxima_em: string
          telefone: string
          texto_app: string
          texto_whatsapp: string
          tipo: string
        }[]
      }
      processar_estagnacao_pipeline: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      prune_old_notifications: {
        Args: { batch_size?: number }
        Returns: number
      }
      raiox_movimentos_etapa: {
        Args: {
          p_ate: string
          p_corretor: string
          p_de: string
          p_stages: string[]
        }
        Returns: {
          created_at: string
          pipeline_lead_id: string
          stage_novo_id: string
        }[]
      }
      rate_marketplace_item: {
        Args: { p_comentario?: string; p_item_id: string; p_nota: number }
        Returns: undefined
      }
      reativar_base_lead_para_fila_ceo: {
        Args: { p_base_lead_id: string; p_template_name?: string }
        Returns: Json
      }
      reativar_lead_nutricao_campanha: {
        Args: {
          p_campanha_label?: string
          p_empreendimento: string
          p_lead_id: string
        }
        Returns: Json
      }
      reativar_lead_nutricao_manual: {
        Args: { p_lead_id: string }
        Returns: Json
      }
      reativar_lead_para_fila_ceo: {
        Args: { p_lead_id: string; p_template_name?: string }
        Returns: Json
      }
      reativar_oferta_ativa_para_fila_ceo: {
        Args: { p_oa_lead_id: string; p_template_name?: string }
        Returns: Json
      }
      recalc_oportunidade_score: {
        Args: { p_lead_id: string }
        Returns: number
      }
      recalculate_all_scores: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      reciclar_leads_expirados: {
        Args: Record<PropertyKey, never>
        Returns: {
          corretor_anterior: string
          lead_empreendimento: string
          lead_id: string
          lead_nome: string
          lead_telefone: string
          segmento_id: string
        }[]
      }
      recomputar_placar_sessao: {
        Args: { p_sessao_id: string }
        Returns: undefined
      }
      reconciliar_visitas_vencidas: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      redistribuir_leads_pendentes: {
        Args: { p_segmento_id?: string }
        Returns: Json
      }
      reengajamento_deliverability_listas: {
        Args: Record<PropertyKey, never>
        Returns: {
          bloqueados: number
          em_cooldown: number
          empreendimento: string
          limpos: number
          lista_id: string
          nome: string
          pipeline_ativos: number
          total: number
        }[]
      }
      reengajamento_pick_next_run: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      reengajamento_reset_rastreio: {
        Args: {
          p_empreendimento: string
          p_lead_id: string
          p_template: string
        }
        Returns: undefined
      }
      reengajamento_resumo_hoje: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      reengajamento_run_bump_enviados: {
        Args: { p_run_id: string }
        Returns: number
      }
      reengajamento_worker_sweep_stale: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      registrar_distrato: {
        Args: { p_data: string; p_motivo: string; p_negocio: string }
        Returns: string
      }
      registrar_faltas_sabado: { Args: { p_data?: string }; Returns: number }
      registrar_jornada_negocio: {
        Args: {
          p_dados: Json
          p_etapa_id: string
          p_lead_id: string
          p_mover?: boolean
        }
        Returns: Json
      }
      registrar_material_recente: {
        Args: { _acao?: string; _material_id: string }
        Returns: undefined
      }
      registrar_resposta_recuperacao: {
        Args: {
          p_canal?: string
          p_evento?: string
          p_mensagem: string
          p_novo_contato?: boolean
          p_payload?: string
          p_telefone: string
        }
        Returns: Json
      }
      registrar_resultado_visita: {
        Args: { p_dados: Json; p_visita_id: string }
        Returns: Json
      }
      rejeitar_lead: {
        Args: { p_corretor_id: string; p_lead_id: string; p_motivo?: string }
        Returns: Json
      }
      remover_alias_empreendimento: {
        Args: { p_alias_id: string }
        Returns: undefined
      }
      renew_lead_lock: {
        Args: {
          p_corretor_id: string
          p_lead_id: string
          p_lock_minutes?: number
        }
        Returns: Json
      }
      repassar_lead_gestor: {
        Args: { p_corretor_id: string; p_lead_id: string; p_motivo?: string }
        Returns: Json
      }
      reset_roleta_turno: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      resolve_alias_prefixo: {
        Args: { p_texto: string; p_tipos: string[] }
        Returns: string
      }
      resolve_corretor_scope_ids: {
        Args: { p_corretor_id: string }
        Returns: string[]
      }
      resolve_empreendimento_canonico: {
        Args: {
          p_campanha: string
          p_empreendimento: string
          p_form_id: string
          p_form_name: string
        }
        Returns: string
      }
      resolve_managed_brokers: {
        Args: { _gestor: string }
        Returns: {
          user_id: string
        }[]
      }
      resolver_empreendimento_canonico: {
        Args: {
          p_anuncio: string
          p_campanha: string
          p_conjunto: string
          p_empreendimento: string
          p_formulario: string
          p_origem_detalhe: string
        }
        Returns: string
      }
      rh_colaboradores: {
        Args: Record<PropertyKey, never>
        Returns: {
          ativo: boolean
          equipe: string
          grupo: string
          id: string
          nome: string
        }[]
      }
      roleta_apto_janela: {
        Args: { p_auth_user_id: string; p_janela: string }
        Returns: boolean
      }
      roleta_bloqueados_descarte: {
        Args: Record<PropertyKey, never>
        Returns: {
          avatar_url: string
          corretor_id: string
          descartes_mes: number
          ja_desbloqueado: boolean
          limite: number
          nome: string
        }[]
      }
      roleta_corretor_sair: { Args: { p_turno: string }; Returns: undefined }
      roleta_crm_apto: { Args: { p_auth_user_id: string }; Returns: boolean }
      roleta_crm_gate_ativo: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      roleta_crm_minimo_pct: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      roleta_descartes_mes: { Args: { p_corretor_id: string }; Returns: number }
      roleta_expand_turnos: { Args: { p_turnos: string[] }; Returns: string[] }
      roleta_fechar_dia: { Args: { p_data?: string }; Returns: number }
      roleta_fechar_semana: {
        Args: { p_notificar?: boolean; p_semana_inicio?: string }
        Returns: number
      }
      roleta_fmt_visitas: { Args: { p: number }; Returns: string }
      roleta_home_office_ativo: { Args: { p_data?: string }; Returns: boolean }
      roleta_home_office_retomada: {
        Args: { p_data?: string }
        Returns: boolean
      }
      roleta_janela_cred_aberta: {
        Args: { p_janela: string }
        Returns: boolean
      }
      roleta_janela_cred_faixa: {
        Args: { p_janela: string }
        Returns: Record<string, unknown>
      }
      roleta_janela_cred_msg: { Args: { p_janela: string }; Returns: string }
      roleta_marcar_presenca:
        | {
            Args: {
              p_corretor_id: string
              p_data: string
              p_observacao?: string
              p_status: string
              p_turnos: string[]
            }
            Returns: {
              chegou_em: string | null
              corretor_id: string
              created_at: string
              data: string
              id: string
              observacao: string | null
              origem: string
              saiu_em: string | null
              status: string
              turno: string
              updated_at: string
              validado_em: string
              validado_por: string | null
            }[]
            SetofOptions: {
              from: "*"
              to: "roleta_presencas"
              isOneToOne: false
              isSetofReturn: true
            }
          }
        | {
            Args: {
              p_chegou_em?: string
              p_corretor_id: string
              p_data: string
              p_observacao?: string
              p_saiu_em?: string
              p_status: string
              p_turnos: string[]
            }
            Returns: {
              chegou_em: string | null
              corretor_id: string
              created_at: string
              data: string
              id: string
              observacao: string | null
              origem: string
              saiu_em: string | null
              status: string
              turno: string
              updated_at: string
              validado_em: string
              validado_por: string | null
            }[]
            SetofOptions: {
              from: "*"
              to: "roleta_presencas"
              isOneToOne: false
              isSetofReturn: true
            }
          }
      roleta_motivo_bloqueio: {
        Args: { p_auth_user_id: string; p_janela?: string }
        Returns: Json
      }
      roleta_performance_status: {
        Args: { p_auth_user_id?: string }
        Returns: Json
      }
      roleta_tem_visita_hoje: {
        Args: { p_auth_user_id: string }
        Returns: boolean
      }
      roleta_visitas_gate_ativo: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      roleta_visitas_liberadas: { Args: { p_data?: string }; Returns: boolean }
      roleta_visitas_meta: { Args: Record<PropertyKey, never>; Returns: number }
      roleta_visitas_realizadas_periodo: {
        Args: { p_auth_user_id: string; p_fim: string; p_inicio: string }
        Returns: number
      }
      rpc_carteira_saude: {
        Args: { p_gerente_id?: string; p_user_id?: string }
        Returns: Json
      }
      rpc_meta_audience_membros: {
        Args: { _definicao: Json; _limit?: number; _offset?: number }
        Returns: {
          email_sha256: string
          phone_sha256: string
        }[]
      }
      rpc_metricas: {
        Args: {
          p_end: string
          p_gerente_id?: string
          p_incluir_inativos?: boolean
          p_start: string
          p_user_id?: string
        }
        Returns: {
          corretor_ativo: boolean
          corretor_auth_id: string
          corretor_nome: string
          equipe: string
          equipe_atual: string
          gerente_auth_id: string
          leads_recebidos: number
          vendas: number
          vgv_assinado: number
          visitas_a_realizar: number
          visitas_agendadas: number
          visitas_marcadas: number
          visitas_no_show: number
          visitas_realizadas: number
        }[]
      }
      rpc_metricas_detalhe: {
        Args: {
          p_end: string
          p_gerente_id?: string
          p_limit?: number
          p_start: string
          p_tipo: string
          p_user_id?: string
        }
        Returns: {
          corretor_nome: string
          data_ref: string
          equipe: string
          id: string
          status: string
          subtitulo: string
          titulo: string
          valor: number
        }[]
      }
      rpc_metricas_origem: {
        Args: { p_end: string; p_gerente_id?: string; p_start: string }
        Returns: {
          campanha: string
          leads: number
          origem: string
          vendas: number
          vgv_assinado: number
          visitas_marcadas: number
          visitas_realizadas: number
        }[]
      }
      rpc_perf_dashboard: {
        Args: { p_fim?: string; p_inicio?: string }
        Returns: Json
      }
      rpc_perf_funil: {
        Args: {
          p_end: string
          p_gerente_id?: string
          p_start: string
          p_user_id?: string
        }
        Returns: {
          avatar_url: string
          corretor_ativo: boolean
          corretor_auth_id: string
          corretor_nome: string
          descartes: number
          dias_uteis: number
          dias_uteis_decorridos: number
          equipe: string
          equipe_atual: string
          gerente_auth_id: string
          leads_recebidos: number
          negocios_abertos: number
          pipeline_ativo: number
          presenca_dias: number
          presenca_faltas: number
          presenca_saidas: number
          vendas: number
          vgv_assinado: number
          vgv_gerado: number
          visitas_agendadas: number
          visitas_no_show: number
          visitas_realizadas: number
          visitas_total: number
        }[]
      }
      rpc_performance_roleta: {
        Args: Record<PropertyKey, never>
        Returns: {
          crm: Json
          equipe: string
          gerente_id: string
          motivo: Json
          nome: string
          proxima_visita_marcada: string
          user_id: string
          visitas_dia: Json
          visitas_marcadas_semana: number
          visitas_semana_atual: number
          visitas_semana_passada: number
        }[]
      }
      rpc_placar_do_dia: { Args: Record<PropertyKey, never>; Returns: Json }
      rpc_placar_mutirao: { Args: { p_sessao_id?: string }; Returns: Json }
      rpc_placar_natal: { Args: Record<PropertyKey, never>; Returns: Json }
      rpc_placar_summer: { Args: Record<PropertyKey, never>; Returns: Json }
      rpc_termometro_visitas: {
        Args: {
          p_corretor?: string
          p_fim: string
          p_gerente?: string
          p_inicio: string
          p_produto?: string
        }
        Returns: Json
      }
      selecionar_reengajamento_base: {
        Args: { p_filtro: Json; p_limit?: number }
        Returns: {
          email: string
          empreendimento_texto: string
          id: string
          nome: string
          telefone: string
          ultima_conversao_em: string
          ultimo_formulario: string
        }[]
      }
      set_corretor_alocacao: {
        Args: {
          p_empreendimentos: string[]
          p_observacao?: string
          p_user_id: string
        }
        Returns: {
          atualizado_em: string
          atualizado_por: string | null
          created_at: string
          empreendimentos: string[]
          observacao: string | null
          user_id: string
        }
        SetofOptions: {
          from: "*"
          to: "corretor_alocacao"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      set_empreendimento_ativo: {
        Args: { p_ativo: boolean; p_empreendimento_id: string }
        Returns: undefined
      }
      set_empreendimento_segmento: {
        Args: { p_empreendimento_id: string; p_segmento_id: string }
        Returns: undefined
      }
      set_meta_ads_token: { Args: { p_token: string }; Returns: Json }
      show_limit: { Args: Record<PropertyKey, never>; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      site_evento_max: { Args: { p: Json }; Returns: string }
      site_mesclar_dados: {
        Args: { p_anterior: Json; p_recebido: Json }
        Returns: Json
      }
      site_nome_meta: { Args: { p_id: string }; Returns: string }
      site_nomes_anuncio: {
        Args: { p_ids: string[] }
        Returns: {
          id: string
          nome: string
        }[]
      }
      site_pedido_descricao: { Args: { p: Json }; Returns: string }
      site_pedido_texto: { Args: { p: Json }; Returns: string }
      skip_oa_lead: {
        Args: {
          p_corretor_id: string
          p_lead_id: string
          p_lista_id: string
          p_session_id?: string
          p_skip_minutes?: number
        }
        Returns: Json
      }
      summer_mural_vendas: {
        Args: Record<PropertyKey, never>
        Returns: {
          assinado_em: string
          corretores: Json
          data_assinatura: string
          empreendimento: string
          equipe: string
          gerente_id: string
          negocio_id: string
        }[]
      }
      summer_pode_gerir: { Args: Record<PropertyKey, never>; Returns: boolean }
      summer_quiz_abrir: { Args: { p_semana: number }; Returns: Json }
      summer_quiz_encerrar: { Args: { p_semana: number }; Returns: undefined }
      summer_quiz_enviar: {
        Args: { p_respostas: Json; p_semana: number }
        Returns: Json
      }
      summer_quiz_estado: { Args: Record<PropertyKey, never>; Returns: Json }
      summer_quiz_liberar: {
        Args: { p_premio?: string; p_semana: number }
        Returns: undefined
      }
      summer_quiz_premio: {
        Args: { p_premio: string; p_semana: number }
        Returns: undefined
      }
      summer_quiz_ranking: {
        Args: { p_semana: number }
        Returns: {
          acertos: number
          eu: boolean
          foto: string
          nome: string
          posicao: number
          tempo_ms: number
          total: number
        }[]
      }
      sync_base_leads_do_pipeline: {
        Args: { p_desde?: string }
        Returns: number
      }
      unaccent: { Args: { "": string }; Returns: string }
      unaccent_immutable: { Args: { _txt: string }; Returns: string }
      upsert_roleta_fila: {
        Args: {
          p_corretor_id: string
          p_credenciamento_id?: string
          p_data?: string
          p_janela: string
          p_segmento_id: string
        }
        Returns: undefined
      }
      validar_venda_completa: {
        Args: {
          p_venda: Omit<
            Database["public"]["Tables"]["negocios"]["Row"],
            Database["public"]["Tables"]["negocios"]["ComputedFields"]
          >
        }
        Returns: undefined
      }
      vault_secret_upsert: {
        Args: { p_name: string; p_secret: string }
        Returns: string
      }
      venda_ato_excecao_autorizada: {
        Args: {
          p_venda: Omit<
            Database["public"]["Tables"]["negocios"]["Row"],
            Database["public"]["Tables"]["negocios"]["ComputedFields"]
          >
        }
        Returns: boolean
      }
      venda_intermediacoes: {
        Args: { p_lead_id: string }
        Returns: {
          comprador_nome: string
          empreendimento: string
          filename: string
          id: string
          unidade: string
          vgv: number
        }[]
      }
      vendas_docs_pode: { Args: { p_name: string }; Returns: boolean }
      vendas_docs_rascunho_pode: { Args: { p_name: string }; Returns: boolean }
      vincular_alias_com_backfill: {
        Args: { p_empreendimento_id: string; p_texto: string; p_tipo: string }
        Returns: Json
      }
      vincular_alias_empreendimento: {
        Args: { p_alias: string; p_empreendimento_id: string; p_tipo: string }
        Returns: string
      }
    }
    Enums: {
      app_role:
        | "admin"
        | "gestor"
        | "corretor"
        | "backoffice"
        | "rh"
        | "diretor"
      ia_etapa:
        | "entrada"
        | "bloqueado"
        | "atendendo"
        | "sem_resposta"
        | "qualificado"
        | "perfil_busca"
        | "nutricao"
        | "desqualificado"
        | "migrado"
      lead_priority: "alta" | "media" | "baixa" | "frio" | "perdido"
      message_channel: "whatsapp" | "sms" | "email"
      message_status: "pendente" | "enviado" | "entregue" | "falhou"
      pipeline_stage_type:
        | "novo_lead"
        | "sem_contato"
        | "atendimento_inicial"
        | "qualificacao_busca"
        | "visita"
        | "proposta"
        | "venda"
        | "descarte"
        | "contato_inicial"
        | "atendimento"
        | "possibilidade_visita"
        | "visita_marcada"
        | "visita_realizada"
        | "negociacao"
        | "assinatura"
        | "qualificacao"
        | "contrato_gerado"
        | "caiu"
        | "boas_vindas"
        | "envio_oportunidades"
        | "atualizacao_bem_estar"
        | "indicacoes"
      task_status: "pendente" | "em_andamento" | "concluida" | "cancelada"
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
      app_role: ["admin", "gestor", "corretor", "backoffice", "rh", "diretor"],
      ia_etapa: [
        "entrada",
        "bloqueado",
        "atendendo",
        "sem_resposta",
        "qualificado",
        "perfil_busca",
        "nutricao",
        "desqualificado",
        "migrado",
      ],
      lead_priority: ["alta", "media", "baixa", "frio", "perdido"],
      message_channel: ["whatsapp", "sms", "email"],
      message_status: ["pendente", "enviado", "entregue", "falhou"],
      pipeline_stage_type: [
        "novo_lead",
        "sem_contato",
        "atendimento_inicial",
        "qualificacao_busca",
        "visita",
        "proposta",
        "venda",
        "descarte",
        "contato_inicial",
        "atendimento",
        "possibilidade_visita",
        "visita_marcada",
        "visita_realizada",
        "negociacao",
        "assinatura",
        "qualificacao",
        "contrato_gerado",
        "caiu",
        "boas_vindas",
        "envio_oportunidades",
        "atualizacao_bem_estar",
        "indicacoes",
      ],
      task_status: ["pendente", "em_andamento", "concluida", "cancelada"],
    },
  },
} as const
