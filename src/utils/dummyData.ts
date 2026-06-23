/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Empresa, Consultor, Arquiteto, Cliente, Venda, OrdemPagamento, PedidoEncomenda, EntregaLogistica, Meta, LogSistema } from '../types';

export const DUMMY_EMPRESAS: Empresa[] = [
  {
    id: "emp-rc",
    razaoSocial: "Grupo Renatta Costa Interiores LTDA",
    nomeFantasia: "Grupo Renatta Costa",
    cnpj: "12.345.678/0001-90",
    cidade: "São Paulo",
    estado: "SP",
    email: "contato@renattacosta.com.br",
    telefone: "(11) 3085-1234"
  },
  {
    id: "emp-ca",
    razaoSocial: "Casa Acre Comércio de Design LTDA",
    nomeFantasia: "Casa Acre",
    cnpj: "98.765.432/0001-10",
    cidade: "São Paulo",
    estado: "SP",
    email: "vendas@casaacre.com.br",
    telefone: "(11) 3812-4567"
  },
  {
    id: "emp-ce",
    razaoSocial: "Century Design e Mobiliário LTDA",
    nomeFantasia: "Century",
    cnpj: "45.678.123/0001-44",
    cidade: "Belo Horizonte",
    estado: "MG",
    email: "belo.horizonte@century.design",
    telefone: "(31) 3224-9110"
  },
  {
    id: "emp-vs",
    razaoSocial: "VSTA Revestimentos Finos LTDA",
    nomeFantasia: "VSTA",
    cnpj: "34.567.890/0001-55",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    email: "comercial@vsta.com.br",
    telefone: "(21) 2511-3040"
  },
  {
    id: "emp-ac",
    razaoSocial: "Acervo Galeria de Arte LTDA",
    nomeFantasia: "Acervo",
    cnpj: "56.789.012/0001-88",
    cidade: "São Paulo",
    estado: "SP",
    email: "galeria@acervoarte.com.br",
    telefone: "(11) 3062-8800"
  }
];

export const DUMMY_CONSULTORES: Consultor[] = [
  {
    id: "con-1",
    nome: "Bianca Ribeiro",
    cpf: "111.222.333-44",
    email: "bianca.ribeiro@renattacosta.com.br",
    telefone: "(11) 98111-2233",
    empresaId: "emp-rc",
    salarioFixo: 2500,
    comissaoVarejo: 3.0,
    comissaoComArquiteto: 2.0,
    comissaoCorporativo: 1.5,
    comissaoPermuta: 0.75,
    status: "Ativo"
  },
  {
    id: "con-2",
    nome: "Lucas Rezende",
    cpf: "222.333.444-55",
    email: "lucas.rezende@century.design",
    telefone: "(31) 98222-3344",
    empresaId: "emp-ce",
    salarioFixo: 2200,
    comissaoVarejo: 3.0,
    comissaoComArquiteto: 2.0,
    comissaoCorporativo: 1.5,
    comissaoPermuta: 0.75,
    status: "Ativo"
  },
  {
    id: "con-3",
    nome: "Carolina Meireles",
    cpf: "333.444.555-66",
    email: "carol.meireles@casaacre.com.br",
    telefone: "(11) 98333-4455",
    empresaId: "emp-ca",
    salarioFixo: 3000,
    comissaoVarejo: 3.0,
    comissaoComArquiteto: 2.0,
    comissaoCorporativo: 1.5,
    comissaoPermuta: 0.75,
    status: "Ativo"
  },
  {
    id: "con-4",
    nome: "Mariana Souza",
    cpf: "444.555.666-77",
    email: "mariana.souza@vsta.com.br",
    telefone: "(21) 98444-5566",
    empresaId: "emp-vs",
    salarioFixo: 2400,
    comissaoVarejo: 3.0,
    comissaoComArquiteto: 2.0,
    comissaoCorporativo: 1.5,
    comissaoPermuta: 0.75,
    status: "Ativo"
  },
  {
    id: "con-5",
    nome: "Thiago Silva",
    cpf: "555.666.777-88",
    email: "thiago.silva@acervoarte.com.br",
    telefone: "(11) 98555-6677",
    empresaId: "emp-ac",
    salarioFixo: 2600,
    comissaoVarejo: 3.0,
    comissaoComArquiteto: 2.0,
    comissaoCorporativo: 1.5,
    comissaoPermuta: 0.75,
    status: "Ativo"
  },
  {
    id: "con-6",
    nome: "Fernanda Lima (Inativa)",
    cpf: "666.777.888-99",
    email: "fernanda.lima@renattacosta.com.br",
    telefone: "(11) 98666-7788",
    empresaId: "emp-rc",
    salarioFixo: 2000,
    comissaoVarejo: 3.0,
    comissaoComArquiteto: 2.0,
    comissaoCorporativo: 1.5,
    comissaoPermuta: 0.75,
    status: "Inativo"
  }
];

