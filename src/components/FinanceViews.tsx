/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Venda, OrdemPagamento, Empresa, Consultor, Arquiteto, Cliente, Meta, 
  Parcela, UserRole 
} from '../types';
import { db } from '../utils/db';
import { 
  Search, Landmark, Filter, CheckCircle, Clock, X, Plus, 
  Calendar, PiggyBank, Target, Award, ArrowUpRight, DollarSign, RefreshCw 
} from 'lucide-react';

interface FinanceViewsProps {
  view: 'comissoes' | 'ordens_pagamento' | 'contas_receber' | 'metas';
  role: UserRole;
  vendas: Venda[];
  ordensPagamento: OrdemPagamento[];
  metas: Meta[];
  empresas: Empresa[];
  consultores: Consultor[];
  arquitetos: Arquiteto[];
  clientes: Cliente[];
  onUpdate: () => void;
  activeUser: string;
}

export default function FinanceViews({
  view,
  role,
  vendas,
  ordensPagamento,
  metas,
  empresas,
  consultores,
  arquitetos,
  clientes,
  onUpdate,
  activeUser
}: FinanceViewsProps) {
  const [filterEmpresa, setFilterEmpresa] = useState('');
  const [filterConsultor, setFilterConsultor] = useState('');
  const [filterCliente, setFilterCliente] = useState('');
  const [filterDataInicio, setFilterDataInicio] = useState('');
  const [filterDataFim, setFilterDataFim] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  // Metas form modal state
  const [isMetaOpen, setIsMetaOpen] = useState(false);
  const [metaTipo, setMetaTipo] = useState<'Empresa' | 'Consultor'>('Empresa');
  const [metaRefId, setMetaRefId] = useState('');
  const [metaValor, setMetaValor] = useState(100000);

  // Mark order as paid
  const handlePayOrder = (opId: string) => {
    const list = db.getOrdensPagamento();
    const index = list.findIndex(o => o.id === opId);
    if (index >= 0) {
      const op = list[index];
      op.status = "Pago";
      op.dataPagamento = new Date().toISOString().split('T')[0];
      db.saveOrdemPagamento(op);
      db.addLog(activeUser, role, "Ordem de Pagamento Paga", `OP #${op.id} para ${op.nome} no valor de R$ ${op.valor} marcada como paga.`);
      onUpdate();
    }
  };

  // Create customized targets
  const handleSaveMeta = (e: React.FormEvent) => {
    e.preventDefault();
    let targetNome = '';
    if (metaTipo === 'Empresa') {
      const emp = empresas.find(em => em.id === metaRefId);
      if (emp) targetNome = emp.nomeFantasia;
    } else {
      const con = consultores.find(co => co.id === metaRefId);
      if (con) targetNome = con.nome;
    }

    if (!targetNome) {
      alert("Selecione um beneficiário válido.");
      return;
    }

    const newMeta: Meta = {
      id: `met-${metaRefId}-${Date.now()}`,
      tipo: metaTipo,
      referenciaId: metaRefId,
      nome: targetNome,
      valorMetaMensal: Number(metaValor),
      realizado: 0
    };

    db.saveMeta(newMeta);
    db.recalculateMetaRealizado();
    setIsMetaOpen(false);
    onUpdate();
  };

  const handleDeleteMeta = (id: string, name: string) => {
    if (confirm(`Remover meta de ${name}?`)) {
      const list = db.getMetas().filter(m => m.id !== id);
      localStorage.setItem('rc_gestao_vendas_metas', JSON.stringify(list));
      db.recalculateMetaRealizado();
      onUpdate();
    }
  };

  // Helper arrays for filters
  const fVendas = vendas.filter(v => {
    if (filterEmpresa && v.empresaId !== filterEmpresa) return false;
    if (filterConsultor && v.consultorId !== filterConsultor) return false;
    if (filterCliente && v.clienteId !== filterCliente) return false;
    if (filterDataInicio && v.dataVenda < filterDataInicio) return false;
    if (filterDataFim && v.dataVenda > filterDataFim) return false;
    return true;
  });

  // Extract installments for Accounts Receivable
  const extractParcelas = () => {
    const list: {
      vendaId: string;
      numeroPedido: string;
      cliente: string;
      consultor: string;
      empresa: string;
      numero: number;
      valor: number;
      vencimento: string;
      status: 'Recebido' | 'Em aberto' | 'A vencer' | 'Em atraso';
    }[] = [];

    vendas.forEach(v => {
      const cliName = clientes.find(c => c.id === v.clienteId)?.nome || 'N/A';
      const conName = consultores.find(c => c.id === v.consultorId)?.nome || 'N/A';
      const empName = empresas.find(e => e.id === v.empresaId)?.nomeFantasia || 'N/A';

      // Filtrar no nível da Venda para otimizar busca
      if (filterEmpresa && v.empresaId !== filterEmpresa) return;
      if (filterConsultor && v.consultorId !== filterConsultor) return;
      if (filterCliente && v.clienteId !== filterCliente) return;
      if (filterDataInicio && v.dataVenda < filterDataInicio) return;
      if (filterDataFim && v.dataVenda > filterDataFim) return;

      // Adicionar Entrada fictícia ou parcelas programadas
      if (v.condicaoPagamento.entrada > 0) {
        list.push({
          vendaId: v.id,
          numeroPedido: v.numeroPedido,
          cliente: cliName,
          consultor: conName,
          empresa: empName,
          numero: 0, // Entrada
          valor: v.condicaoPagamento.entrada,
          vencimento: v.dataVenda,
          status: "Recebido" // Entrada assume-se paga
        });
      }

      v.condicaoPagamento.parcelas.forEach(p => {
        list.push({
          vendaId: v.id,
          numeroPedido: v.numeroPedido,
          cliente: cliName,
          consultor: conName,
          empresa: empName,
          numero: p.numero,
          valor: p.valor,
          vencimento: p.vencimento,
          status: p.status
        });
      });
    });

    // Sort by due date
    return list.sort((a, b) => a.vencimento.localeCompare(b.vencimento))
               .filter(p => !filterStatus || p.status === filterStatus);
  };

  const arrParcelas = extractParcelas();

  // Receivables stats
  const totalRecebido = arrParcelas.filter(p => p.status === 'Recebido').reduce((sum, p) => sum + p.valor, 0);
  const totalEmAberto = arrParcelas.filter(p => p.status === 'Em aberto').reduce((sum, p) => sum + p.valor, 0);
  const totalAVencer = arrParcelas.filter(p => p.status === 'A vencer').reduce((sum, p) => sum + p.valor, 0);
  const totalEmAtraso = arrParcelas.filter(p => p.status === 'Em atraso').reduce((sum, p) => sum + p.valor, 0);

  // Commission List Extraction
  const getComissoesList = () => {
    const list: {
      id: string;
      beneficiario: string;
      tipo: 'Consultor' | 'Arquiteto';
      valor: number;
      origem: string;
      pedidoNum: string;
      empresa: string;
      data: string;
      status: 'Pendente' | 'Pago';
    }[] = [];

    vendas.forEach(v => {
      const empName = empresas.find(e => e.id === v.empresaId)?.nomeFantasia || 'N/A';
      
      // Filter sales
      if (filterEmpresa && v.empresaId !== filterEmpresa) return;
      if (filterConsultor && v.consultorId !== filterConsultor) return;
      if (filterCliente && v.clienteId !== filterCliente) return;

      const con = consultores.find(co => co.id === v.consultorId);
      if (con && v.comissaoConsultorValor > 0) {
        // Verificar status da respectiva OP
        const op = ordensPagamento.find(o => o.origemVendaId === v.id && o.tipoBeneficiario === 'Consultor');
        list.push({
          id: `com-con-${v.id}`,
          beneficiario: con.nome,
          tipo: 'Consultor',
          valor: v.comissaoConsultorValor,
          origem: `Consultor (${v.tipoVenda})`,
          pedidoNum: v.numeroPedido,
          empresa: empName,
          data: v.dataVenda,
          status: op?.status || 'Pendente'
        });
      }

      if (v.arquitetoId && v.comissaoArquitetoValor > 0) {
        const arq = arquitetos.find(a => a.id === v.arquitetoId);
        const op = ordensPagamento.find(o => o.origemVendaId === v.id && o.tipoBeneficiario === 'Arquiteto');
        if (arq) {
          list.push({
            id: `com-arq-${v.id}`,
            beneficiario: arq.nome,
            tipo: 'Arquiteto',
            valor: v.comissaoArquitetoValor,
            origem: `Arquiteto / RTS (${arq.percentualRTS}%)`,
            pedidoNum: v.numeroPedido,
            empresa: empName,
            data: v.dataVenda,
            status: op?.status || 'Pendente'
          });
        }
      }
    });

    return list;
  };

  const listComissoes = getComissoesList();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Recebido': case 'Pago': return 'bg-emerald-100 text-emerald-800 font-bold';
      case 'Em aberto': return 'bg-zinc-100 text-zinc-800';
      case 'A vencer': case 'Pendente': return 'bg-amber-100 text-amber-800';
      case 'Em atraso': return 'bg-red-100 text-red-800 font-bold animate-pulse';
      default: return 'bg-zinc-100 text-zinc-600';
    }
  };

  // Role verification - permissions
  const isFinance = role === 'Administrador' || role === 'Diretoria' || role === 'Financeiro';

  return (
    <div className="space-y-6" id={`view-finance-${view}`}>
      
      {/* Header sections */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-950 font-serif leading-none tracking-tight">
            {view === 'comissoes' && 'Painel de Comissões & RTS'}
            {view === 'ordens_pagamento' && 'Programas de Ordens de Pagamento (OP)'}
            {view === 'contas_receber' && 'Contas a Receber & Parcelamentos'}
            {view === 'metas' && 'Metas Comerciais & Desempenho'}
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            {view === 'comissoes' && 'Monitore a distribuição de receitas para a força de vendas e arquitetura parceira.'}
            {view === 'ordens_pagamento' && 'Visualize repasses de caixa autorizados e marque pagamentos bancários concluídos.'}
            {view === 'contas_receber' && 'Gestão de faturamento pulverizado, fluxos de recebíveis, parcelas vencendo e inadimplência.'}
            {view === 'metas' && 'Defina metas corporativas, por loja ou por consultor individual de vendas para o mês.'}
          </p>
        </div>

        {view === 'metas' && isFinance && (
          <button
            onClick={() => {
              setMetaRefId(empresas[0]?.id || '');
              setMetaValor(100000);
              setIsMetaOpen(true);
            }}
            className="self-start md:self-auto bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow transition-colors flex items-center gap-2"
            id="btn-add-meta"
          >
            <Plus size={16} />
            <span>Adicionar Parâmetro Meta</span>
          </button>
        )}
      </div>

      {/* FILTER ACCORDION/CARD */}
      {view !== 'metas' && (
        <div className="bg-white rounded-xl border border-zinc-200 p-4 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-zinc-800 font-serif font-bold text-xs">
            <Filter size={15} className="text-emerald-700" />
            <span>Filtros Estratégicos</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3">
            <div>
              <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Filtrar Empresa</label>
              <select
                value={filterEmpresa} onChange={(e) => setFilterEmpresa(e.target.value)}
                className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-zinc-50/50"
              >
                <option value="">Todas</option>
                {empresas.map(e => <option key={e.id} value={e.id}>{e.nomeFantasia}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Consultor</label>
              <select
                value={filterConsultor} onChange={(e) => setFilterConsultor(e.target.value)}
                className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-zinc-50/50"
              >
                <option value="">Todos</option>
                {consultores.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Cliente</label>
              <select
                value={filterCliente} onChange={(e) => setFilterCliente(e.target.value)}
                className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-zinc-50/50"
              >
                <option value="">Todos</option>
                {clientes.map(cl => <option key={cl.id} value={cl.id}>{cl.nome}</option>)}
              </select>
            </div>
            {view === 'contas_receber' ? (
              <div>
                <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Status Parcela</label>
                <select
                  value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-zinc-50/50 font-bold"
                >
                  <option value="">Todos</option>
                  <option value="Recebido">Recebido</option>
                  <option value="Em aberto">Em aberto</option>
                  <option value="A vencer">A vencer</option>
                  <option value="Em atraso">Em atraso</option>
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Início Período</label>
                <input
                  type="date"
                  value={filterDataInicio} onChange={(e) => setFilterDataInicio(e.target.value)}
                  className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-zinc-50/50 font-mono"
                />
              </div>
            )}
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Fim Período/Vcto</label>
                <input
                  type="date"
                  value={filterDataFim} onChange={(e) => setFilterDataFim(e.target.value)}
                  className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-zinc-50/50 font-mono"
                />
              </div>
              <button
                onClick={() => {
                  setFilterEmpresa('');
                  setFilterConsultor('');
                  setFilterCliente('');
                  setFilterDataInicio('');
                  setFilterDataFim('');
                  setFilterStatus('');
                }}
                className="p-2 border border-rose-200 hover:bg-rose-50 rounded-lg text-rose-700 font-serif text-[10px] font-bold"
                title="Limpar filtros"
              >
                Limpar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW: CONTAS A RECEBER */}
      {view === 'contas_receber' && (
        <div className="space-y-6">
          {/* Bento Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-emerald-50/60 border border-emerald-200 p-4 rounded-xl shadow-sm">
              <span className="text-[10px] font-mono text-emerald-800 uppercase font-semibold">Total Recebido</span>
              <div className="text-lg font-serif font-bold text-emerald-950 mt-1">
                R$ {totalRecebido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-emerald-700 font-sans mt-1">Dinheiro em caixa compensado</div>
            </div>
            <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl shadow-sm">
              <span className="text-[10px] font-mono text-zinc-500 uppercase font-semibold">Em Aberto</span>
              <div className="text-lg font-serif font-bold text-zinc-900 mt-1">
                R$ {totalEmAberto.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-zinc-500 font-sans mt-1">Aguardando comprovação</div>
            </div>
            <div className="bg-amber-50/50 border border-amber-200 p-4 rounded-xl shadow-sm">
              <span className="text-[10px] font-mono text-amber-800 uppercase font-semibold">A Vencer</span>
              <div className="text-lg font-serif font-bold text-amber-950 mt-1">
                R$ {totalAVencer.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-amber-700 font-sans mt-1">Dentro do prazo planejado</div>
            </div>
            <div className="bg-red-50/60 border border-red-200 p-4 rounded-xl shadow-sm animate-pulse">
              <span className="text-[10px] font-mono text-red-800 uppercase font-bold">Em Atraso (Inadimplência)</span>
              <div className="text-lg font-serif font-bold text-red-950 mt-1">
                R$ {totalEmAtraso.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </div>
              <div className="text-[10px] text-red-700 font-sans mt-1">Fatura vencida pendente</div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-zinc-100 font-serif font-bold text-xs text-zinc-900">
              Fluxo Individualizado de Parcelamento
            </div>

            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left" id="table-contas-receber">
                <thead className="bg-zinc-50/70 border-b border-zinc-100 text-zinc-500 font-mono text-[9px] uppercase tracking-wider">
                  <tr>
                    <th className="p-4">Pedido Original</th>
                    <th className="p-4">Empresa</th>
                    <th className="p-4">Cliente de Destino</th>
                    <th className="p-4 text-center">Nº Parcela</th>
                    <th className="p-4 text-emerald-800">Valor Parcela</th>
                    <th className="p-4">Vencimento</th>
                    <th className="p-4">Status de Crétido</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100">
                  {arrParcelas.map((p, idx) => (
                    <tr key={idx} className="hover:bg-zinc-50/40 transition-colors">
                      <td className="p-4 font-mono font-medium text-zinc-900">{p.numeroPedido}</td>
                      <td className="p-4">{p.empresa}</td>
                      <td className="p-4 font-medium">{p.cliente}</td>
                      <td className="p-4 text-center font-semibold font-mono">
                        {p.numero === 0 ? <span className="bg-emerald-50 text-emerald-800 px-1.5 py-0.5 rounded text-[10px]">Entrada</span> : `${p.numero}ª`}
                      </td>
                      <td className="p-4 font-mono font-semibold text-zinc-900 bg-zinc-50/20">
                        R$ {p.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </td>
                      <td className="p-4 font-mono">{p.vencimento}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] border ${getStatusColor(p.status)}`}>
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW: COMISSÕES */}
      {view === 'comissoes' && (
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden text-xs">
          <div className="p-4 border-b border-zinc-100 font-serif font-bold text-xs text-zinc-900">
            Provisionamento de Honorários
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left" id="table-comissoes">
              <thead className="bg-zinc-50/70 border-b border-zinc-100 text-zinc-500 font-mono text-[9px] uppercase tracking-wider">
                <tr>
                  <th className="p-4">Beneficiário</th>
                  <th className="p-4">Categoria / Tipo</th>
                  <th className="p-4 text-emerald-800">Valor Devido</th>
                  <th className="p-4">Origem / Percentual</th>
                  <th className="p-4">Pedido Associado</th>
                  <th className="p-4">Empresa Loja</th>
                  <th className="p-4 font-mono">Data Venda</th>
                  <th className="p-4 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {listComissoes.map((c, idx) => (
                  <tr key={idx} className="hover:bg-zinc-50/40 transition-colors">
                    <td className="p-4 font-bold text-zinc-900">{c.beneficiario}</td>
                    <td className="p-4 uppercase text-[10px] font-semibold">{c.tipo}</td>
                    <td className="p-4 font-mono font-bold text-emerald-800 bg-zinc-50/15">
                      R$ {c.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 text-zinc-500">{c.origem}</td>
                    <td className="p-4 font-mono font-medium">{c.pedidoNum}</td>
                    <td className="p-4">
                      <span className="bg-zinc-100 text-zinc-800 border border-zinc-200 px-1.5 py-0.5 rounded text-[10px]">
                        {c.empresa}
                      </span>
                    </td>
                    <td className="p-4 font-mono">{c.data}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${getStatusColor(c.status)}`}>
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER VIEW: ORDENS DE PAGAMENTO */}
      {view === 'ordens_pagamento' && (
        <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden text-xs">
          <div className="p-4 border-b border-zinc-100 font-serif font-bold text-xs text-zinc-900">
            Ordens de Transferência de Comissão
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left" id="table-op">
              <thead className="bg-zinc-50/70 border-b border-zinc-100 text-zinc-500 font-mono text-[9px] uppercase tracking-wider">
                <tr>
                  <th className="p-4">Identificador OP</th>
                  <th className="p-4">Favorecido (Beneficiário)</th>
                  <th className="p-4">Banco de Origem</th>
                  <th className="p-4">Chave PIX Cadastrada</th>
                  <th className="p-4 font-bold text-emerald-800">Valor de Repasse</th>
                  <th className="p-4">Pedido Origem</th>
                  <th className="p-4">Vencimento Repasse</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Ação Transação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {ordensPagamento.map(o => (
                  <tr key={o.id} className="hover:bg-zinc-50/40 transition-colors">
                    <td className="p-4 font-mono font-bold text-zinc-400 uppercase">{o.id.substring(3, 10)}</td>
                    <td className="p-4">
                      <div className="font-semibold text-zinc-900">{o.nome}</div>
                      <div className="text-[10px] text-zinc-400 uppercase font-mono">{o.tipoBeneficiario}</div>
                    </td>
                    <td className="p-4 text-zinc-600">{o.banco}</td>
                    <td className="p-4">
                      <span className="font-mono bg-zinc-50 border border-zinc-200 px-1.5 py-0.5 rounded inline-block text-[10px] select-all">
                        {o.pix}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-bold text-emerald-800 bg-emerald-50/10">
                      R$ {o.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="p-4 font-mono text-zinc-500">{o.numeroPedido}</td>
                    <td className="p-4 font-mono">{o.dataPagamento}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${getStatusColor(o.status)}`}>
                        {o.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {o.status === "Pendente" && isFinance ? (
                        <button
                          onClick={() => handlePayOrder(o.id)}
                          className="bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[10px] px-2.5 py-1.5 rounded transition-shadow hover:shadow-sm"
                          id={`btn-pay-${o.id}`}
                        >
                          Concluir PIX
                        </button>
                      ) : o.status === "Pago" ? (
                        <span className="text-[11px] text-zinc-400 italic">Concluído</span>
                      ) : (
                        <span className="text-[11px] text-zinc-400 italic">Travado</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RENDER VIEW: METAS */}
      {view === 'metas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="view-metas">
          {metas.map(meta => {
            const pct = meta.valorMetaMensal > 0 ? (meta.realizado / meta.valorMetaMensal) * 100 : 0;
            const lack = meta.valorMetaMensal - meta.realizado;
            return (
              <div key={meta.id} className="bg-white rounded-xl border border-zinc-200 p-5 shadow-sm space-y-4" id={`meta-card-${meta.id}`}>
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] bg-zinc-100 text-zinc-800 font-mono px-2 py-0.5 rounded uppercase font-semibold">
                      Tipo: {meta.tipo}
                    </span>
                    <h3 className="font-serif font-bold text-sm text-zinc-950 mt-1">{meta.nome}</h3>
                  </div>
                  {isFinance && (
                    <button
                      onClick={() => handleDeleteMeta(meta.id, meta.nome)}
                      className="text-zinc-300 hover:text-red-700 p-1 rounded hover:bg-red-50 transition-colors"
                      title="Apagar meta"
                    >
                      Remover
                    </button>
                  )}
                </div>

                {/* Progress bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-[11px]">
                    <span className="text-zinc-500 font-mono">Progresso Mensal</span>
                    <span className={`font-mono font-bold ${pct >= 100 ? 'text-emerald-700' : 'text-zinc-700'}`}>
                      {pct.toFixed(1)}% atingido
                    </span>
                  </div>
                  <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        pct >= 100 ? 'bg-emerald-600' : 'bg-emerald-800'
                      }`}
                      style={{ width: `${Math.min(pct, 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* KPI values */}
                <div className="grid grid-cols-3 gap-2 text-xs border-t border-zinc-100 pt-3">
                  <div>
                    <span className="text-[10px] text-zinc-400 font-mono uppercase block">Alvo Planejado</span>
                    <span className="font-mono font-bold text-zinc-800 block mt-1">
                      R$ {meta.valorMetaMensal.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 font-mono uppercase block">Total Faturado</span>
                    <span className="font-mono font-bold text-emerald-800 block mt-1">
                      R$ {meta.realizado.toLocaleString('pt-BR')}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-400 font-mono uppercase block">Falta para Meta</span>
                    <span className={`font-mono font-bold block mt-1 ${lack <= 0 ? 'text-emerald-700' : 'text-red-700'}`}>
                      {lack <= 0 ? (
                        <span className="bg-emerald-50 text-emerald-800 text-[10px] px-1.5 py-0.5 rounded font-mono uppercase font-bold animate-pulse">Meta Batida</span>
                      ) : (
                        `R$ ${lack.toLocaleString('pt-BR')}`
                      )}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* METAS ADD MODAL */}
      {isMetaOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden border border-zinc-200">
            <div className="bg-zinc-900 text-white p-4 flex justify-between items-center">
              <h2 className="font-serif font-bold text-xs tracking-wider">CONFIGURAR METAS DO GRUPO RC</h2>
              <button onClick={() => setIsMetaOpen(false)} className="hover:text-white text-zinc-400 font-bold">X</button>
            </div>

            <form onSubmit={handleSaveMeta} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Métrica Tipo *</label>
                <select
                  value={metaTipo} onChange={(e) => {
                    const t = e.target.value as any;
                    setMetaTipo(t);
                    setMetaRefId(t === 'Empresa' ? (empresas[0]?.id || '') : (consultores[0]?.id || ''));
                  }}
                  className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                >
                  <option value="Empresa">Por Empresa / Loja</option>
                  <option value="Consultor">Por Consultor / Vendedor</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Selecione o Alvo *</label>
                <select
                  value={metaRefId} onChange={(e) => setMetaRefId(e.target.value)}
                  className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50 font-bold"
                >
                  {metaTipo === 'Empresa' ? (
                    empresas.map(e => <option key={e.id} value={e.id}>{e.nomeFantasia}</option>)
                  ) : (
                    consultores.filter(c => c.status === 'Ativo').map(c => <option key={c.id} value={c.id}>{c.nome}</option>)
                  )}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Valor do Alvo Mensal (R$) *</label>
                <input
                  type="number" required min={100} step={1000}
                  value={metaValor} onChange={(e) => setMetaValor(Number(e.target.value))}
                  className="w-full text-sm font-semibold font-mono p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50 text-emerald-800"
                />
              </div>

              <div className="border-t border-zinc-100 pt-4 flex justify-end gap-2">
                <button
                  type="button" onClick={() => setIsMetaOpen(false)}
                  className="bg-zinc-100 hover:bg-zinc-250 text-zinc-700 text-xs font-semibold px-4 py-2 rounded-lg"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-5 py-2 rounded-lg shadow"
                >
                  Salvar Parâmetro Meta
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
