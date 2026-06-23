/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Empresa, Consultor, Arquiteto, Cliente, Venda, OrdemPagamento, PedidoEncomenda, EntregaLogistica, Meta, LogSistema, Notificacao, UserRole } from '../types';
import { DUMMY_EMPRESAS, DUMMY_CONSULTORES, DUMMY_ARQUITETOS, DUMMY_CLIENTES, DUMMY_VENDAS, DUMMY_ORDENS_PAGAMENTO, DUMMY_ENCOMENDAS, DUMMY_LOGISTICA, DUMMY_METAS, DUMMY_LOGS_SISTEMA } from './dummyData';

// PubSub simple implementation to coordinate changes across views
type DBListener = () => void;
const dbListeners: Set<DBListener> = new Set();

export function subscribeToDBUpdates(listener: DBListener): () => void {
  dbListeners.add(listener);
  return () => {
    dbListeners.delete(listener);
  };
}

function notifyDBListeners() {
  dbListeners.forEach(listener => {
    try {
      listener();
    } catch (e) {
      console.error("Error in DB listener:", e);
    }
  });
}

// Wrapper for localStorage
function getStored<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(`rc_gestao_vendas_${key}`);
    return item ? JSON.parse(item) : defaultValue;
  } catch (e) {
    console.error(`Error reading key ${key} from localStorage`, e);
    return defaultValue;
  }
}

function setStored<T>(key: string, value: T) {
  try {
    localStorage.setItem(`rc_gestao_vendas_${key}`, JSON.stringify(value));
    notifyDBListeners();
  } catch (e) {
    console.error(`Error saving key ${key} to localStorage`, e);
  }
}

// Global quick search
export interface QuickSearchResult {
  id: string;
  type: 'Venda' | 'Cliente' | 'Arquiteto' | 'Consultor' | 'Empresa';
  title: string;
  subtitle: string;
  payload: any;
}