export const DUMMY_ARQUITETOS: Arquiteto[] = [
  {
    id: "arq-1",
    nome: "Arthur Prado Arquitetura",
    cpfCnpj: "44.912.001/0001-88",
    email: "contato@arthurprado.com.br",
    telefone: "(11) 97111-0011",
    pix: "contato@arthurprado.com.br",
    banco: "Banco Itaú",
    agencia: "0291",
    conta: "28318-2",
    percentualRTS: 10
  },
  {
    id: "arq-2",
    nome: "Beatriz Vasconcellos Interiores",
    cpfCnpj: "123.894.412-05",
    email: "beatriz@bvasconcellos.com.br",
    telefone: "(11) 97222-0022",
    pix: "12389441205",
    banco: "Banco Bradesco",
    agencia: "1205",
    conta: "89412-1",
    percentualRTS: 8
  },
  {
    id: "arq-3",
    nome: "Estúdio Cláudio Marcondes",
    cpfCnpj: "88.291.318/0001-02",
    email: "claudio@marcondes.arq.br",
    telefone: "(21) 97333-0033",
    pix: "claudio@marcondes.arq.br",
    banco: "Nubank",
    agencia: "0001",
    conta: "1029318-2",
    percentualRTS: 5
  }
];

export const DUMMY_CLIENTES: Cliente[] = [
  {
    id: "cli-1",
    nome: "Construtora JHSF Corporativo",
    cpfCnpj: "56.129.831/0001-20",
    telefone: "(11) 3099-4000",
    email: "suprimentos@jhsf.com.br",
    endereco: "Av. Brigadeiro Faria Lima, 4200 - 15º Andar",
    cidade: "São Paulo",
    estado: "SP",
    observacoes: "Cliente corporativo de grande escala. Faturamento direto."
  },
  {
    id: "cli-2",
    nome: "Helena Albuquerque",
    cpfCnpj: "123.456.789-00",
    telefone: "(21) 99876-5432",
    email: "helena.albu@gmail.com",
    endereco: "Rua Vieira Souto, 410 - Ap 602",
    cidade: "Rio de Janeiro",
    estado: "RJ",
    observacoes: "Venda residencial. Amiga da diretora Renatta. Projetado por Arthur Prado."
  },
  {
    id: "cli-3",
    nome: "Roberto Sampaio Santos",
    cpfCnpj: "987.654.321-00",
    telefone: "(11) 91234-5678",
    email: "roberto.sampaio@uol.com.br",
    endereco: "Av. Coronel Silva Teles, 850",
    cidade: "Campinas",
    estado: "SP",
    observacoes: "Cliente residencial de alto padrão. Century Belo Horizonte."
  },
  {
    id: "cli-4",
    nome: "Sophia Mendes",
    cpfCnpj: "345.678.910-18",
    telefone: "(11) 95567-2831",
    email: "sophia.mendes@yahoo.com.br",
    endereco: "Rua das Alamedas, 45 - Residencial Tamboré 2",
    cidade: "Barueri",
    estado: "SP",
    observacoes: "Em fase de mudança. Sem pressa nas entregas."
  }
];

