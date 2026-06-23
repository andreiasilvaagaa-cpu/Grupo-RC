/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Venda, Empresa, Consultor, Arquiteto, Cliente, ItemVenda, 
  FormaPagamento, SituacaoVenda, Parcela, PedidoEncomenda, 
  EntregaLogistica, UserRole 
} from '../types';
import { db } from '../utils/db';
import { 
  Plus, Edit2, Trash2, Search, Calendar, ChevronRight, ShoppingCart, 
  Info, DollarSign, Package, Truck, ClipboardList, CheckCircle, Clock, AlertCircle
} from 'lucide-react';

interface SalesViewsProps {
  view: 'vendas' | 'encomendas' | 'logistica';
  role: UserRole;
  vendas: Venda[];
  empresas: Empresa[];
  consultores: Consultor[];
  arquitetos: Arquiteto[];
  clientes: Cliente[];
  encomendas: PedidoEncomenda[];
  logistica: EntregaLogistica[];
  onUpdate: () => void;
  activeUser: string;
}

export default function SalesViews({
  view,
  role,
  vendas,
  empresas,
  consultores,
  arquitetos,
  clientes,
  encomendas,
  logistica,
  onUpdate,
  activeUser
}: SalesViewsProps) {
  const [search, setSearch] = useState('');
  
  // Modals
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form state - Venda
  const [vNumeroPedido, setVNumeroPedido] = useState('');
  const [vDataVenda, setVDataVenda] = useState(new Date().toISOString().split('T')[0]);
  const [vEmpresaId, setVEmpresaId] = useState('');
  const [vConsultorId, setVConsultorId] = useState('');
  const [vClienteId, setVClienteId] = useState('');
  const [vArquitetoId, setVArquitetoId] = useState<string>('');
  const [vTipoVenda, setVTipoVenda] = useState<'Varejo' | 'Com Arquiteto' | 'Corporativo' | 'Permuta'>('Varejo');
  const [vFormaPagamento, setVFormaPagamento] = useState<FormaPagamento>('PIX');
  const [vSituacao, setVSituacao] = useState<SituacaoVenda>('Orçamento');
  
  // Product items state
  const [vItens, setVItens] = useState<ItemVenda[]>([]);
  const [tempCode, setTempCode] = useState('');
  const [tempDesc, setTempDesc] = useState('');
  const [tempQty, setTempQty] = useState(1);
  const [tempPrice, setTempPrice] = useState(0);
  const [tempDescVal, setTempDescVal] = useState(0);

  // Installments planning
  const [vEntrada, setVEntrada] = useState(0);
  const [vQtdParcelas, setVQtdParcelas] = useState(0);
  const [vValorParcelas, setVValorParcelas] = useState(0);

  // Form state - Encomenda
  const [eDataPedidoFabrica, setEDataPedidoFabrica] = useState(new Date().toISOString().split('T')[0]);
  const [eFornecedor, setEFornecedor] = useState('');
  const [ePrevisaoEntrega, setEPrevisaoEntrega] = useState('');
  const [eStatusProducao, setEStatusProducao] = useState<'Na Fila' | 'Em Produção' | 'Concluído'>('Na Fila');
  const [eStatusTransporte, setEStatusTransporte] = useState<'Aguardando' | 'Em Trânsito' | 'Entregue'>('Aguardando');
  const [eObs, setEObs] = useState('');
  const [selectedVendaIdForEncomenda, setSelectedVendaIdForEncomenda] = useState('');

  // Form state - Logistica
  const [lMotorista, setLMotorista] = useState('');
  const [lVeiculo, setLVeiculo] = useState('');
  const [lDataAgendada, setLDataAgendada] = useState('');
  const [lStatus, setLStatus] = useState<'Agendado' | 'Em rota' | 'Entregue' | 'Reagendado'>('Agendado');
  const [lObs, setLObs] = useState('');
  const [selectedVendaIdForLogistica, setSelectedVendaIdForLogistica] = useState('');

  const cleanForm = () => {
    setEditingId(null);

    // Venda fields
    setVNumeroPedido(`PED-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
    setVDataVenda(new Date().toISOString().split('T')[0]);
    setVEmpresaId(empresas[0]?.id || '');
    setVConsultorId(consultores.filter(c => c.status === 'Ativo')[0]?.id || '');
    setVClienteId(clientes[0]?.id || '');
    setVArquitetoId('');
    setVTipoVenda('Varejo');
    setVFormaPagamento('PIX');
    setVSituacao('Orçamento');
    setVItens([]);
    setVEntrada(0);
    setVQtdParcelas(0);
    setVValorParcelas(0);
    clearTempItem();

    // Encomenda fields
    setEDataPedidoFabrica(new Date().toISOString().split('T')[0]);
    setEFornecedor('');
    setEPrevisaoEntrega(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setEStatusProducao('Na Fila');
    setEStatusTransporte('Aguardando');
    setEObs('');
    setSelectedVendaIdForEncomenda(vendas[0]?.id || '');

    // Logistica fields
    setLMotorista('');
    setLVeiculo('');
    setLDataAgendada(new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
    setLStatus('Agendado');
    setLObs('');
    setSelectedVendaIdForLogistica(vendas[0]?.id || '');
  };

  const clearTempItem = () => {
    setTempCode('');
    setTempDesc('');
    setTempQty(1);
    setTempPrice(0);
    setTempDescVal(0);
  };

  const handleOpenAdd = () => {
    cleanForm();
    setIsOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    cleanForm();
    setEditingId(item.id);

    if (view === 'vendas') {
      const v = item as Venda;
      setVNumeroPedido(v.numeroPedido);
      setVDataVenda(v.dataVenda);
      setVEmpresaId(v.empresaId);
      setVConsultorId(v.consultorId);
      setVClienteId(v.clienteId);
      setVArquitetoId(v.arquitetoId || '');
      setVTipoVenda(v.tipoVenda);
      setVFormaPagamento(v.formaPagamento);
      setVSituacao(v.situacao);
      setVItens([...v.itens]);
      setVEntrada(v.condicaoPagamento.entrada);
      setVQtdParcelas(v.condicaoPagamento.quantidadeParcelas);
      setVValorParcelas(v.condicaoPagamento.valorParcelas);
    } else if (view === 'encomendas') {
      const enc = item as PedidoEncomenda;
      setSelectedVendaIdForEncomenda(enc.vendaId);
      setEDataPedidoFabrica(enc.dataPedidoFabrica);
      setEFornecedor(enc.fornecedor);
      setEPrevisaoEntrega(enc.previsaoEntrega);
      setEStatusProducao(enc.statusProducao);
      setEStatusTransporte(enc.statusTransporte);
      setEObs(enc.observacoes);
    } else if (view === 'logistica') {
      const log = item as EntregaLogistica;
      setSelectedVendaIdForLogistica(log.vendaId);
      setLMotorista(log.motorista);
      setLVeiculo(log.veiculo);
      setLDataAgendada(log.dataAgendada);
      setLStatus(log.status);
      setLObs(log.observacoes);
    }

    setIsOpen(true);
  };

  const addItem = () => {
    if (!tempDesc || tempPrice <= 0) {
      alert("Informe uma descrição válida e valor unitário maior que zero.");
      return;
    }
    const finalVal = (tempPrice * tempQty) - tempDescVal;
    const newItem: ItemVenda = {
      id: "item-" + Date.now(),
      codigo: tempCode || `PROD-${Math.floor(100 + Math.random() * 900)}`,
      descricao: tempDesc,
      quantidade: Number(tempQty),
      valorUnitario: Number(tempPrice),
      desconto: Number(tempDescVal),
      valorFinal: finalVal > 0 ? finalVal : 0
    };
    setVItens([...vItens, newItem]);
    clearTempItem();
  };

  const removeItem = (id: string) => {
    setVItens(vItens.filter(i => i.id !== id));
  };

  const getSubtotal = () => {
    return vItens.reduce((sum, item) => sum + item.valorFinal, 0);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const id = editingId || `${view.substring(0, 3)}-${Date.now()}`;

    if (view === 'vendas') {
      if (vItens.length === 0) {
        alert("Adicione pelo menos um item ao pedido de venda.");
        return;
      }

      const total = getSubtotal();
      
      // Auto-calculate comissions
      let consultorComisPct = 3.0; // Varejo Default
      const c = consultores.find(co => co.id === vConsultorId);
      if (c) {
        if (vTipoVenda === 'Varejo') consultorComisPct = c.comissaoVarejo ?? 3.0;
        else if (vTipoVenda === 'Com Arquiteto') consultorComisPct = c.comissaoComArquiteto ?? 2.0;
        else if (vTipoVenda === 'Corporativo') consultorComisPct = c.comissaoCorporativo ?? 1.5;
        else if (vTipoVenda === 'Permuta') consultorComisPct = c.comissaoPermuta ?? 0.75;
      }
      
      const consultorComvalor = total * (consultorComisPct / 100);
      
      let arqRtsPct = 0;
      let arqComValor = 0;
      if (vTipoVenda === 'Com Arquiteto' && vArquitetoId) {
        const arq = arquitetos.find(a => a.id === vArquitetoId);
        if (arq) {
          arqRtsPct = arq.percentualRTS;
          arqComValor = total * (arqRtsPct / 100);
        }
      }

      // Generate Installments Array
      const arrParcelas: Parcela[] = [];
      if (vQtdParcelas > 0 && vValorParcelas > 0) {
        for (let i = 1; i <= vQtdParcelas; i++) {
          const vDate = new Date(vDataVenda);
          vDate.setMonth(vDate.getMonth() + i);
          arrParcelas.push({
            numero: i,
            valor: Number(vValorParcelas),
            vencimento: vDate.toISOString().split('T')[0],
            status: "A vencer"
          });
        }
      }

      const newVenda: Venda = {
        id,
        numeroPedido: vNumeroPedido,
        dataVenda: vDataVenda,
        empresaId: vEmpresaId,
        consultorId: vConsultorId,
        clienteId: vClienteId,
        arquitetoId: vTipoVenda === 'Com Arquiteto' ? (vArquitetoId || null) : null,
        itens: vItens,
        valorTotal: total,
        formaPagamento: vFormaPagamento,
        condicaoPagamento: {
          entrada: Number(vEntrada),
          quantidadeParcelas: Number(vQtdParcelas),
          valorParcelas: Number(vValorParcelas),
          parcelas: arrParcelas
        },
        situacao: vSituacao,
        tipoVenda: vTipoVenda,
        comissaoConsultorValor: consultorComvalor,
        comissaoArquitetoValor: arqComValor,
        logAlteracoes: editingId ? [
          ...(vendas.find(v => v.id === editingId)?.logAlteracoes || []),
          { data: new Date().toISOString().replace('T', ' ').substring(0, 16), usuario: activeUser, descricao: `Situação alterada para: ${vSituacao}` }
        ] : [
          { data: new Date().toISOString().replace('T', ' ').substring(0, 16), usuario: activeUser, descricao: `Orçamento criado com situação: ${vSituacao}` }
        ]
      };

      db.saveVenda(newVenda, activeUser);
      db.addLog(activeUser, role, editingId ? "Edição de Venda" : "Nova Venda Cadastrada", `${vNumeroPedido}, Valor Total: R$ ${total}`);
      
      // Auto logistics if approved and delivered is not yet set
      if (vSituacao === 'Aprovado' && !editingId) {
        // Auto trigger logistica
        const cliObj = clientes.find(cl => cl.id === vClienteId);
        db.saveLogistica({
          id: "log-" + Date.now(),
          vendaId: id,
          numeroPedido: vNumeroPedido,
          clienteNome: cliObj?.nome || 'Cliente',
          endereco: cliObj ? `${cliObj.endereco} - ${cliObj.cidade} - ${cliObj.estado}` : 'Não informado',
          motorista: 'Definir Motorista',
          veiculo: 'Definir Veículo',
          status: 'Agendado',
          dataAgendada: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          observacoes: 'Gerado automaticamente por aprovação de venda'
        });
      }

    } else if (view === 'encomendas') {
      const vObj = vendas.find(v => v.id === selectedVendaIdForEncomenda);
      const newEnc: PedidoEncomenda = {
        id,
        vendaId: selectedVendaIdForEncomenda,
        numeroPedido: vObj?.numeroPedido || 'N/A',
        dataPedidoFabrica: eDataPedidoFabrica,
        fornecedor: eFornecedor,
        previsaoEntrega: ePrevisaoEntrega,
        statusProducao: eStatusProducao,
        statusTransporte: eStatusTransporte,
        observacoes: eObs
      };
      db.saveEncomenda(newEnc);
      db.addLog(activeUser, role, "Controle de Encomenda", `Pedido Fábrica ${vObj?.numeroPedido} - Fornecedor: ${eFornecedor}`);

    } else if (view === 'logistica') {
      const vObj = vendas.find(v => v.id === selectedVendaIdForLogistica);
      const cObj = clientes.find(cl => cl.id === vObj?.clienteId);
      const newLog: EntregaLogistica = {
        id,
        vendaId: selectedVendaIdForLogistica,
        numeroPedido: vObj?.numeroPedido || 'N/A',
        clienteNome: cObj?.nome || 'N/A',
        endereco: cObj ? `${cObj.endereco}, ${cObj.cidade} - ${cObj.estado}` : 'Sem endereço',
        motorista: lMotorista,
        veiculo: lVeiculo,
        status: lStatus,
        dataAgendada: lDataAgendada,
        observacoes: lObs
      };
      db.saveLogistica(newLog);
      db.addLog(activeUser, role, "Controle de Logística", `Entrega ${vObj?.numeroPedido} - Status: ${lStatus}`);
    }

    setIsOpen(false);
    onUpdate();
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Remover definitivamente "${name}"?`)) {
      if (view === 'vendas') db.deleteVenda(id);
      else if (view === 'encomendas') db.deleteEncomenda(id);
      else if (view === 'logistica') db.deleteLogistica(id);
      db.addLog(activeUser, role, "Remoção de Registro", `Removido do cadastro de ${view}: ${name}`);
      onUpdate();
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Orçamento': return 'bg-zinc-100 text-zinc-800 border-zinc-200';
      case 'Aprovado': case 'Concluído': case 'Entregue': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Pedido Emitido': case 'Em Produção': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Faturado': case 'Em Trânsito': case 'Em rota': return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Cancelado': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-zinc-100 text-zinc-500 border-zinc-200';
    }
  };

  // Filter lists
  const getFilteredData = () => {
    const q = search.toLowerCase().trim();
    if (!q) {
      if (view === 'vendas') return vendas;
      if (view === 'encomendas') return encomendas;
      if (view === 'logistica') return logistica;
      return [];
    }

    if (view === 'vendas') {
      return vendas.filter(v => {
        const cliName = clientes.find(cl => cl.id === v.clienteId)?.nome || '';
        const conName = consultores.find(co => co.id === v.consultorId)?.nome || '';
        return v.numeroPedido.toLowerCase().includes(q) || cliName.toLowerCase().includes(q) || conName.toLowerCase().includes(q);
      });
    }

    if (view === 'encomendas') {
      return encomendas.filter(e => {
        return e.numeroPedido.toLowerCase().includes(q) || e.fornecedor.toLowerCase().includes(q);
      });
    }

    if (view === 'logistica') {
      return logistica.filter(l => {
        return l.numeroPedido.toLowerCase().includes(q) || l.clienteNome.toLowerCase().includes(q) || l.motorista.toLowerCase().includes(q);
      });
    }

    return [];
  };

  const displayList = getFilteredData();

  // Role visibility control
  const canModify = role === 'Administrador' || role === 'Financeiro' || role === 'Comercial' || (role === 'Consultor' && view === 'vendas');

  return (
    <div className="space-y-6" id={`view-sales-${view}`}>
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-950 font-serif leading-none tracking-tight">
            {view === 'vendas' && 'Gestão de Vendas & Pedidos'}
            {view === 'encomendas' && 'Controle de Pedidos sob Encomenda'}
            {view === 'logistica' && 'Programação de Logística & Entregas'}
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            {view === 'vendas' && 'Registre propostas, orçamentos, fature e acompanhe o comissionamento das lojas.'}
            {view === 'encomendas' && 'Acompanhe o status do pedido na fábrica fornecedora e previsão de chegada em estoque.'}
            {view === 'logistica' && 'Agende saídas, atribua motoristas e veículos e rastreie o status de entrega ao cliente.'}
          </p>
        </div>
        {canModify && (
          <button
            onClick={handleOpenAdd}
            className="self-start md:self-auto bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow transition-colors flex items-center gap-2"
            id={`btn-add-sale-${view}`}
          >
            <Plus size={16} />
            <span>
              {view === 'vendas' && 'Nova Venda / Orçamento'}
              {view === 'encomendas' && 'Nova Encomenda Fábrica'}
              {view === 'logistica' && 'Novo Agendamento Entrega'}
            </span>
          </button>
        )}
      </div>

      {/* Database View filter count */}
      <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-100 flex items-center gap-2">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-2.5 text-zinc-400" size={16} />
            <input
              type="text"
              placeholder="Pesquisar por pedido, cliente ou parceiro..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
              id={`search-sales-input-${view}`}
            />
          </div>
          <span className="text-[11px] text-zinc-500 font-mono ml-auto">
            {displayList.length} registro(s) listado(s)
          </span>
        </div>

        {displayList.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="mx-auto text-zinc-300 mb-3" size={32} />
            <p className="text-sm text-zinc-500 font-medium">Nenhum registro para exibir.</p>
            <p className="text-xs text-zinc-400 mt-1">Insira parâmetros de busca diferentes ou faça um lançamento.</p>
          </div>
        ) : (
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left" id={`table-sales-${view}`}>
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-100 text-zinc-500 font-mono text-[10px] uppercase font-semibold">
                  {view === 'vendas' && (
                    <>
                      <th className="p-4">Pedido / Data</th>
                      <th className="p-4">Empresa</th>
                      <th className="p-4">Cliente</th>
                      <th className="p-4">Consultor / Parceiro</th>
                      <th className="p-4 text-emerald-800">Valor Total</th>
                      <th className="p-4">Comissão Consultor</th>
                      <th className="p-4">Situação</th>
                    </>
                  )}
                  {view === 'encomendas' && (
                    <>
                      <th className="p-4">Nº Pedido Fábrica</th>
                      <th className="p-4">Fornecedor</th>
                      <th className="p-4">Pedido Original</th>
                      <th className="p-4">Previsão Entrega</th>
                      <th className="p-4">Produção</th>
                      <th className="p-4">Transporte</th>
                    </>
                  )}
                  {view === 'logistica' && (
                    <>
                      <th className="p-4">Pedido</th>
                      <th className="p-4">Cliente / Endereço</th>
                      <th className="p-4">Equipe / Veículo</th>
                      <th className="p-4">Data Planejada</th>
                      <th className="p-4">Status de Entrega</th>
                    </>
                  )}
                  <th className="p-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {displayList.map((item: any) => (
                  <tr key={item.id} className="hover:bg-zinc-50/50 transition-colors">
                    {view === 'vendas' && (
                      <>
                        <td className="p-4 font-mono font-medium">
                          <div className="text-zinc-900">{item.numeroPedido}</div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">{item.dataVenda}</div>
                        </td>
                        <td className="p-4">
                          <span className="bg-zinc-100 text-zinc-800 text-[10px] uppercase px-1.5 py-0.5 rounded font-medium">
                            {empresas.find(e => e.id === item.empresaId)?.nomeFantasia || 'N/A'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="font-medium text-zinc-900">
                            {clientes.find(cl => cl.id === item.clienteId)?.nome || 'Cliente não encontrado'}
                          </div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">Tipo: {item.tipoVenda}</div>
                        </td>
                        <td className="p-4">
                          <div>{consultores.find(co => co.id === item.consultorId)?.nome || 'Consultor'}</div>
                          {item.arquitetoId && (
                            <div className="text-[10px] text-emerald-700 font-medium">
                              Arq: {arquitetos.find(a => a.id === item.arquitetoId)?.nome}
                            </div>
                          )}
                        </td>
                        <td className="p-4 font-mono font-semibold text-zinc-900 bg-zinc-50/30">
                          R$ {item.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="p-4 font-mono text-emerald-800 font-medium">
                          R$ {item.comissaoConsultorValor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          {item.comissaoArquitetoValor > 0 && (
                            <div className="text-[9px] text-teal-600 font-sans mt-0.5">
                              RTS Arq: R$ {item.comissaoArquitetoValor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                            </div>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusColor(item.situacao)}`}>
                            {item.situacao}
                          </span>
                        </td>
                      </>
                    )}

                    {view === 'encomendas' && (
                      <>
                        <td className="p-4 font-mono font-bold text-zinc-900">
                          ENC-{item.id.substring(4, 8).toUpperCase()}
                        </td>
                        <td className="p-4 font-medium">{item.fornecedor}</td>
                        <td className="p-4 font-mono text-zinc-500">{item.numeroPedido}</td>
                        <td className="p-4 font-mono">
                          <div className="flex items-center gap-1.5">
                            <Calendar size={12} className="text-zinc-400" />
                            {item.previsaoEntrega}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(item.statusProducao)}`}>
                            {item.statusProducao}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getStatusColor(item.statusTransporte)}`}>
                            {item.statusTransporte}
                          </span>
                        </td>
                      </>
                    )}

                    {view === 'logistica' && (
                      <>
                        <td className="p-4 font-mono font-semibold text-zinc-800">{item.numeroPedido}</td>
                        <td className="p-4 max-w-sm">
                          <div className="font-medium text-zinc-900">{item.clienteNome}</div>
                          <div className="text-[10px] text-zinc-500 truncate" title={item.endereco}>
                            {item.endereco}
                          </div>
                        </td>
                        <td className="p-4">
                          <div>Mot: <span className="font-medium">{item.motorista}</span></div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">Veíc: {item.veiculo}</div>
                        </td>
                        <td className="p-4 font-mono font-semibold text-zinc-900">
                          {item.dataAgendada}
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold border ${getStatusColor(item.status)}`}>
                            <span className="w-1 h-1 rounded-full bg-current"></span>
                            {item.status}
                          </span>
                        </td>
                      </>
                    )}

                    <td className="p-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1 hover:bg-zinc-100 rounded text-zinc-600 hover:text-zinc-950 transition-colors"
                          title="Editar"
                          id={`edit-btn-${item.id}`}
                        >
                          <Edit2 size={13} />
                        </button>
                        {canModify && (
                          <button
                            onClick={() => handleDelete(item.id, item.numeroPedido || 'Registro')}
                            className="p-1 hover:bg-red-50 rounded text-zinc-400 hover:text-red-700 transition-colors"
                            title="Remover"
                            id={`del-btn-${item.id}`}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* MODAL launch */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl overflow-hidden border border-zinc-200 my-8">
            <div className="bg-zinc-900 text-white p-4 flex items-center justify-between">
              <h2 className="font-serif font-bold text-sm tracking-wide">
                {editingId ? `ATUALIZAR REGISTRO DE ${view.toUpperCase()}` : `REGISTRAR NOVO(A) ${view.toUpperCase()}`}
              </h2>
              <button 
                onClick={() => setIsOpen(false)} 
                className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800 transition-colors"
                id="close-modal-sales"
              >
                X
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5 max-h-[80vh] overflow-y-auto">
              
              {/* VIEW: VENDAS */}
              {view === 'vendas' && (
                <div className="space-y-5">
                  {/* Bloco Geral */}
                  <div>
                    <h3 className="font-serif text-xs font-bold text-zinc-800 border-b border-zinc-100 pb-1.5 mb-3">1. Dados Gerais da Operação</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Nº Pedido *</label>
                        <input
                          type="text" required
                          value={vNumeroPedido} onChange={(e) => setVNumeroPedido(e.target.value)}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Data da Venda *</label>
                        <input
                          type="date" required
                          value={vDataVenda} onChange={(e) => setVDataVenda(e.target.value)}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Empresa Vendedora *</label>
                        <select
                          value={vEmpresaId} onChange={(e) => setVEmpresaId(e.target.value)}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-sans"
                        >
                          {empresas.map(e => (
                            <option key={e.id} value={e.id}>{e.nomeFantasia}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Cliente Solicitante *</label>
                        <select
                          value={vClienteId} onChange={(e) => setVClienteId(e.target.value)}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-sans"
                        >
                          {clientes.map(cl => (
                            <option key={cl.id} value={cl.id}>{cl.nome}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Consultor RC Responsável *</label>
                        <select
                          value={vConsultorId} onChange={(e) => setVConsultorId(e.target.value)}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-sans"
                        >
                          {consultores.filter(c => c.status === 'Ativo').map(co => (
                            <option key={co.id} value={co.id}>{co.nome}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Categoria de Venda *</label>
                        <select
                          value={vTipoVenda} onChange={(e) => setVTipoVenda(e.target.value as any)}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono font-bold text-zinc-700"
                        >
                          <option value="Varejo">Varejo (Comissão Normal)</option>
                          <option value="Com Arquiteto">Com Arquiteto (RTS + Consultor)</option>
                          <option value="Corporativo">Corporativo (Atacado)</option>
                          <option value="Permuta">Permuta / Troca</option>
                        </select>
                      </div>

                      {vTipoVenda === 'Com Arquiteto' && (
                        <div className="md:col-span-3 bg-zinc-50 p-3 rounded-lg border border-zinc-100">
                          <label className="block text-[10px] font-mono text-emerald-800 uppercase mb-1 font-bold">Arquiteto Associado (RTS Parceiro) *</label>
                          <select
                            value={vArquitetoId} onChange={(e) => setVArquitetoId(e.target.value)}
                            className="w-full text-xs p-2 border border-zinc-350 rounded-lg focus:outline-none focus:border-emerald-600 bg-white"
                          >
                            <option value="">-- Selecione o Escritório/Arquiteto --</option>
                            {arquitetos.map(a => (
                              <option key={a.id} value={a.id}>{a.nome} (Honorário: {a.percentualRTS}%)</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bloco Itens do Pedido */}
                  <div>
                    <h3 className="font-serif text-xs font-bold text-zinc-800 border-b border-zinc-100 pb-1.5 mb-3">2. Itens do Pedido (Produtos / Mobiliário)</h3>
                    <div className="bg-zinc-50 p-3 rounded-lg border border-zinc-150 space-y-3">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
                        <div>
                          <label className="block text-[9px] font-mono text-zinc-400 uppercase">Código</label>
                          <input
                            type="text" placeholder="Ex: RC-SOF-02"
                            value={tempCode} onChange={(e) => setTempCode(e.target.value)}
                            className="w-full text-xs p-2 border border-zinc-200 rounded bg-white font-mono"
                          />
                        </div>
                        <div className="md:col-span-3">
                          <label className="block text-[9px] font-mono text-zinc-400 uppercase">Descrição do Produto *</label>
                          <input
                            type="text" placeholder="Ex: Sofá Modular em Linho Off-White"
                            value={tempDesc} onChange={(e) => setTempDesc(e.target.value)}
                            className="w-full text-xs p-2 border border-zinc-200 rounded bg-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono text-zinc-400 uppercase">Qtd *</label>
                          <input
                            type="number" min={1}
                            value={tempQty} onChange={(e) => setTempQty(Number(e.target.value))}
                            className="w-full text-xs p-2 border border-zinc-200 rounded bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono text-zinc-400 uppercase">Preço Unitário (R$) *</label>
                          <input
                            type="number" min={0} step={0.01}
                            value={tempPrice} onChange={(e) => setTempPrice(Number(e.target.value))}
                            className="w-full text-xs p-2 border border-zinc-200 rounded bg-white font-mono"
                          />
                        </div>
                        <div>
                          <label className="block text-[9px] font-mono text-zinc-400 uppercase">Desconto Total (R$)</label>
                          <input
                            type="number" min={0} step={0.01}
                            value={tempDescVal} onChange={(e) => setTempDescVal(Number(e.target.value))}
                            className="w-full text-xs p-2 border border-zinc-200 rounded bg-white font-mono text-red-700 font-medium"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={addItem}
                          className="mt-4 bg-zinc-800 text-white hover:bg-zinc-950 font-bold text-xs p-2 rounded flex items-center justify-center gap-1.5 transition-colors self-end"
                        >
                          <Plus size={14} />
                          Adicionar Item
                        </button>
                      </div>

                      {vItens.length > 0 && (
                        <div className="border border-zinc-200 rounded overflow-hidden mt-3 bg-white max-h-48 overflow-y-auto">
                          <table className="w-full text-left text-xs text-zinc-700">
                            <thead>
                              <tr className="bg-zinc-100 text-[10px] font-mono text-zinc-500 uppercase border-b border-zinc-100">
                                <th className="p-2">Cód</th>
                                <th className="p-2">Item</th>
                                <th className="p-2 text-center">Qtd</th>
                                <th className="p-2 text-right">Unitário</th>
                                <th className="p-2 text-right">Desc</th>
                                <th className="p-2 text-right text-emerald-800">Total</th>
                                <th className="p-2 text-right">Excluir</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-50">
                              {vItens.map((item, idx) => (
                                <tr key={item.id} className="hover:bg-zinc-50">
                                  <td className="p-2 font-mono text-[10px] text-zinc-500">{item.codigo}</td>
                                  <td className="p-2 font-medium">{item.descricao}</td>
                                  <td className="p-2 text-center font-mono">{item.quantidade}</td>
                                  <td className="p-2 text-right font-mono">R$ {item.valorUnitario.toLocaleString('pt-BR')}</td>
                                  <td className="p-2 text-right font-mono text-red-600">-R$ {item.desconto.toLocaleString('pt-BR')}</td>
                                  <td className="p-2 text-right font-mono font-bold text-zinc-900">R$ {item.valorFinal.toLocaleString('pt-BR')}</td>
                                  <td className="p-2 text-right">
                                    <button
                                      type="button" onClick={() => removeItem(item.id)}
                                      className="text-red-600 p-0.5 hover:bg-red-50 rounded"
                                    >
                                      Remover
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                    <div className="text-right font-serif font-bold text-sm tracking-tight text-zinc-900 mt-2 bg-zinc-50 p-3 rounded-lg border border-zinc-150 flex justify-between items-center">
                      <span className="text-xs text-zinc-500 font-mono">SUBTOTAL ACCUMULADO:</span>
                      <span className="text-emerald-800 text-lg">R$ {getSubtotal().toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </div>

                  {/* Bloco Financeiro Desfaturado */}
                  <div>
                    <h3 className="font-serif text-xs font-bold text-zinc-800 border-b border-zinc-100 pb-1.5 mb-3">3. Condições e Formas de Pagamento</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-zinc-50/50 p-3 rounded-lg border border-zinc-150">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Forma de Pagamento *</label>
                        <select
                          value={vFormaPagamento} onChange={(e) => setVFormaPagamento(e.target.value as FormaPagamento)}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-white"
                        >
                          <option value="Dinheiro">Dinheiro</option>
                          <option value="PIX">PIX à Vista</option>
                          <option value="Cartão">Cartão Crédito / Débito</option>
                          <option value="Boleto">Boleto Bancário</option>
                          <option value="Cheque">Cheque Especial</option>
                          <option value="Misto">Pagamento Misto</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Valor de Entrada (R$)</label>
                        <input
                          type="number" min={0} step={0.01}
                          value={vEntrada} onChange={(e) => setVEntrada(Number(e.target.value))}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Parcelas (Qtd)</label>
                        <input
                          type="number" min={0} max={24}
                          value={vQtdParcelas} onChange={(e) => setVQtdParcelas(Number(e.target.value))}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Valor por Parcela (R$)</label>
                        <input
                          type="number" min={0} step={0.01}
                          value={vValorParcelas} onChange={(e) => setVValorParcelas(Number(e.target.value))}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg bg-white font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Situação da Venda */}
                  <div>
                    <h3 className="font-serif text-xs font-bold text-zinc-800 border-b border-zinc-100 pb-1.5 mb-3">4. Situação / Status do Pedido</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Estado do Pedido *</label>
                        <select
                          value={vSituacao} onChange={(e) => setVSituacao(e.target.value as SituacaoVenda)}
                          className="w-full text-xs p-2 border border-zinc-300 rounded-lg bg-emerald-50 text-emerald-950 font-bold"
                        >
                          <option value="Orçamento">Orçamento / Proposta Inicial</option>
                          <option value="Aprovado">Aprovado pelo Financeiro (Sinal Recebido)</option>
                          <option value="Pedido Emitido">Pedido Emitido para Fábrica</option>
                          <option value="Faturado">Faturado / Nota Fiscal Emitida (NF-e)</option>
                          <option value="Entregue">Entregue com Sucesso</option>
                          <option value="Cancelado">Cancelado / Devolvido</option>
                        </select>
                      </div>
                      <div className="p-3 bg-zinc-50 text-[11px] text-zinc-500 rounded-lg border border-zinc-150 flex items-center gap-2">
                        <Info size={14} className="text-zinc-400" />
                        <span>Aprovações e Faturamento geram automaticamente as comissões e fatias de contas a receber no fluxo executivo.</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* VIEW: ENCOMENDAS */}
              {view === 'encomendas' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Selecione o Pedido de Origem no Sistema *</label>
                    <select
                      value={selectedVendaIdForEncomenda} onChange={(e) => setSelectedVendaIdForEncomenda(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                    >
                      {vendas.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.numeroPedido} - {clientes.find(cl => cl.id === v.clienteId)?.nome} (R$ {v.valorTotal.toLocaleString('pt-BR')})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Data do Pedido na Fábrica *</label>
                    <input
                      type="date" required
                      value={eDataPedidoFabrica} onChange={(e) => setEDataPedidoFabrica(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Fornecedor / Fabricante *</label>
                    <input
                      type="text" required placeholder="Ex: Artefacto Sul Ltda"
                      value={eFornecedor} onChange={(e) => setEFornecedor(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Previsão de Entrega (Alvo) *</label>
                    <input
                      type="date" required
                      value={ePrevisaoEntrega} onChange={(e) => setEPrevisaoEntrega(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Status de Produção Fábrica *</label>
                    <select
                      value={eStatusProducao} onChange={(e) => setEStatusProducao(e.target.value as any)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                    >
                      <option value="Na Fila">Na Fila de Espera</option>
                      <option value="Em Produção">Em Produção Ativa</option>
                      <option value="Concluído">Concluído (Pronto para carga)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Status de Transporte Logístico *</label>
                    <select
                      value={eStatusTransporte} onChange={(e) => setEStatusTransporte(e.target.value as any)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                    >
                      <option value="Aguardando">Aguardando Coleta</option>
                      <option value="Em Trânsito">Em Transporte / Rodovia</option>
                      <option value="Entregue">Em Estoque RC (Interno)</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Observações do Processo</label>
                    <textarea
                      rows={2}
                      value={eObs} onChange={(e) => setEObs(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                      placeholder="Detalhes sobre a produção, prazos especiais de feriados de final de ano..."
                    />
                  </div>
                </div>
              )}

              {/* VIEW: LOGISTICA */}
              {view === 'logistica' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Pedido de Origem da Carga *</label>
                    <select
                      value={selectedVendaIdForLogistica} onChange={(e) => setSelectedVendaIdForLogistica(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                    >
                      {vendas.map(v => (
                        <option key={v.id} value={v.id}>
                          {v.numeroPedido} - {clientes.find(cl => cl.id === v.clienteId)?.nome} (Qtd Itens: {v.itens.length})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Motorista Responsável *</label>
                    <input
                      type="text" required placeholder="Nome do motorista de carga"
                      value={lMotorista} onChange={(e) => setLMotorista(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Veículo Utilizado *</label>
                    <input
                      type="text" required placeholder="Placa ou modelo (ex: Iveco Daily Placa RC-94)"
                      value={lVeiculo} onChange={(e) => setLVeiculo(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Data Agendada de Entrega *</label>
                    <input
                      type="date" required
                      value={lDataAgendada} onChange={(e) => setLDataAgendada(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Status da Rota *</label>
                    <select
                      value={lStatus} onChange={(e) => setLStatus(e.target.value as any)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50 font-bold"
                    >
                      <option value="Agendado">Agendado (Em Planejamento)</option>
                      <option value="Em rota">Em Rota de Entrega (Na Estrada)</option>
                      <option value="Entregue">Entregue com Recibo Assinado</option>
                      <option value="Reagendado">Reagendado (Retorno ou Adiado)</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono text-zinc-500 uppercase mb-1">Instruções de Descarregamento / Observações</label>
                    <textarea
                      rows={2}
                      value={lObs} onChange={(e) => setLObs(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg bg-zinc-50/50"
                      placeholder="Instruções de acesso ao imóvel, restrição de horário de barulho em condomínio..."
                    />
                  </div>
                </div>
              )}

              <div className="border-t border-zinc-100 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold px-4 py-2.5 rounded-lg border border-zinc-200 transition-colors"
                  id="cancel-sales-modal"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow transition-colors"
                  id="submit-sales-modal"
                >
                  Registrar Alterações
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
