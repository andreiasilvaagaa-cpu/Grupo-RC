/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Venda, Empresa, Consultor, Arquiteto, Cliente, LogSistema, 
  OrdemPagamento, UserRole 
} from '../types';
import { db } from '../utils/db';
import { 
  DollarSign, ShoppingBag, Award, Users, AlertTriangle, 
  TrendingUp, Building, ArrowUpRight, BarChart2, Star, 
  FileText, Database, HardDrive, RefreshCw, Copy, Check, Eye
} from 'lucide-react';

interface DashboardViewProps {
  view: 'dashboard' | 'relatorios' | 'drive_sync';
  role: UserRole;
  vendas: Venda[];
  empresas: Empresa[];
  consultores: Consultor[];
  arquitetos: Arquiteto[];
  clientes: Cliente[];
  ordensPagamento: OrdemPagamento[];
  onUpdate: () => void;
  activeUser: string;
}

export default function DashboardView({
  view,
  role,
  vendas,
  empresas,
  consultores,
  arquitetos,
  clientes,
  ordensPagamento,
  onUpdate,
  activeUser
}: DashboardViewProps) {
  const [dbCompanyFilter, setDbCompanyFilter] = useState('');
  const [reportType, setReportType] = useState<'Vendas' | 'Comissoes' | 'RelatorioFinanceiro'>('Vendas');
  const [repCompany, setRepCompany] = useState('');
  const [repStart, setRepStart] = useState('');
  const [repEnd, setRepEnd] = useState('');
  const [copiedScript, setCopiedScript] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'Conectado' | 'Sincronizando' | 'Desconectado'>('Conectado');
  const [lastSyncDate, setLastSyncDate] = useState('2026-06-22 18:24');

  // Filter sales based on Dashboard/Company Selector
  const getFilteredSales = (companyId: string) => {
    // Exclude drafts and cancelled from executive dashboard stats
    return vendas.filter(v => v.situacao !== "Orçamento" && v.situacao !== "Cancelado")
                 .filter(v => !companyId || v.empresaId === companyId);
  };

  const dashboardSales = getFilteredSales(dbCompanyFilter);

  // Compute metrics
  const totalVolumeSales = dashboardSales.reduce((sum, v) => sum + v.valorTotal, 0);
  const totalComissionConsultores = dashboardSales.reduce((sum, v) => sum + v.comissaoConsultorValor, 0);
  const totalComissionArquitetos = dashboardSales.reduce((sum, v) => sum + v.comissaoArquitetoValor, 0);
  const activeClientsCount = clientes.length;

  // Compute Overdue/Defaults ratio
  const computeOverdueStats = () => {
    let delinquentValue = 0;
    vendas.filter(v => !dbCompanyFilter || v.empresaId === dbCompanyFilter).forEach(v => {
      v.condicaoPagamento.parcelas.forEach(p => {
        if (p.status === 'Em atraso') {
          delinquentValue += p.valor;
        }
      });
    });
    return delinquentValue;
  };
  const totalInadimplencia = computeOverdueStats();

  // Sales by Company Chart (Custom SVG & Tailwind bento styling)
  const salesByCompany = empresas.map(emp => {
    const totalCompanySales = VendasTotalPorEmpresa(emp.id);
    return {
      id: emp.id,
      name: emp.nomeFantasia,
      total: totalCompanySales
    };
  });

  function VendasTotalPorEmpresa(empId: string) {
    return vendas
      .filter(v => v.empresaId === empId && v.situacao !== 'Orçamento' && v.situacao !== 'Cancelado')
      .reduce((sum, v) => sum + v.valorTotal, 0);
  }

  const maxValCompany = Math.max(...salesByCompany.map(s => s.total), 1);

  // Consultant Performance Ranking
  const consultantRanking = consultores.map(c => {
    const total = vendas
      .filter(v => v.consultorId === c.id && v.situacao !== 'Orçamento' && v.situacao !== 'Cancelado')
      .reduce((sum, v) => sum + v.valorTotal, 0);
    return {
      name: c.nome,
      company: empresas.find(e => e.id === c.empresaId)?.nomeFantasia || 'Grupo RC',
      total
    };
  }).sort((a, b) => b.total - a.total).slice(0, 5);

  // Architect/RTS Performance Ranking
  const architectRanking = arquitetos.map(a => {
    const total = vendas
      .filter(v => v.arquitetoId === a.id && v.situacao !== 'Orçamento' && v.situacao !== 'Cancelado')
      .reduce((sum, v) => sum + v.comissaoArquitetoValor, 0);
    return {
      name: a.nome,
      total
    };
  }).sort((a, b) => b.total - a.total).slice(0, 5);

  // Simulated syncing to google sheet database
  const handleSyncToDrive = () => {
    setSyncStatus('Sincronizando');
    setTimeout(() => {
      setSyncStatus('Conectado');
      setLastSyncDate(new Date().toISOString().replace('T', ' ').substring(0, 16));
      db.addLog(activeUser, role, "Sincronização Google Drive", "Sucesso! Sincronizados 11 cadastros e 5 tabelas de vendas/caixa.");
      onUpdate();
    }, 1500);
  };

  // Google Apps Script source code template
  const appsScriptCode = `/**
 * BACKEND GOOGLE APPS SCRIPT PARA GESTÃO DE VENDAS DO GRUPO RC
 * -------------------------------------------------------------
 * Salve este script no Google Apps Script associado à sua Planilha de Banco de Dados.
 * Publique como Web App (Acesso: "Qualquer um", Executar como: "Eu").
 */

const SPREADSHEET_ID = "ID_DA_SUA_PLANILHA_GOOGLE_DRIVE";

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({ status: "success", info: "Conectado ao Banco Multiempresas Grupo RC" }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const params = JSON.parse(e.postData.contents);
    const action = params.action;
    const sheetName = params.sheetName; // "vendas", "empresas", "consultores", "arquitetos", "clientes"
    const data = params.data;

    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);

    if (action === "sync_all") {
      syncDatabaseFields(sheet, data);
      return ContentService.createTextOutput(JSON.stringify({ status: "success", msg: "Base sincronizada com sucesso" }))
        .setMimeType(ContentService.MimeType.JSON);
    }
    
    return ContentService.createTextOutput(JSON.stringify({ status: "error", msg: "Ação não suportada" }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch(error) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", msg: error.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function syncDatabaseFields(sheet, dataList) {
  sheet.clear();
  if (!dataList || dataList.length === 0) return;
  
  // Criar Cabeçalhos baseados nas chaves
  const headers = Object.keys(dataList[0]);
  sheet.appendRow(headers);
  
  const rows = dataList.map(item => {
    return headers.map(key => {
      if (typeof item[key] === 'object') return JSON.stringify(item[key]);
      return item[key];
    });
  });
  
  if (rows.length > 0) {
    sheet.getRange(2, 1, rows.length, headers.length).setValues(rows);
  }
}
`;

  const copyScriptText = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2000);
  };

  return (
    <div className="space-y-6" id={`dashboard-module-${view}`}>
      {/* RENDER VIEW: EXECUTIVE DASHBOARD */}
      {view === 'dashboard' && (
        <div className="space-y-6">
          {/* Dashboard Header Selection */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3 bg-white p-4 rounded-xl border border-zinc-200 shadow-sm">
            <div>
              <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-wider font-bold">Conselho Diretor & Finanças</span>
              <h2 className="font-serif font-bold text-zinc-900 text-sm leading-tight">Visão Executiva Consolidada</h2>
            </div>
            
            {/* Filter by Empresa directly on Dashboard */}
            <div className="flex items-center gap-2">
              <span className="text-zinc-500 font-serif text-xs font-semibold">Empresa Filtro:</span>
              <select
                value={dbCompanyFilter}
                onChange={(e) => setDbCompanyFilter(e.target.value)}
                className="text-xs p-2.5 border border-zinc-300 rounded-lg bg-zinc-50 font-medium text-zinc-800 focus:outline-none focus:border-emerald-600 focus:bg-white"
                id="dash-filter-company"
              >
                <option value="">Lojas Consolidated (Todas)</option>
                {empresas.map(em => (
                  <option key={em.id} value={em.id}>{em.nomeFantasia}</option>
                ))}
              </select>
            </div>
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4" id="dash-kpi-row">
            <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-zinc-500 font-mono text-[9px] uppercase block tracking-wider">Volume Faturado</span>
                <span className="text-xl font-serif font-bold text-zinc-950 block">
                  R$ {totalVolumeSales.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-emerald-800 font-bold block">✓ Vendas ativas</span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-lg text-emerald-800">
                <DollarSign size={20} />
              </div>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-zinc-500 font-mono text-[9px] uppercase block tracking-wider">Contas Vencidas</span>
                <span className="text-xl font-serif font-bold text-red-900 block font-mono">
                  R$ {totalInadimplencia.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-red-700 block font-medium">Inadimplência atual</span>
              </div>
              <div className="p-3 bg-red-50 rounded-lg text-red-800">
                <AlertTriangle size={18} />
              </div>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-zinc-500 font-mono text-[9px] uppercase block tracking-wider">Comissões Devidas</span>
                <span className="text-xl font-serif font-bold text-zinc-950 block">
                  R$ {totalComissionConsultores.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-zinc-500 block">Provisões de Consultores</span>
              </div>
              <div className="p-3 bg-zinc-50 rounded-lg text-emerald-700">
                <Award size={20} />
              </div>
            </div>

            <div className="bg-white border border-zinc-200 rounded-xl p-4 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-zinc-500 font-mono text-[9px] uppercase block tracking-wider">Unificação RTS</span>
                <span className="text-xl font-serif font-bold text-teal-950 block">
                  R$ {totalComissionArquitetos.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                <span className="text-[10px] text-teal-700 font-sans block">Repasses p/ Arquitetos</span>
              </div>
              <div className="p-3 bg-teal-50 rounded-lg text-teal-800">
                <Users size={18} />
              </div>
            </div>
          </div>

          {/* Sales chart by Company comparison & Rankings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="dash-charts-row">
            {/* Sales Share comparisons */}
            <div className="md:col-span-2 bg-white rounded-xl border border-zinc-200 p-5 shadow-sm space-y-4">
              <div>
                <h3 className="font-serif font-bold text-[#1a1c1e] text-xs">Comparativo de Desempenho por Loja (%)</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Participação no faturamento acumulado consolidado</p>
              </div>

              <div className="space-y-3.5">
                {salesByCompany.map(sb => {
                  const percent = totalVolumeSales > 0 ? (sb.total / totalVolumeSales) * 100 : 0;
                  return (
                    <div key={sb.id} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-medium text-zinc-800">{sb.name}</span>
                        <span className="font-mono text-zinc-500">
                          R$ {sb.total.toLocaleString('pt-BR')} ({percent.toFixed(1)}%)
                        </span>
                      </div>
                      <div className="w-full bg-zinc-100 h-3 rounded-full overflow-hidden flex">
                        <div 
                          className="h-full bg-emerald-800 rounded-full transition-all duration-300"
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Top sales representatives & architects */}
            <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-sm space-y-4">
              <div>
                <h3 className="font-serif font-bold text-[#1a1c1e] text-xs">Ranking Vendas (Consultores)</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Classificação do time por faturamento</p>
              </div>

              <div className="space-y-3">
                {consultantRanking.map((cl, index) => (
                  <div key={index} className="flex items-center justify-between border-b border-zinc-50 pb-2">
                    <div className="flex items-center gap-2">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-white ${
                        index === 0 ? 'bg-amber-500' : index === 1 ? 'bg-zinc-400' : 'bg-zinc-300'
                      }`}>
                        {index + 1}
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-zinc-900">{cl.name}</div>
                        <div className="text-[9px] text-zinc-400">{cl.company}</div>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-emerald-800">
                      R$ {cl.total.toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Detailed Lists with Recent Transactions and Architect volume */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="dash-lists-row">
            {/* Recent Orders log list */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden text-xs">
              <div className="p-4 border-b border-zinc-100 flex items-center justify-between">
                <div>
                  <h3 className="font-serif font-bold text-xs text-zinc-950">Lançamentos de Pedidos Recentes</h3>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Últimas propostas e orçamentos aprovados</p>
                </div>
              </div>

              <div className="divide-y divide-zinc-100 max-h-72 overflow-y-auto">
                {vendas.slice(0, 10).map(v => (
                  <div key={v.id} className="p-3 hover:bg-zinc-50/50 flex items-center justify-between transition-colors">
                    <div className="space-y-0.5">
                      <div className="font-mono font-bold text-zinc-900 flex items-center gap-2">
                        {v.numeroPedido}
                        <span className="text-[9px] bg-zinc-100 text-zinc-600 px-1 rounded-full font-sans font-normal">
                          {clientes.find(c => c.id === v.clienteId)?.nome}
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400">
                        {v.dataVenda} | Consultor: {consultores.find(c => c.id === v.consultorId)?.nome}
                      </div>
                    </div>
                    <span className="font-mono font-bold text-zinc-900 bg-zinc-50 p-1 rounded border border-zinc-100">
                      R$ {v.valorTotal.toLocaleString('pt-BR')}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Architect RTS detailed status repasses */}
            <div className="bg-white rounded-xl border border-zinc-200 shadow-sm overflow-hidden text-xs">
              <div className="p-4 border-b border-zinc-100">
                <h3 className="font-serif font-bold text-xs text-zinc-950">Repasse por Escritório Parceiro (RTS)</h3>
                <p className="text-[10px] text-zinc-400 mt-0.5">Parceiros de Arquitetura & Interiores mais expressivos</p>
              </div>

              <div className="divide-y divide-zinc-100">
                {architectRanking.map((ar, idx) => (
                  <div key={idx} className="p-3 hover:bg-zinc-50/50 flex items-center justify-between transition-colors">
                    <div className="flex items-center gap-2">
                      <Star size={13} className="text-yellow-500 fill-yellow-500/80" />
                      <div>
                        <div className="font-semibold text-zinc-900">{ar.name}</div>
                        <div className="text-[9px] text-zinc-500">Parceiro ativo</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-teal-800">R$ {ar.total.toLocaleString('pt-BR')}</div>
                      <div className="text-[9px] text-zinc-400 font-sans">Retorno Técnico Solicitado</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW: RELATÓRIOS GENERATOR */}
      {view === 'relatorios' && (
        <div className="space-y-6" id="relatorios-panel">
          <div className="bg-white rounded-xl border border-zinc-200 p-5 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-xs text-zinc-950">Selecione e Filtre para Geração do Relatório</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Tipo de Relatório</label>
                <select
                  value={reportType} onChange={(e) => setReportType(e.target.value as any)}
                  className="w-full text-xs p-2.5 border border-zinc-250 rounded-lg bg-zinc-50/50 font-bold"
                >
                  <option value="Vendas">Relatório Completo de Vendas</option>
                  <option value="Comissoes">Fechamento Mensal de Comissões</option>
                  <option value="RelatorioFinanceiro">Balancete Financeiro (Inadimplência e Caixa)</option>
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Empresa</label>
                <select
                  value={repCompany} onChange={(e) => setRepCompany(e.target.value)}
                  className="w-full text-xs p-2.5 border border-zinc-250 rounded-lg bg-zinc-50/50"
                >
                  <option value="">Todas as Empresas</option>
                  {empresas.map(e => <option key={e.id} value={e.id}>{e.nomeFantasia}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">De (Lançamento)</label>
                <input
                  type="date"
                  value={repStart} onChange={(e) => setRepStart(e.target.value)}
                  className="w-full text-xs p-2 border border-zinc-250 rounded-lg bg-zinc-50/50 font-mono"
                />
              </div>
              <div>
                <label className="block text-[9px] font-mono text-zinc-400 uppercase mb-1">Até (Lançamento)</label>
                <input
                  type="date"
                  value={repEnd} onChange={(e) => setRepEnd(e.target.value)}
                  className="w-full text-xs p-2 border border-zinc-250 rounded-lg bg-zinc-50/50 font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-zinc-100 pt-3">
              <button 
                onClick={() => {
                  alert("Impressão física simulada! Configurado layout PDF profissional para o Grupo RC.");
                  db.addLog(activeUser, role, "Exportação de Relatório", `Exportou balancete: ${reportType}`);
                }}
                className="bg-zinc-900 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-zinc-800 transition-colors flex items-center gap-1.5"
              >
                <FileText size={14} />
                <span>Gerar e Exportar PDF</span>
              </button>
            </div>
          </div>

          {/* Live Preview relative to selected option */}
          <div className="bg-white rounded-xl border border-zinc-250 shadow-sm p-6 space-y-4" id="report-view-screen">
            <div className="text-center space-y-1">
              <div className="text-lg font-serif font-bold text-zinc-950 uppercase tracking-widest text-[#111]">GRUPO RENATTA COSTA INTERIORES</div>
              <div className="text-[10px] text-zinc-400 font-mono">SISTEMA INTEGRADO DE RELATÓRIOS EXECUTIVOS</div>
              <div className="text-[11px] text-zinc-500 font-medium">Filtro aplicado: {empresas.find(e => e.id === repCompany)?.nomeFantasia || 'Todas as Lojas'}</div>
            </div>

            <hr className="border-zinc-200 border-dashed" />

            <div className="space-y-4">
              <h4 className="text-xs font-bold font-serif text-zinc-900 border-l-2 border-emerald-800 pl-2">
                Preview Científico do Balancete ({reportType})
              </h4>
              
              {reportType === 'Vendas' && (
                <div className="overflow-x-auto text-[11px]">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-zinc-250 text-zinc-500 uppercase font-mono text-[9px]">
                        <th className="py-2">Pedido</th>
                        <th className="py-2">Data</th>
                        <th className="py-2">Cliente</th>
                        <th className="py-2 text-right">Faturamento Bruto</th>
                        <th className="py-2 text-right text-emerald-850">Comissão Devida</th>
                        <th className="py-2 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100 font-serif">
                      {vendas.filter(v => !repCompany || v.empresaId === repCompany).map(v => (
                        <tr key={v.id}>
                          <td className="py-2 font-mono">{v.numeroPedido}</td>
                          <td className="py-2 text-zinc-500">{v.dataVenda}</td>
                          <td className="py-2">{clientes.find(c => c.id === v.clienteId)?.nome}</td>
                          <td className="py-2 text-right font-mono text-zinc-900 font-semibold">R$ {v.valorTotal.toLocaleString('pt-BR')}</td>
                          <td className="py-2 text-right font-mono text-emerald-800">R$ {v.comissaoConsultorValor.toLocaleString('pt-BR')}</td>
                          <td className="py-2 text-center font-mono text-[10px]">
                            <span className="bg-zinc-100 text-zinc-700 px-1.5 py-0.5 rounded">{v.situacao}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {reportType === 'Comissoes' && (
                <div className="overflow-x-auto text-[11px]">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-zinc-250 text-zinc-500 uppercase font-mono text-[9px]">
                        <th className="py-2">Favorecido</th>
                        <th className="py-2">Tipo de Cadastro</th>
                        <th className="py-2">Pedido Origem</th>
                        <th className="py-2 text-right">Repasse Líquido</th>
                        <th className="py-2 text-center">Banco / Meio</th>
                        <th className="py-2 text-center">Status Transação</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-100">
                      {ordensPagamento.map(o => (
                        <tr key={o.id}>
                          <td className="py-2 font-bold">{o.nome}</td>
                          <td className="py-2 uppercase text-[9px] text-zinc-400">{o.tipoBeneficiario}</td>
                          <td className="py-2 font-mono">{o.numeroPedido}</td>
                          <td className="py-2 text-right font-mono font-bold text-emerald-800">R$ {o.valor.toLocaleString('pt-BR')}</td>
                          <td className="py-2 text-center text-zinc-500">{o.banco}</td>
                          <td className="py-2 text-center">
                            <span className="bg-emerald-50 text-emerald-800 px-1 py-0.5 rounded text-[10px]">{o.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {reportType === 'RelatorioFinanceiro' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                  <div className="bg-zinc-50 p-4 rounded-lg space-y-2 border border-zinc-150">
                    <span className="font-bold text-zinc-700 font-serif">Consolidação de Receitas Ativas</span>
                    <hr />
                    <div className="flex justify-between text-zinc-650">
                      <span>Total de Contas Baixadas (Entrada/PIX)</span>
                      <span className="font-semibold text-emerald-800">R$ {vendas.reduce((sum, v) => sum + v.condicaoPagamento.entrada, 0).toLocaleString('pt-BR')}</span>
                    </div>
                    <div className="flex justify-between text-zinc-650">
                      <span>Parcelas Ativas a Receber</span>
                      <span className="font-semibold text-zinc-900">R$ {vendas.reduce((sum, v) => sum + (v.condicaoPagamento.quantidadeParcelas * v.condicaoPagamento.valorParcelas), 0).toLocaleString('pt-BR')}</span>
                    </div>
                  </div>

                  <div className="bg-red-50/45 p-4 rounded-lg space-y-2 border border-red-150">
                    <span className="font-bold text-rose-800 font-serif">Inadimplência de Mensalidades</span>
                    <hr />
                    <div className="flex justify-between text-rose-900 select-all">
                      <span>Volume de Parcelas Sob Atraso</span>
                      <span className="font-bold">R$ {totalInadimplencia.toLocaleString('pt-BR')}</span>
                    </div>
                    <p className="text-[10px] text-zinc-500 font-serif">Recomenda-se ações de renegociação direta via cobrança bancária corporativa.</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* RENDER VIEW: GOOGLE DRIVE SYNC PANEL */}
      {view === 'drive_sync' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="drive-sync-panel">
          {/* Instructions and status */}
          <div className="md:col-span-2 bg-white rounded-xl border border-zinc-200 p-6 shadow-sm space-y-6 text-xs">
            <div className="space-y-1">
              <h3 className="font-serif font-bold text-sm text-zinc-950 flex items-center gap-2">
                <Database className="text-emerald-800" size={18} />
                Banco de Dados Unificado Planilhas Google & Drive
              </h3>
              <p className="text-[11px] text-zinc-400">Armazene de forma nativa e segura toda a operação do Grupo de Vendas.</p>
            </div>

            {/* Sync status card */}
            <div className="bg-zinc-50 p-4 rounded-xl border border-zinc-150 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-zinc-800 text-xs">Status da Ligação:</span>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    syncStatus === 'Conectado' ? 'bg-emerald-100 text-emerald-800' : syncStatus === 'Sincronizando' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {syncStatus === 'Sincronizando' && <RefreshCw size={10} className="animate-spin" />}
                    {syncStatus}
                  </span>
                </div>
                <div className="text-[10px] text-zinc-400">Última troca de pacotes em: {lastSyncDate} (UTC)</div>
              </div>

              <button
                onClick={handleSyncToDrive}
                disabled={syncStatus === 'Sincronizando'}
                className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-4 py-2 rounded-lg text-[11px] shadow transition-transform hover:scale-[1.02] flex items-center gap-1.5"
              >
                <RefreshCw size={13} className={syncStatus === 'Sincronizando' ? 'animate-spin' : ''} />
                Sincronizar Planilha Agora
              </button>
            </div>

            <div className="space-y-3 font-serif text-zinc-700">
              <h4 className="font-bold text-zinc-950 text-xs font-sans">Guia Passo a Passo para Implantação Física</h4>
              <ol className="list-decimal pl-4 space-y-2.5 leading-relaxed text-zinc-650">
                <li>Crie uma Planilha no seu <strong>Google Drive</strong> e adicione as seguintes guias vazias: <code>vendas</code>, <code>empresas</code>, <code>consultores</code>, <code>arquitetos</code>, <code>clientes</code>.</li>
                <li>Acesse <strong>Extensões &gt; Apps Script</strong> no menu superior da planilha do Drive.</li>
                <li>Exclua qualquer código inicial e cole o script modelo do lado direito. Insira o ID da sua planilha (que consta na URL do navegador) na variável <code>SPREADSHEET_ID</code>.</li>
                <li>lique em <strong>Implantar &gt; Nova implantação</strong>. Escolha tipo "Web App", configure para executar como "Eu" e dar permissão de acesso para "Qualquer um".</li>
                <li>Copie a URL de implantação gerada e salve-a no painel de configurações do seu painel do ERP Grupo RC para sincronização de caixa instantânea.</li>
              </ol>
            </div>
          </div>

          {/* Copy-paste Script Code container */}
          <div className="bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-xl p-5 shadow-inner flex flex-col space-y-3">
            <div className="flex justify-between items-center bg-zinc-800/50 p-2 rounded-lg border border-zinc-800">
              <span className="text-[10px] font-mono text-zinc-400 tracking-wider">APPS SCRIPT BACKEND</span>
              <button
                onClick={copyScriptText}
                className="text-zinc-300 hover:text-white bg-zinc-800 px-2.5 py-1.5 rounded text-[10px] flex items-center gap-1 transition-colors border border-zinc-700"
              >
                {copiedScript ? <Check size={11} className="text-emerald-500" /> : <Copy size={11} />}
                <span>{copiedScript ? 'Copiado!' : 'Copiar'}</span>
              </button>
            </div>

            <pre className="text-[9px] font-mono bg-zinc-950 p-3 rounded-lg overflow-x-auto max-h-[480px] text-emerald-400 flex-1 leading-normal select-all">
              {appsScriptCode}
            </pre>
            <p className="text-[10px] text-zinc-500 font-mono text-center pt-2">União offline-first + nuvem privada.</p>
          </div>
        </div>
      )}
    </div>
  );
}
