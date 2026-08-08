# Plano: dados reais + gravação real (SharePoint `solicitacaoVenda`)

> Gerado por análise do código-fonte atual (`PortalComercial/src/*.ts(x)`, `listasharepoint.md`,
> `docs/sharepoint-mapping.md`) em 2026-08-01. Execute os passos em ordem — cada seção depende da anterior.

## 0. Contexto (por que este plano existe)

O componente PCF `Bracell.VendaAtivos.PortalComercial` já lê dados reais via `requestsJson` /
`currentUserJson` (isso já foi validado com a lista `SolicitacoesVendaAtivos`). Mas duas descobertas
mudam o rumo:

1. **A lista certa já existe**: `solicitacaoVenda` (documentada em `listasharepoint.md` e
   `docs/sharepoint-mapping.md`), com schema mais completo e já alinhado ao `types.ts` atual do
   projeto (colunas do tipo Pessoa, Empresa como Choice, MotivoDestinacao, StatusAprovGestor, etc).
   A lista `SolicitacoesVendaAtivos` criada anteriormente foi baseada num build antigo e **deve ser
   abandonada** em favor de `solicitacaoVenda`.
2. **O formulário "Nova solicitação" não captura dados.** Em `PortalApp.tsx`, os componentes
   `<Field>`/`<SelectField>` não têm `value`/`onChange` — são inputs "soltos". Ao clicar em
   "Enviar solicitação", a função sempre manda o mesmo payload fixo:
   ```ts
   function localAction(type: string): void {
     setSubmitted(true);
     onAction({ type, payload: { status: "pending-real-persistence" } });
   }
   ```
   Isso é verdade para **todas** as ações de escrita do componente: `draft.save`, `request.submit`,
   `request.cancel`, `approval.approve`, `approval.reject`, `approval.return`, `message.send`,
   `document.view`, `document.replace`, `document.correction`. Nenhuma delas hoje carrega dado real
   no payload.

Este plano cobre: (A) ajustar a lista SharePoint, (B) corrigir o código do PCF para capturar e
enviar dados reais no fluxo de "Nova solicitação", (C) compilar e empacotar a solution, (D) as
fórmulas Power Fx no Canvas App (leitura + escrita + usuário real via Office 365), (E) as setas de
navegação estilosas, (F) o que fica fora de escopo por enquanto.

---

## A. Ajustes na lista SharePoint `solicitacaoVenda`

Comparando `listasharepoint.md` com a interface `PortalRequest` (`PortalComercial/src/types.ts`),
faltam **3 colunas**. Todo o resto já existe e bate:

| Coluna a criar | Tipo | Observação |
|---|---|---|
| `PrazoPrimeiroContato` | Data (sem hora) | Prazo da etapa atual (usado no card "Onde está parado") |
| `PrazoConclusao` | Data (sem hora) | Prazo previsto de conclusão (diferente de `DataConclusao`, que é a data real de conclusão) |
| `ProximaAcao` | Linha única de texto | Texto livre descrevendo o próximo passo |

**Não precisa criar** (já cobertos por lógica/computação, ver seção C.2):
- `Codigo` → gerado a partir do `ID` (ex: `VA-2026-0101`), não precisa virar coluna.
- `UltimaMovimentacao` → reaproveita a coluna nativa `Modified`.
- `SolicitanteEmail` / `ResponsavelEmail` → extraídos do campo Pessoa (`Solicitante.Email`,
  `ResponsavelAtual.Email`).

---

## B. Mapeamento completo de campos (leitura: SharePoint → JSON do PCF)

Ao montar `requestsJson` no Power Apps, preste atenção ao **tipo de cada coluna** — é a causa mais
comum de erro silencioso (campo aparece vazio ou como `[object Object]`):