export const DUMMY_VENDAS: Venda[] = [
  {
    id: "ven-1",
    numeroPedido: "PED-2026-001",
    dataVenda: "2026-05-15",
    empresaId: "emp-rc",
    consultorId: "con-1",
    clienteId: "cli-2",
    arquitetoId: "arq-1",
    itens: [
      {
        id: "item-1-1",
        codigo: "RC-SOF-022",
        descricao: "Sofá Modular Milano em Linho Off-White (3.20m x 1.10m)",
        quantidade: 1,
        valorUnitario: 24500,
        desconto: 2000,
        valorFinal: 22500
      },
      {
        id: "item-1-2",
        codigo: "RC-MOC-015",
        descricao: "Mesa de Centro Orgânica Canyons Nogueira",
        quantidade: 1,
        valorUnitario: 8900,
        desconto: 500,
        valorFinal: 8400
      }
    ],
    valorTotal: 30900,
    formaPagamento: "Misto",
    condicaoPagamento: {
      entrada: 10900,
      quantidadeParcelas: 2,
      valorParcelas: 10000,
      parcelas: [
        { numero: 1, valor: 10000, vencimento: "2026-06-15", status: "Recebido" },
        { numero: 2, valor: 10000, vencimento: "2026-07-15", status: "A vencer" }
      ]
    },
    situacao: "Pedido Emitido",
    tipoVenda: "Com Arquiteto",
    comissaoConsultorValor: 618, // 2% com arquiteto
    comissaoArquitetoValor: 3090, // RTS 10% de 30900
    logAlteracoes: [
      { data: "2026-05-15 10:24", usuario: "Bianca Ribeiro", descricao: "Orçamento criado com sucesso" },
      { data: "2026-05-15 16:45", usuario: "Financeiro Rodolfo", descricao: "Pagamento de entrada confirmado e orçamento aprovado" },
      { data: "2026-05-18 09:12", usuario: "Bianca Ribeiro", descricao: "Pedido emitido para a fábrica de sofás" }
    ]
  },
  {
    id: "ven-2",
    numeroPedido: "PED-2026-002",
    dataVenda: "2026-06-02",
    empresaId: "emp-ce",
    consultorId: "con-2",
    clienteId: "cli-3",
    arquitetoId: null,
    itens: [
      {
        id: "item-2-1",
        codigo: "CE-POL-088",
        descricao: "Poltrona Giratória Gira Couro Conhaque",
        quantidade: 2,
        valorUnitario: 11200,
        desconto: 1400,
        valorFinal: 21000
      }
    ],
    valorTotal: 21000,
    formaPagamento: "PIX",
    condicaoPagamento: {
      entrada: 21000,
      quantidadeParcelas: 0,
      valorParcelas: 0,
      parcelas: []
    },
    situacao: "Faturado",
    tipoVenda: "Varejo",
    comissaoConsultorValor: 630, // 3% Varejo
    comissaoArquitetoValor: 0,
    logAlteracoes: [
      { data: "2026-06-02 11:30", usuario: "Lucas Rezende", descricao: "Aprovado via PIX à vista" },
      { data: "2026-06-10 14:00", usuario: "Financeiro Rodolfo", descricao: "Faturamento emitido NF-e #10931" }
    ]
  },
  {
    id: "ven-3",
    numeroPedido: "PED-2026-003",
    dataVenda: "2026-06-11",
    empresaId: "emp-vs",
    consultorId: "con-4",
    clienteId: "cli-1",
    arquitetoId: "arq-3",
    itens: [
      {
        id: "item-3-1",
        codigo: "VS-PAP-310",
        descricao: "Papel de Parede Importado Mica Imperial (M²)",
        quantidade: 45,
        valorUnitario: 420,
        desconto: 900,
        valorFinal: 18000
      }
    ],
    valorTotal: 18000,
    formaPagamento: "Boleto",
    condicaoPagamento: {
      entrada: 0,
      quantidadeParcelas: 3,
      valorParcelas: 6000,
      parcelas: [
        { numero: 1, valor: 6000, vencimento: "2026-07-11", status: "A vencer" },
        { numero: 2, valor: 6000, vencimento: "2026-08-11", status: "A vencer" },
        { numero: 3, valor: 6000, vencimento: "2026-09-11", status: "A vencer" }
      ]
    },
    situacao: "Aprovado",
    tipoVenda: "Corporativo",
    comissaoConsultorValor: 270, // 1.5% Corporativo
    comissaoArquitetoValor: 900, // 5% RTS arquiteto
    logAlteracoes: [
      { data: "2026-06-11 15:33", usuario: "Mariana Souza", descricao: "Venda corporativa faturada em 3x boletos" }
    ]
  },
  {
    id: "ven-4",
    numeroPedido: "PED-2026-004",
    dataVenda: "2026-04-20",
    empresaId: "emp-ca",
    consultorId: "con-3",
    clienteId: "cli-4",
    arquitetoId: "arq-2",
    itens: [
      {
        id: "item-4-1",
        codigo: "CA-MJA-091",
        descricao: "Mesa de Jantar Áurea Maciça Freijó Titânio (2.60m)",
        quantidade: 1,
        valorUnitario: 32000,
        desconto: 2000,
        valorFinal: 30000
      },
      {
        id: "item-4-2",
        codigo: "CA-CAD-102",
        descricao: "Cadeiras com Braço Velvet Cinza (Conjunto 6 unid)",
        quantidade: 1,
        valorUnitario: 15400,
        desconto: 400,
        valorFinal: 15000
      }
    ],
    valorTotal: 45000,
    formaPagamento: "Cartão",
    condicaoPagamento: {
      entrada: 15000,
      quantidadeParcelas: 3,
      valorParcelas: 10000,
      parcelas: [
        { numero: 1, valor: 10000, vencimento: "2026-05-20", status: "Recebido" },
        { numero: 2, valor: 10000, vencimento: "2026-06-20", status: "Em atraso" }, // Vencido ontem!
        { numero: 3, valor: 10000, vencimento: "2026-07-20", status: "A vencer" }
      ]
    },
    situacao: "Entregue",
    tipoVenda: "Com Arquiteto",
    comissaoConsultorValor: 900, // 2% Com Arquiteto de 45000
    comissaoArquitetoValor: 3600, // RTS 8% de 45000
    logAlteracoes: [
      { data: "2026-04-20 12:00", usuario: "Carolina Meireles", descricao: "Aprovado no cartão de crédito" },
      { data: "2026-06-01 10:00", usuario: "Logística Marcelo", descricao: "Iniciada entrega pelo Motorista Cléber" },
      { data: "2026-06-01 17:15", usuario: "Logística Marcelo", descricao: "Material entregue com sucesso, assinado por residente Sophia Mendes" }
    ]
  },
  {
    id: "ven-5",
    numeroPedido: "PED-2026-005",
    dataVenda: "2026-06-18",
    empresaId: "emp-ac",
    consultorId: "con-5",
    clienteId: "cli-2",
    arquitetoId: "arq-1",
    itens: [
      {
        id: "item-5-1",
        codigo: "AC-QUA-941",
        descricao: "Tela Abstrata Óleo 'Movimentos da Alma' (1.80m x 1.40m)",
        quantidade: 1,
        valorUnitario: 16000,
        desconto: 1000,
        valorFinal: 15000
      }
    ],
    valorTotal: 15000,
    formaPagamento: "Cheque",
    condicaoPagamento: {
      entrada: 5000,
      quantidadeParcelas: 2,
      valorParcelas: 5000,
      parcelas: [
        { numero: 1, valor: 5000, vencimento: "2026-07-18", status: "A vencer" },
        { numero: 2, valor: 5000, vencimento: "2026-08-18", status: "A vencer" }
      ]
    },
    situacao: "Aprovado",
    tipoVenda: "Com Arquiteto",
    comissaoConsultorValor: 300, // 2%
    comissaoArquitetoValor: 1500, // RTS 10%
    logAlteracoes: [
      { data: "2026-06-18 14:14", usuario: "Thiago Silva", descricao: "Venda realizada com cheque pré-datado" }
    ]
  }
];

