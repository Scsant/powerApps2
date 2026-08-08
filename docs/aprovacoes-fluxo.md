# Fluxo de aprovação de demandas — premissas e fórmulas Power Fx

> Complementa `docs/plano-dados-reais-e-escrita.md` (seção E.4). O componente PCF (`PortalComercial/src/dataAdapter.ts`,
> função `buildApprovals`) agora sintetiza `data.approvals` a partir dos campos que já existem em
> `PortalRequest` — nenhuma lista SharePoint nova foi criada. Este documento cobre a parte que o PCF
> **não pode fazer sozinho**: gravar a decisão de volta no SharePoint e avançar a etapa/responsável.
> Isso é configurado manualmente no `OnChange` do componente, no Power Apps Studio — não é código
> deste repositório e não pode ser testado por mim (Claude Code). Use o checklist da seção 4 para validar.

Escopo: apenas as duas etapas que já têm colunas dedicadas na lista `solicitacaoVenda` —
**Aprovação gestor** e **Aprovação Comercial**. "Aprovação CoA" e "Aprovação final" não têm colunas
hoje e ficam fora de escopo.

---

## 1. Premissas assumidas (confirme antes de colar as fórmulas)

Como isso não é testável por mim, cada regra abaixo é uma decisão de negócio que você deve validar
contra o processo real da Bracell antes de publicar. Se alguma estiver errada, ajuste o bloco de
`Patch` correspondente na seção 3.