| Campo do PCF (`PortalRequest`) | Coluna SharePoint | Tipo | Como ler no Power Fx |
|---|---|---|---|
| `ID` | `ID` | Counter | `ID` |
| `Codigo` | *(calculado)* | — | `"VA-" & Text(Year(DataSolicitacao), "0000") & "-" & Text(ID, "0000")` |
| `Title` | `Title` | Text | `Title` |
| `Tipo` | `Tipo` | Choice | `Tipo.Value` |
| `Status` | `Status` | Choice | `Status.Value` |
| `DataSolicitacao` | `DataSolicitacao` | DateTime | `DataSolicitacao` |
| `Solicitante` | `Solicitante` | Person | `Solicitante.DisplayName` |
| `SolicitanteEmail` | `Solicitante` | Person | `Solicitante.Email` |
| `Area` | `Area` | Text | `Area` |
| `Empresa` | `Empresa` | Choice | `Empresa.Value` |
| `UnidadePlanta` | `UnidadePlanta` | Text | `UnidadePlanta` |
| `ModalidadeVenda` | `ModalidadeVenda` | Choice | `ModalidadeVenda.Value` |
| `EtapaAtual` | `EtapaAtual` | Choice | `EtapaAtual.Value` |
| `ResponsavelAtual` | `ResponsavelAtual` | Person | `ResponsavelAtual.DisplayName` |
| `ResponsavelEmail` | `ResponsavelAtual` | Person | `ResponsavelAtual.Email` |
| `Prioridade` | `Prioridade` | Choice | `Prioridade.Value` |
| `ValorEstimadoTotal` | `ValorEstimadoTotal` | Currency | `ValorEstimadoTotal` |
| `ValorFinalVenda` | `ValorFinalVenda` | Currency | `ValorFinalVenda` |
| `ClienteComprador` | `ClienteComprador` | Text | `ClienteComprador` |
| `StatusAprovGestor` | `StatusAprovGestor` | Choice | `StatusAprovGestor.Value` |
| `AprovadorGestor` | `AprovadorGestor` | Person | `AprovadorGestor.DisplayName` |
| `DataAprovGestor` | `DataAprovGestor` | DateTime | `DataAprovGestor` |
| `ComentarioGestor` | `ComentarioGestor` | Note | `ComentarioGestor` |
| `StatusLogistica` | `StatusLogistica` | Choice | `StatusLogistica.Value` |
| `StatusFiscalNF` | `StatusFiscalNF` | Choice | `StatusFiscalNF.Value` |
| `NumeroOVSAP` | `NumeroOVSAP` | Text | `NumeroOVSAP` |
| `NumeroNF` | `NumeroNF` | Text | `NumeroNF` |
| `ParecerTecnico` | `ParecerTecnico` | Note | `ParecerTecnico` |
| `FormularioBaixaCoA` | `FormularioBaixaCoA` | URL | `FormularioBaixaCoA.Value` |
| `DataConclusao` | `DataConclusao` | DateTime | `DataConclusao` |
| `ObservacoesFinais` | `ObservacoesFinais` | Note | `ObservacoesFinais` |
| `StatusAprovComercial` | `StatusAprovComercial` | Choice | `StatusAprovComercial.Value` |
| `DataAprovComercial` | `DataAprovComercial` | DateTime | `DataAprovComercial` |
| `ComentarioComercial` | `ComentarioComercial` | Note | `ComentarioComercial` |
| `AprovadorComercial` | `AprovadorComercial` | Person | `AprovadorComercial.DisplayName` |
| `MotivoDestinacao` | `MotivoDestinacao` | Choice | `MotivoDestinacao.Value` |
| `ResponsavelArea` | `ResponsavelArea` | Person | `ResponsavelArea.DisplayName` |
| `JustificativaUrgencia` | `JustificativaUrgencia` | Note | `JustificativaUrgencia` |
| `ResumoSolicitacao` | `ResumoSolicitacao` | Note | `ResumoSolicitacao` |
| `EmailContato` | `EmailContato` | Text | `EmailContato` |
| `TelefoneContato` | `TelefoneContato` | Text | `TelefoneContato` |
| `LocalArmazenagem` | `LocalArmazenagem` | Note | `LocalArmazenagem` |
| `Modified` | `Modified` | DateTime nativo | `Modified` |
| `Created` | `Created` | DateTime nativo | `Created` |
| `PrazoPrimeiroContato` | `PrazoPrimeiroContato` (nova) | Date | `PrazoPrimeiroContato` |
| `PrazoConclusao` | `PrazoConclusao` (nova) | Date | `PrazoConclusao` |
| `UltimaMovimentacao` | *(reaproveita)* | — | `Modified` |
| `ProximaAcao` | `ProximaAcao` (nova) | Text | `ProximaAcao` |

A fórmula completa de `requestsJson` está pronta na **seção D.2**.

---

## C. Mudanças no código do PCF (`powerApps2/PortalComercial/src`)

Faça essas mudanças **nesta ordem**. Depois de cada arquivo, rode `npm run build` pra pegar erro de
TypeScript cedo.

### C.1 `PortalComercial/src/PortalApp.tsx` — tornar `Field` e `SelectField` controlados

Hoje (linhas 729-748):
```tsx
function Field({ label, placeholder, wide, multiline }: { label: string; placeholder: string; wide?: boolean; multiline?: boolean }): React.ReactElement {
  return (
    <label className={wide ? "field wide" : "field"}>
      <span>{label}</span>
      {multiline ? <textarea placeholder={placeholder} /> : <input placeholder={placeholder} />}
    </label>
  );
}

function SelectField({ label, options }: { label: string; options: string[] }): React.ReactElement {
  return (
    <label className="field">
      <span>{label}</span>
      <select>
        <option value="">Selecione</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}
```

Troque por (adiciona `value`/`onChange`, mantém `required` opcional pra ajudar na validação):
```tsx
function Field({
  label,
  placeholder,
  wide,
  multiline,
  value,
  onChange,
  required
}: {
  label: string;
  placeholder: string;
  wide?: boolean;
  multiline?: boolean;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}): React.ReactElement {
  return (
    <label className={wide ? "field wide" : "field"}>
      <span>{label}{required ? " *" : ""}</span>
      {multiline ? (
        <textarea placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} />
      )}
    </label>
  );
}

function SelectField({
  label,
  options,
  value,
  onChange,
  required
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}): React.ReactElement {
  return (
    <label className="field">
      <span>{label}{required ? " *" : ""}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">Selecione</option>
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </label>
  );
}
```

> Atenção: `Field`/`SelectField` são usados em outros lugares? Não — busquei no arquivo inteiro,
> só aparecem dentro de `NewRequestView`. Então essa mudança não quebra nada além do que vamos
> ajustar no próximo passo.

### C.2 `PortalComercial/src/PortalApp.tsx` — `NewRequestView` com estado real

Troque a função inteira (linhas 358-412) por:

```tsx
interface NewRequestForm {
  Title: string;
  Tipo: string;
  MotivoDestinacao: string;
  Area: string;
  ResponsavelArea: string;
  ResponsavelAreaEmail: string;
  Empresa: string;
  UnidadePlanta: string;
  Prioridade: string;
  EmailContato: string;
  TelefoneContato: string;
  JustificativaUrgencia: string;
  ResumoSolicitacao: string;
  LocalArmazenagem: string;
}

const emptyNewRequestForm: NewRequestForm = {
  Title: "",
  Tipo: "",
  MotivoDestinacao: "",
  Area: "",
  ResponsavelArea: "",
  ResponsavelAreaEmail: "",
  Empresa: "",
  UnidadePlanta: "",
  Prioridade: "",
  EmailContato: "",
  TelefoneContato: "",
  JustificativaUrgencia: "",
  ResumoSolicitacao: "",
  LocalArmazenagem: ""
};

function NewRequestView({
  data,
  onAction,
  onDone
}: {
  data: PortalData;
  onAction: (action: PortalAction) => void;
  onDone: () => void;
}): React.ReactElement {
  const [form, setForm] = React.useState<NewRequestForm>(emptyNewRequestForm);
  const [declared, setDeclared] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const documentRules = data.config.documentRules;

  function setField<K extends keyof NewRequestForm>(key: K, value: NewRequestForm[K]): void {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const requiresJustification = form.Prioridade === "Alta" || form.Prioridade === "Crítica";
  const isValid =
    form.Title.trim() !== "" &&
    form.Tipo !== "" &&
    form.MotivoDestinacao !== "" &&
    form.Area.trim() !== "" &&
    form.Empresa !== "" &&
    form.Prioridade !== "" &&
    form.ResumoSolicitacao.trim() !== "" &&
    (!requiresJustification || form.JustificativaUrgencia.trim() !== "") &&
    declared;

  function submit(type: "draft.save" | "request.submit"): void {
    setSubmitted(true);
    onAction({ type, payload: { ...form } });
    setForm(emptyNewRequestForm);
    setDeclared(false);
    onDone();
  }

  function cancel(): void {
    setForm(emptyNewRequestForm);
    setDeclared(false);
    onDone();
  }

  return (
    <div className="screen-stack">
      {submitted && <StatePanel tone="info" title="Solicitação enviada" text="Os dados foram encaminhados para o Power Apps." />}
      <Panel title="Identificação" icon={<PlusCircle size={18} />}>
        <div className="form-grid">
          <Field label="Título ou identificação" placeholder="Resumo curto da solicitação" value={form.Title} onChange={(v) => setField("Title", v)} required />
          <SelectField label="Tipo de solicitação" options={["Resíduo", "Inservível"]} value={form.Tipo} onChange={(v) => setField("Tipo", v)} required />
          <SelectField
            label="Motivo da destinação"
            options={["Obsolescência", "Desmobilização", "Sucateamento", "Excesso de estoque", "Sem utilização", "Substituição", "Outro"]}
            value={form.MotivoDestinacao}
            onChange={(v) => setField("MotivoDestinacao", v)}
            required
          />
          <Field label="Área solicitante" placeholder="Área" value={form.Area} onChange={(v) => setField("Area", v)} required />
          <Field label="Responsável da área" placeholder="Nome do responsável" value={form.ResponsavelArea} onChange={(v) => setField("ResponsavelArea", v)} />
          <Field label="E-mail do responsável da área" placeholder="responsavel@bracell.com" value={form.ResponsavelAreaEmail} onChange={(v) => setField("ResponsavelAreaEmail", v)} />
          <SelectField label="Empresa" options={data.config.companies} value={form.Empresa} onChange={(v) => setField("Empresa", v)} required />
          <SelectField label="Unidade ou planta" options={data.config.units} value={form.UnidadePlanta} onChange={(v) => setField("UnidadePlanta", v)} />
          <SelectField label="Prioridade" options={data.config.priorities} value={form.Prioridade} onChange={(v) => setField("Prioridade", v)} required />
          <Field label="E-mail de contato" placeholder="nome@bracell.com" value={form.EmailContato} onChange={(v) => setField("EmailContato", v)} />
          <Field label="Telefone de contato" placeholder="+55" value={form.TelefoneContato} onChange={(v) => setField("TelefoneContato", v)} />
          <Field
            label="Justificativa da urgência"
            placeholder="Obrigatória para prioridade alta ou crítica"
            value={form.JustificativaUrgencia}
            onChange={(v) => setField("JustificativaUrgencia", v)}
            wide
            required={requiresJustification}
          />
          <Field label="Resumo da solicitação" placeholder="Descreva o contexto da venda ou destinação" value={form.ResumoSolicitacao} onChange={(v) => setField("ResumoSolicitacao", v)} wide multiline required />
          <Field label="Local de armazenagem" placeholder="Informe onde o material está disponível" value={form.LocalArmazenagem} onChange={(v) => setField("LocalArmazenagem", v)} wide multiline />
        </div>
      </Panel>

      <Panel title="Documentação" icon={<FileText size={18} />}>
        <div className="document-rules">
          {Object.keys(documentRules).map((category) => (
            <div className="rule-block" key={category}>
              <strong>{category}</strong>
              <ul>
                {documentRules[category].map((rule) => <li key={rule}>{rule}</li>)}
              </ul>
            </div>
          ))}
        </div>
        <label className="declaration">
          <input type="checkbox" checked={declared} onChange={(event) => setDeclared(event.target.checked)} />
          <span>Declaro que consultei o procedimento aplicável e que os documentos enviados estão completos, atualizados e correspondem a esta solicitação.</span>
        </label>
      </Panel>

      <div className="action-bar">
        <button type="button" className="secondary-button" disabled={!form.Title.trim()} onClick={() => submit("draft.save")}>Salvar rascunho</button>
        <button type="button" className="primary-button" disabled={!isValid} onClick={() => submit("request.submit")}>Enviar solicitação</button>
        <button type="button" className="ghost-button" onClick={cancel}>Cancelar</button>
      </div>
    </div>
  );
}
```

