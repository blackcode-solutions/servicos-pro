# O que mudou — dados reais de transações + comissão configurável

## Diagnóstico
O painel admin (este projeto) lia os pagamentos de uma tabela `transactions`
legada que **nunca é alimentada** pelo fluxo real de cobrança do app
(Asaas). Esse mesmo bug já tinha sido corrigido do lado do app do
prestador (`lib/supabase/prestador.ts`, ver `supabase/PAGAMENTOS.md`), mas
não aqui no admin — por isso Pagamentos/Financeiro sempre pareciam vazios
ou com números que não batiam com a realidade.

A comissão da plataforma **já existe e já é dinâmica** no banco
(`platform_settings.platform_commission_pct`, padrão 15%), e já é lida em
tempo real pela Edge Function `create-charge` a cada cobrança nova — ou
seja, o app não precisou de nenhuma alteração. Só faltava uma tela no
admin pra editar esse valor.

## Arquivos alterados

- `lib/data.ts`
  - `getTransactions()` — agora lê de `service_charges` (cobrança real por
    solicitação) com join no prestador/cliente, em vez de `transactions`.
  - `getFinanceStats()` — faturamento bruto, comissões e valor repassado
    aos prestadores calculados a partir de `service_charges`.
  - `getRevenueByCategory()` — mesma correção (usada em Dashboard e
    Relatórios).
  - `getProviderStats()` — receita do prestador via `service_charges`.
  - `getWithdrawals()` (novo) — saques reais dos prestadores.

- `lib/actions.ts`
  - `updatePlatformSettingAction(key, formData)` (novo) — server action que
    grava qualquer chave de `platform_settings` (comissão, gateway ativo,
    horas de carência, etc.), com validação de faixa pra campos numéricos.

- `components/badge.tsx` — novos status mapeados: `pago`,
  `aguardando_pagamento`, `estorno_solicitado`, `estornado`, `solicitado`,
  `processando`, `cancelado`.

- `components/commission-form.tsx` (novo) — form inline pra editar a
  comissão (%) na tela Financeiro.
- `components/setting-row.tsx` (novo) — form genérico reutilizável pra
  editar qualquer chave de `platform_settings` na tela Configurações
  (texto, número, boolean ou select).

- `app/financeiro/page.tsx` — cards com números reais + form de comissão +
  tabela de últimas cobranças (bruto/comissão/líquido/método/status) +
  tabela de saques.
- `app/pagamentos/page.tsx` — tabela reescrita com as colunas reais de
  `service_charges`.
- `app/configuracoes/page.tsx` — deixou de ser somente leitura; agora é um
  formulário editável (comissão, gateway ativo, carência de saque e as
  demais configurações gerais).

## Como testar
1. Configure `NEXT_PUBLIC_SUPABASE_URL` e `SUPABASE_SERVICE_ROLE_KEY` no
   `.env` do admin (se ainda não estiver configurado — sem isso o app cai
   no mock e nada disso aparece).
2. Rode alguns pagamentos de teste no app (sandbox do Asaas) pra ter linhas
   em `service_charges`.
3. Abra `/financeiro` e `/pagamentos` no admin — devem aparecer as
   cobranças reais.
4. Em `/financeiro` ou `/configuracoes`, mude o valor de "Comissão da
   plataforma" e salve. A próxima cobrança criada pelo app (`create-charge`)
   já vai usar o novo percentual — não precisa fazer deploy de nada.

## O que eu NÃO mexi
- Nenhum arquivo do app (Expo) precisou de alteração — a leitura da
  comissão já era dinâmica lá.
- Não criei tabela nova nem migration nova — só passei a ler/escrever nas
  tabelas que já existem (`service_charges`, `withdrawals`,
  `platform_settings`).