export const DUMMY_ORDENS_PAGAMENTO: OrdemPagamento[] = [
  {
    id: "op-1",
    tipoBeneficiario: "Consultor",
    beneficiarioId: "con-1",
    nome: "Bianca Ribeiro",
    banco: "Bradesco",
    pix: "bianca.ribeiro@gmail.com",
    valor: 618,
    dataPagamento: "2026-05-25",
    status: "Pago",
    origemVendaId: "ven-1",
    numeroPedido: "PED-2026-001"
  },
  {
    id: "op-2",
    tipoBeneficiario: "Arquiteto",
    beneficiarioId: "arq-1",
    nome: "Arthur Prado Arquitetura",
    banco: "Banco Itaú",
    pix: "contato@arthurprado.com.br",
    valor: 3090,
    dataPagamento: "2026-05-30",
    status: "Pago",
    origemVendaId: "ven-1",
    numeroPedido: "PED-2026-001"
  },
  {
    id: "op-3",
    tipoBeneficiario: "Consultor",
    beneficiarioId: "con-2",
    nome: "Lucas Rezende",
    banco: "Banco do Brasil",
    pix: "lucas.rezende@century.design",
    valor: 630,
    dataPagamento: "2026-06-25",
    status: "Pendente",
    origemVendaId: "ven-2",
    numeroPedido: "PED-2026-002"
  },
  {
    id: "op-4",
    tipoBeneficiario: "Consultor",
    beneficiarioId: "con-3",
    nome: "Carolina Meireles",
    banco: "Nubank",
    pix: "carol@rc.com",
    valor: 900,
    dataPagamento: "2026-05-10",
    status: "Pago",
    origemVendaId: "ven-4",
    numeroPedido: "PED-2026-004"
  },
  {
    id: "op-5",
    tipoBeneficiario: "Arquiteto",
    beneficiarioId: "arq-2",
    nome: "Beatriz Vasconcellos Interiores",
    banco: "Banco Bradesco",
    pix: "12389441205",
    valor: 3600,
    dataPagamento: "2026-06-30",
    status: "Pendente",
    origemVendaId: "ven-4",
    numeroPedido: "PED-2026-004"
  }
];

