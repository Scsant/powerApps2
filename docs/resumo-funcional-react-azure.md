# Portal Comercial de Venda e Destinacao de Ativos - React + Azure

## Objetivo

Criar uma aplicacao web em React puro para centralizar solicitacoes de venda, baixa, destinacao e desmobilizacao de ativos da Bracell. O sistema deve apoiar o setor EA Innovation/Dev TI com uma experiencia corporativa, responsiva e preparada para rodar em Azure Container.

Esta versao deve abandonar qualquer dependencia de Power Apps/PCF e usar uma arquitetura web comum:

- Frontend React.
- API backend para autenticacao, regras e persistencia.
- Banco SQL no Azure como base principal.
- Armazenamento de documentos em Azure Blob Storage ou SharePoint/Graph em fase futura.
- Login corporativo via Microsoft Entra ID.

## Identidade Visual

Usar identidade Bracell:

- Azul institucional: `#2454A8`.
- Verde de destaque: `#A4CC64`.
- Fundo claro, interfaces limpas e corporativas.
- Sidebar fixa no sistema.
- Header com nome do portal, usuario logado, cargo/area e foto corporativa.
- Landing page separada do sistema, com botao "Acessar sistema".
- A landing deve destacar Bracell, EA Innovation, inteligencia aplicada, ativos, desmobilizacao e governanca.

## Fluxo Geral

1. Usuario acessa a landing page.
2. Clica em "Acessar sistema".
3. Sistema valida login corporativo.
4. Usuario entra no dashboard.
5. Usuario pode consultar solicitacoes, criar nova solicitacao, acompanhar aprovacoes, abrir detalhes e consultar historico.
6. Administradores acessam configuracoes de SLA, perfis, status, etapas, empresas, unidades e regras.

## Paginas Principais

### Landing Page

Pagina inicial separada do sistema operacional.

Funcionalidades:

- Logo Bracell.
- Apresentacao do portal.
- Destaque para EA Innovation.
- Visual com IA, ativos industriais, materiais, residuos, desmobilizacao e governanca.
- Botao principal: "Acessar sistema".

### Inicio

Dashboard executivo.

Funcionalidades:

- Cards de indicadores:
  - Abertas.
  - Aguardando aprovacao.
  - Devolvidas/Reprovadas.
  - Em venda.
  - Proximas do vencimento.
  - SLA vencido.
  - Concluidas.
- Minhas pendencias.
- Solicitacoes recentes.
- Atalhos para abrir detalhes.
- Estado vazio quando nao houver dados.

### Solicitacoes

Tela de consulta operacional.

Funcionalidades:

- Pesquisa por codigo, titulo, area, solicitante e responsavel.
- Filtros por status, tipo, prioridade, minhas solicitacoes e pendentes de acao.
- Tabela com colunas essenciais:
  - Codigo.
  - Titulo.
  - Tipo.
  - Area.
  - Status.
  - Etapa atual.
  - Responsavel atual.
  - Prazo.
- Indicacao visual de atraso.
- Botao para abrir detalhes.
- Ordenacao por data, prazo, status e prioridade.

### Nova Solicitacao

Formulario para registrar venda/destinacao de ativo.

Campos principais:

- Titulo ou identificacao do ativo.
- Tipo: Residuo ou Inservivel.
- Motivo da destinacao.
- Area solicitante.
- Responsavel da area.
- E-mail do responsavel da area.
- Empresa.
- Unidade/planta.
- Prioridade.
- E-mail de contato.
- Telefone de contato.
- Justificativa de urgencia.
- Resumo da solicitacao.
- Local de armazenagem.
- Declaracao de ciencia/documentacao.

Regras:

- Salvar rascunho exige pelo menos titulo.
- Enviar solicitacao exige campos obrigatorios preenchidos.
- Prioridade Alta ou Critica exige justificativa de urgencia.
- Envio cria solicitacao com status inicial e etapa inicial.
- Cancelar limpa o formulario e volta para Inicio.

