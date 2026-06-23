/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Empresa, Consultor, Arquiteto, Cliente, UserRole } from '../types';
import { db } from '../utils/db';
import { Plus, Edit2, Trash2, Search, Check, X, ShieldAlert, DollarSign, Percent } from 'lucide-react';

interface RegisterViewsProps {
  view: 'empresas' | 'consultores' | 'arquitetos' | 'clientes';
  role: UserRole;
  empresas: Empresa[];
  consultores: Consultor[];
  arquitetos: Arquiteto[];
  clientes: Cliente[];
  onUpdate: () => void;
  activeUser: string;
}

export default function RegisterViews({ 
  view, 
  role, 
  empresas, 
  consultores, 
  arquitetos, 
  clientes, 
  onUpdate,
  activeUser
}: RegisterViewsProps) {
  const [search, setSearch] = useState('');
  
  // Modals state
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form states - Empresa
  const [empRazao, setEmpRazao] = useState('');
  const [empFantasia, setEmpFantasia] = useState('');
  const [empCnpj, setEmpCnpj] = useState('');
  const [empCidade, setEmpCidade] = useState('');
  const [empEstado, setEmpEstado] = useState('');
  const [empEmail, setEmpEmail] = useState('');
  const [empTelefone, setEmpTelefone] = useState('');

  // Form states - Consultor
  const [conNome, setConNome] = useState('');
  const [conCpf, setConCpf] = useState('');
  const [conEmail, setConEmail] = useState('');
  const [conTelefone, setConTelefone] = useState('');
  const [conEmpresaId, setConEmpresaId] = useState('');
  const [conSalarioFixo, setConSalarioFixo] = useState(2500);
  const [conComissaoVarejo, setConComissaoVarejo] = useState(3.0);
  const [conComissaoComArquiteto, setConComissaoComArquiteto] = useState(2.0);
  const [conComissaoCorporativo, setConComissaoCorporativo] = useState(1.5);
  const [conComissaoPermuta, setConComissaoPermuta] = useState(0.75);
  const [conStatus, setConStatus] = useState<'Ativo' | 'Inativo'>('Ativo');

  // Form states - Arquiteto
  const [arqNome, setArqNome] = useState('');
  const [arqCpfCnpj, setArqCpfCnpj] = useState('');
  const [arqEmail, setArqEmail] = useState('');
  const [arqTelefone, setArqTelefone] = useState('');
  const [arqPix, setArqPix] = useState('');
  const [arqBanco, setArqBanco] = useState('');
  const [arqAgencia, setArqAgencia] = useState('');
  const [arqConta, setArqConta] = useState('');
  const [arqRts, setArqRts] = useState(10);

  // Form states - Cliente
  const [cliNome, setCliNome] = useState('');
  const [cliCpfCnpj, setCliCpfCnpj] = useState('');
  const [cliTelefone, setCliTelefone] = useState('');
  const [cliEmail, setCliEmail] = useState('');
  const [cliEndereco, setCliEndereco] = useState('');
  const [cliCidade, setCliCidade] = useState('');
  const [cliEstado, setCliEstado] = useState('');
  const [cliObs, setCliObs] = useState('');

  const cleanForm = () => {
    setEditingId(null);
    
    // Empresa
    setEmpRazao('');
    setEmpFantasia('');
    setEmpCnpj('');
    setEmpCidade('');
    setEmpEstado('');
    setEmpEmail('');
    setEmpTelefone('');

    // Consultor
    setConNome('');
    setConCpf('');
    setConEmail('');
    setConTelefone('');
    setConEmpresaId(empresas[0]?.id || '');
    setConSalarioFixo(2500);
    setConComissaoVarejo(3.0);
    setConComissaoComArquiteto(2.0);
    setConComissaoCorporativo(1.5);
    setConComissaoPermuta(0.75);
    setConStatus('Ativo');

    // Arquiteto
    setArqNome('');
    setArqCpfCnpj('');
    setArqEmail('');
    setArqTelefone('');
    setArqPix('');
    setArqBanco('');
    setArqAgencia('');
    setArqConta('');
    setArqRts(10);

    // Cliente
    setCliNome('');
    setCliCpfCnpj('');
    setCliTelefone('');
    setCliEmail('');
    setCliEndereco('');
    setCliCidade('');
    setCliEstado('');
    setCliObs('');
  };

  const handleOpenAdd = () => {
    cleanForm();
    setIsOpen(true);
  };

  const handleOpenEdit = (item: any) => {
    cleanForm();
    setEditingId(item.id);
    
    if (view === 'empresas') {
      const e = item as Empresa;
      setEmpRazao(e.razaoSocial);
      setEmpFantasia(e.nomeFantasia);
      setEmpCnpj(e.cnpj);
      setEmpCidade(e.cidade);
      setEmpEstado(e.estado);
      setEmpEmail(e.email);
      setEmpTelefone(e.telefone);
    } else if (view === 'consultores') {
      const c = item as Consultor;
      setConNome(c.nome);
      setConCpf(c.cpf);
      setConEmail(c.email);
      setConTelefone(c.telefone);
      setConEmpresaId(c.empresaId);
      setConSalarioFixo(c.salarioFixo ?? 2500);
      setConComissaoVarejo(c.comissaoVarejo ?? 3.0);
      setConComissaoComArquiteto(c.comissaoComArquiteto ?? 2.0);
      setConComissaoCorporativo(c.comissaoCorporativo ?? 1.5);
      setConComissaoPermuta(c.comissaoPermuta ?? 0.75);
      setConStatus(c.status);
    } else if (view === 'arquitetos') {
      const a = item as Arquiteto;
      setArqNome(a.nome);
      setArqCpfCnpj(a.cpfCnpj);
      setArqEmail(a.email);
      setArqTelefone(a.telefone);
      setArqPix(a.pix);
      setArqBanco(a.banco);
      setArqAgencia(a.agencia);
      setArqConta(a.conta);
      setArqRts(a.percentualRTS);
    } else if (view === 'clientes') {
      const cl = item as Cliente;
      setCliNome(cl.nome);
      setCliCpfCnpj(cl.cpfCnpj);
      setCliTelefone(cl.telefone);
      setCliEmail(cl.email);
      setCliEndereco(cl.endereco);
      setCliCidade(cl.cidade);
      setCliEstado(cl.estado);
      setCliObs(cl.observacoes);
    }
    setIsOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const id = editingId || `${view.substring(0, 3)}-${Date.now()}`;

    if (view === 'empresas') {
      const newEmp: Empresa = {
        id,
        razaoSocial: empRazao,
        nomeFantasia: empFantasia,
        cnpj: empCnpj,
        cidade: empCidade,
        estado: empEstado,
        email: empEmail,
        telefone: empTelefone
      };
      db.saveEmpresa(newEmp);
      db.addLog(activeUser, role, editingId ? "Edição de Empresa" : "Cadastro de Empresa", `Empresa ${empFantasia} (${empCnpj})`);
    } else if (view === 'consultores') {
      const newCon: Consultor = {
        id,
        nome: conNome, // Nome Completo
        cpf: conCpf,
        email: conEmail,
        telefone: conTelefone,
        empresaId: conEmpresaId || empresas[0]?.id || '',
        salarioFixo: Number(conSalarioFixo),
        comissaoVarejo: Number(conComissaoVarejo),
        comissaoComArquiteto: Number(conComissaoComArquiteto),
        comissaoCorporativo: Number(conComissaoCorporativo),
        comissaoPermuta: Number(conComissaoPermuta),
        status: conStatus
      };
      db.saveConsultor(newCon);
      db.addLog(activeUser, role, editingId ? "Edição de Consultor" : "Cadastro de Consultor", `Consultor ${conNome}, Fixo: R$ ${conSalarioFixo}`);
    } else if (view === 'arquitetos') {
      const newArq: Arquiteto = {
        id,
        nome: arqNome,
        cpfCnpj: arqCpfCnpj,
        email: arqEmail,
        telefone: arqTelefone,
        pix: arqPix,
        banco: arqBanco,
        agencia: arqAgencia,
        conta: arqConta,
        percentualRTS: Number(arqRts)
      };
      db.saveArquiteto(newArq);
      db.addLog(activeUser, role, editingId ? "Edição de Arquiteto" : "Cadastro de Arquiteto", `Arquiteto ${arqNome}, RTS: ${arqRts}%`);
    } else if (view === 'clientes') {
      const newCli: Cliente = {
        id,
        nome: cliNome,
        cpfCnpj: cliCpfCnpj,
        telefone: cliTelefone,
        email: cliEmail,
        endereco: cliEndereco,
        cidade: cliCidade,
        estado: cliEstado,
        observacoes: cliObs
      };
      db.saveCliente(newCli);
      db.addLog(activeUser, role, editingId ? "Edição de Cliente" : "Cadastro de Cliente", `Cliente ${cliNome} (${cliCpfCnpj})`);
    }

    setIsOpen(false);
    onUpdate();
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Tem certeza que deseja remover "${name}"?`)) {
      if (view === 'empresas') {
        db.deleteEmpresa(id);
      } else if (view === 'consultores') {
        db.deleteConsultor(id);
      } else if (view === 'arquitetos') {
        db.deleteArquiteto(id);
      } else if (view === 'clientes') {
        db.deleteCliente(id);
      }
      db.addLog(activeUser, role, "Remoção de Registro", `Removido do cadastro de ${view}: ${name}`);
      onUpdate();
    }
  };

  // Permissions gate
  const canModify = role === 'Administrador' || role === 'Financeiro' || (role === 'Comercial' && (view === 'clientes' || view === 'arquitetos'));

  // Filtering data
  const filteredData = () => {
    const q = search.toLowerCase();
    if (view === 'empresas') {
      return empresas.filter(e => e.razaoSocial.toLowerCase().includes(q) || e.nomeFantasia.toLowerCase().includes(q) || e.cnpj.includes(q));
    } else if (view === 'consultores') {
      return consultores.filter(c => c.nome.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.cpf.includes(q));
    } else if (view === 'arquitetos') {
      return arquitetos.filter(a => a.nome.toLowerCase().includes(q) || a.email.toLowerCase().includes(q) || a.cpfCnpj.includes(q));
    } else if (view === 'clientes') {
      return clientes.filter(c => c.nome.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.cpfCnpj.includes(q));
    }
    return [];
  };

  const dataList = filteredData();

  // Labels dynamically adjusted
  const viewLabels = {
    empresas: { title: 'Empresas', singular: 'Empresa', icon: 'Empresas' },
    consultores: { title: 'Consultores', singular: 'Consultor', icon: 'Consultores' },
    arquitetos: { title: 'Arquitetos', singular: 'Arquiteto', icon: 'Arquitetos' },
    clientes: { title: 'Clientes', singular: 'Cliente', icon: 'Clientes' }
  };

  return (
    <div className="space-y-6" id={`view-regs-${view}`}>
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-zinc-950 font-serif leading-none tracking-tight">Cadastro de {viewLabels[view].title}</h1>
          <p className="text-xs text-zinc-500 mt-1">Gerencie as informações detalhadas para a operação multiempresas.</p>
        </div>
        {canModify && (
          <button
            onClick={handleOpenAdd}
            className="self-start md:self-auto bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow transition-colors flex items-center gap-2"
            id={`btn-add-${view}`}
          >
            <Plus size={16} />
            <span>Novo {viewLabels[view].singular}</span>
          </button>
        )}
      </div>

      {/* Filter and Table Card */}
      <div className="bg-white rounded-xl border border-zinc-200/80 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-zinc-100 flex items-center gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-2.5 text-zinc-400" size={16} />
            <input
              type="text"
              placeholder={`Pesquisar ${viewLabels[view].title}...`}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-xs pl-9 pr-4 py-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 bg-zinc-50/50"
              id={`search-input-${view}`}
            />
          </div>
          <span className="text-[11px] text-zinc-500 font-mono ml-auto">
            {dataList.length} registro(s) encontrado(s)
          </span>
        </div>

        {dataList.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-zinc-500 font-medium">Nenhum registro encontrado.</p>
            <p className="text-xs text-zinc-400 mt-1">Experimente alterar os termos de busca ou cadastrar um novo item.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse" id={`table-${view}`}>
              <thead>
                <tr className="bg-zinc-50/70 border-b border-zinc-100 text-zinc-600 font-mono text-[10px] uppercase tracking-wider">
                  {view === 'empresas' && (
                    <>
                      <th className="p-4 font-semibold">Nome Fantasia / Razão Social</th>
                      <th className="p-4 font-semibold">CNPJ</th>
                      <th className="p-4 font-semibold">Contato</th>
                      <th className="p-4 font-semibold">Localização</th>
                    </>
                  )}
                  {view === 'consultores' && (
                    <>
                      <th className="p-4 font-semibold">Nome Completo</th>
                      <th className="p-4 font-semibold">Empresa Vinculada</th>
                      <th className="p-4 font-semibold">Fixo Mensal</th>
                      <th className="p-4 font-semibold">Comissões (V/A/C/P)</th>
                      <th className="p-4 font-semibold">Status</th>
                    </>
                  )}
                  {view === 'arquitetos' && (
                    <>
                      <th className="p-4 font-semibold">Nome / Escritório</th>
                      <th className="p-4 font-semibold">CPF/CNPJ</th>
                      <th className="p-4 font-semibold">Dados Bancários / PIX</th>
                      <th className="p-4 font-semibold text-center">Percentual RTS</th>
                    </>
                  )}
                  {view === 'clientes' && (
                    <>
                      <th className="p-4 font-semibold">Nome / CPF / CNPJ</th>
                      <th className="p-4 font-semibold">Contacto</th>
                      <th className="p-4 font-semibold">Localização</th>
                      <th className="p-4 font-semibold">Observações</th>
                    </>
                  )}
                  <th className="p-4 font-semibold text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-xs text-zinc-700">
                {dataList.map((item: any) => (
                  <tr key={item.id} className="hover:bg-zinc-50/50 transition-colors" id={`row-${item.id}`}>
                    {view === 'empresas' && (
                      <>
                        <td className="p-4 font-medium text-zinc-900">
                          <div>{item.nomeFantasia}</div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">{item.razaoSocial}</div>
                        </td>
                        <td className="p-4 font-mono text-[11px]">{item.cnpj}</td>
                        <td className="p-4">
                          <div>{item.email}</div>
                          <div className="text-[10px] text-zinc-500">{item.telefone}</div>
                        </td>
                        <td className="p-4">
                          {item.cidade} - {item.estado}
                        </td>
                      </>
                    )}
                    {view === 'consultores' && (
                      <>
                        <td className="p-4 font-medium text-zinc-900">
                          <div>{item.nome}</div>
                          <div className="text-[10px] text-zinc-400 font-mono mt-0.5">{item.cpf}</div>
                        </td>
                        <td className="p-4">
                          <span className="bg-zinc-100 text-zinc-800 text-[10px] px-2 py-0.5 rounded-full font-medium">
                            {empresas.find(e => e.id === item.empresaId)?.nomeFantasia || 'Nenhuma'}
                          </span>
                        </td>
                        <td className="p-4 font-mono font-medium text-emerald-800">
                          R$ {item.salarioFixo?.toLocaleString('pt-BR', { minimumFractionDigits: 2 }) ?? '0,00'}
                        </td>
                        <td className="p-4">
                          <div className="flex gap-1.5 flex-wrap">
                            <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 rounded px-1.5 py-0.5" title="Varejo">
                              V: <strong>{item.comissaoVarejo ?? 3}%</strong>
                            </span>
                            <span className="text-[10px] bg-blue-50 text-blue-800 border border-blue-200 rounded px-1.5 py-0.5" title="Com Arquiteto">
                              A: <strong>{item.comissaoComArquiteto ?? 2}%</strong>
                            </span>
                            <span className="text-[10px] bg-amber-50 text-amber-800 border border-amber-200 rounded px-1.5 py-0.5" title="Corporativo">
                              C: <strong>{item.comissaoCorporativo ?? 1.5}%</strong>
                            </span>
                            <span className="text-[10px] bg-zinc-100 text-zinc-800 border border-zinc-200 rounded px-1.5 py-0.5" title="Permuta">
                              P: <strong>{item.comissaoPermuta ?? 0.75}%</strong>
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            item.status === 'Ativo' ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}>
                            <span className={`w-1 h-1 rounded-full ${item.status === 'Ativo' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                            {item.status}
                          </span>
                        </td>
                      </>
                    )}
                    {view === 'arquitetos' && (
                      <>
                        <td className="p-4 font-medium text-zinc-900">
                          <div>{item.nome}</div>
                          <div className="text-[10px] text-zinc-400 mt-0.5">{item.email}</div>
                        </td>
                        <td className="p-4 font-mono text-[11px]">{item.cpfCnpj}</td>
                        <td className="p-4">
                          <div className="text-[11px] font-mono select-all bg-zinc-50 border border-zinc-100 rounded p-1 inline-block">
                            PIX: {item.pix}
                          </div>
                          <div className="text-[10px] text-zinc-500 mt-1">
                            {item.banco} | Ag: {item.agencia} | Cc: {item.conta}
                          </div>
                        </td>
                        <td className="p-4 text-center font-mono font-semibold text-emerald-800">
                          {item.percentualRTS}%
                        </td>
                      </>
                    )}
                    {view === 'clientes' && (
                      <>
                        <td className="p-4 font-medium text-zinc-900">
                          <div>{item.nome}</div>
                          <div className="text-[10px] font-mono text-zinc-400 mt-0.5">{item.cpfCnpj}</div>
                        </td>
                        <td className="p-4">
                          <div>{item.email}</div>
                          <div className="text-[10px] text-zinc-500">{item.telefone}</div>
                        </td>
                        <td className="p-4 max-w-[180px] truncate">
                          {item.endereco}, {item.cidade} - {item.estado}
                        </td>
                        <td className="p-4 text-zinc-500 italic max-w-[200px] truncate" title={item.observacoes}>
                          {item.observacoes || 'Nenhuma'}
                        </td>
                      </>
                    )}
                    <td className="p-4 text-right">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => handleOpenEdit(item)}
                          className="p-1 hover:bg-zinc-100 rounded text-zinc-600 hover:text-zinc-950 transition-colors"
                          title="Editar"
                          id={`btn-edit-${item.id}`}
                        >
                          <Edit2 size={14} />
                        </button>
                        {canModify && (
                          <button
                            onClick={() => handleDelete(item.id, item.nome || item.nomeFantasia)}
                            className="p-1 hover:bg-red-50 rounded text-zinc-400 hover:text-red-700 transition-colors"
                            title="Remover"
                            id={`btn-delete-${item.id}`}
                          >
                            <Trash2 size={14} />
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

      {/* MODAL - Add/Edit */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl overflow-hidden border border-zinc-200">
            <div className="bg-zinc-900 text-white p-4 flex items-center justify-between">
              <h2 className="font-serif font-bold text-sm tracking-wide">
                {editingId ? `EDITAR ${viewLabels[view].singular.toUpperCase()}` : `CADASTRAR NOVO ${viewLabels[view].singular.toUpperCase()}`}
              </h2>
              <button 
                onClick={() => setIsOpen(false)} 
                className="text-zinc-400 hover:text-white p-1 rounded hover:bg-zinc-800 transition-colors"
                id="close-modal-button"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-4">
              {view === 'empresas' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Razão Social *</label>
                    <input
                      type="text" required
                      value={empRazao} onChange={(e) => setEmpRazao(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Nome Fantasia *</label>
                    <input
                      type="text" required
                      value={empFantasia} onChange={(e) => setEmpFantasia(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">CNPJ *</label>
                    <input
                      type="text" required placeholder="00.000.000/0000-00"
                      value={empCnpj} onChange={(e) => setEmpCnpj(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">E-mail de Contato</label>
                    <input
                      type="email"
                      value={empEmail} onChange={(e) => setEmpEmail(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Telefone Principal</label>
                    <input
                      type="text" placeholder="(11) 99999-9999"
                      value={empTelefone} onChange={(e) => setEmpTelefone(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Cidade</label>
                    <input
                      type="text"
                      value={empCidade} onChange={(e) => setEmpCidade(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Estado (UF)</label>
                    <input
                      type="text" maxLength={2} placeholder="SP"
                      value={empEstado} onChange={(e) => setEmpEstado(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                </div>
              )}

              {view === 'consultores' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Nome Completo *</label>
                    <input
                      type="text" required
                      value={conNome} onChange={(e) => setConNome(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                      placeholder="Ex: Bianca Ribeiro da Silva"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">CPF *</label>
                    <input
                      type="text" required placeholder="000.000.000-00"
                      value={conCpf} onChange={(e) => setConCpf(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">E-mail</label>
                    <input
                      type="email" required
                      value={conEmail} onChange={(e) => setConEmail(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Celular / Telefone</label>
                    <input
                      type="text" placeholder="(11) 99999-9999"
                      value={conTelefone} onChange={(e) => setConTelefone(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Empresa Principal Vinculada *</label>
                    <select
                      value={conEmpresaId} onChange={(e) => setConEmpresaId(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    >
                      {empresas.map(emp => (
                        <option key={emp.id} value={emp.id}>{emp.nomeFantasia}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Salário Fixo Mensal (R$) *</label>
                    <input
                      type="number" required min={0} step={0.01}
                      value={conSalarioFixo} onChange={(e) => setConSalarioFixo(Number(e.target.value))}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono font-medium text-emerald-800"
                    />
                  </div>

                  {/* COMMISSIONS BY CATEGORY */}
                  <div className="md:col-span-2 border-t border-zinc-100 pt-4 mt-2">
                    <h4 className="text-zinc-600 font-serif font-bold text-xs mb-3 flex items-center gap-2">
                      <Percent size={14} className="text-emerald-700" />
                      Comissões Customizadas por Categoria de Venda
                    </h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[9px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Varejo (%)</label>
                        <input
                          type="number" required min={0} max={100} step={0.01}
                          value={conComissaoVarejo} onChange={(e) => setConComissaoVarejo(Number(e.target.value))}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Com Arquiteto (%)</label>
                        <input
                          type="number" required min={0} max={100} step={0.01}
                          value={conComissaoComArquiteto} onChange={(e) => setConComissaoComArquiteto(Number(e.target.value))}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Corporativo (%)</label>
                        <input
                          type="number" required min={0} max={100} step={0.01}
                          value={conComissaoCorporativo} onChange={(e) => setConComissaoCorporativo(Number(e.target.value))}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Permuta (%)</label>
                        <input
                          type="number" required min={0} max={100} step={0.01}
                          value={conComissaoPermuta} onChange={(e) => setConComissaoPermuta(Number(e.target.value))}
                          className="w-full text-xs p-2 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                        />
                      </div>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-2">Determina os ganhos automáticos calculados sob cada pedido.</p>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Status de Cadastro</label>
                    <select
                      value={conStatus} onChange={(e) => setConStatus(e.target.value as any)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    >
                      <option value="Ativo">Ativo / Comissionável</option>
                      <option value="Inativo">Inativo / Afastado</option>
                    </select>
                  </div>
                </div>
              )}

              {view === 'arquitetos' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Nome Completo / Escritório *</label>
                    <input
                      type="text" required
                      value={arqNome} onChange={(e) => setArqNome(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">CPF ou CNPJ *</label>
                    <input
                      type="text" required placeholder="000.000.000-00"
                      value={arqCpfCnpj} onChange={(e) => setArqCpfCnpj(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">E-mail</label>
                    <input
                      type="email"
                      value={arqEmail} onChange={(e) => setArqEmail(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Telefone / Celular</label>
                    <input
                      type="text" placeholder="(11) 99999-9999"
                      value={arqTelefone} onChange={(e) => setArqTelefone(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Chave PIX *</label>
                    <input
                      type="text" required placeholder="E-mail, CNPJ ou Celular"
                      value={arqPix} onChange={(e) => setArqPix(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Nome do Banco</label>
                    <input
                      type="text" placeholder="Itaú, Bradesco, etc"
                      value={arqBanco} onChange={(e) => setArqBanco(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Agência</label>
                    <input
                      type="text"
                      value={arqAgencia} onChange={(e) => setArqAgencia(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Conta Corrente</label>
                    <input
                      type="text"
                      value={arqConta} onChange={(e) => setArqConta(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Percentual RTS Padrão (%) *</label>
                    <input
                      type="number" required min={0} max={100} step={0.1}
                      value={arqRts} onChange={(e) => setArqRts(Number(e.target.value))}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono text-emerald-800 font-bold"
                    />
                  </div>
                </div>
              )}

              {view === 'clientes' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Nome Completo do Cliente *</label>
                    <input
                      type="text" required
                      value={cliNome} onChange={(e) => setCliNome(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">CPF ou CNPJ *</label>
                    <input
                      type="text" required placeholder="000.000.000-00"
                      value={cliCpfCnpj} onChange={(e) => setCliCpfCnpj(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Telefone Celular *</label>
                    <input
                      type="text" required placeholder="(11) 99999-9999"
                      value={cliTelefone} onChange={(e) => setCliTelefone(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">E-mail Principal</label>
                    <input
                      type="email"
                      value={cliEmail} onChange={(e) => setCliEmail(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Endereço Completo</label>
                    <input
                      type="text"
                      value={cliEndereco} onChange={(e) => setCliEndereco(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Cidade</label>
                    <input
                      type="text"
                      value={cliCidade} onChange={(e) => setCliCidade(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Estado (UF)</label>
                    <input
                      type="text" maxLength={2} placeholder="SP"
                      value={cliEstado} onChange={(e) => setCliEstado(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50 font-mono"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-zinc-500 mb-1">Observações Internas</label>
                    <textarea
                      rows={2}
                      value={cliObs} onChange={(e) => setCliObs(e.target.value)}
                      className="w-full text-xs p-2.5 border border-zinc-200 rounded-lg focus:outline-none focus:border-emerald-600 bg-zinc-50/50"
                      placeholder="Histórico ou gostos do cliente (ex: prefere sofás sob medida ou tecidos orgânicos)..."
                    />
                  </div>
                </div>
              )}

              <div className="border-t border-zinc-100/80 pt-4 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors border border-zinc-200"
                  id="cancel-modal-button"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold px-5 py-2.5 rounded-lg shadow transition-colors"
                  id="submit-modal-button"
                >
                  Confirmar e Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
