// ============================================================================
// Dados simulados — mesmo formato das tabelas em schema.sql.
// Usado por lib/data.ts enquanto o Supabase não está configurado.
// ============================================================================

export const dashboardStats = {
  usuarios: { value: 1250, delta: "+13%" },
  prestadores: { value: 850, delta: "+8%" },
  solicitacoes: { value: 3450, delta: "+18%" },
  servicosConcluidos: { value: 2890, delta: "+15%" },
};

export const weeklyRequests = [
  { day: "12 Mai", value: 420 },
  { day: "13 Mai", value: 380 },
  { day: "14 Mai", value: 610 },
  { day: "15 Mai", value: 520 },
  { day: "16 Mai", value: 690 },
  { day: "17 Mai", value: 540 },
  { day: "18 Mai", value: 720 },
];

export const revenueByCategory = [
  { name: "Casa", value: 16450 },
  { name: "Automotivo", value: 12300 },
  { name: "Tecnologia", value: 7000 },
  { name: "Serviços Pessoais", value: 5820 },
  { name: "Eventos", value: 1260 },
];

export const categories = [
  { id: "cat-1", name: "Casa", icon: "home", description: "Serviços para sua casa", providerCount: 450, status: "ativo" },
  { id: "cat-2", name: "Automotivo", icon: "car", description: "Serviços para seu veículo", providerCount: 220, status: "ativo" },
  { id: "cat-3", name: "Tecnologia", icon: "cpu", description: "Suporte e manutenção", providerCount: 150, status: "ativo" },
  { id: "cat-4", name: "Serviços Pessoais", icon: "heart", description: "Cuidados e bem-estar", providerCount: 180, status: "ativo" },
  { id: "cat-5", name: "Eventos", icon: "party-popper", description: "Produção e organização", providerCount: 80, status: "ativo" },
  { id: "cat-6", name: "Outros", icon: "grid", description: "Diversos serviços", providerCount: 120, status: "ativo" },
];

export const clientProfiles = [
  { id: "cli-1", full_name: "Maria Silva", email: "maria@email.com", phone: "(11) 99999-0001", status: "ativo", city: "São Paulo", state: "SP", created_at: "2024-05-18" },
  { id: "cli-2", full_name: "João Santos", email: "joao@email.com", phone: "(11) 99999-0002", status: "ativo", city: "São Paulo", state: "SP", created_at: "2024-05-18" },
  { id: "cli-3", full_name: "Ana Oliveira", email: "ana@email.com", phone: "(11) 99999-0003", status: "ativo", city: "Campinas", state: "SP", created_at: "2024-05-17" },
  { id: "cli-33", full_name: "Ana Oliveira", email: "ana@email.com", phone: "(11) 99999-0003", status: "ativo", city: "Campinas", state: "SP", created_at: "2024-05-17" },
  { id: "cli-13", full_name: "Ana Oliveira", email: "ana@email.com", phone: "(11) 99999-0003", status: "ativo", city: "Campinas", state: "SP", created_at: "2024-05-17" },
  { id: "cli-23", full_name: "Ana Oliveira", email: "ana@email.com", phone: "(11) 99999-0003", status: "ativo", city: "Campinas", state: "SP", created_at: "2024-05-17" },

  { id: "cli-4", full_name: "Fernanda Lima", email: "fernanda@email.com", phone: "(11) 99999-0004", status: "pendente", city: "Santos", state: "SP", created_at: "2024-05-16" },
];