### Detalhes da Solicitacao

Tela completa de acompanhamento.

Funcionalidades:

- Hero com codigo, titulo, resumo e status.
- Setas para navegar entre solicitacoes anterior/proxima.
- Abas:
  - Visao geral.
  - Documentos.
  - Aprovacoes.
  - Comunicacao.
  - Historico.
- Setas para navegar entre abas.

Visao geral:

- Etapa atual.
- Responsavel atual.
- Dias desde ultima movimentacao.
- Proxima acao.
- Tipo, area, solicitante, prioridade.
- Prazo da etapa.
- SLA.
- Dados comerciais: modalidade, valor estimado, comprador, OV SAP, NF.
- Local e contato.

Documentos:

- Lista de documentos enviados.
- Status do documento: Validado, Pendente, Correcao solicitada.
- Visualizar.
- Substituir.
- Solicitar correcao.

Aprovacoes:

- Linha do tempo de aprovacoes.
- Aprovador, etapa, data de envio, status e comentario.

Comunicacao:

- Mensagens por solicitacao.
- Mensagens automaticas do sistema.
- Campo para enviar nova mensagem.

Historico:

- Registro de todas as movimentacoes.
- Autor, data, acao e detalhes.

### Aprovacoes

Tela para usuarios aprovadores.

Funcionalidades:

- Lista de aprovacoes pendentes atribuidas ao usuario logado.
- Abrir solicitacao.
- Aprovar.
- Recusar.
- Devolver.
- Campo de comentario por aprovacao.

Regras:

- Aprovar pode permitir comentario opcional.
- Recusar exige comentario.
- Devolver exige comentario.
- Toda decisao deve gerar historico.

### Administracao

Tela para usuarios com perfil administrador.

Funcionalidades:

- Configurar empresas.
- Configurar unidades.
- Configurar prioridades.
- Configurar status.
- Configurar etapas.
- Configurar regras de SLA.
- Configurar perfis e permissoes.
- Configurar regras de documentos obrigatorios.
- Configurar responsaveis por etapa.

## Navegacao Esperada

O sistema deve ter:

- Sidebar com as paginas principais.
- Header fixo com usuario.
- Setas entre paginas principais:
  - Inicio.
  - Solicitacoes.
  - Nova solicitacao.
  - Aprovacoes.
  - Administracao, apenas para admin.
- Setas entre solicitacoes na tela de detalhes.
- Setas entre abas na tela de detalhes.
- Responsividade para desktop e telas menores.
- Scroll funcional em todas as telas.

## Modelo de Dados Original

A base de referencia vem da lista SharePoint `solicitacaoVenda`. Para Azure SQL, transformar essa lista em tabelas relacionais.

## Tabela Principal: `SolicitacoesVenda`

Campos sugeridos:

| Campo | Tipo SQL sugerido | Observacao |
|---|---|---|
| `Id` | `int identity primary key` | ID interno |
| `Codigo` | `varchar(30)` | Ex: `VA-2026-0101`; pode ser calculado |
| `Title` | `nvarchar(255)` | Titulo/identificacao |
| `Tipo` | `nvarchar(50)` | Residuo, Inservivel |
| `Status` | `nvarchar(50)` | Rascunho, Em analise, Aprovado, Reprovado, Em venda, Concluido, Cancelado |
| `DataSolicitacao` | `datetime2` | Data de abertura |
| `SolicitanteNome` | `nvarchar(255)` | Nome do solicitante |
| `SolicitanteEmail` | `nvarchar(255)` | E-mail corporativo |
| `Area` | `nvarchar(255)` | Area solicitante |
| `Empresa` | `nvarchar(255)` | Empresa Bracell |
| `UnidadePlanta` | `nvarchar(255)` | Unidade/planta |
| `ModalidadeVenda` | `nvarchar(100)` | Negociacao direta, leilao, venda direta etc. |
| `EtapaAtual` | `nvarchar(100)` | Etapa do fluxo |
| `ResponsavelAtualNome` | `nvarchar(255)` | Responsavel atual |
| `ResponsavelAtualEmail` | `nvarchar(255)` | E-mail do responsavel |
| `Prioridade` | `nvarchar(50)` | Baixa, Normal, Alta, Critica |
| `ValorEstimadoTotal` | `decimal(18,2)` | Valor estimado |
| `ValorFinalVenda` | `decimal(18,2)` | Valor final |
| `ClienteComprador` | `nvarchar(255)` | Comprador |
| `StatusAprovGestor` | `nvarchar(50)` | Pendente, Aprovado, Reprovado, Nao aplicavel |
| `AprovadorGestorNome` | `nvarchar(255)` | Nome do aprovador |
| `AprovadorGestorEmail` | `nvarchar(255)` | E-mail do aprovador |
| `DataAprovGestor` | `datetime2` | Data da aprovacao |
| `ComentarioGestor` | `nvarchar(max)` | Comentario |
| `StatusAprovComercial` | `nvarchar(50)` | Pendente, Aprovado, Reprovado, Nao aplicavel |
| `AprovadorComercialNome` | `nvarchar(255)` | Nome do aprovador comercial |
| `AprovadorComercialEmail` | `nvarchar(255)` | E-mail do aprovador comercial |
| `DataAprovComercial` | `datetime2` | Data da aprovacao comercial |
| `ComentarioComercial` | `nvarchar(max)` | Comentario comercial |
| `StatusLogistica` | `nvarchar(50)` | Pendente, Agendada, Em retirada, Retirado, Cancelado |
| `StatusFiscalNF` | `nvarchar(50)` | Pendente, Em analise fiscal, NF solicitada, NF emitida, Cancelado |
| `NumeroOVSAP` | `nvarchar(100)` | Ordem de venda SAP |
| `NumeroNF` | `nvarchar(100)` | Nota fiscal |
| `ParecerTecnico` | `nvarchar(max)` | Parecer tecnico |
| `FormularioBaixaCoA` | `nvarchar(1000)` | URL/arquivo |
| `DataConclusao` | `datetime2` | Data real de conclusao |
| `ObservacoesFinais` | `nvarchar(max)` | Observacoes |
| `MotivoDestinacao` | `nvarchar(100)` | Obsolescencia, Desmobilizacao, Sucateamento etc. |
| `ResponsavelAreaNome` | `nvarchar(255)` | Responsavel da area |
| `ResponsavelAreaEmail` | `nvarchar(255)` | E-mail do responsavel da area |
| `JustificativaUrgencia` | `nvarchar(max)` | Obrigatoria para alta/critica |
| `ResumoSolicitacao` | `nvarchar(max)` | Descricao do caso |
| `EmailContato` | `nvarchar(255)` | Contato |
| `TelefoneContato` | `nvarchar(50)` | Contato |
| `LocalArmazenagem` | `nvarchar(max)` | Local do material |
| `PrazoPrimeiroContato` | `date` | SLA de primeiro contato |
| `PrazoConclusao` | `date` | SLA de conclusao |
| `UltimaMovimentacao` | `datetime2` | Ultima acao relevante |
| `ProximaAcao` | `nvarchar(500)` | Proximo passo |
| `CreatedAt` | `datetime2` | Criacao |
| `UpdatedAt` | `datetime2` | Atualizacao |
| `CreatedByEmail` | `nvarchar(255)` | Auditoria |
| `UpdatedByEmail` | `nvarchar(255)` | Auditoria |

## Tabelas Auxiliares Recomendadas

### `DocumentosSolicitacao`

Para controlar anexos e documentos.

Campos:

- `Id`
- `SolicitacaoId`
- `NomeArquivo`
- `TipoDocumento`
- `Versao`
- `AutorNome`
- `AutorEmail`
- `DataEnvio`
- `Status`
- `Observacoes`
- `BlobUrl` ou `StoragePath`
- `CreatedAt`

### `AprovacoesSolicitacao`

Para aprovacoes por etapa.

Campos:

- `Id`
- `SolicitacaoId`
- `Etapa`
- `AprovadorNome`
- `AprovadorEmail`
- `Status`
- `DataEnvio`
- `DataResposta`
- `Comentario`
- `MotivoRecusa`
- `CreatedAt`
- `UpdatedAt`

### `MensagensSolicitacao`

Para comunicacao interna.

Campos:

- `Id`
- `SolicitacaoId`
- `AutorNome`
- `AutorEmail`
- `PerfilAutor`
- `Etapa`
- `Mensagem`
- `EhAutomatica`
- `CreatedAt`

### `HistoricoSolicitacao`

Para auditoria.

Campos:

- `Id`
- `SolicitacaoId`
- `DataEvento`
- `AutorNome`
- `AutorEmail`
- `Acao`
- `Detalhes`
- `PayloadJson`

### `ConfiguracoesPortal`

Para regras administraveis.

Campos:

- `Id`
- `Chave`
- `ValorJson`
- `Ativo`
- `UpdatedAt`
- `UpdatedByEmail`

Exemplos de configuracao:

- SLA de primeiro contato.
- SLA de conclusao.
- Perfis administradores.
- Empresas habilitadas.
- Unidades habilitadas.
- Status permitidos.
- Etapas do fluxo.
- Regras de documento por tipo/motivo.

## Opcoes de Campo

### Tipo

- Residuo.
- Inservivel.

### Status

- Rascunho.
- Em analise.
- Aprovado.
- Reprovado.
- Em venda.
- Concluido.
- Cancelado.

### Prioridade

- Baixa.
- Normal.
- Alta.
- Critica.

### Motivo de Destinacao

- Obsolescencia.
- Desmobilizacao.
- Sucateamento.
- Excesso de estoque.
- Sem utilizacao.
- Substituicao.
- Outro.

### Modalidade de Venda

- Negociacao direta.
- Venda direta.
- Leilao Superbid.
- Leilao Ariba.
- Sport.
- A definir.

### Etapas

- Nova solicitacao.
- Analise inicial.
- Avaliacao tecnica.
- Aprovacao gestor.
- Aprovacao Comercial.
- Aprovacao CoA.
- Coleta de propostas.
- Negociacao.
- Aprovacao final.
- Criacao OV SAP.
- Logistica/Retirada.
- Emissao NF.
- Encerramento contabil.
- Finalizado.
- Cancelado.

## Regras de Negocio

- Toda solicitacao deve ter um codigo legivel, como `VA-2026-0101`.
- Rascunho pode estar incompleto.
- Solicitacao enviada precisa ter dados obrigatorios completos.
- Prioridade Alta/Critica exige justificativa.
- Toda alteracao importante deve gerar historico.
- Toda aprovacao, recusa ou devolucao deve registrar usuario, data e comentario quando aplicavel.
- Recusa e devolucao exigem comentario.
- A tela de Administracao deve aparecer apenas para usuarios com perfil permitido.
- Solicitações concluidas ou canceladas nao devem contar como abertas.
- SLA vencido deve considerar `PrazoConclusao`.
- Proximo do vencimento pode considerar quantidade de dias configuravel, por exemplo 3 dias.
- Ultima movimentacao deve atualizar a cada troca de etapa, mensagem relevante, aprovacao ou alteracao de status.

## Indicadores do Dashboard

Calcular no backend ou frontend:

- Abertas: status diferente de Concluido e Cancelado.
- Aguardando aprovacao: etapa atual contem aprovacao ou existe aprovacao pendente.
- Devolvidas/Reprovadas: status Reprovado ou aprovacao devolvida.
- Em venda: status Em venda.
- Proximas do vencimento: prazo de conclusao dentro do limite de alerta.
- SLA vencido: prazo de conclusao menor que hoje e status nao finalizado.
- Concluidas: status Concluido.

## API Sugerida

Endpoints REST sugeridos:

- `GET /api/me`
- `GET /api/dashboard`
- `GET /api/solicitacoes`
- `GET /api/solicitacoes/{id}`
- `POST /api/solicitacoes`
- `PUT /api/solicitacoes/{id}`
- `POST /api/solicitacoes/{id}/enviar`
- `POST /api/solicitacoes/{id}/cancelar`
- `GET /api/solicitacoes/{id}/documentos`
- `POST /api/solicitacoes/{id}/documentos`
- `POST /api/documentos/{id}/substituir`
- `POST /api/documentos/{id}/solicitar-correcao`
- `GET /api/solicitacoes/{id}/aprovacoes`
- `POST /api/aprovacoes/{id}/aprovar`
- `POST /api/aprovacoes/{id}/recusar`
- `POST /api/aprovacoes/{id}/devolver`
- `GET /api/solicitacoes/{id}/mensagens`
- `POST /api/solicitacoes/{id}/mensagens`
- `GET /api/solicitacoes/{id}/historico`
- `GET /api/configuracoes`
- `PUT /api/configuracoes/{chave}`

## Autenticacao e Permissoes

Para ambiente Azure:

- Usar Microsoft Entra ID.
- Frontend React autentica via MSAL.
- API valida token JWT.
- Foto, nome, e-mail e cargo podem vir do Microsoft Graph.
- Perfis podem ser controlados por grupos do Entra ID ou tabela interna.

Perfis sugeridos:

- Solicitante.
- Comercial.
- Administrador.
- Aprovador gestor.
- Aprovador comercial.
- Logistica.
- Fiscal.

## Arquitetura Azure Sugerida

Para experimento inicial:

- Azure Container Apps ou Azure App Service for Containers para hospedar frontend/backend.
- Azure SQL Database para dados.
- Azure Blob Storage para documentos.
- Azure Key Vault para secrets.
- Application Insights para logs e telemetria.
- Microsoft Entra ID para login corporativo.

Opcoes de arquitetura:

- Frontend React separado do backend.
- Backend Node.js/Express, .NET Minimal API ou NestJS.
- API acessa Azure SQL com ORM ou queries SQL.
- Upload de documentos via backend para Blob Storage.

## Experiencia de Usuario

Requisitos importantes:

- Scroll sempre funcional.
- Layout responsivo em desktop, notebook e telas menores.
- Sidebar nao pode sobrepor conteudo.
- Textos nao podem ficar cortados em cards, botoes ou tabelas.
- Botões com icones profissionais.
- Estados de carregamento, vazio e erro.
- Acoes sem persistencia real nao devem mostrar sucesso definitivo.
- Tabelas devem permitir leitura rapida e filtros claros.
- Formulario deve ser organizado por secoes.

## MVP Sugerido

Primeira entrega em React puro:

1. Landing page.
2. Login fake/local ou MSAL se o ambiente ja estiver preparado.
3. Dashboard com dados mockados ou Azure SQL.
4. CRUD basico de solicitacoes.
5. Tela de detalhes.
6. Historico automatico.
7. Comunicacao por solicitacao.
8. Aprovacoes simples.
9. Administracao visual das configuracoes.

Segunda entrega:

1. Login real Entra ID.
2. Azure SQL definitivo.
3. Upload de documentos.
4. Regras completas de aprovacao.
5. Notificacoes por e-mail/Teams.
6. Auditoria completa.
7. Dashboard executivo com filtros por area, empresa, periodo e status.

## Observacoes Para o Agente que Vai Construir

- Nao implementar nada de PCF ou Power Apps nesta versao.
- Nao criar solution.
- Pensar como uma aplicacao web empresarial normal.
- Manter a identidade Bracell.
- Comecar com componentes React reutilizaveis.
- Separar telas, services, API client, modelos e tema.
- Modelar SQL a partir da tabela `SolicitacoesVenda` e tabelas auxiliares.
- Garantir que o design nao dependa de mock fixo.
- Criar um seed inicial apenas para desenvolvimento local.
- Preparar `.env` para API URL, Entra tenant/client id e conexao backend.
