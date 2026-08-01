# Portal Comercial de Venda de Ativos

Controle PCF React para Power Apps Canvas, criado para o Portal Comercial de Venda e Destinação de Ativos da Bracell.

## Estrutura

- `PortalComercial/`: controle PCF React.
- `Solutions/PortalComercialVendaAtivos/`: projeto de solução Dataverse.
- `docs/sharepoint-mapping.md`: mapeamento entre o PCF e a lista SharePoint `solicitacaoVenda`.
- `listasharepoint.md`: referência das colunas da lista SharePoint.

## Desenvolvimento local

```powershell
npm install
npm run build
npm start
```

O harness local normalmente abre em:

```text
http://localhost:8181
```

## Empacotamento

```powershell
dotnet build .\Solutions\PortalComercialVendaAtivos\PortalComercialVendaAtivos.cdsproj /restore /p:SolutionPackageType=Unmanaged
dotnet build .\Solutions\PortalComercialVendaAtivos\PortalComercialVendaAtivos.cdsproj /restore /p:SolutionPackageType=Managed
```

Os zips gerados em `bin/`/`dist/` não são versionados.

## Dados

O pacote não sobe com solicitações mockadas. O PCF espera receber dados do Power Apps via:

- `currentUserJson`
- `requestsJson`
- `configJson`
- `selectedRequestId`

As ações do componente saem por:

- `currentActionJson`