export const providers = [
  {
    id: "prov-1",
    full_name: "João Eletricista",
    email: "joao@eletrica.com",
    phone: "(11) 99999-0000",
    headline: "Eletricista Predial",
    category: "Elétrica",
    status: "ativo",
    verification_status: "verificado",
    rating_avg: 4.9,
    rating_count: 128,
    completed_services_count: 214,
    years_experience: 8,
    emits_invoice: true,
    city: "São Paulo",
    state: "SP",
    description: "Eletricista com mais de 8 anos de experiência em instalações residenciais e comerciais.",
    specialties: ["Instalação elétrica", "Manutenção preventiva", "Quadros de distribuição", "Tomadas e interruptores"],
    created_at: "2024-03-10",
  },
  { id: "prov-2", full_name: "Carlos Encanador", email: "carlos@encanador.com", phone: "(11) 99999-0005", headline: "Encanador", category: "Encanador", status: "ativo", verification_status: "verificado", rating_avg: 4.8, rating_count: 95, completed_services_count: 160, years_experience: 6, emits_invoice: false, city: "São Paulo", state: "SP", description: "Especialista em reparos hidráulicos residenciais.", specialties: ["Vazamentos", "Instalação de torneiras"], created_at: "2024-02-02" },
  { id: "prov-3", full_name: "Pedro Pintor", email: "pedro@pinturas.com", phone: "(11) 99999-0006", headline: "Pintor", category: "Pintor", status: "pendente", verification_status: "pendente", rating_avg: 4.7, rating_count: 88, completed_services_count: 140, years_experience: 5, emits_invoice: false, city: "Guarulhos", state: "SP", description: "Pintura residencial e comercial.", specialties: ["Pintura interna", "Textura"], created_at: "2024-04-01" },
  { id: "prov-4", full_name: "Lucas Técnico", email: "lucas@tec.com", phone: "(11) 99999-0007", headline: "Técnico de Instalação", category: "Instalação", status: "ativo", verification_status: "verificado", rating_avg: 4.6, rating_count: 72, completed_services_count: 110, years_experience: 4, emits_invoice: true, city: "São Paulo", state: "SP", description: "Instalação de eletrodomésticos e ar-condicionado.", specialties: ["Ar-condicionado", "Eletrodomésticos"], created_at: "2024-01-20" },
  { id: "prov-5", full_name: "Rafael Gesseiro", email: "rafael@gesso.com", phone: "(11) 99999-0008", headline: "Gesseiro", category: "Gesso", status: "ativo", verification_status: "pendente", rating_avg: 4.5, rating_count: 60, completed_services_count: 90, years_experience: 3, emits_invoice: false, city: "Osasco", state: "SP", description: "Forros e sancas de gesso.", specialties: ["Forro de gesso", "Sanca"], created_at: "2024-03-22" },
  { id: "prov-6", full_name: "Fernando Marceneiro", email: "fernando@marcenaria.com", phone: "(11) 99999-0009", headline: "Marceneiro", category: "Marcenaria", status: "ativo", verification_status: "verificado", rating_avg: 4.4, rating_count: 45, completed_services_count: 70, years_experience: 10, emits_invoice: true, city: "São Paulo", state: "SP", description: "Móveis planejados e reparos.", specialties: ["Móveis planejados"], created_at: "2023-11-11" },
  { id: "prov-7", full_name: "Bruno Mecânico", email: "bruno@mecanica.com", phone: "(11) 99999-0010", headline: "Mecânico Automotivo", category: "Mecânica", status: "bloqueado", verification_status: "verificado", rating_avg: 4.6, rating_count: 55, completed_services_count: 130, years_experience: 12, emits_invoice: true, city: "São Paulo", state: "SP", description: "Manutenção automotiva geral.", specialties: ["Revisão", "Freios"], created_at: "2023-09-05" },
  { id: "prov-8", full_name: "Tiago Jardineiro", email: "tiago@jardins.com", phone: "(11) 99999-0011", headline: "Jardineiro", category: "Jardinagem", status: "ativo", verification_status: "verificado", rating_avg: 4.7, rating_count: 35, completed_services_count: 65, years_experience: 7, emits_invoice: false, city: "São Paulo", state: "SP", description: "Manutenção de jardins e paisagismo.", specialties: ["Paisagismo", "Poda"], created_at: "2024-02-14" },
];