Notas de design:
- `onDone` é uma prop nova — o pai (`PortalApp`) deve navegar de volta pra "Início" depois de
  enviar/cancelar (ver C.3). Isso evita mandar `request.cancel` pro Power Apps quando não há nada
  pra cancelar ainda (o item nem existe no SharePoint).
- `draft.save` só exige o Título preenchido (rascunho = incompleto por definição). `request.submit`
  exige os campos marcados com `required`.
- Adicionei `ResponsavelAreaEmail` porque `ResponsavelArea` no SharePoint é uma coluna **Pessoa** —
  pra montar isso via `Patch()` no Power Apps sem um seletor de pessoa, você precisa do e-mail (ver
  seção D.3). Sem esse campo, `ResponsavelArea` teria que ficar vazio no `request.submit`.

### C.3 `PortalComercial/src/PortalApp.tsx` — ligar o `onDone` no componente pai

Na função `PortalApp` (linha ~201), troque:
```tsx
{view === "new" && <NewRequestView data={data} onAction={onAction} />}
```
por:
```tsx
{view === "new" && <NewRequestView data={data} onAction={onAction} onDone={() => changeView("home")} />}
```

### C.4 `PortalComercial/src/PortalApp.tsx` — capturar mensagem em `CommunicationTab`

Hoje (linhas 603-621) o `<textarea>` não tem estado e o botão manda `onAction()` sem corpo. Troque
por:

```tsx
function CommunicationTab({ messages, onAction }: { messages: PortalMessage[]; onAction: (body: string) => void }): React.ReactElement {
  const [body, setBody] = React.useState("");

  function send(): void {
    if (!body.trim()) return;
    onAction(body);
    setBody("");
  }

  return (
    <Panel title="Comunicação" icon={<MessageSquare size={18} />}>
      <div className="message-list">
        {messages.map((message) => (
          <article className={message.automatic ? "message-card automatic" : "message-card"} key={message.id}>
            <strong>{message.author}</strong>
            <span>{message.role} · {message.stage} · {formatDate(message.date)}</span>
            <p>{message.body}</p>
          </article>
        ))}
      </div>
      <div className="message-compose">
        <textarea placeholder="Escreva uma mensagem corporativa ou solicitação de esclarecimento" value={body} onChange={(event) => setBody(event.target.value)} />
        <button type="button" className="primary-button" disabled={!body.trim()} onClick={send}>Enviar mensagem</button>
      </div>
    </Panel>
  );
}
```

E no `DetailsView` (linha ~459), troque a chamada:
```tsx
{tab === "communication" && <CommunicationTab messages={messages} onAction={(body) => onAction({ type: "message.send", requestId: request.ID, payload: { body } })} />}
```

> Isso deixa o payload pronto (`{type:"message.send", requestId, payload:{body}}`), mas **não há
> lista de mensagens ainda** (ver seção F — fora de escopo por enquanto). O botão vai disparar o
> evento corretamente; a gravação real fica pra quando existir a lista auxiliar de mensagens.

### C.5 `PortalComercial/src/PortalApp.tsx` — comentário nas ações de aprovação

Em `ApprovalsView` (linhas 465-497), adicione um campo de comentário por card, pra reprovação/
devolução terem justificativa. Troque o bloco do `.map` por:

```tsx
function ApprovalsView({ data, onOpen, onAction }: { data: PortalData; onOpen: (request: PortalRequest) => void; onAction: (action: PortalAction) => void }): React.ReactElement {
  const approvals = data.approvals.filter((approval) => approval.approverEmail === data.currentUser.email && approval.status === "Pendente");
  const [comments, setComments] = React.useState<Record<string, string>>({});

  function commentFor(id: string): string {
    return comments[id] ?? "";
  }

  function act(type: string, requestId: number, approvalId: string): void {
    onAction({ type, requestId, payload: { comment: commentFor(approvalId) } });
    setComments((current) => ({ ...current, [approvalId]: "" }));
  }

  return (
    <Panel title="Aprovações atribuídas a mim" icon={<ClipboardCheck size={18} />}>
      {approvals.length ? (
        <div className="approval-list">
          {approvals.map((approval) => {
            const request = data.requests.find((item) => item.ID === approval.requestId);
            if (!request) return null;
            return (
              <article className="approval-card" key={approval.id}>
                <div>
                  <span className="eyebrow">{approval.stage}</span>
                  <h3>{request.Codigo} · {request.Title}</h3>
                  <p>{request.ResumoSolicitacao}</p>
                  <textarea
                    className="approval-comment"
                    placeholder="Comentário (obrigatório para recusar ou devolver)"
                    value={commentFor(approval.id)}
                    onChange={(event) => setComments((current) => ({ ...current, [approval.id]: event.target.value }))}
                  />
                </div>
                <div className="approval-actions">
                  <button className="ghost-button" type="button" onClick={() => onOpen(request)}>Abrir</button>
                  <button className="secondary-button" type="button" disabled={!commentFor(approval.id).trim()} onClick={() => act("approval.return", request.ID, approval.id)}>Devolver</button>
                  <button className="danger-button" type="button" disabled={!commentFor(approval.id).trim()} onClick={() => act("approval.reject", request.ID, approval.id)}>Recusar</button>
                  <button className="primary-button" type="button" onClick={() => act("approval.approve", request.ID, approval.id)}>Aprovar</button>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <StatePanel title="Sem aprovações pendentes" text="Não há solicitações aguardando sua decisão." />
      )}
    </Panel>
  );
}
```