export const DUMMY_ENCOMENDAS: PedidoEncomenda[] = [
  {
    id: "enc-1",
    vendaId: "ven-1",
    numeroPedido: "PED-2026-001",
    dataPedidoFabrica: "2026-05-18",
    fornecedor: "Mobiliário Milano Sul",
    previsaoEntrega: "2026-07-15",
    statusProducao: "Em Produção",
    statusTransporte: "Aguardando",
    observacoes: "Fabricação especial do revestimento de linho na cor crua."
  },
  {
    id: "enc-2",
    vendaId: "ven-3",
    numeroPedido: "PED-2026-003",
    dataPedidoFabrica: "2026-06-13",
    fornecedor: "Decora Revestimentos Gringos",
    previsaoEntrega: "2026-07-05",
    statusProducao: "Concluído",
    statusTransporte: "Em Trânsito",
    observacoes: "Papel de parede liberado no porto de Santos, em transporte interno."
  }
];

export const DUMMY_LOGISTICA: EntregaLogistica[] = [
  {
    id: "log-1",
    vendaId: "ven-4",
    numeroPedido: "PED-2026-004",
    clienteNome: "Sophia Mendes",
    endereco: "Rua das Alamedas, 45 - Residencial Tamboré 2 - Barueri - SP",
    motorista: "Cléber Sanches",
    veiculo: "Mercedes Accelo Placa RC-1049",
    status: "Entregue",
    dataAgendada: "2026-06-01",
    observacoes: "Assinado e recebido em perfeito estado pelo encarregado da obra."
  },
  {
    id: "log-2",
    vendaId: "ven-1",
    numeroPedido: "PED-2026-001",
    clienteNome: "Helena Albuquerque",
    endereco: "Rua Vieira Souto, 410 - Ap 602 - Rio de Janeiro - RJ",
    motorista: "Antônio Reis",
    veiculo: "Iveco Daily Placa RC-9481",
    status: "Agendado",
    dataAgendada: "2026-07-18",
    observacoes: "Agendamento confirmado com o síndico para subida de sofá pela escada, se necessário."
  }
];

