/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Empresa {
  id: string;
  razaoSocial: string;
  nomeFantasia: string;
  cnpj: string;
  cidade: string;
  estado: string;
  email: string;
  telefone: string;
}

export interface Consultor {
  id: string;
  nome: string; // Nome Completo
  cpf: string;
  email: string;
  telefone: string;
  empresaId: string; // Relacionado à Empresa
  salarioFixo: number; // Valor Fixo mensal do consultor
  comissaoVarejo: number; // Comissão de Venda Varejo (%)
  comissaoComArquiteto: number; // Comissão de Venda com Arquiteto (%)
  comissaoCorporativo: number; // Comissão de Venda Corporativo (%)
  comissaoPermuta: number; // Comissão de Venda Permuta (%)
  status: "Ativo" | "Inativo";
}

export interface Arquiteto {
  id: string;
  nome: string;
  cpfCnpj: string;
  email: string;
  telefone: string;
  pix: string;
  banco: string;
  agencia: string;
  conta: string;
  percentualRTS: number; // Honorários/RTS, Ex: 10 (significa 10%)
}

export interface Cliente {
  id: string;
  nome: string;
  cpfCnpj: string;
  telefone: string;
  email: string;
  endereco: string;
  cidade: string;
  estado: string;
  observacoes: string;
}

export interface ItemVenda {
  id: string;
  codigo: string;
  descricao: string;
  quantidade: number;
  valorUnitario: number;
  desconto: number; // Percentual ou valor absoluto de desconto no item, vamos tratar como valor absoluto para facilidade
  valorFinal: number; // (Unitario * Quantidade) - Desconto
}

export type FormaPagamento = "Dinheiro" | "PIX" | "Cartão" | "Boleto" | "Cheque" | "Misto";

export interface Parcela {
  numero: number;
  valor: number;
  vencimento: string;
  status: "Recebido" | "Em aberto" | "A vencer" | "Em atraso";
}

export interface CondicaoPagamento {
  entrada: number;
  quantidadeParcelas: number;
  valorParcelas: number;
  parcelas: Parcela[];
}

export type SituacaoVenda = "Orçamento" | "Aprovado" | "Pedido Emitido" | "Faturado" | "Entregue" | "Cancelado";

export interface LogVenda {
  data: string;
  usuario: string;
  descricao: string;
}

export interface Venda {
  id: string;
  numeroPedido: string;
  dataVenda: string;
  empresaId: string;
  consultorId: string;
  clienteId: string;
  arquitetoId: string | null; // Pode não ter arquiteto envolvido
  itens: ItemVenda[];
  valorTotal: number; // Soma de todos os valorFinal dos itens
  formaPagamento: FormaPagamento;
  condicaoPagamento: CondicaoPagamento;
  situacao: SituacaoVenda;
  tipoVenda: "Varejo" | "Com Arquiteto" | "Corporativo" | "Permuta";
  comissaoConsultorValor: number;
  comissaoArquitetoValor: number;
  logAlteracoes: LogVenda[];
}

export interface OrdemPagamento {
  id: string;
  tipoBeneficiario: "Consultor" | "Arquiteto";
  beneficiarioId: string;
  nome: string;
  banco: string;
  pix: string;
  valor: number;
  dataPagamento: string;
  status: "Pendente" | "Pago";
  origemVendaId: string;
  numeroPedido: string;
}

export interface PedidoEncomenda {
  id: string;
  vendaId: string;
  numeroPedido: string;
  dataPedidoFabrica: string;
  fornecedor: string;
  previsaoEntrega: string;
  statusProducao: "Na Fila" | "Em Produção" | "Concluído";
  statusTransporte: "Aguardando" | "Em Trânsito" | "Entregue";
  observacoes: string;
}

export interface EntregaLogistica {
  id: string;
  vendaId: string;
  numeroPedido: string;
  clienteNome: string;
  endereco: string;
  motorista: string;
  veiculo: string;
  status: "Agendado" | "Em rota" | "Entregue" | "Reagendado";
  dataAgendada: string;
  observacoes: string;
}

export interface Meta {
  id: string;
  tipo: "Empresa" | "Consultor" | "Loja";
  referenciaId: string; // ID da empresa ou do consultor
  nome: string;
  valorMetaMensal: number;
  realizado: number;
}

export type UserRole = "Administrador" | "Financeiro" | "Comercial" | "Consultor" | "Diretoria";

export interface LogSistema {
  id: string;
  timestamp: string;
  usuario: string;
  role: UserRole;
  acao: string;
  detalhes: string;
}

export interface Notificacao {
  id: string;
  titulo: string;
  mensagem: string;
  lida: boolean;
  timestamp: string;
  tipo: "info" | "warning" | "alert" | "success";
}