export const serviceRequests = [
  {
    id: "req-320",
    client: "Maria Silva",
    clientPhone: "(11) 99999-8888",
    provider: "João Eletricista",
    category: "Elétrica",
    specialty: "Instalação elétrica",
    description: "Preciso instalar 3 tomadas e 2 pontos de luz na sala.",
    status: "em_andamento",
    budgetMin: 200,
    budgetMax: 300,
    agreedPrice: 250,
    address: "Rua das Flores, 123 — São Paulo, SP",
    desiredDate: "2024-05-20",
    desiredPeriod: "Manhã",
    createdAt: "2024-05-18T09:30:00",
    timeline: [
      { label: "Solicitação criada", date: "16/05/2024 09:30", done: true },
      { label: "Aceita pelo prestador", date: "16/05/2024 10:15", done: true },
      { label: "Em andamento", date: "18/05/2024 09:00", done: true },
      { label: "Concluída", date: "", done: false },
    ],
  },
  { id: "req-319", client: "João Santos", clientPhone: "(11) 99999-8887", provider: "Carlos Encanador", category: "Casa", specialty: "Encanamento", description: "Vazamento na cozinha.", status: "aguardando_aceite", budgetMin: 100, budgetMax: 180, agreedPrice: null, address: "Av. Paulista, 900 — São Paulo, SP", desiredDate: "2024-05-19", desiredPeriod: "Tarde", createdAt: "2024-05-17T14:00:00", timeline: [] },
  { id: "req-318", client: "Ana Oliveira", clientPhone: "(11) 99999-8886", provider: "Pedro Pintor", category: "Casa", specialty: "Pintura", description: "Pintura de dois quartos.", status: "concluido", budgetMin: 600, budgetMax: 900, agreedPrice: 780, address: "Rua Augusta, 500 — Campinas, SP", desiredDate: "2024-05-10", desiredPeriod: "Manhã", createdAt: "2024-05-08T11:00:00", timeline: [] },
  { id: "req-317", client: "Fernanda Lima", clientPhone: "(11) 99999-8885", provider: "Lucas Técnico", category: "Tecnologia", specialty: "Instalação de ar-condicionado", description: "Instalar split 12000 BTUs.", status: "recusado", budgetMin: 150, budgetMax: 250, agreedPrice: null, address: "Rua do Sol, 45 — Santos, SP", desiredDate: "2024-05-15", desiredPeriod: "Tarde", createdAt: "2024-05-14T16:20:00", timeline: [] },
  { id: "req-316", client: "Rafael Souza", clientPhone: "(11) 99999-8884", provider: "Beatriz Diarista", category: "Casa", specialty: "Limpeza residencial", description: "Limpeza completa do apartamento.", status: "cancelado_cliente", budgetMin: 180, budgetMax: 220, agreedPrice: 200, address: "Rua Vergueiro, 210 — São Paulo, SP", desiredDate: "2024-05-16", desiredPeriod: "Manhã", createdAt: "2024-05-15T08:00:00", timeline: [] },
  { id: "req-315", client: "Camila Rocha", clientPhone: "(11) 99999-8883", provider: "Diego Jardineiro", category: "Casa", specialty: "Jardinagem", description: "Poda de árvores e grama.", status: "cancelado_prestador", budgetMin: 120, budgetMax: 200, agreedPrice: 160, address: "Rua Oscar Freire, 88 — São Paulo, SP", desiredDate: "2024-05-14", desiredPeriod: "Tarde", createdAt: "2024-05-13T10:00:00", timeline: [] },
];

