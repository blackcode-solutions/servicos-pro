# Serviços Pro — Painel Admin (Next.js + Supabase)

Projeto convertido das telas/componentes fornecidos para uma estrutura Next.js App Router.

## Rotas

- `/dashboard`
- `/usuarios`
- `/prestadores`
- `/prestadores/[id]`
- `/solicitacoes`
- `/solicitacoes/[id]`
- `/servicos`
- `/categorias`
- `/avaliacoes`
- `/denuncias`
- `/financeiro`
- `/planos`
- `/pagamentos`
- `/relatorios`
- `/notificacoes`
- `/logs`
- `/configuracoes`

A rota `/` redireciona para `/dashboard`.

## Instalação

```bash
npm install
cp .env.example .env.local
npm run dev
```

Preencha:

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

O painel usa a ANON key. Não coloque `service_role` no frontend.

## Dados

`lib/data.ts` tenta consultar o Supabase quando as variáveis estão configuradas. Se não estiverem, usa `lib/mock-data.ts`, permitindo abrir a interface imediatamente.

Para que os dados reais apareçam no painel administrativo, as policies RLS do seu projeto precisam permitir que o usuário autenticado com perfil de administrador leia/gerencie as tabelas correspondentes.

## Observação

As telas originais tinham alguns controles apenas visuais, como busca, filtros, paginação e botões de ação. Eles foram preservados como componentes visuais. A camada de negócio criada anteriormente pode ser conectada a esses controles para executar mutations no Supabase.

Operações administrativas sensíveis devem ser protegidas por RLS e, para operações atômicas, preferencialmente por RPC/Edge Functions.