export const DUMMY_METAS: Meta[] = [
  // Metas do Mês por Empresa
  { id: "met-rc", tipo: "Empresa", referenciaId: "emp-rc", nome: "Grupo Renatta Costa", valorMetaMensal: 150000, realizado: 45900 },
  { id: "met-ca", tipo: "Empresa", referenciaId: "emp-ca", nome: "Casa Acre", valorMetaMensal: 80000, realizado: 45000 },
  { id: "met-ce", tipo: "Empresa", referenciaId: "emp-ce", nome: "Century", valorMetaMensal: 100000, realizado: 21000 },
  { id: "met-vs", tipo: "Empresa", referenciaId: "emp-vs", nome: "VSTA", valorMetaMensal: 60000, realizado: 18000 },
  { id: "met-ac", tipo: "Empresa", referenciaId: "emp-ac", nome: "Acervo", valorMetaMensal: 50000, realizado: 15000 },

  // Metas por Consultores
  { id: "met-con1", tipo: "Consultor", referenciaId: "con-1", nome: "Bianca Ribeiro", valorMetaMensal: 50000, realizado: 30900 },
  { id: "met-con2", tipo: "Consultor", referenciaId: "con-2", nome: "Lucas Rezende", valorMetaMensal: 45000, realizado: 21000 },
  { id: "met-con3", tipo: "Consultor", referenciaId: "con-3", nome: "Carolina Meireles", valorMetaMensal: 40000, realizado: 45000 }, // Batida!
  { id: "met-con4", tipo: "Consultor", referenciaId: "con-4", nome: "Mariana Souza", valorMetaMensal: 35000, realizado: 18000 },
  { id: "met-con5", tipo: "Consultor", referenciaId: "con-5", nome: "Thiago Silva", valorMetaMensal: 30000, realizado: 15000 }
];

export const DUMMY_LOGS_SISTEMA: LogSistema[] = [
  {
    id: "syslog-1",
    timestamp: "2026-06-22 10:14:55",
    usuario: "Rodolfo S. (Financeiro)",
    role: "Financeiro",
    acao: "Login no sistema",
    detalhes: "Sessão iniciada a partir do IP 189.20.10.45"
  },
  {
    id: "syslog-2",
    timestamp: "2026-06-22 11:32:10",
    usuario: "Bianca Ribeiro (Vendedora)",
    role: "Consultor",
    acao: "Consulta de Vendas",
    detalhes: "Visualizou relatório de comissões previstas"
  },
  {
    id: "syslog-3",
    timestamp: "2026-06-22 14:02:18",
    usuario: "Isabela Costa (Diretora)",
    role: "Diretoria",
    acao: "Análise Gerencial",
    detalhes: "Acessou o Dashboard Executivo para exportação de dados"
  }
];