> Assim como `message.send`, essa tela só funciona de ponta a ponta quando `data.approvals` tiver
> itens reais — hoje ela está sempre vazia (ver seção F). O evento sai correto assim que houver
> dado; não precisa mexer aqui de novo depois.

### C.6 `PortalComercial/ControlManifest.Input.xml` — subir a versão

Troque:
```xml
<control namespace="Bracell.VendaAtivos" constructor="PortalComercial" version="0.1.1" ...>
```
por:
```xml
<control namespace="Bracell.VendaAtivos" constructor="PortalComercial" version="0.2.0" ...>
```
Isso evita que o Power Apps/Dataverse mantenha uma versão em cache do componente ao reimportar a
solution atualizada.

---

## D. Build local e empacotamento

### D.1 Build e teste no harness

```powershell
cd "PortalComercial"  # ou a raiz do repo, conforme onde está o package.json
npm install
npm run build
npm start
```

O harness abre em `http://localhost:8181`. Como não há mock de dados (ver `docs/sharepoint-mapping.md`
— "o pacote não importa dados simulados"), a tela vai aparecer vazia por padrão nesse modo local;
use o harness só pra confirmar que não há erro de compilação/runtime, não pra validar dados.

Se `npm run build` der erro de TypeScript nos arquivos que editamos, resolva antes de seguir — não
empacote com erro.

### D.2 Empacotar a solution (comandos já usados neste repo, do `README.md`)

```powershell
dotnet build .\Solutions\PortalComercialVendaAtivos\PortalComercialVendaAtivos.cdsproj /restore /p:SolutionPackageType=Unmanaged
dotnet build .\Solutions\PortalComercialVendaAtivos\PortalComercialVendaAtivos.cdsproj /restore /p:SolutionPackageType=Managed
```

Os zips saem em `bin/`/`dist/` (não versionados). Pegue o **Unmanaged** pra reimportar no ambiente
de testes.

### D.3 Reimportar no Power Apps

1. **Power Apps → Soluções** → localizar `PortalComercialVendaAtivos` (já importada antes).
2. **Importar solução atualizada** → selecione o novo zip Unmanaged.
3. Confirme que a versão do componente subiu pra `0.2.0` na tela de detalhes da solução.
4. Abra o app canvas onde `PortalComercial1` está inserido — o componente deve atualizar sozinho
   (pode precisar remover e reinserir na tela se o Studio não atualizar visualmente, mas os dados
   nas propriedades `Exibir`/fórmulas continuam).

---

## E. Fórmulas Power Fx no Canvas App

### E.1 Trocar a fonte de dados

Remova a conexão com `SolicitacoesVendaAtivos` (painel **Dados**) e adicione `solicitacaoVenda` do
site "APP - Venda de Ativos" (**Dados → + Adicionar dados → SharePoint**).

### E.2 `requestsJson` (propriedade do componente)

Usando o mapeamento da seção B:

> **Separador `;` vs `,`**: este ambiente de Power Apps usa `;` como separador de argumentos/itens de
> lista (ver `docs/chatHistory.md`), não `,`. A fórmula abaixo já está no formato correto.
>
> **Colunas de SLA (`PrazoPrimeiroContato`, `PrazoConclusao`, `ProximaAcao`)**: até a criação real
> dessas 3 colunas em `solicitacaoVenda` (ver seção A), a fórmula usa um cálculo local em vez de ler a
> coluna. Quando as colunas existirem de fato, troque as 3 linhas indicadas por leitura direta
> (`PrazoPrimeiroContato: PrazoPrimeiroContato`, etc).

