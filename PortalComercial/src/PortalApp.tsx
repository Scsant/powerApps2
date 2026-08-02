import * as React from "react";
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Home,
  Inbox,
  LayoutDashboard,
  MessageSquare,
  PanelLeft,
  PlusCircle,
  Search,
  Settings,
  ShieldCheck,
  Timer,
  UserCheck
} from "lucide-react";
import {
  PortalAction,
  PortalApproval,
  PortalData,
  PortalDocument,
  PortalHistoryEntry,
  PortalMessage,
  PortalRequest,
  PortalView,
  RequestStatus
} from "./types";
import { embeddedAssetUrls } from "./assetData";

interface PortalAppProps {
  data: PortalData;
  selectedRequestId?: string;
  loadResource: (resourceName: string, mimeType: string) => Promise<string | undefined>;
  onAction: (action: PortalAction) => void;
}

interface NavItem {
  id: PortalView;
  label: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const today = new Date();

export function PortalApp({ data, selectedRequestId, loadResource, onAction }: PortalAppProps): React.ReactElement {
  const initialRequest = selectedRequestId ? Number(selectedRequestId) : data.requests[0]?.ID;
  const [view, setView] = React.useState<PortalView>(selectedRequestId ? "details" : "home");
  const [activeRequestId, setActiveRequestId] = React.useState<number | undefined>(initialRequest);
  const [query, setQuery] = React.useState("");
  const [filters, setFilters] = React.useState({ status: "", type: "", priority: "", onlyMine: false, pendingAction: false });
  const [tab, setTab] = React.useState("overview");
  const [hasEnteredSystem, setHasEnteredSystem] = React.useState(Boolean(selectedRequestId));
  const [assetUrls, setAssetUrls] = React.useState<Record<string, string | undefined>>(embeddedAssetUrls);
  const isAdmin = data.currentUser.roles.some((role) => data.config.allowedAdminRoles.includes(role));

  React.useEffect(() => {
    if (!selectedRequestId) {
      setHasEnteredSystem(false);
    }
  }, [selectedRequestId]);

  React.useEffect(() => {
    let isMounted = true;

    async function loadFirst(names: string[], mimeType: string): Promise<string | undefined> {
      for (const name of names) {
        const resource = await loadResource(name, mimeType);
        if (resource) {
          return resource;
        }
      }

      return undefined;
    }

    async function loadAssets(): Promise<void> {
      const [logo, hero] = await Promise.all([
        loadFirst(["assets/bracell_logo-2020.png", "bracell_logo-2020.png"], "image/png"),
        loadFirst(["assets/ea-innovation-hero.png", "ea-innovation-hero.png"], "image/png")
      ]);

      if (isMounted) {
        setAssetUrls({
          logo: logo ?? embeddedAssetUrls.logo,
          hero: hero ?? embeddedAssetUrls.hero
        });
      }
    }

    loadAssets();

    return () => {
      isMounted = false;
    };
  }, [loadResource]);

  const navItems: NavItem[] = [
    { id: "home", label: "Início", icon: <Home size={18} /> },
    { id: "requests", label: "Solicitações", icon: <Inbox size={18} /> },
    { id: "new", label: "Nova solicitação", icon: <PlusCircle size={18} /> },
    { id: "approvals", label: "Aprovações", icon: <ClipboardCheck size={18} /> },
    { id: "admin", label: "Administração", icon: <Settings size={18} />, adminOnly: true }
  ];
  const visibleNavItems = navItems.filter((item) => !item.adminOnly || isAdmin);

  const filteredRequests = React.useMemo(() => {
    return data.requests.filter((request) => {
      const text = [request.Codigo, request.Title, request.Area, request.Solicitante, request.ResponsavelAtual]
        .join(" ")
        .toLowerCase();
      const matchesQuery = !query || text.includes(query.toLowerCase());
      const matchesStatus = !filters.status || request.Status === filters.status;
      const matchesType = !filters.type || request.Tipo === filters.type;
      const matchesPriority = !filters.priority || request.Prioridade === filters.priority;
      const matchesMine = !filters.onlyMine || request.SolicitanteEmail === data.currentUser.email;
      const matchesPending =
        !filters.pendingAction ||
        request.ResponsavelEmail === data.currentUser.email ||
        data.approvals.some((approval) => approval.requestId === request.ID && approval.approverEmail === data.currentUser.email && approval.status === "Pendente");

      return matchesQuery && matchesStatus && matchesType && matchesPriority && matchesMine && matchesPending;
    });
  }, [data, filters, query]);

  const activeRequest = data.requests.find((request) => request.ID === activeRequestId) ?? data.requests[0];
  const navigableRequests = filteredRequests.length ? filteredRequests : data.requests;
  const activeIndex = activeRequest ? navigableRequests.findIndex((request) => request.ID === activeRequest.ID) : -1;
  const activePageIndex = visibleNavItems.findIndex((item) => item.id === view);
  const currentPage = activePageIndex >= 0 ? visibleNavItems[activePageIndex] : undefined;
  const previousPage = activePageIndex > 0 ? visibleNavItems[activePageIndex - 1] : undefined;
  const nextPage = activePageIndex >= 0 && activePageIndex < visibleNavItems.length - 1 ? visibleNavItems[activePageIndex + 1] : undefined;

  function openRequest(request: PortalRequest): void {
    setActiveRequestId(request.ID);
    setTab("overview");
    setView("details");
  }

  function changeView(nextView: PortalView): void {
    setView(nextView);
    if (nextView !== "details") {
      setTab("overview");
    }
  }

  function goRequest(offset: number): void {
    if (!navigableRequests.length || activeIndex < 0) return;
    const nextIndex = (activeIndex + offset + navigableRequests.length) % navigableRequests.length;
    setActiveRequestId(navigableRequests[nextIndex].ID);
    setTab("overview");
  }

  function goPage(nextView?: PortalView): void {
    if (!nextView) return;
    changeView(nextView);
  }

  function returnToLanding(): void {
    setView("home");
    setTab("overview");
    setHasEnteredSystem(false);
  }

  if (!hasEnteredSystem) {
    return <LandingPage logoUrl={assetUrls.logo} heroUrl={assetUrls.hero} onEnter={() => setHasEnteredSystem(true)} />;
  }

  return (
    <section className="bracell-app" aria-label="Portal Comercial de Venda de Ativos">
      <aside className="bracell-sidebar">
        <div className="bracell-brand">
          <BrandLogo logoUrl={assetUrls.logo} compact />
        </div>
        <nav>
          {visibleNavItems
            .map((item) => (
              <button key={item.id} className={view === item.id ? "nav-item active" : "nav-item"} onClick={() => changeView(item.id)} type="button">
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
        </nav>
        <div className="sidebar-note">
          <ShieldCheck size={18} />
          <span>{data.source === "local-json" ? "Prévia local com JSON" : "Dados recebidos do Power Apps"}</span>
        </div>
      </aside>

      <main className="bracell-main">
        <header className="bracell-header">
          <div>
            <span className="eyebrow">Portal Comercial</span>
            <h1>Portal Comercial de Venda de Ativos</h1>
          </div>
          <div className="user-chip" aria-label="Usuário autenticado">
            <UserAvatar name={data.currentUser.displayName} photoUrl={data.currentUser.photoUrl} />
            <div className="user-meta">
              <strong>{data.currentUser.displayName}</strong>
              <span>{data.currentUser.jobTitle ?? data.currentUser.area}</span>
              <small>{data.currentUser.roles.join(" • ")}</small>
            </div>
          </div>
        </header>

        {data.parseError ? (
          <StatePanel tone="danger" title="Dados recebidos inválidos" text={data.parseError} />
        ) : (
        <div className="bracell-content">
          {view !== "details" && currentPage && (
            <div className="page-stepper" aria-label="Navegação entre páginas">
              <button type="button" className="page-arrow" onClick={() => (previousPage ? goPage(previousPage.id) : returnToLanding())} aria-label={previousPage ? "Página anterior" : "Voltar para landing"}>
                <ChevronLeft size={18} />
                <span>{previousPage?.label ?? "Landing"}</span>
              </button>
              <div className="page-stepper-current">
                <span>Página atual</span>
                <strong>{currentPage.label}</strong>
              </div>
              <button type="button" className="page-landing-button" onClick={returnToLanding}>Landing</button>
              <button type="button" className="page-arrow next" onClick={() => goPage(nextPage?.id)} disabled={!nextPage} aria-label="Próxima página">
                <span>{nextPage?.label ?? "Próxima"}</span>
                <ChevronRight size={18} />
              </button>
            </div>
          )}
          {view === "home" && <HomeView data={data} onOpen={openRequest} />}
            {view === "requests" && (
              <RequestsView
                data={data}
                requests={filteredRequests}
                query={query}
                filters={filters}
                onQueryChange={setQuery}
                onFiltersChange={setFilters}
                onOpen={openRequest}
              />
            )}
            {view === "new" && <NewRequestView data={data} onAction={onAction} onDone={() => changeView("home")} />}
            {view === "details" && activeRequest && (
              <DetailsView
                data={data}
                request={activeRequest}
                tab={tab}
                onTabChange={setTab}
                onAction={onAction}
                onPrevious={navigableRequests.length > 1 ? () => goRequest(-1) : undefined}
                onNext={navigableRequests.length > 1 ? () => goRequest(1) : undefined}
              />
            )}
            {view === "approvals" && <ApprovalsView data={data} onOpen={openRequest} onAction={onAction} />}
            {view === "admin" && <AdminView data={data} />}
          </div>
        )}
      </main>
    </section>
  );
}

function UserAvatar({ name, photoUrl }: { name: string; photoUrl?: string }): React.ReactElement {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  if (photoUrl) {
    return <img className="user-avatar" src={photoUrl} alt={name} />;
  }

  return (
    <div className="user-avatar fallback" aria-hidden="true">
      {initials || <UserCheck size={18} />}
    </div>
  );
}

function HomeView({ data, onOpen }: { data: PortalData; onOpen: (request: PortalRequest) => void }): React.ReactElement {
  const metrics = buildMetrics(data.requests);
  const pending = data.requests.filter(
    (request) => request.ResponsavelEmail === data.currentUser.email || request.SolicitanteEmail === data.currentUser.email && request.Status === "Rascunho"
  );
  const recent = [...data.requests].sort((a, b) => new Date(b.UltimaMovimentacao).getTime() - new Date(a.UltimaMovimentacao).getTime()).slice(0, 6);

  return (
    <div className="screen-stack">
      <div className="metric-grid">
        <MetricCard label="Abertas" value={metrics.open} icon={<LayoutDashboard size={22} />} />
        <MetricCard label="Aguardando aprovação" value={metrics.waitingApproval} icon={<ClipboardCheck size={22} />} />
        <MetricCard label="Devolvidas" value={metrics.returned} icon={<AlertTriangle size={22} />} tone="warning" />
        <MetricCard label="Em venda" value={metrics.inSale} icon={<Archive size={22} />} />
        <MetricCard label="Próximas do vencimento" value={metrics.nearDue} icon={<Timer size={22} />} tone="warning" />
        <MetricCard label="SLA vencido" value={metrics.overdue} icon={<AlertTriangle size={22} />} tone="danger" />
        <MetricCard label="Concluídas" value={metrics.done} icon={<CheckCircle2 size={22} />} tone="success" />
      </div>

      <section className="content-band two-columns">
        <Panel title="Minhas pendências" icon={<PanelLeft size={18} />}>
          {pending.length ? (
            <CompactList requests={pending} onOpen={onOpen} />
          ) : (
            <StatePanel title="Nenhuma pendência" text="Não há solicitações exigindo sua ação neste momento." />
          )}
        </Panel>
        <Panel title="Solicitações recentes" icon={<FileText size={18} />}>
          {recent.length ? <CompactList requests={recent} onOpen={onOpen} /> : <StatePanel title="Sem solicitações" text="A lista ainda não possui registros." />}
        </Panel>
      </section>
    </div>
  );
}

function BrandLogo({ logoUrl, compact }: { logoUrl?: string; compact?: boolean }): React.ReactElement {
  if (logoUrl) {
    return <img className={compact ? "brand-logo compact-logo" : "brand-logo"} src={logoUrl} alt="Bracell" />;
  }

  return <strong className={compact ? "brand-logo-fallback compact-logo" : "brand-logo-fallback"}>Bracell</strong>;
}

function LandingPage({ logoUrl, heroUrl, onEnter }: { logoUrl?: string; heroUrl?: string; onEnter: () => void }): React.ReactElement {
  const heroStyle = heroUrl
    ? {
        backgroundImage: `linear-gradient(90deg, rgba(255, 255, 255, 0.92) 0%, rgba(255, 255, 255, 0.28) 32%, rgba(255, 255, 255, 0) 62%), url("${heroUrl}")`
      }
    : undefined;

  return (
    <section className="landing-page" aria-label="Portal Comercial Bracell">
      <div className="landing-page-copy">
        <BrandLogo logoUrl={logoUrl} />
        <span className="eyebrow">EA Inovation</span>
        <h2>Inteligência aplicada à venda e destinação de ativos</h2>
        <p>
          Uma experiência corporativa para centralizar solicitações, apoiar decisões comerciais, acelerar análises e dar rastreabilidade à desmobilização de materiais, resíduos e bens sem utilização.
        </p>
        <div className="landing-tags" aria-label="Recursos destacados">
          <span>IA no processo</span>
          <span>Rastreabilidade</span>
          <span>Governança comercial</span>
        </div>
        <button className="landing-enter-button" type="button" onClick={onEnter}>
          Acessar sistema
        </button>
      </div>
      <div className="landing-page-visual" style={heroStyle} role="img" aria-label="IA apoiando gestão de ativos industriais" />
    </section>
  );
}

function RequestsView({
  data,
  requests,
  query,
  filters,
  onQueryChange,
  onFiltersChange,
  onOpen
}: {
  data: PortalData;
  requests: PortalRequest[];
  query: string;
  filters: { status: string; type: string; priority: string; onlyMine: boolean; pendingAction: boolean };
  onQueryChange: (value: string) => void;
  onFiltersChange: (value: { status: string; type: string; priority: string; onlyMine: boolean; pendingAction: boolean }) => void;
  onOpen: (request: PortalRequest) => void;
}): React.ReactElement {
  return (
    <div className="screen-stack">
      <div className="toolbar">
        <label className="search-box">
          <Search size={18} />
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Pesquisar por código, título, área ou solicitante" />
        </label>
        <select value={filters.status} onChange={(event) => onFiltersChange({ ...filters, status: event.target.value })}>
          <option value="">Todos os status</option>
          {data.config.statuses.map((status) => <option key={status}>{status}</option>)}
        </select>
        <select value={filters.type} onChange={(event) => onFiltersChange({ ...filters, type: event.target.value })}>
          <option value="">Todos os tipos</option>
          <option>Resíduo</option>
          <option>Inservível</option>
        </select>
        <select value={filters.priority} onChange={(event) => onFiltersChange({ ...filters, priority: event.target.value })}>
          <option value="">Todas as prioridades</option>
          {data.config.priorities.map((priority) => <option key={priority}>{priority}</option>)}
        </select>
        <label className="toggle-line">
          <input type="checkbox" checked={filters.onlyMine} onChange={(event) => onFiltersChange({ ...filters, onlyMine: event.target.checked })} />
          Minhas
        </label>
        <label className="toggle-line">
          <input type="checkbox" checked={filters.pendingAction} onChange={(event) => onFiltersChange({ ...filters, pendingAction: event.target.checked })} />
          Pendentes de ação
        </label>
      </div>

      <Panel title="Consulta de solicitações" icon={<Inbox size={18} />}>
        {requests.length ? <RequestTable requests={requests} onOpen={onOpen} /> : <StatePanel title="Nada encontrado" text="Ajuste os filtros ou confira se há dados recebidos do Power Apps." />}
      </Panel>
    </div>
  );
}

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
  const [form, setForm] = React.useState<NewRequestForm>({
    ...emptyNewRequestForm,
    Area: data.currentUser.area ?? "",
    EmailContato: data.currentUser.email,
    Prioridade: data.config.priorities[0] ?? "Normal"
  });
  const [declared, setDeclared] = React.useState(false);
  const [feedback, setFeedback] = React.useState<{ tone: "info" | "danger"; title: string; text: string } | undefined>();
  const documentRules = data.config.documentRules;

  function updateField(field: keyof NewRequestForm, value: string): void {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetAndClose(): void {
    setForm({ ...emptyNewRequestForm, Area: data.currentUser.area ?? "", EmailContato: data.currentUser.email, Prioridade: data.config.priorities[0] ?? "Normal" });
    setDeclared(false);
    onDone();
  }

  function saveDraft(): void {
    if (!form.Title.trim()) {
      setFeedback({ tone: "danger", title: "Informe o titulo", text: "Para salvar rascunho, preencha pelo menos a identificacao da solicitacao." });
      return;
    }
    onAction({ type: "draft.save", payload: { ...form, status: "draft" } });
    resetAndClose();
  }

  function submitRequest(): void {
    const requiredFields: Array<keyof NewRequestForm> = [
      "Title",
      "Tipo",
      "MotivoDestinacao",
      "Area",
      "ResponsavelArea",
      "Empresa",
      "UnidadePlanta",
      "Prioridade",
      "EmailContato",
      "ResumoSolicitacao",
      "LocalArmazenagem"
    ];
    const hasMissing = requiredFields.some((field) => !form[field].trim());
    const needsUrgency = ["Alta", "Critica", "Crítica"].includes(form.Prioridade);

    if (hasMissing || !declared || (needsUrgency && !form.JustificativaUrgencia.trim())) {
      setFeedback({
        tone: "danger",
        title: "Revise os campos obrigatorios",
        text: "Preencha os dados principais, aceite a declaracao e informe a justificativa quando a prioridade for alta ou critica."
      });
      return;
    }

    onAction({ type: "request.submit", payload: { ...form, declared, status: "submitted" } });
    resetAndClose();
  }

  function cancelRequest(): void {
    onAction({ type: "request.cancel", payload: { ...form, status: "cancelled-local" } });
    resetAndClose();
  }

  return (
    <div className="screen-stack">
      {feedback && <StatePanel tone={feedback.tone} title={feedback.title} text={feedback.text} />}
      <Panel title="Identificacao" icon={<PlusCircle size={18} />}>
        <div className="form-grid">
          <Field label="Titulo ou identificacao" placeholder="Resumo curto da solicitacao" value={form.Title} required onChange={(value) => updateField("Title", value)} />
          <SelectField label="Tipo de solicitacao" options={["Residuo", "Inservivel"]} value={form.Tipo} required onChange={(value) => updateField("Tipo", value)} />
          <SelectField label="Motivo da destinacao" options={["Obsolescencia", "Desmobilizacao", "Sucateamento", "Excesso de estoque", "Sem utilizacao", "Substituicao", "Outro"]} value={form.MotivoDestinacao} required onChange={(value) => updateField("MotivoDestinacao", value)} />
          <Field label="Area solicitante" placeholder="Area" value={form.Area} required onChange={(value) => updateField("Area", value)} />
          <Field label="Responsavel da area" placeholder="Nome do responsavel" value={form.ResponsavelArea} required onChange={(value) => updateField("ResponsavelArea", value)} />
          <Field label="E-mail do responsavel" placeholder="responsavel@bracell.com" value={form.ResponsavelAreaEmail} onChange={(value) => updateField("ResponsavelAreaEmail", value)} />
          <SelectField label="Empresa" options={data.config.companies} value={form.Empresa} required onChange={(value) => updateField("Empresa", value)} />
          <SelectField label="Unidade ou planta" options={data.config.units} value={form.UnidadePlanta} required onChange={(value) => updateField("UnidadePlanta", value)} />
          <SelectField label="Prioridade" options={data.config.priorities} value={form.Prioridade} required onChange={(value) => updateField("Prioridade", value)} />
          <Field label="E-mail de contato" placeholder="nome@bracell.com" value={form.EmailContato} required onChange={(value) => updateField("EmailContato", value)} />
          <Field label="Telefone de contato" placeholder="+55" value={form.TelefoneContato} onChange={(value) => updateField("TelefoneContato", value)} />
          <Field label="Justificativa da urgencia" placeholder="Obrigatoria para prioridade alta ou critica" value={form.JustificativaUrgencia} wide onChange={(value) => updateField("JustificativaUrgencia", value)} />
          <Field label="Resumo da solicitacao" placeholder="Descreva o contexto da venda ou destinacao" value={form.ResumoSolicitacao} required wide multiline onChange={(value) => updateField("ResumoSolicitacao", value)} />
          <Field label="Local de armazenagem" placeholder="Informe onde o material esta disponivel" value={form.LocalArmazenagem} required wide multiline onChange={(value) => updateField("LocalArmazenagem", value)} />
        </div>
      </Panel>

      <Panel title="Documentacao" icon={<FileText size={18} />}>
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
          <span>Declaro que consultei o procedimento aplicavel e que os documentos enviados estao completos, atualizados e correspondem a esta solicitacao.</span>
        </label>
      </Panel>

      <div className="action-bar">
        <button type="button" className="secondary-button" onClick={saveDraft}>Salvar rascunho</button>
        <button type="button" className="primary-button" onClick={submitRequest}>Enviar solicitacao</button>
        <button type="button" className="ghost-button" onClick={cancelRequest}>Cancelar</button>
      </div>
    </div>
  );
}

function DetailsView({
  data,
  request,
  tab,
  onTabChange,
  onAction,
  onPrevious,
  onNext
}: {
  data: PortalData;
  request: PortalRequest;
  tab: string;
  onTabChange: (tab: string) => void;
  onAction: (action: PortalAction) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}): React.ReactElement {
  const documents = data.documents.filter((document) => document.requestId === request.ID);
  const approvals = data.approvals.filter((approval) => approval.requestId === request.ID);
  const messages = data.messages.filter((message) => message.requestId === request.ID);
  const history = data.history.filter((entry) => entry.requestId === request.ID);
  const tabs: Array<[string, string]> = [
    ["overview", "Visão geral"],
    ["documents", "Documentos"],
    ["approvals", "Aprovações"],
    ["communication", "Comunicação"],
    ["history", "Histórico"]
  ];
  const currentTabIndex = Math.max(0, tabs.findIndex(([id]) => id === tab));

  function goTab(offset: number): void {
    const nextIndex = (currentTabIndex + offset + tabs.length) % tabs.length;
    onTabChange(tabs[nextIndex][0]);
  }

  return (
    <div className="screen-stack">
      <div className="detail-hero">
        <button className="hero-nav-arrow" type="button" onClick={onPrevious} disabled={!onPrevious} aria-label="Solicitacao anterior">
          <ChevronLeft size={20} />
        </button>
        <div>
          <span className="eyebrow">{request.Codigo}</span>
          <h2>{request.Title}</h2>
          <p>{request.ResumoSolicitacao}</p>
        </div>
        <StatusBadge status={request.Status} />
        <button className="hero-nav-arrow" type="button" onClick={onNext} disabled={!onNext} aria-label="Proxima solicitacao">
          <ChevronRight size={20} />
        </button>
      </div>
      <div className="tabs">
        <button className="tab-arrow" type="button" onClick={() => goTab(-1)} aria-label="Aba anterior">
          <ChevronLeft size={18} />
        </button>
        {tabs.map(([id, label]) => (
          <button key={id} className={tab === id ? "active" : ""} type="button" onClick={() => onTabChange(id)}>
            {label}
          </button>
        ))}
        <button className="tab-arrow" type="button" onClick={() => goTab(1)} aria-label="Proxima aba">
          <ChevronRight size={18} />
        </button>
      </div>
      {tab === "overview" && <OverviewTab request={request} />}
      {tab === "documents" && <DocumentsTab documents={documents} onAction={(type) => onAction({ type, requestId: request.ID })} />}
      {tab === "approvals" && <ApprovalsTimeline approvals={approvals} />}
      {tab === "communication" && <CommunicationTab messages={messages} onAction={(body) => onAction({ type: "message.send", requestId: request.ID, payload: { body } })} />}
      {tab === "history" && <HistoryTab entries={history} />}
    </div>
  );
}

function ApprovalsView({ data, onOpen, onAction }: { data: PortalData; onOpen: (request: PortalRequest) => void; onAction: (action: PortalAction) => void }): React.ReactElement {
  const approvals = data.approvals.filter((approval) => approval.approverEmail === data.currentUser.email && approval.status === "Pendente");
  const [comments, setComments] = React.useState<Record<string, string>>({});

  function commentFor(approvalId: string): string {
    return comments[approvalId] ?? "";
  }

  function updateComment(approvalId: string, value: string): void {
    setComments((current) => ({ ...current, [approvalId]: value }));
  }

  function sendApprovalAction(type: string, requestId: number, approvalId: string): void {
    onAction({ type, requestId, payload: { comment: commentFor(approvalId).trim() } });
    updateComment(approvalId, "");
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
                    placeholder="Comentario para registrar na solicitacao"
                    value={commentFor(approval.id)}
                    onChange={(event) => updateComment(approval.id, event.target.value)}
                  />
                </div>
                <div className="approval-actions">
                  <button className="ghost-button" type="button" onClick={() => onOpen(request)}>Abrir</button>
                  <button className="secondary-button" type="button" disabled={!commentFor(approval.id).trim()} onClick={() => sendApprovalAction("approval.return", request.ID, approval.id)}>Devolver</button>
                  <button className="danger-button" type="button" disabled={!commentFor(approval.id).trim()} onClick={() => sendApprovalAction("approval.reject", request.ID, approval.id)}>Recusar</button>
                  <button className="primary-button" type="button" onClick={() => sendApprovalAction("approval.approve", request.ID, approval.id)}>Aprovar</button>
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

function AdminView({ data }: { data: PortalData }): React.ReactElement {
  const groups = [
    "Responsáveis e regras de direcionamento",
    "Tipos de solicitação e documentos",
    "Etapas, status e parâmetros de SLA",
    "Usuários, perfis e regras de aprovação",
    "Empresas e unidades habilitadas"
  ];

  return (
    <div className="screen-stack">
      <StatePanel tone="info" title="Administração preparada" text="Esta área está desenhada para receber configurações administráveis na fase de integração." />
      <div className="admin-grid">
        {groups.map((group) => (
          <article className="admin-card" key={group}>
            <Settings size={22} />
            <h3>{group}</h3>
            <p>{data.source === "local-json" ? "Parâmetros exibidos a partir do JSON local." : "Parâmetros recebidos do Power Apps."}</p>
          </article>
        ))}
      </div>
    </div>
  );
}

function OverviewTab({ request }: { request: PortalRequest }): React.ReactElement {
  return (
    <section className="overview-grid">
      <Panel title="Onde está parado" icon={<Timer size={18} />}>
        <div className="stop-card">
          <strong>{request.EtapaAtual}</strong>
          <span>Com {request.ResponsavelAtual}</span>
          <span>{daysSince(request.UltimaMovimentacao)} dias desde a última movimentação</span>
          <p>{request.ProximaAcao}</p>
        </div>
      </Panel>
      <Panel title="Dados principais" icon={<FileText size={18} />}>
        <KeyValue label="Tipo" value={request.Tipo} />
        <KeyValue label="Área" value={request.Area} />
        <KeyValue label="Solicitante" value={request.Solicitante} />
        <KeyValue label="Prioridade" value={request.Prioridade} />
        <KeyValue label="Prazo da etapa" value={formatDate(request.PrazoPrimeiroContato)} />
        <KeyValue label="SLA" value={slaLabel(request)} />
      </Panel>
      <Panel title="Informações comerciais" icon={<Archive size={18} />}>
        <KeyValue label="Modalidade" value={request.ModalidadeVenda} />
        <KeyValue label="Valor estimado" value={formatCurrency(request.ValorEstimadoTotal)} />
        <KeyValue label="Cliente comprador" value={request.ClienteComprador || "Ainda não definido"} />
        <KeyValue label="OV SAP" value={request.NumeroOVSAP || "Pendente"} />
        <KeyValue label="NF" value={request.NumeroNF || "Pendente"} />
      </Panel>
      <Panel title="Local e contato" icon={<MessageSquare size={18} />}>
        <KeyValue label="Local" value={request.LocalArmazenagem} />
        <KeyValue label="E-mail" value={request.EmailContato} />
        <KeyValue label="Telefone" value={request.TelefoneContato} />
      </Panel>
    </section>
  );
}

function DocumentsTab({ documents, onAction }: { documents: PortalDocument[]; onAction: (type: string) => void }): React.ReactElement {
  return (
    <Panel title="Documentos enviados" icon={<FileText size={18} />}>
      {documents.length ? (
        <div className="document-list">
          {documents.map((document) => (
            <article className="document-card" key={document.id}>
              <div>
                <h3>{document.name}</h3>
                <p>{document.type} · Versão {document.version} · {document.author} · {formatDate(document.date)}</p>
                <span className="document-status">{document.status}</span>
              </div>
              <div className="approval-actions">
                <button className="ghost-button" type="button" onClick={() => onAction("document.view")}>Visualizar</button>
                <button className="secondary-button" type="button" onClick={() => onAction("document.replace")}>Substituir</button>
                <button className="danger-button" type="button" onClick={() => onAction("document.correction")}>Solicitar correção</button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <StatePanel title="Sem documentos" text="Nenhum documento foi recebido para esta solicitação." />
      )}
    </Panel>
  );
}

function ApprovalsTimeline({ approvals }: { approvals: PortalApproval[] }): React.ReactElement {
  return (
    <Panel title="Linha do tempo de aprovações" icon={<ClipboardCheck size={18} />}>
      {approvals.length ? approvals.map((approval) => (
        <article className="timeline-item" key={approval.id}>
          <span className="timeline-dot" />
          <div>
            <strong>{approval.stage}</strong>
            <p>{approval.approver} · enviado em {formatDate(approval.sentAt)} · {approval.status}</p>
            {approval.comment && <p>{approval.comment}</p>}
          </div>
        </article>
      )) : <StatePanel title="Sem aprovações" text="A solicitação ainda não possui aprovações registradas." />}
    </Panel>
  );
}

function CommunicationTab({ messages, onAction }: { messages: PortalMessage[]; onAction: (body: string) => void }): React.ReactElement {
  const [body, setBody] = React.useState("");

  function sendMessage(): void {
    const trimmedBody = body.trim();
    if (!trimmedBody) return;
    onAction(trimmedBody);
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
        <button type="button" className="primary-button" disabled={!body.trim()} onClick={sendMessage}>Enviar mensagem</button>
      </div>
    </Panel>
  );
}

function HistoryTab({ entries }: { entries: PortalHistoryEntry[] }): React.ReactElement {
  return (
    <Panel title="Histórico completo" icon={<Timer size={18} />}>
      {entries.length ? entries.map((entry) => (
        <article className="timeline-item" key={entry.id}>
          <span className="timeline-dot" />
          <div>
            <strong>{entry.action}</strong>
            <p>{formatDate(entry.date)} · {entry.author}</p>
            <p>{entry.details}</p>
          </div>
        </article>
      )) : <StatePanel title="Sem histórico" text="Ainda não há movimentações registradas." />}
    </Panel>
  );
}

function RequestTable({ requests, onOpen }: { requests: PortalRequest[]; onOpen: (request: PortalRequest) => void }): React.ReactElement {
  return (
    <div className="table-wrap">
      <table className="request-table">
        <thead>
          <tr>
            <th>Código</th>
            <th>Título</th>
            <th>Tipo</th>
            <th>Área</th>
            <th>Status</th>
            <th>Etapa</th>
            <th>Responsável</th>
            <th>Prazo</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {requests.map((request) => (
            <tr key={request.ID} className={isOverdue(request) ? "overdue-row" : ""}>
              <td>{request.Codigo}</td>
              <td>{request.Title}</td>
              <td>{request.Tipo}</td>
              <td>{request.Area}</td>
              <td><StatusBadge status={request.Status} /></td>
              <td>{request.EtapaAtual}</td>
              <td>{request.ResponsavelAtual}</td>
              <td>{formatDate(request.PrazoConclusao)}</td>
              <td><button type="button" className="ghost-button compact" onClick={() => onOpen(request)}>Abrir</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CompactList({ requests, onOpen }: { requests: PortalRequest[]; onOpen: (request: PortalRequest) => void }): React.ReactElement {
  return (
    <div className="compact-list">
      {requests.map((request) => (
        <button className="compact-item" key={request.ID} type="button" onClick={() => onOpen(request)}>
          <div>
            <strong>{request.Codigo}</strong>
            <span>{request.Title}</span>
          </div>
          <StatusBadge status={request.Status} />
        </button>
      ))}
    </div>
  );
}

function Panel({ title, icon, children }: { title: string; icon: React.ReactNode; children: React.ReactNode }): React.ReactElement {
  return (
    <section className="panel">
      <div className="panel-title">
        {icon}
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function MetricCard({ label, value, icon, tone }: { label: string; value: number; icon: React.ReactNode; tone?: string }): React.ReactElement {
  return (
    <article className={`metric-card ${tone ?? ""}`}>
      <div>{icon}</div>
      <strong>{value}</strong>
      <span>{label}</span>
    </article>
  );
}

function StatusBadge({ status }: { status: RequestStatus }): React.ReactElement {
  const tone = status === "Rascunho" ? "draft" : status === "Concluído" ? "done" : status === "Reprovado" || status === "Cancelado" ? "danger" : status === "Em análise" ? "pending" : "progress";
  return <span className={`status-badge ${tone}`}>{status}</span>;
}

function StatePanel({ title, text, tone }: { title: string; text: string; tone?: "info" | "danger" | "warning" | "success" }): React.ReactElement {
  return (
    <div className={`state-panel ${tone ?? ""}`}>
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  );
}

function Field({
  label,
  placeholder,
  value,
  onChange,
  wide,
  multiline,
  required
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  wide?: boolean;
  multiline?: boolean;
  required?: boolean;
}): React.ReactElement {
  return (
    <label className={wide ? "field wide" : "field"}>
      <span>{label}{required ? " *" : ""}</span>
      {multiline ? (
        <textarea placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} required={required} />
      ) : (
        <input placeholder={placeholder} value={value} onChange={(event) => onChange(event.target.value)} required={required} />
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
      <select value={value} onChange={(event) => onChange(event.target.value)} required={required}>
        <option value="">Selecione</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function KeyValue({ label, value }: { label: string; value: string }): React.ReactElement {
  return (
    <div className="key-value">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function buildMetrics(requests: PortalRequest[]): Record<string, number> {
  return {
    open: requests.filter((request) => !["Concluído", "Cancelado"].includes(request.Status)).length,
    waitingApproval: requests.filter((request) => request.EtapaAtual.includes("Aprovação")).length,
    returned: requests.filter((request) => request.Status === "Reprovado").length,
    inSale: requests.filter((request) => request.Status === "Em venda").length,
    nearDue: requests.filter((request) => !isOverdue(request) && daysUntil(request.PrazoConclusao) <= 3).length,
    overdue: requests.filter(isOverdue).length,
    done: requests.filter((request) => request.Status === "Concluído").length
  };
}

function isOverdue(request: PortalRequest): boolean {
  return !["Concluído", "Cancelado"].includes(request.Status) && new Date(request.PrazoConclusao).getTime() < today.getTime();
}

function daysUntil(value: string): number {
  return Math.ceil((new Date(value).getTime() - today.getTime()) / 86400000);
}

function daysSince(value: string): number {
  return Math.max(0, Math.floor((today.getTime() - new Date(value).getTime()) / 86400000));
}

function slaLabel(request: PortalRequest): string {
  if (request.Status === "Concluído") {
    return new Date(request.DataConclusao ?? request.Modified).getTime() <= new Date(request.PrazoConclusao).getTime() ? "Concluído no prazo" : "Concluído fora do prazo";
  }

  if (isOverdue(request)) {
    return "Em atraso";
  }

  return daysUntil(request.PrazoConclusao) <= 3 ? "Próximo do vencimento" : "Dentro do prazo";
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(value));
}

function formatCurrency(value?: number): string {
  if (!value) {
    return "Ainda não informado";
  }

  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}