export const db = {
  // Reset database back to default initial values
  resetToDefaults: () => {
    localStorage.clear();
    setStored('empresas', DUMMY_EMPRESAS);
    setStored('consultores', DUMMY_CONSULTORES);
    setStored('arquitetos', DUMMY_ARQUITETOS);
    setStored('clientes', DUMMY_CLIENTES);
    setStored('vendas', DUMMY_VENDAS);
    setStored('ordens_pagamento', DUMMY_ORDENS_PAGAMENTO);
    setStored('encomendas', DUMMY_ENCOMENDAS);
    setStored('logistica', DUMMY_LOGISTICA);
    setStored('metas', DUMMY_METAS);
    setStored('logs', DUMMY_LOGS_SISTEMA);
    setStored('notificacoes', [
      {
        id: "not-1",
        titulo: "Parcela Vencida Ontem",
        mensagem: "A parcela 2 da venda PED-2026-004 do cliente Sophia Mendes está pendente desde 2026-06-20.",
        lida: false,
        timestamp: "2026-06-21 08:30:00",
        tipo: "alert"
      },
      {
        id: "not-2",
        titulo: "Novo Orçamento Criado",
        mensagem: "Venda residencial registrada para Helena Albuquerque aguardando confirmação do sinal financeiro.",
        lida: false,
        timestamp: "2026-06-22 14:15:00",
        tipo: "info"
      }
    ] as Notificacao[]);
  },

  // GETTERS
  getEmpresas: (): Empresa[] => getStored('empresas', DUMMY_EMPRESAS),
  getConsultores: (): Consultor[] => getStored('consultores', DUMMY_CONSULTORES),
  getArquitetos: (): Arquiteto[] => getStored('arquitetos', DUMMY_ARQUITETOS),
  getClientes: (): Cliente[] => getStored('clientes', DUMMY_CLIENTES),
  getVendas: (): Venda[] => getStored('vendas', DUMMY_VENDAS),
  getOrdensPagamento: (): OrdemPagamento[] => getStored('ordens_pagamento', DUMMY_ORDENS_PAGAMENTO),
  getEncomendas: (): PedidoEncomenda[] => getStored('encomendas', DUMMY_ENCOMENDAS),
  getLogistica: (): EntregaLogistica[] => getStored('logistica', DUMMY_LOGISTICA),
  getMetas: (): Meta[] => getStored('metas', DUMMY_METAS),
  getLogs: (): LogSistema[] => getStored('logs', DUMMY_LOGS_SISTEMA).sort((a, b) => b.timestamp.localeCompare(a.timestamp)),
  getNotificacoes: (): Notificacao[] => getStored('notificacoes', []),

  // SAVE/EDIT OPERATIONS
  saveEmpresa: (empresa: Empresa) => {
    const list = db.getEmpresas();
    const index = list.findIndex(e => e.id === empresa.id);
    if (index >= 0) list[index] = empresa;
    else list.push(empresa);
    setStored('empresas', list);
  },

  deleteEmpresa: (id: string) => {
    const list = db.getEmpresas().filter(e => e.id !== id);
    setStored('empresas', list);
  },

  saveConsultor: (consultor: Consultor) => {
    const list = db.getConsultores();
    const index = list.findIndex(c => c.id === consultor.id);
    if (index >= 0) list[index] = consultor;
    else list.push(consultor);
    setStored('consultores', list);
  },

  deleteConsultor: (id: string) => {
    const list = db.getConsultores().filter(e => e.id !== id);
    setStored('consultores', list);
  },

  saveArquiteto: (arquiteto: Arquiteto) => {
    const list = db.getArquitetos();
    const index = list.findIndex(a => a.id === arquiteto.id);
    if (index >= 0) list[index] = arquiteto;
    else list.push(arquiteto);
    setStored('arquitetos', list);
  },

  deleteArquiteto: (id: string) => {
    const list = db.getArquitetos().filter(e => e.id !== id);
    setStored('arquitetos', list);
  },

  saveCliente: (cliente: Cliente) => {
    const list = db.getClientes();
    const index = list.findIndex(c => c.id === cliente.id);
    if (index >= 0) list[index] = cliente;
    else list.push(cliente);
    setStored('clientes', list);
  },

  deleteCliente: (id: string) => {
    const list = db.getClientes().filter(e => e.id !== id);
    setStored('clientes', list);
  },

  saveVenda: (venda: Venda, activeUser: string = "Usuário Logado") => {
    const list = db.getVendas();
    const index = list.findIndex(v => v.id === venda.id);
    
    if (index >= 0) {
      list[index] = venda;
    } else {
      list.push(venda);
    }
    setStored('vendas', list);

    // Update Meta Progress on change
    db.recalculateMetaRealizado();

    // Trigger payment orders if Approved or Faturado
    if (venda.situacao === "Aprovado" || venda.situacao === "Faturado" || venda.situacao === "Pedido Emitido" || venda.situacao === "Entregue") {
      db.syncOrdensPagamentoParaVenda(venda);
    }
  },

  deleteVenda: (id: string) => {
    const list = db.getVendas().filter(e => e.id !== id);
    setStored('vendas', list);
    db.recalculateMetaRealizado();
  },

  saveOrdemPagamento: (op: OrdemPagamento) => {
    const list = db.getOrdensPagamento();
    const index = list.findIndex(o => o.id === op.id);
    if (index >= 0) list[index] = op;
    else list.push(op);
    setStored('ordens_pagamento', list);
  },

  deleteOrdemPagamento: (id: string) => {
    const list = db.getOrdensPagamento().filter(e => e.id !== id);
    setStored('ordens_pagamento', list);
  },

  saveEncomenda: (enc: PedidoEncomenda) => {
    const list = db.getEncomendas();
    const index = list.findIndex(e => e.id === enc.id);
    if (index >= 0) list[index] = enc;
    else list.push(enc);
    setStored('encomendas', list);
  },

  deleteEncomenda: (id: string) => {
    const list = db.getEncomendas().filter(e => e.id !== id);
    setStored('encomendas', list);
  },

  saveLogistica: (log: EntregaLogistica) => {
    const list = db.getLogistica();
    const index = list.findIndex(l => l.id === log.id);
    if (index >= 0) list[index] = log;
    else list.push(log);
    setStored('logistica', list);
  },

  deleteLogistica: (id: string) => {
    const list = db.getLogistica().filter(e => e.id !== id);
    setStored('logistica', list);
  },

  saveMeta: (meta: Meta) => {
    const list = db.getMetas();
    const index = list.findIndex(m => m.id === meta.id);
    if (index >= 0) list[index] = meta;
    else list.push(meta);
    setStored('metas', list);
  },

  addLog: (usuario: string, role: UserRole, acao: string, detalhes: string) => {
    const list = getStored<LogSistema[]>('logs', DUMMY_LOGS_SISTEMA);
    const newLog: LogSistema = {
      id: "syslog-" + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      usuario,
      role,
      acao,
      detalhes
    };
    list.unshift(newLog);
    setStored('logs', list.slice(0, 500)); // Cap at 500 logs
  },

  addNotificacao: (titulo: string, mensagem: string, tipo: "info" | "warning" | "alert" | "success" = 'info') => {
    const list = db.getNotificacoes();
    const newNot: Notificacao = {
      id: "not-" + Date.now(),
      titulo,
      mensagem,
      lida: false,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      tipo
    };
    list.unshift(newNot);
    setStored('notificacoes', list.slice(0, 50)); // Cap at 50 notifications
  },

  markNotificacoesAsRead: () => {
    const list = db.getNotificacoes().map(n => ({ ...n, lida: true }));
    setStored('notificacoes', list);
  },

  // HELPERS
  recalculateMetaRealizado: () => {
    const vendas = db.getVendas();
    const metas = db.getMetas();
    
    // reset realizados
    const updatedMetas = metas.map(meta => {
      let realizado = 0;
      
      // Filter sales that are approved, billed or delivered (exclude draft and cancelled)
      const validVendas = vendas.filter(v => v.situacao !== "Orçamento" && v.situacao !== "Cancelado");
      
      if (meta.tipo === "Empresa") {
        realizado = validVendas
          .filter(v => v.empresaId === meta.referenciaId)
          .reduce((sum, v) => sum + v.valorTotal, 0);
      } else if (meta.tipo === "Consultor") {
        realizado = validVendas
          .filter(v => v.consultorId === meta.referenciaId)
          .reduce((sum, v) => sum + v.valorTotal, 0);
      } else if (meta.tipo === "Loja") {
        // Can map store targets, for simplicity store is analogous to Companies in Grupo RC
        realizado = validVendas.reduce((sum, v) => sum + v.valorTotal, 0);
      }
      
      return { ...meta, realizado };
    });

    setStored('metas', updatedMetas);
  },

  syncOrdensPagamentoParaVenda: (venda: Venda) => {
    const ordens = db.getOrdensPagamento();
    const consultores = db.getConsultores();
    const arquitetos = db.getArquitetos();

    // Check if Consultant Order already generated
    const consultorOpExist = ordens.some(o => o.origemVendaId === venda.id && o.tipoBeneficiario === "Consultor");
    if (!consultorOpExist && venda.comissaoConsultorValor > 0) {
      const c = consultores.find(co => co.id === venda.consultorId);
      if (c) {
        ordens.push({
          id: "op-" + Date.now() + "-c",
          tipoBeneficiario: "Consultor",
          beneficiarioId: c.id,
          nome: c.nome,
          banco: "Banco da Convenção",
          pix: c.email,
          valor: venda.comissaoConsultorValor,
          dataPagamento: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days from now
          status: "Pendente",
          origemVendaId: venda.id,
          numeroPedido: venda.numeroPedido
        });
      }
    }

    // Check if Architect Order already generated
    if (venda.arquitetoId) {
      const arqOpExist = ordens.some(o => o.origemVendaId === venda.id && o.tipoBeneficiario === "Arquiteto");
      if (!arqOpExist && venda.comissaoArquitetoValor > 0) {
        const arq = arquitetos.find(a => a.id === venda.arquitetoId);
        if (arq) {
          ordens.push({
            id: "op-" + Date.now() + "-a",
            tipoBeneficiario: "Arquiteto",
            beneficiarioId: arq.id,
            nome: arq.nome,
            banco: arq.banco || "Bradesco",
            pix: arq.pix,
            valor: venda.comissaoArquitetoValor,
            dataPagamento: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 45 days from now
            status: "Pendente",
            origemVendaId: venda.id,
            numeroPedido: venda.numeroPedido
          });
        }
      }
    }

    setStored('ordens_pagamento', ordens);
  },

  // GLOBAL ADVANCED QUICK SEARCH
  globalSearch: (query: string): QuickSearchResult[] => {
    if (!query || query.trim().length === 0) return [];
    
    const cleanQuery = query.toLowerCase().trim();
    const results: QuickSearchResult[] = [];

    // Search sales
    db.getVendas().forEach(v => {
      const cliente = db.getClientes().find(c => c.id === v.clienteId);
      const consultor = db.getConsultores().find(co => co.id === v.consultorId);
      const empresa = db.getEmpresas().find(e => e.id === v.empresaId);
      
      const searchStr = `${v.numeroPedido} ${cliente?.nome} ${consultor?.nome} ${empresa?.nomeFantasia} ${v.situacao}`.toLowerCase();
      if (searchStr.includes(cleanQuery)) {
        results.push({
          id: v.id,
          type: 'Venda',
          title: `Pedido ${v.numeroPedido}`,
          subtitle: `Cliente: ${cliente?.nome || 'Não Encontrado'} | R$ ${v.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
          payload: v
        });
      }
    });

    // Search clientes
    db.getClientes().forEach(c => {
      const searchStr = `${c.nome} ${c.cpfCnpj} ${c.cidade} ${c.email}`.toLowerCase();
      if (searchStr.includes(cleanQuery)) {
        results.push({
          id: c.id,
          type: 'Cliente',
          title: c.nome,
          subtitle: `CPF/CNPJ: ${c.cpfCnpj} | Telefone: ${c.telefone}`,
          payload: c
        });
      }
    });

    // Search arquitetos
    db.getArquitetos().forEach(a => {
      const searchStr = `${a.nome} ${a.pix} ${a.banco}`.toLowerCase();
      if (searchStr.includes(cleanQuery)) {
        results.push({
          id: a.id,
          type: 'Arquiteto',
          title: a.nome,
          subtitle: `PIX: ${a.pix} | RTS: ${a.percentualRTS}%`,
          payload: a
        });
      }
    });

    // Search consultores
    db.getConsultores().forEach(co => {
      const searchStr = `${co.nome} ${co.cpf} ${co.email}`.toLowerCase();
      if (searchStr.includes(cleanQuery)) {
        results.push({
          id: co.id,
          type: 'Consultor',
          title: co.nome,
          subtitle: `E-mail: ${co.email} | Comissão Varejo: ${co.comissaoVarejo ?? 3}%`,
          payload: co
        });
      }
    });

    return results.slice(0, 8); // Limits to top 8
  }
};

// Initialize if empty on module load
if (db.getEmpresas().length === 0) {
  db.resetToDefaults();
}