- [ ] **Quem age em cada etapa**: `ResponsavelAtual`/`ResponsavelEmail` da solicitação é sempre quem
      deve decidir a aprovação pendente daquele momento (é o mesmo campo que já aparece em "Onde está
      parado" na tela de detalhes). Não criamos coluna nova de e-mail de aprovador.
- [ ] **Gestor aprova → vai para Comercial**: `EtapaAtual` muda para "Aprovação Comercial" e
      `ResponsavelAtual` passa a ser o campo `AprovadorComercial` **se ele já estiver preenchido** no
      registro (alguém pré-atribuiu o aprovador comercial antes); senão, cai no aprovador comercial
      padrão da coleção `colAprovadorComercialPadrao` (seção 2).
- [ ] **Comercial aprova → segue o fluxo**: `EtapaAtual` muda para "Coleta de propostas" e `Status`
      muda para "Aprovado". O responsável não muda (o time comercial segue dono da negociação).
- [ ] **Reprovar (qualquer etapa)**: `Status` vira "Reprovado", a etapa (`EtapaAtual`) permanece onde
      reprovou (fica visível qual gate matou a solicitação), e `ResponsavelAtual` volta para o
      `Solicitante` (quem abriu o pedido precisa ver e agir sobre a reprovação).
- [ ] **Devolver (qualquer etapa)**: a lista `solicitacaoVenda` **não tem opção "Devolvido"** nas
      colunas `StatusAprovGestor`/`StatusAprovComercial` (só Pendente/Aprovado/Reprovado/Não
      aplicável — ver `listasharepoint.md`), então a fórmula **não mexe nesse campo de status**. Ela só
      grava o comentário (`ComentarioGestor`/`ComentarioComercial`), regride `EtapaAtual` uma etapa
      (devolução do gate Gestor volta para "Avaliação técnica"; devolução do gate Comercial volta para
      "Aprovação gestor", ou seja, passa pelo gestor de novo) e devolve `ResponsavelAtual` para o
      `Solicitante`. No lado de leitura (`dataAdapter.ts`), o status "Devolvido" é **inferido** — vale
      testar de verdade (ver checklist da seção 4) para confirmar que a heurística bate com o dado real.

---

## 2. `App.OnStart` — coleção de aprovador comercial padrão

Adicione ao lado da coleção `colAdministradores` já existente (`docs/plano-dados-reais-e-escrita.md`
seção E.3). **Troque o e-mail placeholder pelo aprovador comercial real** antes de publicar:

> **Separador de encadeamento**: se este `ClearCollect` for a única instrução em `App.OnStart`, use só
> `;` internamente (já está certo abaixo). Se você já tiver outras instruções soltas em `App.OnStart`
> (por exemplo, o `ClearCollect(colAdministradores; ...)` de `docs/plano-dados-reais-e-escrita.md`
> seção E.3), separe as duas instruções com `;;` (duplo) — o separador decimal deste Power Apps é
> vírgula, e nesse caso o operador de encadeamento entre instruções é `;;`, não `;`. Exemplo:
> `ClearCollect(colAdministradores; ...);; ClearCollect(colAprovadorComercialPadrao; ...)`.

```
ClearCollect(
    colAprovadorComercialPadrao;
    {
        Claims: "i:0#.f|membership|" & Lower("comercial.padrao@bracell.com");
        DisplayName: "Equipe Comercial";
        Email: "comercial.padrao@bracell.com";
        Department: "";
        JobTitle: "";
        Picture: ""
    }
)
```

---

## 3. `OnChange` do componente — Switch completo

Selecione `PortalComercial3`, propriedade `OnChange`, e cole (substitui o bloco de
`docs/plano-dados-reais-e-escrita.md` E.4 — mantém `request.submit`/`draft.save` como já estavam,
troca as aprovações). **Atenção**: usa `;` como separador de lista/argumento em TODO lugar, inclusive
entre o valor de cada `Switch`/case e seu resultado — a versão anterior deste documento tinha `,`
sobrando depois de cada case (`"request.submit",` etc.), o que gera o erro "Caracteres inesperados" no
Studio. Corrigido abaixo. Também usa `UsuáriosdoOffice365` (nome do conector Office 365 Users
localizado neste Studio em pt-BR) em vez de `Office365Users` — confira no painel **Dados** o nome
exato da conexão nesta tela; se estiver diferente, ajuste todas as ocorrências antes de colar.

> **Escopo de registro**: dentro de `{ acao: ...; registro: ... }`, o campo `registro` não pode
> referenciar `acao` — campos de um mesmo registro não se enxergam entre si em Power Fx. Por isso a
> fórmula usa dois `With` aninhados: o de fora define `acao`, o de dentro define `registro` já podendo
> usar `acao` (que agora é uma variável de escopo externo, não um campo irmão). Repare no `)` extra no
> final da fórmula, fechando esse `With` adicional.

```
With(
    { acao: ParseJSON(PortalComercial3.currentActionJson) };
    With(
        { registro: LookUp(solicitacaoVenda; ID = Value(Text(acao.requestId))) };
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
        );

        "approval.approve";
        Switch(
            Text(registro.EtapaAtual.Value);

            "Aprovação gestor";
            Patch(
                solicitacaoVenda;
                registro;
                {
                    StatusAprovGestor: { Value: "Aprovado" };
                    DataAprovGestor: Now();
                    ComentarioGestor: Text(acao.payload.comment);
                    AprovadorGestor: {
                        Claims: "i:0#.f|membership|" & Lower(UsuáriosdoOffice365.MyProfile().Mail);
                        DisplayName: UsuáriosdoOffice365.MyProfile().DisplayName;
                        Email: UsuáriosdoOffice365.MyProfile().Mail;
                        Department: "";
                        JobTitle: "";
                        Picture: ""
                    };
                    EtapaAtual: { Value: "Aprovação Comercial" };
                    ResponsavelAtual: If(!IsBlank(registro.AprovadorComercial); registro.AprovadorComercial; First(colAprovadorComercialPadrao))
                }
            );

            "Aprovação Comercial";
            Patch(
                solicitacaoVenda;
                registro;
                {
                    StatusAprovComercial: { Value: "Aprovado" };
                    DataAprovComercial: Now();
                    ComentarioComercial: Text(acao.payload.comment);
                    AprovadorComercial: {
                        Claims: "i:0#.f|membership|" & Lower(UsuáriosdoOffice365.MyProfile().Mail);
                        DisplayName: UsuáriosdoOffice365.MyProfile().DisplayName;
                        Email: UsuáriosdoOffice365.MyProfile().Mail;
                        Department: "";
                        JobTitle: "";
                        Picture: ""
                    };
                    EtapaAtual: { Value: "Coleta de propostas" };
                    Status: { Value: "Aprovado" }
                }
            )
        );

        "approval.reject";
        Switch(
            Text(registro.EtapaAtual.Value);

            "Aprovação gestor";
            Patch(
                solicitacaoVenda;
                registro;
                {
                    StatusAprovGestor: { Value: "Reprovado" };
                    DataAprovGestor: Now();
                    ComentarioGestor: Text(acao.payload.comment);
                    Status: { Value: "Reprovado" };
                    ResponsavelAtual: registro.Solicitante
                }
            );

            "Aprovação Comercial";
            Patch(
                solicitacaoVenda;
                registro;
                {
                    StatusAprovComercial: { Value: "Reprovado" };
                    DataAprovComercial: Now();
                    ComentarioComercial: Text(acao.payload.comment);
                    Status: { Value: "Reprovado" };
                    ResponsavelAtual: registro.Solicitante
                }
            )
        );

        "approval.return";
        Switch(
            Text(registro.EtapaAtual.Value);

            "Aprovação gestor";
            Patch(
                solicitacaoVenda;
                registro;
                {
                    ComentarioGestor: Text(acao.payload.comment);
                    EtapaAtual: { Value: "Avaliação técnica" };
                    ResponsavelAtual: registro.Solicitante
                }
            );

            "Aprovação Comercial";
            Patch(
                solicitacaoVenda;
                registro;
                {
                    ComentarioComercial: Text(acao.payload.comment);
                    EtapaAtual: { Value: "Aprovação gestor" };
                    ResponsavelAtual: registro.Solicitante
                }
            )
        )

        /* "message.send", "request.cancel", "document.*": sem ação de gravação por enquanto — ver
           seção G de docs/plano-dados-reais-e-escrita.md */
        )
    )
)
```

**Ponto de atenção (Pessoa/`Patch`)**: assim como no plano original, o formato
`{Claims, DisplayName, Email, Department, JobTitle, Picture}` é o padrão pra gravar coluna Pessoa via
fórmula — teste criando uma aprovação de teste e confira se `AprovadorGestor`/`AprovadorComercial`
gravam certo. Se o conector reclamar, a alternativa mais confiável é usar um controle nativo "Combo
Box (Pessoas)" em vez de montar o objeto manualmente.

---

## 4. Checklist de teste manual

Não pode ser testado por mim — siga isto no Power Apps/SharePoint depois de colar as fórmulas:

- [ ] Abra uma solicitação parada em "Aprovação gestor" logado como o usuário do `ResponsavelAtual`
      dela → confirme que ela aparece na tela "Aprovações" com a etapa e o resumo certos.
- [ ] Aprove com um comentário → confira no SharePoint que `StatusAprovGestor = Aprovado`,
      `AprovadorGestor` foi preenchido com quem aprovou, `EtapaAtual` virou "Aprovação Comercial", e
      `ResponsavelAtual` virou o `AprovadorComercial` pré-atribuído (se havia) ou o padrão de
      `colAprovadorComercialPadrao`. Recarregue o componente e confira que a linha do tempo agora
      mostra duas entradas (Gestor resolvido, Comercial pendente).
- [ ] Aprove o gate Comercial → confirme que `Status` virou "Aprovado" e `EtapaAtual` virou "Coleta de
      propostas".
- [ ] Reprove em qualquer gate → confirme `Status = "Reprovado"` e que `ResponsavelAtual` voltou para
      o `Solicitante`.
- [ ] Devolva (com comentário) em qualquer gate → confirme que `EtapaAtual` regrediu conforme a seção
      1, `ResponsavelAtual` voltou para o `Solicitante`, e — o ponto crítico — recarregue o componente
      e confirme que a linha do tempo mostra "Devolvido" (não "Pendente" nem em branco) para aquele
      gate, validando a heurística de `dataAdapter.ts`.
