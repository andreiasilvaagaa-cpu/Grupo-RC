/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import RegisterViews from './components/RegisterViews';
import SalesViews from './components/SalesViews';
import FinanceViews from './components/FinanceViews';
import DashboardView from './components/DashboardView';

import { db } from './utils/db';
import { 
  Empresa, Consultor, Arquiteto, Cliente, Venda, 
  OrdemPagamento, PedidoEncomenda, EntregaLogistica, Meta, 
  UserRole, Notificacao, LogSistema 
} from './types';

import { 
  User, Shield, ShieldCheck, Bell, Activity, RefreshCw, LogOut, Check 
} from 'lucide-react';

export default function App() {
  // Global View and Access Role states
  const [currentView, setCurrentView] = useState<any>('dashboard');
  const [role, setRole] = useState<UserRole>('Administrador');
  const [activeUser, setActiveUser] = useState<string>('Diretor Executivo');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Application Data States (reloaded on operations)
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [consultores, setConsultores] = useState<Consultor[]>([]);
  const [arquitetos, setArquiteto] = useState<Arquiteto[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [vendas, setVendas] = useState<Venda[]>([]);
  const [ordensPagamento, setOrdensPagamento] = useState<OrdemPagamento[]>([]);
  const [encomendas, setEncomendas] = useState<PedidoEncomenda[]>([]);
  const [logistica, setLogistica] = useState<EntregaLogistica[]>([]);
  const [metas, setMetas] = useState<Meta[]>([]);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [logs, setLogs] = useState<LogSistema[]>([]);

  // Notification states
  const [isNavNotifOpen, setIsNavNotifOpen] = useState(false);

  // Load and refresh state function
  const refreshDatabase = () => {
    setEmpresas(db.getEmpresas());
    setConsultores(db.getConsultores());
    setArquiteto(db.getArquitetos());
    setClientes(db.getClientes());
    setVendas(db.getVendas());
    setOrdensPagamento(db.getOrdensPagamento());
    setEncomendas(db.getEncomendas());
    setLogistica(db.getLogistica());
    setMetas(db.getMetas());
    setNotificacoes(db.getNotificacoes());
    setLogs(db.getLogs());
  };

  useEffect(() => {
    refreshDatabase();
  }, []);

  // Sync role to representative values
  useEffect(() => {
    if (role === 'Administrador' || role === 'Diretoria') {
      setActiveUser('Dr. Roberto Costa (Diretor)');
    } else if (role === 'Financeiro') {
      setActiveUser('Mariana Souza (Financeiro)');
    } else if (role === 'Comercial') {
      setActiveUser('Carlos Eduardo (Comercial)');
    } else if (role === 'Consultor') {
      setActiveUser('Fernanda Lima (Consultora)'); // Simulated standard active consultant
    }
  }, [role]);

  // Consultant security filter. 
  // Under Consultant role, they can only view sales and metrics connected to themselves.
  const simulatedConsultorId = "con-2"; // Hardmapped target for Fernanda Lima

  const getFilteredVendas = (): Venda[] => {
    if (role === 'Consultor') {
      return vendas.filter(v => v.consultorId === simulatedConsultorId);
    }
    return vendas;
  };

  const getFilteredMetas = (): Meta[] => {
    if (role === 'Consultor') {
      return metas.filter(m => m.tipo === 'Consultor' && m.referenciaId === simulatedConsultorId);
    }
    return metas;
  };

  const getFilteredOrdensPagamento = (): OrdemPagamento[] => {
    if (role === 'Consultor') {
      return ordensPagamento.filter(o => o.tipoBeneficiario === 'Consultor' && o.beneficiarioId === simulatedConsultorId);
    }
    return ordensPagamento;
  };

  // Safe checks for unread notifications count
  const unreadNotifCount = notificacoes.filter(n => !n.lida).length;

  return (
    <div className="flex h-screen bg-zinc-50 font-sans text-zinc-950 overflow-hidden" id="app-root-container">
      
      {/* Sidebar navigation controls */}
      <Sidebar 
        activeView={currentView} 
        setActiveView={(newView) => {
          setCurrentView(newView);
          // Auto sync meta progress on navigating
          db.recalculateMetaRealizado();
          refreshDatabase();
        }} 
        role={role}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
      />

      {/* Main viewport area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden" id="viewport-container">
        
        {/* Global header bar */}
        <header className="bg-white border-b border-zinc-200/80 px-6 py-3 flex items-center justify-between shadow-sm shrink-0 z-10" id="main-app-header">
          <div className="flex items-center gap-3">
            {/* Minimalist Logo details */}
            <span className="w-1.5 h-6 bg-emerald-800 rounded-sm block"></span>
            <div>
              <h1 className="font-serif font-black tracking-widest text-[#111] text-xs uppercase leading-none">GRUPO RC</h1>
              <p className="text-[9px] font-mono font-bold tracking-wider text-emerald-950 mt-0.5 uppercase">CORPORATIVE MANAGEMENT SYSTEM</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Access control simulation panel */}
            <div className="bg-zinc-100 border border-zinc-200 p-1.5 rounded-lg flex items-center gap-2" id="role-panel-selector">
              <div className="flex items-center gap-1.5 px-2 text-zinc-650" title="Simular permissão de acesso">
                <Shield size={14} className="text-emerald-700" />
                <span className="text-[10px] uppercase font-mono font-bold">Acesso:</span>
              </div>
              <select
                value={role}
                onChange={(e) => {
                  const newRole = e.target.value as UserRole;
                  setRole(newRole);
                  db.addLog(activeUser, newRole, "Troca de Perfil Simulada", `Trocou visualização para: ${newRole}`);
                  db.recalculateMetaRealizado();
                  refreshDatabase();
                }}
                className="text-[11px] font-bold font-serif bg-white border border-zinc-200 rounded px-2 py-1 focus:outline-none"
              >
                <option value="Administrador">Administrador (Total)</option>
                <option value="Diretoria">Diretoria (Estratégico)</option>
                <option value="Financeiro">Comercial / Financeiro</option>
                <option value="Comercial">Assistente Comercial</option>
                <option value="Consultor">Consultor de Vendas</option>
              </select>
            </div>

            {/* Notification triggers */}
            <div className="relative">
              <button 
                onClick={() => {
                  setIsNavNotifOpen(!isNavNotifOpen);
                  if (!isNavNotifOpen) {
                    db.markNotificacoesAsRead();
                    refreshDatabase();
                  }
                }}
                className="p-2 hover:bg-zinc-100 rounded-full transition-colors relative text-zinc-600 hover:text-zinc-950"
                title="Notificações do Sistema"
                id="header-notif-btn"
              >
                <Bell size={16} />
                {unreadNotifCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-3 h-3 bg-red-600 rounded-full text-[8px] font-black text-white flex items-center justify-center animate-bounce">
                    {unreadNotifCount}
                  </span>
                )}
              </button>

              {/* Notification dropdown panel */}
              {isNavNotifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border border-zinc-200 rounded-xl shadow-lg z-50 overflow-hidden text-xs py-1" id="dropdown-notif">
                  <div className="p-3 border-b border-zinc-100 flex justify-between items-center bg-zinc-50">
                    <span className="font-serif font-bold text-zinc-850">Alertas Recentes ({notificacoes.length})</span>
                    <button 
                      onClick={() => setIsNavNotifOpen(false)}
                      className="text-[10px] text-zinc-400 font-bold hover:text-zinc-800"
                    >
                      Fechar
                    </button>
                  </div>
                  <div className="max-h-64 overflow-y-auto divide-y divide-zinc-50">
                    {notificacoes.length === 0 ? (
                      <p className="p-4 text-center text-zinc-400 italic">Nenhum aviso ativo.</p>
                    ) : (
                      notificacoes.map(n => (
                        <div key={n.id} className="p-3 hover:bg-zinc-50 transition-colors space-y-1">
                          <div className="flex justify-between items-start">
                            <span className="font-bold text-zinc-800 leading-tight">{n.titulo}</span>
                            <span className="text-[9px] text-zinc-400 font-mono shrink-0 ml-1">{n.timestamp.substring(11, 16)}</span>
                          </div>
                          <p className="text-zinc-550 leading-relaxed text-[11px]">{n.mensagem}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* User Session Indicators */}
            <div className="flex items-center gap-2 pl-2 border-l border-zinc-205 h-8">
              <div className="w-7 h-7 bg-emerald-800 text-white font-serif font-black text-xs rounded-full flex items-center justify-center">
                {activeUser.substring(0, 1)}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-[11px] font-bold text-zinc-900 leading-none">{activeUser}</div>
                <div className="text-[9px] font-mono text-zinc-400 mt-0.5 uppercase tracking-wide">{role}</div>
              </div>
            </div>

          </div>
        </header>

        {/* Simulando banner alerting for Consultant Role restriction */}
        {role === 'Consultor' && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-950 px-6 py-2 flex items-center justify-between text-xs font-serif shrink-0">
            <div className="flex items-center gap-2">
              <Activity size={14} className="text-amber-800" />
              <span>Você está visualizando o portal sob restrição de acesso do consultor: <strong>Fernanda Lima</strong>. Dados reduzidos comercialmente.</span>
            </div>
            <button 
              onClick={() => setRole('Administrador')} 
              className="text-[10px] font-sans font-bold uppercase tracking-wider text-amber-900 underline hover:text-amber-950"
            >
              Liberar Acesso Total (Admin)
            </button>
          </div>
        )}

        {/* Primary Viewports scrollable wrap */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto px-6 py-6 pb-20 bg-zinc-50/50" id="main-app-content">
          
          {/* View Dispatcher Routing */}
          {currentView === 'dashboard' && (
            <DashboardView 
              view="dashboard" 
              role={role} 
              vendas={getFilteredVendas()} 
              empresas={empresas} 
              consultores={consultores} 
              arquitetos={arquitetos} 
              clientes={clientes} 
              ordensPagamento={getFilteredOrdensPagamento()} 
              onUpdate={refreshDatabase}
              activeUser={activeUser}
            />
          )}

          {currentView === 'relatorios' && (
            <DashboardView 
              view="relatorios" 
              role={role} 
              vendas={getFilteredVendas()} 
              empresas={empresas} 
              consultores={consultores} 
              arquitetos={arquitetos} 
              clientes={clientes} 
              ordensPagamento={getFilteredOrdensPagamento()} 
              onUpdate={refreshDatabase}
              activeUser={activeUser}
            />
          )}

          {currentView === 'drive_sync' && (
            <DashboardView 
              view="drive_sync" 
              role={role} 
              vendas={getFilteredVendas()} 
              empresas={empresas} 
              consultores={consultores} 
              arquitetos={arquitetos} 
              clientes={clientes} 
              ordensPagamento={getFilteredOrdensPagamento()} 
              onUpdate={refreshDatabase}
              activeUser={activeUser}
            />
          )}

          {/* REGISTER CATEGORIES: empresas | consultores | arquitetos | clientes */}
          {(currentView === 'empresas' || currentView === 'consultores' || currentView === 'arquitetos' || currentView === 'clientes') && (
            <RegisterViews 
              view={currentView} 
              role={role} 
              empresas={empresas} 
              consultores={consultores} 
              arquitetos={arquitetos} 
              clientes={clientes} 
              onUpdate={refreshDatabase}
              activeUser={activeUser}
            />
          )}

          {/* SALES CATEGORIES: vendas | encomendas | logistica */}
          {(currentView === 'vendas' || currentView === 'encomendas' || currentView === 'logistica') && (
            <SalesViews 
              view={currentView} 
              role={role} 
              vendas={getFilteredVendas()} 
              empresas={empresas} 
              consultores={consultores} 
              arquitetos={arquitetos} 
              clientes={clientes} 
              encomendas={encomendas} 
              logistica={logistica} 
              onUpdate={refreshDatabase}
              activeUser={activeUser}
            />
          )}

          {/* FINANCE CATEGORIES: comissoes | ordens_pagamento | contas_receber | metas */}
          {(currentView === 'comissoes' || currentView === 'ordens_pagamento' || currentView === 'contas_receber' || currentView === 'metas') && (
            <FinanceViews 
              view={currentView} 
              role={role} 
              vendas={getFilteredVendas()} 
              ordensPagamento={getFilteredOrdensPagamento()} 
              metas={getFilteredMetas()} 
              empresas={empresas} 
              consultores={consultores} 
              arquitetos={arquitetos} 
              clientes={clientes} 
              onUpdate={refreshDatabase}
              activeUser={activeUser}
            />
          )}

        </main>
      </div>
    </div>
  );
}