```
JSON(
    ForAll(
        solicitacaoVenda;
        {
            ID: ID;
            Codigo: "VA-" & Text(Year(DataSolicitacao); "0000") & "-" & Text(ID; "0000");
            Title: Title;
            Tipo: Tipo.Value;
            Status: Status.Value;
            DataSolicitacao: DataSolicitacao;
            Solicitante: Solicitante.DisplayName;
            SolicitanteEmail: Solicitante.Email;
            Area: Area;
            Empresa: Empresa.Value;
            UnidadePlanta: UnidadePlanta;
            ModalidadeVenda: ModalidadeVenda.Value;
            EtapaAtual: EtapaAtual.Value;
            ResponsavelAtual: ResponsavelAtual.DisplayName;
            ResponsavelEmail: ResponsavelAtual.Email;
            Prioridade: Prioridade.Value;
            ValorEstimadoTotal: ValorEstimadoTotal;
            ValorFinalVenda: ValorFinalVenda;
            ClienteComprador: ClienteComprador;
            StatusAprovGestor: StatusAprovGestor.Value;
            AprovadorGestor: AprovadorGestor.DisplayName;
            DataAprovGestor: DataAprovGestor;
            ComentarioGestor: ComentarioGestor;
            StatusLogistica: StatusLogistica.Value;
            StatusFiscalNF: StatusFiscalNF.Value;
            NumeroOVSAP: NumeroOVSAP;
            NumeroNF: NumeroNF;
            ParecerTecnico: ParecerTecnico;
            FormularioBaixaCoA: FormularioBaixaCoA.Value;
            DataConclusao: DataConclusao;
            ObservacoesFinais: ObservacoesFinais;
            StatusAprovComercial: StatusAprovComercial.Value;
            DataAprovComercial: DataAprovComercial;
            ComentarioComercial: ComentarioComercial;
            AprovadorComercial: AprovadorComercial.DisplayName;
            MotivoDestinacao: MotivoDestinacao.Value;
            ResponsavelArea: ResponsavelArea.DisplayName;
            JustificativaUrgencia: JustificativaUrgencia;
            ResumoSolicitacao: ResumoSolicitacao;
            EmailContato: EmailContato;
            TelefoneContato: TelefoneContato;
            LocalArmazenagem: LocalArmazenagem;
            Modified: Modified;
            Created: Created;
            PrazoPrimeiroContato: DateAdd(DataSolicitacao; 2; TimeUnit.Days);
            PrazoConclusao: DateAdd(DataSolicitacao; 30; TimeUnit.Days);
            UltimaMovimentacao: Modified;
            ProximaAcao: "Aguardando: " & EtapaAtual.Value
        }
    );
    JSONFormat.IgnoreBinaryData
)
```

Se algum campo Choice/Pessoa estiver em branco em um item de teste, `.Value`/`.DisplayName` numa
coluna vazia pode gerar erro — nesse caso troque por `If(IsBlank(Campo), "", Campo.Value)` no campo
problemático.

### E.3 `currentUserJson` — usuário real via Office 365 (conta Bracell)

Adicione o conector **Office 365 Users** ao app (**Dados → + Adicionar dados → Office 365 Users**).

Defina uma coleção de e-mails com papel de administrador (ajuste os e-mails reais depois) — coloque
no `App.OnStart`:

> Separador de lista `;`, não `,` (ver nota da seção E.2). **Atenção ao encadear** este `ClearCollect`
> com o `ClearCollect(colAprovadorComercialPadrao; ...)` de `docs/aprovacoes-fluxo.md` seção 2 na mesma
> propriedade `App.OnStart`: como o separador decimal deste Power Apps é vírgula, duas instruções soltas
> (não argumentos de uma função) se separam com `;;` (duplo), não `;`. Ou seja, cole:
> `ClearCollect(colAdministradores; ...);; ClearCollect(colAprovadorComercialPadrao; ...)`.

```
ClearCollect(
    colAdministradores;
    { Email: "fulano@bracell.com" };
    { Email: "ciclana@bracell.com" }
)
```

E na propriedade `currentUserJson` do componente:

```
With(
    { perfil: UsuáriosdoOffice365.MyProfile() };
    JSON(
        {
            id: perfil.Id;
            displayName: perfil.DisplayName;
            email: perfil.Mail;
            area: perfil.Department;
            jobTitle: perfil.JobTitle;
            photoUrl: IfError(
                Substitute(JSON(UsuáriosdoOffice365.UserPhoto(perfil.Mail); JSONFormat.IncludeBinaryData); """"; ""),
                ""
            );
            roles: If(
                !IsBlank(LookUp(colAdministradores; Lower(Email) = Lower(perfil.Mail)));
                ["Administrador"];
                ["Solicitante"]
            )
        };
        JSONFormat.IgnoreBinaryData
    )
)
```

Notas:
- `UsuáriosdoOffice365.UserPhoto()` falha (erro) para usuários sem foto configurada no Microsoft 365 —
  por isso o `IfError(..., "")`.
- `colAdministradores` é uma solução simples pra MVP. Se preferir algo mais robusto depois, dá pra
  trocar por checagem de grupo do Azure AD via `Office365Groups.ListGroupMembers(...)`, sem mudar
  nada no componente (o `roles` continua chegando do mesmo jeito).

### E.4 `OnChange` do componente — gravar de volta no SharePoint

> **Superseded**: o bloco `approval.approve` / `approval.reject` / `approval.return` abaixo foi
> substituído pela versão com etapas (`Aprovação gestor` / `Aprovação Comercial`) em
> `docs/aprovacoes-fluxo.md` seção 3 — use aquele bloco, não este, para as aprovações. `request.submit`
> e `draft.save` abaixo continuam válidos e já estão embutidos no bloco final de
> `docs/aprovacoes-fluxo.md`. Mantido aqui só como referência histórica, já corrigido para `;` e para
> o nome atual do controle (`PortalComercial3`).

Selecione `PortalComercial3`, propriedade `OnChange`, e cole:

```
With(
    { acao: ParseJSON(PortalComercial3.currentActionJson) };
    Switch(
        Text(acao.type);

        "request.submit";
        Patch(
            solicitacaoVenda;
            Defaults(solicitacaoVenda);
            {
                Title: Text(acao.payload.Title);
                Tipo: { Value: Text(acao.payload.Tipo) };
                Status: { Value: "Em análise" };
                DataSolicitacao: Now();
                MotivoDestinacao: { Value: Text(acao.payload.MotivoDestinacao) };
                Area: Text(acao.payload.Area);
                Empresa: { Value: Text(acao.payload.Empresa) };
                UnidadePlanta: Text(acao.payload.UnidadePlanta);
                Prioridade: { Value: Text(acao.payload.Prioridade) };
                EmailContato: Text(acao.payload.EmailContato);
                TelefoneContato: Text(acao.payload.TelefoneContato);
                JustificativaUrgencia: Text(acao.payload.JustificativaUrgencia);
                ResumoSolicitacao: Text(acao.payload.ResumoSolicitacao);
                LocalArmazenagem: Text(acao.payload.LocalArmazenagem);
                EtapaAtual: { Value: "Nova solicitação" };
                Solicitante: {
                    Claims: "i:0#.f|membership|" & Lower(UsuáriosdoOffice365.MyProfile().Mail);
                    DisplayName: UsuáriosdoOffice365.MyProfile().DisplayName;
                    Email: UsuáriosdoOffice365.MyProfile().Mail;
                    Department: "";
                    JobTitle: "";
                    Picture: ""
                };
                ResponsavelArea: If(
                    !IsBlank(Text(acao.payload.ResponsavelAreaEmail));
                    {
                        Claims: "i:0#.f|membership|" & Lower(Text(acao.payload.ResponsavelAreaEmail));
                        DisplayName: Text(acao.payload.ResponsavelArea);
                        Email: Text(acao.payload.ResponsavelAreaEmail);
                        Department: "";
                        JobTitle: "";
                        Picture: ""
                    };
                    Blank()
                )
            }
        );

        "draft.save";
        Patch(
            solicitacaoVenda;
            Defaults(solicitacaoVenda);
            {
                Title: Text(acao.payload.Title);
                Status: { Value: "Rascunho" };
                DataSolicitacao: Now();
                Solicitante: {
                    Claims: "i:0#.f|membership|" & Lower(UsuáriosdoOffice365.MyProfile().Mail);
                    DisplayName: UsuáriosdoOffice365.MyProfile().DisplayName;
                    Email: UsuáriosdoOffice365.MyProfile().Mail;
                    Department: "";
                    JobTitle: "";
                    Picture: ""
                }
            }
        )

        /* approval.approve / approval.reject / approval.return: ver docs/aprovacoes-fluxo.md seção 3 */
        /* "message.send", "request.cancel", "document.*": sem ação de gravação por enquanto — ver seção G */
    )
)
```

**Ponto de atenção (Pessoa/`Patch`):** o formato `{Claims, DisplayName, Email, Department, JobTitle,
Picture}` é o padrão documentado pra gravar coluna Pessoa via fórmula sem um seletor de pessoa, mas
o conector do SharePoint às vezes exige exatamente essas chaves (nem mais, nem menos) — **teste
criando uma solicitação de teste e confira se o campo `Solicitante` grava certo na lista**. Se der
erro, a alternativa mais confiável é trocar por um controle nativo "Combo Box (Pessoas)" do Power
Apps ligado a `UsuáriosdoOffice365.SearchUser()` e usar `ComboBoxPessoa.Selected` diretamente no `Patch`.

---

## F. Setas estilosas de navegação

Dois pontos fazem sentido pra isso, ambos dentro de `PortalComercial/src/PortalApp.tsx`. Use os
ícones `ChevronLeft`/`ChevronRight` do `lucide-react` (já é dependência do projeto).

### F.1 Entre as abas do detalhe da solicitação (`DetailsView`)

No topo do arquivo, adicione ao import existente do lucide-react:
```tsx
import { /* ...ícones já importados... */, ChevronLeft, ChevronRight } from "lucide-react";
```

Em `DetailsView` (linhas 414-463), depois de montar `tabs`, adicione a navegação:

```tsx
function DetailsView({ data, request, tab, onTabChange, onAction }: { /* ...como já está... */ }): React.ReactElement {
  // ...código existente até a declaração de `tabs`...
  const tabIds = tabs.map(([id]) => id);
  const currentIndex = tabIds.indexOf(tab);

  function goTab(offset: number): void {
    const nextIndex = currentIndex + offset;
    if (nextIndex >= 0 && nextIndex < tabIds.length) {
      onTabChange(tabIds[nextIndex]);
    }
  }

  return (
    <div className="screen-stack">
      {/* ...detail-hero como já está... */}
      <div className="tabs">
        <button className="tab-arrow" type="button" onClick={() => goTab(-1)} disabled={currentIndex === 0} aria-label="Aba anterior">
          <ChevronLeft size={18} />
        </button>
        {tabs.map(([id, label]) => (
          <button key={id} className={tab === id ? "active" : ""} type="button" onClick={() => onTabChange(id)}>
            {label}
          </button>
        ))}
        <button className="tab-arrow" type="button" onClick={() => goTab(1)} disabled={currentIndex === tabIds.length - 1} aria-label="Próxima aba">
          <ChevronRight size={18} />
        </button>
      </div>
      {/* ...resto como já está... */}
    </div>
  );
}
```

### F.2 Entre solicitações (anterior/próxima) dentro do detalhe

Em `PortalApp` (função principal), calcule a lista de navegação e passe pro `DetailsView`:

```tsx
// dentro de PortalApp, perto de `activeRequest`:
const navigableRequests = filteredRequests.length ? filteredRequests : data.requests;
const activeIndex = navigableRequests.findIndex((request) => request.ID === activeRequest?.ID);

function goRequest(offset: number): void {
  const nextIndex = activeIndex + offset;
  if (nextIndex >= 0 && nextIndex < navigableRequests.length) {
    openRequest(navigableRequests[nextIndex]);
  }
}
```

