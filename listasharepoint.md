# Colunas da lista `solicitacaoVenda`

**Site:** APP - Venda de Ativos  
**Lista:** solicitacaoVenda  
**Descrição:** Lista principal de solicitações de venda de ativos, resíduos e inservíveis.  
**Itens:** 2  
**Anexos habilitados:** Sim  
**Versionamento:** Sim

| # | Título | Nome interno | Tipo | Obrigatória | Somente leitura | Padrão | Opções / observações |
|---:|---|---|---|---|---|---|---|
| 1 | Título | Title | Text | Não | Não |  | Máx. 255 |
| 2 | Pressione Delete para excluir o ícone. | _ColorTag | Text | Não | Sim |  | Máx. 255 |
| 3 | ID de Ativo de Conformidade | ComplianceAssetId | Text | Não | Sim |  | Máx. 255 |
| 4 | tipo | Tipo | Choice | Não | Não |  | Resíduo, Inservível |
| 5 | status | Status | Choice | Não | Não | Rascunho | Rascunho, Em análise, Aprovado, Reprovado, Em venda, Concluído, Cancelado |
| 6 | data_solicitacao | DataSolicitacao | DateTime | Não | Não |  |  |
| 7 | solicitante | Solicitante | User | Não | Não |  |  |
| 8 | area | Area | Text | Não | Não |  | Máx. 255 |
| 9 | empresa | Empresa | Choice | Não | Não |  | Bracell SP Florestal, Bracell SP Celulose, Bracell Papéis Sudeste (Tissue SP), Bracell SP Projetos/Capex, MSFC Florestal |
| 10 | unidade_planta | UnidadePlanta | Text | Não | Não |  | Máx. 255 |
| 11 | modalidade_venda | ModalidadeVenda | Choice | Não | Não |  | Negociação direta, Venda direta, Leilão Superbid, Leilão Ariba, Sport, A definir |
| 12 | etapa_atual | EtapaAtual | Choice | Não | Não |  | Nova solicitação, Análise inicial, Avaliação técnica, Aprovação gestor, Aprovação Comercial, Aprovação CoA, Coleta de propostas, Negociação, Aprovação final, Criação OV SAP, Logística/Retirada, Emissão NF, Encerramento contábil, Finalizado, Cancelado |
| 13 | responsavel_atual | ResponsavelAtual | User | Não | Não |  |  |
| 14 | prioridade | Prioridade | Choice | Não | Não | Normal | Baixa, Normal, Alta, Crítica |
| 15 | valor_estimado_total | ValorEstimadoTotal | Currency | Não | Não |  |  |
| 16 | valor_final_venda | ValorFinalVenda | Currency | Não | Não |  |  |
| 17 | cliente_comprador | ClienteComprador | Text | Não | Não |  | Máx. 255 |
| 18 | status_aprov_gestor | StatusAprovGestor | Choice | Não | Não |  | Pendente, Aprovado, Reprovado, Não aplicável |
| 19 | aprovador_gestor | AprovadorGestor | User | Não | Não |  |  |
| 20 | data_aprov_gestor | DataAprovGestor | DateTime | Não | Não |  |  |
| 21 | comentario_gestor | ComentarioGestor | Note | Não | Não |  |  |
| 22 | status_logistica | StatusLogistica | Choice | Não | Não |  | Pendente, Agendada, Em retirada, Retirado, Cancelado |
| 23 | status_fiscal_nf | StatusFiscalNF | Choice | Não | Não |  | Pendente, Em análise fiscal, NF solicitada, NF emitida, Cancelado |
| 24 | numero_ov_sap | NumeroOVSAP | Text | Não | Não |  | Máx. 255 |
| 25 | numero_nf | NumeroNF | Text | Não | Não |  | Máx. 255 |
| 26 | parecer_tecnico | ParecerTecnico | Note | Não | Não |  |  |
| 27 | formulario_baixa_coa | FormularioBaixaCoA | URL | Não | Não |  |  |
| 28 | data_conclusao | DataConclusao | DateTime | Não | Não |  |  |
| 29 | observacoes_finais | ObservacoesFinais | Note | Não | Não |  |  |
| 30 | status_aprov_comercial | StatusAprovComercial | Choice | Não | Não |  | Pendente, Aprovado, Reprovado, Não aplicável |
| 31 | data_aprov_comercial | DataAprovComercial | DateTime | Não | Não |  |  |
| 32 | comentario_comercial | ComentarioComercial | Note | Não | Não |  |  |
| 33 | aprovador_comercial | AprovadorComercial | User | Não | Não |  |  |
| 34 | MotivoDestinacao | MotivoDestinacao | Choice | Não | Não |  | Obsolescência, Desmobilização, Sucateamento, Excesso de estoque, Sem utilização, Substituição, Outro |
| 35 | ResponsavelArea | ResponsavelArea | User | Não | Não |  |  |
| 36 | JustificativaUrgencia | JustificativaUrgencia | Note | Não | Não |  |  |
| 37 | ResumoSolicitacao | ResumoSolicitacao | Note | Não | Não |  |  |
| 38 | EmailContato | EmailContato | Text | Não | Não |  | Máx. 255 |
| 39 | TelefoneContato | TelefoneContato | Text | Não | Não |  | Máx. 255 |
| 40 | LocalArmazenagem | LocalArmazenagem | Note | Não | Não |  |  |
| 41 | ID | ID | Counter | Não | Sim |  |  |
| 42 | Tipo de Conteúdo | ContentType | Computed | Não | Não |  |  |
| 43 | Modificado | Modified | DateTime | Não | Sim |  |  |
| 44 | Criado | Created | DateTime | Não | Sim |  |  |
| 45 | Criado por | Author | User | Não | Sim |  |  |
| 46 | Modificado por | Editor | User | Não | Sim |  |  |
| 47 | Versão | _UIVersionString | Text | Não | Sim |  | Máx. 255 |
| 48 | Anexos | Attachments | Attachments | Não | Não |  |  |
| 49 | Editar | Edit | Computed | Não | Sim |  |  |
| 50 | Título | LinkTitleNoMenu | Computed | Não | Sim |  |  |
| 51 | Título | LinkTitle | Computed | Não | Sim |  |  |
| 52 | Tipo | DocIcon | Computed | Não | Sim |  |  |
| 53 | Contagem de Itens Filhos | ItemChildCount | Lookup | Não | Sim |  | Campo lookup: ItemChildCount |
| 54 | Contagem de Elementos Filho da Pasta | FolderChildCount | Lookup | Não | Sim |  | Campo lookup: FolderChildCount |
| 55 | Configuração do rótulo | _ComplianceFlags | Lookup | Não | Sim |  | Campo lookup: ComplianceFlags |
| 56 | Rótulo de retenção | _ComplianceTag | Lookup | Não | Sim |  | Campo lookup: ComplianceTag |
| 57 | Rótulo de retenção Aplicado | _ComplianceTagWrittenTime | Lookup | Não | Sim |  | Campo lookup: ComplianceTagWrittenTime |
| 58 | Rótulo aplicado por | _ComplianceTagUserId | Lookup | Não | Sim |  | Campo lookup: ComplianceTagUserId |
| 59 | O item é um Registro | _IsRecord | Computed | Não | Sim |  |  |
| 60 | Aplicativo Criado por | AppAuthor | Lookup | Não | Sim |  | Campo lookup: Title, lista AppPrincipals |
| 61 | Aplicativo Modificado por | AppEditor | Lookup | Não | Sim |  | Campo lookup: Title, lista AppPrincipals |