// Cancelamentos com taxa de manutenção (depois que o prestador chegou) —
// ver supabase/migrations/007_cancelamento_com_taxa.sql no projeto do app.
export const requestCancellations = [
  {
    id: "cancel-1",
    request_id: "req-316",
    requestId: "req-316",
    client: "Rafael Souza",
    provider: "Beatriz Diarista",
    cancelled_by: "cliente",
    cancelled_by_user_id: "user-mock-1",
    reason_code: "valor_acima_esperado",
    reason_text: null,
    service_amount: 200,
    fee_pct: 10,
    fee_amount: 20,
    fee_charged_to: "cliente",
    fee_status: "pago",
    client_already_paid: false,
    client_refunded: false,
    created_at: "2024-05-15T11:20:00",
  },
  {
    id: "cancel-2",
    request_id: "req-315",
    requestId: "req-315",
    client: "Camila Rocha",
    provider: "Diego Jardineiro",
    cancelled_by: "prestador",
    cancelled_by_user_id: "user-mock-2",
    reason_code: "problema_veiculo",
    reason_text: null,
    service_amount: 160,
    fee_pct: 10,
    fee_amount: 16,
    fee_charged_to: "prestador",
    fee_status: "pendente",
    client_already_paid: true,
    client_refunded: true,
    created_at: "2024-05-14T13:45:00",
  },
  {
    id: "cancel-3",
    request_id: "req-320",
    requestId: "req-320",
    client: "Maria Silva",
    provider: "João Eletricista",
    cancelled_by: "cliente",
    cancelled_by_user_id: "user-mock-3",
    reason_code: "outro",
    reason_text: "Cliente viajou de última hora e não pôde receber o prestador.",
    service_amount: 250,
    fee_pct: 10,
    fee_amount: 25,
    fee_charged_to: "cliente",
    fee_status: "dispensado",
    client_already_paid: true,
    client_refunded: false,
    created_at: "2024-05-18T10:05:00",
  },
];

export const reviews = [
  { id: "rev-1", reviewer: "Maria Silva", reviewee: "João Eletricista", overallRating: 5, comment: "Excelente profissional. Muito educado e fez um ótimo trabalho.", status: "respondida", createdAt: "2024-05-18" },
  { id: "rev-2", reviewer: "João Santos", reviewee: "Carlos Encanador", overallRating: 4.5, comment: "Chegou no horário e resolveu o problema rapidamente.", status: "respondida", createdAt: "2024-05-18" },
  { id: "rev-3", reviewer: "Ana Oliveira", reviewee: "Pedro Pintor", overallRating: 5, comment: "Serviço impecável, super recomendo!", status: "pendente", createdAt: "2024-05-17" },
  { id: "rev-4", reviewer: "Bruno Lima", reviewee: "Lucas Técnico", overallRating: 4, comment: "Bom atendimento, mas demorou um pouco.", status: "respondida", createdAt: "2024-05-16" },
];

export const reports = [
  { id: "25", type: "comportamento", reporter: "Maria Silva", reported: "João Eletricista", status: "em_analise", createdAt: "16/05/2024", description: "Cliente relatou atraso sem aviso prévio." },
  { id: "24", type: "servico_nao_realizado", reporter: "João Santos", reported: "Carlos Encanador", status: "em_analise", createdAt: "16/05/2024", description: "Serviço não foi concluído conforme combinado." },
  { id: "23", type: "cobranca_indevida", reporter: "Ana Oliveira", reported: "Pedro Pintor", status: "resolvida", createdAt: "17/05/2024", description: "Cobrança acima do orçamento aprovado." },
  { id: "22", type: "comportamento", reporter: "Fernanda Lima", reported: "Lucas Técnico", status: "em_analise", createdAt: "17/05/2024", description: "Comunicação inadequada durante o serviço." },
  { id: "21", type: "servico_nao_realizado", reporter: "Bruno Lima", reported: "Rafael Gesseiro", status: "resolvida", createdAt: "16/05/2024", description: "Prestador não compareceu na data marcada." },
];

