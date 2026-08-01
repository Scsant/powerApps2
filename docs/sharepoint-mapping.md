# Mapeamento SharePoint - solicitacaoVenda

Base de dados prevista: lista SharePoint `solicitacaoVenda`, conforme `listasharepoint.md`.

## Campos da lista usados diretamente

O PCF espera receber em `requestsJson` objetos com os nomes internos abaixo, quando disponíveis:

- `ID`
- `Title`
- `Tipo`
- `Status`
- `DataSolicitacao`
- `Solicitante`
- `Area`
- `Empresa`
- `UnidadePlanta`
- `ModalidadeVenda`
- `EtapaAtual`
- `ResponsavelAtual`
- `Prioridade`
- `ValorEstimadoTotal`
- `ValorFinalVenda`
- `ClienteComprador`
- `StatusAprovGestor`
- `AprovadorGestor`
- `DataAprovGestor`
- `ComentarioGestor`
- `StatusLogistica`
- `StatusFiscalNF`
- `NumeroOVSAP`
- `NumeroNF`
- `ParecerTecnico`
- `FormularioBaixaCoA`
- `DataConclusao`
- `ObservacoesFinais`
- `StatusAprovComercial`
- `DataAprovComercial`
- `ComentarioComercial`
- `AprovadorComercial`
- `MotivoDestinacao`
- `ResponsavelArea`
- `JustificativaUrgencia`
- `ResumoSolicitacao`
- `EmailContato`
- `TelefoneContato`
- `LocalArmazenagem`
- `Created`
- `Modified`
- `Attachments`

## Campos derivados no PCF

Estes campos aparecem na interface, mas não existem como colunas diretas no MD atual. Eles podem ser calculados no Power Apps antes de enviar o JSON ou criados depois em listas auxiliares/configurações:

- `Codigo`: pode ser montado a partir de `ID`, por exemplo `VA-2026-0001`.
- `SolicitanteEmail` e `ResponsavelEmail`: podem vir do campo Pessoa expandido.
- `PrazoPrimeiroContato`, `PrazoConclusao`, `UltimaMovimentacao`, `ProximaAcao`: podem vir de regras de SLA, Power Automate/Make ou colunas futuras.
- Documentos, aprovações, comunicação e histórico: idealmente listas auxiliares relacionadas por `requestId`/`ID`.

## Comportamento sem mock

O pacote não importa dados simulados no adapter do PCF. Se `requestsJson` não for informado, a interface mostra estados vazios.

O arquivo `mockData.ts` existe apenas como referência de desenvolvimento e não é usado pelo fluxo empacotado.