E no JSX do `view === "details"`:
```tsx
{view === "details" && activeRequest && (
  <DetailsView
    data={data}
    request={activeRequest}
    tab={tab}
    onTabChange={setTab}
    onAction={onAction}
    onPrevious={activeIndex > 0 ? () => goRequest(-1) : undefined}
    onNext={activeIndex < navigableRequests.length - 1 ? () => goRequest(1) : undefined}
  />
)}
```

Em `DetailsView`, adicione as duas props (`onPrevious`, `onNext`, ambas `(() => void) | undefined`)
e renderize as setas ao lado do `detail-hero`:

```tsx
<div className="detail-hero">
  <button className="hero-nav-arrow" type="button" onClick={onPrevious} disabled={!onPrevious} aria-label="Solicitação anterior">
    <ChevronLeft size={20} />
  </button>
  <div>
    <span className="eyebrow">{request.Codigo}</span>
    <h2>{request.Title}</h2>
    <p>{request.ResumoSolicitacao}</p>
  </div>
  <StatusBadge status={request.Status} />
  <button className="hero-nav-arrow" type="button" onClick={onNext} disabled={!onNext} aria-label="Próxima solicitação">
    <ChevronRight size={20} />
  </button>
</div>
```

### F.3 CSS (`PortalComercial/css/PortalComercial.css`)

Adicione (ajuste cores pra combinar com a paleta Bracell já usada no resto do arquivo):

```css
.tab-arrow,
.hero-nav-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 999px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  background: #fff;
  cursor: pointer;
  transition: background 0.15s ease, transform 0.15s ease;
}

.tab-arrow:hover:not(:disabled),
.hero-nav-arrow:hover:not(:disabled) {
  background: rgba(0, 51, 141, 0.08); /* ajuste pro azul institucional já usado */
  transform: scale(1.05);
}

.tab-arrow:disabled,
.hero-nav-arrow:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}
```

---

## G. Fora de escopo nesta fase (documente e não tente resolver agora)

Pra não gerar dor de cabeça: os itens abaixo **não têm fonte de dados real ainda** e vão continuar
vazios mesmo depois de tudo isso implementado, porque `data.documents`, `data.approvals`,
`data.messages` e `data.history` nunca são populados a partir de nenhuma propriedade do PCF hoje
(`dataAdapter.ts` só lê `currentUserJson`, `requestsJson`, `configJson`):

- **Aba "Aprovações"** (lista de aprovações pendentes) — o botão "Aprovar/Recusar/Devolver" agora
  envia o payload certo (seção C.5), mas a tela nunca vai *mostrar* nada real até existir uma fonte
  pra `data.approvals`. Duas opções pra fase 2: (a) sintetizar em `dataAdapter.ts` a partir das
  colunas `StatusAprovGestor`/`StatusAprovComercial` já existentes no próprio `requests` (mais
  simples, sem lista nova), ou (b) criar uma lista SharePoint auxiliar `AprovacoesVenda`.
- **Aba "Documentos"** — precisaria de uma lista/biblioteca auxiliar relacionada por `requestId`, e
  de um controle de upload de arquivo (o PCF sozinho não faz upload; isso teria que vir de um
  controle nativo do Power Apps, tipo "Anexos", ligado à lista principal).
- **Aba "Comunicação"** (mensagens) — precisaria de uma lista SharePoint auxiliar `MensagensVenda`.
- **Aba "Histórico"** — geralmente vem de versionamento nativo da lista ou de uma lista auxiliar de
  auditoria; não implementado agora.

Não gaste tempo tentando "consertar" essas abas nesta rodada — elas vão continuar mostrando os
estados vazios (`StatePanel`) do jeito que já estão, e isso é esperado.

---

## H. Checklist final de teste

- [ ] `npm run build` sem erros depois das mudanças da seção C.
- [ ] Solution empacotada (Unmanaged) e reimportada; versão do componente = `0.2.0`.
- [ ] `requestsJson` carrega as solicitações reais de `solicitacaoVenda` na tela "Início"/"Solicitações".
- [ ] `currentUserJson` mostra seu nome/e-mail reais da conta Bracell (logado com sua conta, não
      hardcoded) no canto superior direito do app.
- [ ] Login com uma conta que está em `colAdministradores` mostra o menu "Administração"; uma conta
      fora da lista não mostra.
- [ ] Preencher "Nova solicitação" com todos os campos obrigatórios e clicar "Enviar solicitação"
      cria um item novo em `solicitacaoVenda` com os valores corretos (título, tipo, empresa,
      prioridade, resumo etc.), incluindo o campo Pessoa `Solicitante` preenchido corretamente.
- [ ] "Salvar rascunho" com só o título preenchido cria um item com `Status = Rascunho`.
- [ ] "Cancelar" volta pra tela inicial sem criar nada na lista.
- [ ] Setas entre abas (Visão geral ↔ Documentos ↔ Aprovações ↔ Comunicação ↔ Histórico) funcionam
      e desabilitam nas pontas.
- [ ] Setas anterior/próxima entre solicitações (no cabeçalho do detalhe) funcionam e desabilitam
      nas pontas da lista filtrada.
- [ ] Aprovar/Recusar/Devolver uma aprovação de teste grava `StatusAprovGestor`/`ComentarioGestor`
      corretamente na lista (mesmo que a aba de aprovações ainda não *liste* nada, você pode testar
      chamando a ação manualmente ou aguardando a fase 2 da seção G).