export const transactions = [
  { id: "150", provider: "João Eletricista", client: "Maria Silva", type: "pagamento_servico", amount: 450, status: "concluido", createdAt: "16/05/2024" },
  { id: "149", provider: "Carlos Encanador", client: "João Santos", type: "pagamento_servico", amount: 320, status: "concluido", createdAt: "16/05/2024" },
  { id: "148", provider: "Pedro Pintor", client: "Ana Oliveira", type: "pagamento_servico", amount: 780, status: "pendente", createdAt: "15/05/2024" },
  { id: "147", provider: "Lucas Técnico", client: "Fernanda Lima", type: "pagamento_servico", amount: 180, status: "concluido", createdAt: "17/05/2024" },
  { id: "146", provider: "Rafael Gesseiro", client: "Bruno Lima", type: "pagamento_servico", amount: 200, status: "falhou", createdAt: "17/05/2024" },
];

export const notifications = [
  { id: "n1", title: "Nova solicitação de instalação elétrica", read: false, createdAt: "Há 5 min" },
  { id: "n2", title: "João Eletricista aceitou uma solicitação", read: false, createdAt: "Há 15 min" },
  { id: "n3", title: "Maria Silva avaliou um serviço", read: true, createdAt: "Há 30 min" },
  { id: "n4", title: "Novo prestador cadastrado: Tiago Jardineiro", read: true, createdAt: "Há 1 h" },
  { id: "n5", title: "Denúncia recebida contra Carlos Encandor", read: true, createdAt: "Há 2 h" },
  { id: "n6", title: "Pagamento realizado para João Eletricista", read: true, createdAt: "Há 2 h" },
  { id: "n7", title: "Novo comentário em uma avaliação", read: true, createdAt: "Há 3 h" },
];

export const activityLogs = [
  { id: "l1", user: "Admin", action: "Login", details: "Acessou o painel", createdAt: "16/05/2024 10:30" },
  { id: "l2", user: "Admin", action: "Cadastro", details: "Novo prestador cadastrado", createdAt: "16/05/2024 10:25" },
  { id: "l3", user: "Admin", action: "Atualização", details: "Editou categoria", createdAt: "16/05/2024 10:20" },
  { id: "l4", user: "Admin", action: "Bloqueio", details: "Prestador bloqueado", createdAt: "16/05/2024 10:15" },
  { id: "l5", user: "Admin", action: "Exclusão", details: "Solicitação excluída", createdAt: "16/05/2024 10:10" },
];

export const plans = [
  { id: "plan-1", name: "Gratuito", billing: "gratuito", price: 0, commissionPct: 15, maxRequests: 10, priorityLevel: 0, status: "ativo" },
  { id: "plan-2", name: "Profissional", billing: "mensal", price: 29.9, commissionPct: 10, maxRequests: null, priorityLevel: 1, status: "ativo" },
  { id: "plan-3", name: "Premium", billing: "mensal", price: 59.9, commissionPct: 5, maxRequests: null, priorityLevel: 2, status: "ativo" },
];

export const financeStats = {
  faturamentoBruto: { value: "R$ 45.760,00", delta: "+10%" },
  comissoes: { value: "R$ 9.156,00", delta: "+9%" },
  pagamentos: { value: "R$ 36.624,00", delta: "+19%" },
  cancelamentos: { value: "R$ 2.345,00", delta: "-8%" },
};

export const reportStats = {
  usuarios: { value: 1250, delta: "+12%" },
  prestadores: { value: 850, delta: "+8%" },
  solicitacoes: { value: 3450, delta: "+10%" },
  servicosConcluidos: { value: 2890, delta: "+15%" },
  taxaAceitacao: { value: "85%", delta: "+5%" },
  taxaConclusao: { value: "78%", delta: "+7%" },
  ticketMedio: { value: "R$ 158,00", delta: "+10%" },
  avaliacaoMedia: { value: "4,7", delta: "+0,2" },
};

export const platformSettings = {
  platform_name: "Serviços Pro",
  support_email: "contato@servicospro.com",
  support_phone: "(11) 4000-1234",
  currency: "BRL",
  language: "pt-BR",
  allow_provider_signup: true,
  require_document_verification: true,
  require_review_after_service: true,
};