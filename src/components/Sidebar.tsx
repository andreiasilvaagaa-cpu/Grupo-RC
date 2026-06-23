/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  Building2, 
  Users, 
  FolderHeart, 
  UserSquare2, 
  ShoppingBag, 
  Landmark, 
  PiggyBank, 
  PackageSearch, 
  Truck, 
  Target, 
  FileSpreadsheet, 
  HardDrive,
  ChevronLeft,
  ChevronRight,
  ShieldAlert
} from 'lucide-react';
import { UserRole } from '../types';

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  role: UserRole;
  collapsed: boolean;
  setCollapsed: (collapsed: boolean) => void;
}

export default function Sidebar({ activeView, setActiveView, role, collapsed, setCollapsed }: SidebarProps) {
  // Define navigation sections with roles allowed to see them
  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial', 'Consultor'] },
    { id: 'empresas', name: 'Empresas', icon: Building2, roles: ['Administrador', 'Diretoria', 'Financeiro'] },
    { id: 'consultores', name: 'Consultores', icon: Users, roles: ['Administrador', 'Diretoria', 'Financeiro'] },
    { id: 'arquitetos', name: 'Arquitetos', icon: FolderHeart, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial'] },
    { id: 'clientes', name: 'Clientes', icon: UserSquare2, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial', 'Consultor'] },
    { id: 'vendas', name: 'Vendas', icon: ShoppingBag, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial', 'Consultor'] },
    { id: 'comissoes', name: 'Comissões', icon: AwardIcon, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial', 'Consultor'] },
    { id: 'ordens_pagamento', name: 'Ordens de Pagamento', icon: PiggyBank, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial'] },
    { id: 'contas_receber', name: 'Contas a Receber', icon: Landmark, roles: ['Administrador', 'Diretoria', 'Financeiro'] },
    { id: 'encomendas', name: 'Pedidos sob Encomenda', icon: PackageSearch, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial'] },
    { id: 'logistica', name: 'Logística', icon: Truck, roles: ['Administrador', 'Diretoria', 'Financeiro'] },
    { id: 'metas', name: 'Metas', icon: Target, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial', 'Consultor'] },
    { id: 'relatorios', name: 'Relatórios', icon: FileSpreadsheet, roles: ['Administrador', 'Diretoria', 'Financeiro', 'Comercial'] },
    { id: 'drive_sync', name: 'Google Drive Sync', icon: HardDrive, roles: ['Administrador', 'Diretoria', 'Financeiro'] },
  ];

  // Helper custom icon since Award index can sometimes lag
  function AwardIcon(props: any) {
    return (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        {...props}
      >
        <circle cx="12" cy="8" r="6" />
        <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
      </svg>
    );
  }

  // Filter navigation by role permissons
  const filteredNav = navigation.filter(item => item.roles.includes(role));

  return (
    <aside 
      id="side-bar"
      className={`bg-zinc-900 text-zinc-100 min-h-screen transition-all duration-300 flex flex-col border-r border-zinc-800 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="p-5 flex items-center justify-between border-b border-zinc-800 h-16">
        {!collapsed && (
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white tracking-widest text-lg">
              RC
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-sm leading-none tracking-tight">Grupo RC</span>
              <span className="text-[10px] text-zinc-400 mt-1 uppercase font-mono">Multiempresas</span>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-bold text-white tracking-widest text-sm mx-auto">
            RC
          </div>
        )}
        <button 
          onClick={() => setCollapsed(!collapsed)}
          className="text-zinc-400 hover:text-white p-1 rounded-md hover:bg-zinc-800 hidden md:block"
          id="toggle-sidebar-button"
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Role Indicator Badge */}
      {!collapsed && (
        <div className="px-5 py-3 bg-zinc-800/40 border-b border-zinc-800/80 flex items-center gap-2 text-zinc-300">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <span className="text-xs font-medium">Acesso:</span>
          <span className="text-xs bg-emerald-950 text-emerald-300 border border-emerald-800 px-2 py-0.5 rounded font-mono font-semibold">
            {role}
          </span>
        </div>
      )}

      {/* Navigation List */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1 scrollbar-thin">
        {filteredNav.map(item => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`w-full flex items-center rounded-lg p-3 text-xs font-medium transition-all group ${
                isActive 
                  ? 'bg-emerald-800 text-white shadow-md' 
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800'
              }`}
              id={`nav-item-${item.id}`}
            >
              <Icon 
                size={18} 
                className={`flex-shrink-0 transition-colors ${
                  isActive ? 'text-white' : 'text-zinc-500 group-hover:text-zinc-300'
                } ${collapsed ? 'mx-auto' : 'mr-3'}`} 
              />
              {!collapsed && <span>{item.name}</span>}
            </button>
          );
        })}
      </nav>

      {/* Footer System Version */}
      <div className="p-4 border-t border-zinc-800 text-center text-[10px] text-zinc-500 font-mono">
        {!collapsed ? (
          <div>
            <p>SGV RC Core v1.4.0</p>
            <p className="mt-0.5 text-zinc-600">Local & Drive Active</p>
          </div>
        ) : (
          <span>v1.4</span>
        )}
      </div>
    </aside>
  );
}
