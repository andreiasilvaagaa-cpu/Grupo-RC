/**
 * CONTROLE DE CONCILIAÇÕES E DOCUMENTOS PENDENTES
 * Lojas Maringá — Google Planilhas + Apps Script
 *
 * SEGURANÇA
 *  - Os documentos originais são acessados SOMENTE PARA LEITURA (escopo drive.readonly).
 *  - O escopo drive.file permite ao script criar e apagar APENAS arquivos que ele mesmo criou:
 *    cópias temporárias usadas para ler o texto de PDFs, imagens e .xlsx (OCR/conversão).
 *    Essas cópias ficam na pasta "_CONCILIACAO_TEMP (pode apagar)" e são removidas logo após a leitura.
 *  - Nenhuma função deste arquivo altera, move, renomeia ou exclui arquivos originais.
 *  - Escrita só acontece nesta planilha de controle (escopo spreadsheets.currentonly).
 */

var TZ = 'America/Sao_Paulo';
var VERSAO = '1.0.0';
var LIMITE_EXECUCAO_MS = 4.8 * 60 * 1000;
var DRIVE_API = 'https://www.googleapis.com/drive/v3';
var SHEETS_API = 'https://sheets.googleapis.com/v4/spreadsheets';
var MIME_PASTA = 'application/vnd.google-apps.folder';
var NOME_PASTA_TEMP = '_CONCILIACAO_TEMP (pode apagar)';

var ABA = {
  PAINEL: 'Painel',
  CADASTRO: 'Cadastro',
  EMPRESAS: 'Empresas',
  CONCILIACOES: 'Conciliações',
  CONFERENCIA: 'Conferência manual',
  VERIFICACAO: 'Verificação',
  ALERTAS: 'Alertas',
  HISTORICO: 'Histórico de alertas',
  FONTES: 'Fontes',
  LOG: 'Log de sincronização',
  RESUMOS: 'Resumos diários',
  CONFIG: 'Configurações',
  FERIADOS: 'Feriados',
  CACHE: '_Cache'
};

var CAD = [
  ['id', 'ID'],
  ['ativo', 'Ativo (SIM/NÃO)'],
  ['empresa', 'Empresa'],
  ['cnpj', 'CNPJ'],
  ['cidade', 'Cidade'],
  ['loja', 'Loja'],
  ['banco', 'Banco'],
  ['conta', 'Conta bancária'],
  ['operadora', 'Operadora de cartão'],
  ['tipo', 'Tipo de documento'],
  ['descricao', 'Descrição'],
  ['pasta', 'Pasta no Drive (link ou ID)'],
  ['responsavel', 'Responsável'],
  ['emailResp', 'E-mail do responsável'],
  ['periodicidade', 'Periodicidade (Diária/Semanal/Mensal)'],
  ['prazo', 'Prazo (dias corridos após o fim do período)'],
  ['palavras', 'Palavras-chave no nome do arquivo (separe com ;)'],
  ['modo', 'Modo (UM ARQUIVO POR PERÍODO / ARQUIVO ÚNICO ATUALIZADO)'],
  ['exigeConc', 'Exige conciliação (SIM/NÃO)'],
  ['cobertura', 'Conferir cobertura diária do período (SIM/NÃO)'],
  ['inicio', 'Exigível a partir de (MM/AAAA)'],
  ['obs', 'Observações']
];

var CAB = {
  EMPRESAS: ['Empresa', 'CNPJ', 'Cidade', 'Lojas', 'Observações'],
  CONCILIACOES: ['Empresa', 'CNPJ', 'ID do cadastro (vazio = conciliação geral da empresa)', 'Competência (MM/AAAA)',
    'Total dos documentos (extrato/relatório)', 'Total dos lançamentos financeiros', 'Diferença',
    'Status (Realizada/Em andamento/Pendente)', 'Responsável', 'Data da conclusão', 'Observações'],
  CONFERENCIA: ['ID do cadastro', 'Período (ex.: 11/2026, 05/11/2026, 2026-S45)', 'Decisão (CONFERIDO/DISPENSADO)', 'Conferido por', 'Data', 'Observações'],
  VERIFICACAO: ['Chave', 'ID', 'Empresa', 'CNPJ', 'Cidade', 'Loja', 'Banco', 'Conta', 'Operadora', 'Tipo de documento', 'Descrição',
    'Periodicidade', 'Período', 'Competência', 'Início do período', 'Fim do período', 'Data limite', 'Dias em atraso',
    'Cor', 'Situação', 'Detalhe', 'Ação necessária', 'Arquivos encontrados', 'Última atualização do documento',
    'Status da conciliação', 'Responsável', 'Link da pasta', 'Verificado em'],
  ALERTAS: ['Prioridade', 'Empresa', 'CNPJ', 'Documento', 'Período de referência', 'Data limite', 'Dias em atraso', 'Situação',
    'Detalhe', 'Ação necessária', 'Responsável', 'Link da pasta', 'Última atualização do documento', 'Aberto desde', 'Chave'],
  HISTORICO: ['Chave', 'Prioridade', 'Empresa', 'Documento', 'Período', 'Situação', 'Aberto em', 'Visto pela última vez', 'Regularizado em', 'Status'],
  FONTES: ['ID', 'Tipo de documento', 'Empresa', 'Pasta', 'Acesso', 'Arquivos considerados', 'Última atualização da fonte', 'Verificado em', 'Mensagem'],
  LOG: ['Início', 'Fim', 'Origem', 'Resultado', 'Itens do cadastro', 'Períodos avaliados', 'Arquivos analisados', 'Leituras de conteúdo', 'Falhas de acesso/leitura', 'Leituras pendentes', 'Mensagens'],
  RESUMOS: ['Data', 'Resumo', 'Enviado por e-mail', 'Destinatários'],
  CONFIG: ['Chave', 'Valor', 'Descrição'],
  FERIADOS: ['Data (DD/MM/AAAA ou DD/MM para todo ano)', 'Descrição'],
  CACHE: ['fileId', 'modifiedTime', 'Status leitura', 'Erro', 'Caracteres', 'Meses', 'Datas', 'CNPJs', 'Lido em']
};

var CONFIG_PADRAO = [
  ['EMAIL_RESUMO_ATIVO', 'NÃO', 'SIM para enviar o resumo diário por e-mail.'],
  ['EMAIL_DESTINATARIOS', '', 'E-mails separados por vírgula.'],
  ['HORA_RESUMO', 8, 'Hora do resumo diário (dias úteis, horário de Brasília). Após alterar, use o menu > Instalar/atualizar automações.'],
  ['INTERVALO_SINCRONIZACAO_HORAS', 2, 'Intervalo da verificação automática (1, 2, 4, 6, 8 ou 12 horas).'],
  ['INICIO_PADRAO', '09/2026', 'Competência inicial quando o cadastro não informa "Exigível a partir de".'],
  ['DIAS_AVISO_VENCIMENTO', 3, 'Quantos dias antes do prazo o documento fica amarelo (próximo do vencimento).'],
  ['DIAS_RECEBIDOS_RECENTES', 3, 'Janela (dias) para "documentos recebidos recentemente" no resumo.'],
  ['TOLERANCIA_DIVERGENCIA', 0.01, 'Diferença (R$) aceita entre documentos e lançamentos.'],
  ['MAX_LEITURAS_CONTEUDO_POR_EXECUCAO', 25, 'Limite de arquivos novos lidos (OCR/conversão) por execução.'],
  ['CONSIDERAR_CARNAVAL_CORPUS_CHRISTI', 'SIM', 'Tratar Carnaval e Corpus Christi como dias não úteis.']
];

/* ============================================================
 *  MENU, INSTALAÇÃO E GATILHOS
 * ============================================================ */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('📊 Conciliações')
    .addItem('Abrir dashboard', 'abrirDashboard')
    .addItem('Sincronizar agora', 'sincronizarManual')
    .addItem('Gerar resumo diário agora', 'resumoManual')
    .addSeparator()
    .addItem('Instalar / atualizar automações', 'instalar')
    .addItem('Ver status das automações', 'statusAutomacoes')
    .addToUi();
}

function instalar() {
  var ss = SpreadsheetApp.getActive();
  prepararAbas_(ss);
  var cfg = lerConfig_();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    var f = t.getHandlerFunction();
    if (f === 'sincronizarAgendado' || f === 'resumoDiarioAgendado') ScriptApp.deleteTrigger(t);
  });
  var horas = parseInt(cfg.INTERVALO_SINCRONIZACAO_HORAS, 10);
  if ([1, 2, 4, 6, 8, 12].indexOf(horas) < 0) horas = 2;
  ScriptApp.newTrigger('sincronizarAgendado').timeBased().everyHours(horas).create();
  var hora = parseInt(cfg.HORA_RESUMO, 10);
  if (!(hora >= 0 && hora <= 23)) hora = 8;
  ScriptApp.newTrigger('resumoDiarioAgendado').timeBased().atHour(hora).nearMinute(0).everyDays(1).inTimezone(TZ).create();
  PropertiesService.getScriptProperties().setProperty('INSTALADO_EM', new Date().toISOString());
  aviso_('Automações instaladas: verificação a cada ' + horas + ' h e resumo diário às ' + hora +
    'h (dias úteis). Agora vou rodar a primeira sincronização.');
  sincronizar_('Instalação');
}

function statusAutomacoes() {
  var linhas = ScriptApp.getProjectTriggers().map(function (t) {
    return '• ' + t.getHandlerFunction() + ' (' + t.getEventType() + ')';
  });
  var p = PropertiesService.getScriptProperties();
  aviso_('Gatilhos ativos:\n' + (linhas.join('\n') || 'nenhum — use "Instalar / atualizar automações"') +
    '\n\nÚltima sincronização: ' + (p.getProperty('ULTIMA_SINCRONIZACAO') || '—') +
    '\nResultado: ' + (p.getProperty('ULTIMO_RESULTADO') || '—'));
}

function abrirDashboard() {
  var html = HtmlService.createHtmlOutputFromFile('Dashboard').setWidth(1400).setHeight(900);
  SpreadsheetApp.getUi().showModelessDialog(html, 'Controle de Conciliações e Documentos Pendentes');
}

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Dashboard')
    .setTitle('Controle de Conciliações e Documentos Pendentes')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function sincronizarManual() {
  var r = sincronizar_('Manual');
  aviso_('Sincronização concluída: ' + r.resultado + '\n' + r.resumoTexto);
}

function sincronizarAgendado() { sincronizar_('Agendada'); }

function resumoManual() {
  var r = gerarResumoDiario_(true);
  aviso_('Resumo gerado' + (r.enviado ? ' e enviado por e-mail.' : '.') + '\n\n' + r.texto.substring(0, 1500));
}

function resumoDiarioAgendado() {
  var hoje = hojeStr_();
  if (!ehDiaUtil_(hoje, carregarFeriados_())) return;
  gerarResumoDiario_(false);
}

function aviso_(msg) {
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { console.log(msg); }
}

/* ============================================================
 *  ESTRUTURA DA PLANILHA
 * ============================================================ */

function prepararAbas_(ss) {
  garantirAba_(ss, ABA.PAINEL, ['Controle de Conciliações e Documentos Pendentes']);
  garantirAba_(ss, ABA.CADASTRO, CAD.map(function (c) { return c[1]; }));
  garantirAba_(ss, ABA.EMPRESAS, CAB.EMPRESAS);
  garantirAba_(ss, ABA.CONCILIACOES, CAB.CONCILIACOES);
  garantirAba_(ss, ABA.CONFERENCIA, CAB.CONFERENCIA);
  garantirAba_(ss, ABA.VERIFICACAO, CAB.VERIFICACAO);
  garantirAba_(ss, ABA.ALERTAS, CAB.ALERTAS);
  garantirAba_(ss, ABA.HISTORICO, CAB.HISTORICO);
  garantirAba_(ss, ABA.FONTES, CAB.FONTES);
  garantirAba_(ss, ABA.LOG, CAB.LOG);
  garantirAba_(ss, ABA.RESUMOS, CAB.RESUMOS);
  var cfg = garantirAba_(ss, ABA.CONFIG, CAB.CONFIG);
  garantirAba_(ss, ABA.FERIADOS, CAB.FERIADOS);
  var cache = garantirAba_(ss, ABA.CACHE, CAB.CACHE);
  cache.hideSheet();
  var existentes = {};
  if (cfg.getLastRow() > 1) {
    cfg.getRange(2, 1, cfg.getLastRow() - 1, 1).getValues().forEach(function (r) { existentes[String(r[0]).trim()] = true; });
  }
  CONFIG_PADRAO.forEach(function (c) { if (!existentes[c[0]]) cfg.appendRow(c); });
  // Colunas digitadas pelo usuário que contêm competências: formato texto
  var cad = ss.getSheetByName(ABA.CADASTRO);
  cad.getRange(1, 21, cad.getMaxRows(), 1).setNumberFormat('@');
  cad.getRange(1, 4, cad.getMaxRows(), 1).setNumberFormat('@');
  ss.getSheetByName(ABA.CONCILIACOES).getRange(1, 4, ss.getSheetByName(ABA.CONCILIACOES).getMaxRows(), 1).setNumberFormat('@');
  ss.getSheetByName(ABA.CONFERENCIA).getRange(1, 2, ss.getSheetByName(ABA.CONFERENCIA).getMaxRows(), 1).setNumberFormat('@');
  [ABA.HISTORICO, ABA.LOG, ABA.RESUMOS, ABA.CACHE].forEach(function (n) {
    var s = ss.getSheetByName(n);
    if (s.getRange(2, 1).getNumberFormat() !== '@') formatoTexto_(s);
  });
}

function garantirAba_(ss, nome, cab) {
  var sh = ss.getSheetByName(nome);
  if (!sh) sh = ss.insertSheet(nome);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, cab.length).setValues([cab]).setFontWeight('bold').setBackground('#1f3a5f').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  return sh;
}

function aba_(nome) {
  var sh = SpreadsheetApp.getActive().getSheetByName(nome);
  if (!sh) throw new Error('Aba "' + nome + '" não encontrada. Use o menu Conciliações > Instalar / atualizar automações.');
  return sh;
}

function lerTabela_(nome) {
  var sh = aba_(nome);
  var n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, sh.getLastColumn()).getValues();
}

function garantirLinhas_(sh, ultimaLinha) {
  var max = sh.getMaxRows();
  if (ultimaLinha > max) sh.insertRowsAfter(max, ultimaLinha - max + 50);
}

function garantirColunas_(sh, n) {
  var max = sh.getMaxColumns();
  if (n > max) sh.insertColumnsAfter(max, n - max);
}

/** Abas geradas pelo script ficam em formato TEXTO para o Sheets não converter "11/2026" em data. */
function formatoTexto_(sh) {
  sh.getRange(1, 1, sh.getMaxRows(), sh.getMaxColumns()).setNumberFormat('@');
}

function escreverTabela_(nome, cab, linhas) {
  var sh = aba_(nome);
  garantirColunas_(sh, cab.length);
  garantirLinhas_(sh, linhas.length + 1);
  var max = sh.getMaxRows();
  if (max > 1) sh.getRange(2, 1, max - 1, sh.getMaxColumns()).clearContent().setBackground(null);
  formatoTexto_(sh);
  sh.getRange(1, 1, 1, cab.length).setValues([cab]);
  if (linhas.length) sh.getRange(2, 1, linhas.length, cab.length).setValues(linhas.map(function (l) { return l.map(textoCelula_); }));
  return sh;
}

function textoCelula_(v) { return v === null || v === undefined ? '' : (typeof v === 'number' ? v : String(v)); }

function inserirNoTopo_(sh, valores) {
  sh.insertRowAfter(1);
  sh.getRange(2, 1, 1, valores.length).setNumberFormat('@').setValues([valores.map(textoCelula_)]);
}

function lerConfig_() {
  var cfg = {};
  CONFIG_PADRAO.forEach(function (c) { cfg[c[0]] = c[1]; });
  try {
    lerTabela_(ABA.CONFIG).forEach(function (r) {
      var k = String(r[0]).trim();
      if (k) cfg[k] = r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'MM/yyyy') : r[1];
    });
  } catch (e) { /* usa padrão */ }
  return cfg;
}

function lerCadastro_() {
  var sh = aba_(ABA.CADASTRO);
  var n = sh.getLastRow();
  if (n < 2) return [];
  var dados = sh.getRange(1, 1, n, sh.getLastColumn()).getValues();
  var cab = dados[0].map(function (h) { return normalizar_(h); });
  var idx = {};
  CAD.forEach(function (c) { idx[c[0]] = cab.indexOf(normalizar_(c[1])); });
  var itens = [];
  for (var i = 1; i < dados.length; i++) {
    var o = { linha: i + 1 };
    CAD.forEach(function (c) {
      var v = idx[c[0]] >= 0 ? dados[i][idx[c[0]]] : '';
      if (v instanceof Date) v = Utilities.formatDate(v, TZ, 'MM/yyyy');
      o[c[0]] = String(v === null || v === undefined ? '' : v).trim();
    });
    if (!o.id && !o.tipo) continue;
    if (!o.id) o.id = 'L' + (i + 1);
    o.ativo = normalizar_(o.ativo) !== 'nao';
    o.pastaId = extrairIdPasta_(o.pasta);
    o.periodicidade = normalizarPeriodicidade_(o.periodicidade);
    o.prazo = parseInt(o.prazo, 10); if (isNaN(o.prazo)) o.prazo = 5;
    o.palavrasLista = o.palavras ? o.palavras.split(';').map(normalizar_).filter(String) : [];
    o.arquivoUnico = normalizar_(o.modo).indexOf('unico') >= 0;
    o.exigeConciliacao = normalizar_(o.exigeConc) === 'sim';
    o.conferirCobertura = normalizar_(o.cobertura) === 'sim';
    itens.push(o);
  }
  return itens;
}

/* ============================================================
 *  DATAS, PERÍODOS E DIAS ÚTEIS (funções puras, testáveis)
 * ============================================================ */

function hojeStr_() { return Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'); }
function agoraStr_() { return Utilities.formatDate(new Date(), TZ, 'dd/MM/yyyy HH:mm'); }

function pad2_(n) { return (n < 10 ? '0' : '') + n; }
function ymd_(y, m, d) { return y + '-' + pad2_(m) + '-' + pad2_(d); }
function partes_(s) { return { y: +s.substr(0, 4), m: +s.substr(5, 2), d: +s.substr(8, 2) }; }
function utc_(s) { var p = partes_(s); return Date.UTC(p.y, p.m - 1, p.d); }
function deUtc_(t) { var d = new Date(t); return ymd_(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()); }
function somarDias_(s, n) { return deUtc_(utc_(s) + n * 86400000); }
function diffDias_(a, b) { return Math.round((utc_(a) - utc_(b)) / 86400000); }
function diaSemana_(s) { return new Date(utc_(s)).getUTCDay(); } // 0=dom
function ultimoDiaMes_(y, m) { return new Date(Date.UTC(y, m, 0)).getUTCDate(); }
function br_(s) { if (!s) return ''; var p = partes_(s); return pad2_(p.d) + '/' + pad2_(p.m) + '/' + p.y; }
function ymLabel_(ym) { return ym.substr(5, 2) + '/' + ym.substr(0, 4); }

function pascoa_(y) {
  var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
    f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
    i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
    mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1;
  return ymd_(y, mes, dia);
}

function feriadosNacionais_(y, incluirMoveisFacultativos) {
  var f = {};
  ['01-01', '04-21', '05-01', '09-07', '10-12', '11-02', '11-15', '11-20', '12-25'].forEach(function (md) { f[y + '-' + md] = true; });
  var p = pascoa_(y);
  f[somarDias_(p, -2)] = true; // Sexta-feira Santa
  if (incluirMoveisFacultativos) {
    f[somarDias_(p, -48)] = true; f[somarDias_(p, -47)] = true; // Carnaval
    f[somarDias_(p, 60)] = true; // Corpus Christi
  }
  return f;
}

/** feriados = { extras: {yyyy-mm-dd:true}, anuais: {mm-dd:true}, moveis: bool } */
function ehDiaUtil_(s, feriados) {
  var dow = diaSemana_(s);
  if (dow === 0 || dow === 6) return false;
  feriados = feriados || { extras: {}, anuais: {}, moveis: true };
  if (feriadosNacionais_(+s.substr(0, 4), feriados.moveis)[s]) return false;
  if (feriados.extras[s] || feriados.anuais[s.substr(5)]) return false;
  return true;
}

function proximoDiaUtil_(s, feriados) {
  var x = s, guarda = 0;
  while (!ehDiaUtil_(x, feriados) && guarda++ < 15) x = somarDias_(x, 1);
  return x;
}

function carregarFeriados_() {
  var cfg = lerConfig_();
  var r = { extras: {}, anuais: {}, moveis: normalizar_(cfg.CONSIDERAR_CARNAVAL_CORPUS_CHRISTI) !== 'nao' };
  try {
    lerTabela_(ABA.FERIADOS).forEach(function (l) {
      var v = l[0];
      if (v instanceof Date) { r.extras[Utilities.formatDate(v, TZ, 'yyyy-MM-dd')] = true; return; }
      var m = String(v).trim().match(/^(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?$/);
      if (!m) return;
      if (m[3]) r.extras[ymd_(+m[3], +m[2], +m[1])] = true; else r.anuais[pad2_(+m[2]) + '-' + pad2_(+m[1])] = true;
    });
  } catch (e) { /* sem aba */ }
  return r;
}

function normalizarPeriodicidade_(p) {
  var n = normalizar_(p);
  if (n.indexOf('diar') === 0) return 'Diária';
  if (n.indexOf('seman') === 0) return 'Semanal';
  return 'Mensal';
}

function parseMesAno_(txt) {
  var m = String(txt || '').match(/(\d{1,2})\s*[\/\-.]\s*(\d{4})/);
  if (!m || +m[1] < 1 || +m[1] > 12) return null;
  return { y: +m[2], m: +m[1] };
}

function semanaIso_(s) {
  var t = utc_(s), dow = (new Date(t).getUTCDay() + 6) % 7; // 0=seg
  var quinta = new Date(t + (3 - dow) * 86400000);
  var ano = quinta.getUTCFullYear();
  var jan4 = Date.UTC(ano, 0, 4), dowJan4 = (new Date(jan4).getUTCDay() + 6) % 7;
  var semana = 1 + Math.round((quinta.getTime() - (jan4 - dowJan4 * 86400000 + 3 * 86400000)) / (7 * 86400000));
  return ano + '-S' + pad2_(semana);
}

/** Gera os períodos exigíveis de um item do cadastro, do início até hoje. */
function gerarPeriodos_(item, inicioPadrao, hoje, feriados) {
  var ini = parseMesAno_(item.inicio) || parseMesAno_(inicioPadrao) || { y: +hoje.substr(0, 4), m: +hoje.substr(5, 2) };
  var inicio = ymd_(ini.y, ini.m, 1);
  var lista = [];
  var prazo = item.prazo;
  if (item.periodicidade === 'Mensal') {
    var y = ini.y, m = ini.m;
    while (ymd_(y, m, 1) <= hoje) {
      var fim = ymd_(y, m, ultimoDiaMes_(y, m));
      var ym = y + '-' + pad2_(m);
      lista.push({ chave: ym, label: pad2_(m) + '/' + y, ini: ymd_(y, m, 1), fim: fim, comp: ym,
        limite: proximoDiaUtil_(somarDias_(fim, prazo), feriados) });
      m++; if (m > 12) { m = 1; y++; }
    }
  } else if (item.periodicidade === 'Semanal') {
    var seg = somarDias_(inicio, -((diaSemana_(inicio) + 6) % 7));
    while (seg <= hoje) {
      var dom = somarDias_(seg, 6);
      var sem = semanaIso_(seg);
      lista.push({ chave: sem, label: sem + ' (' + br_(seg).substr(0, 5) + ' a ' + br_(dom).substr(0, 5) + ')', ini: seg, fim: dom,
        comp: dom.substr(0, 7), limite: proximoDiaUtil_(somarDias_(dom, prazo), feriados) });
      seg = somarDias_(seg, 7);
    }
  } else {
    var d = inicio;
    while (d <= hoje) {
      if (ehDiaUtil_(d, feriados)) {
        lista.push({ chave: d, label: br_(d), ini: d, fim: d, comp: d.substr(0, 7),
          limite: proximoDiaUtil_(somarDias_(d, Math.max(prazo, 0)), feriados) });
      }
      d = somarDias_(d, 1);
    }
  }
  return lista;
}

/* ============================================================
 *  INTERPRETAÇÃO DE TEXTO (nomes de arquivos e conteúdo)
 * ============================================================ */

var MESES_NOMES = { janeiro: 1, jan: 1, fevereiro: 2, fev: 2, marco: 3, mar: 3, abril: 4, abr: 4, maio: 5, mai: 5, junho: 6, jun: 6,
  julho: 7, jul: 7, agosto: 8, ago: 8, setembro: 9, set: 9, outubro: 10, out: 10, novembro: 11, nov: 11, dezembro: 12, dez: 12 };

function normalizar_(s) {
  return String(s === null || s === undefined ? '' : s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function dataValida_(y, m, d) {
  return y >= 2000 && y <= 2099 && m >= 1 && m <= 12 && d >= 1 && d <= ultimoDiaMes_(y, m);
}

/**
 * Extrai referências de período de um texto.
 * Retorna { datas: [yyyy-mm-dd], meses: [yyyy-mm], diasSemAno: [{d,m}] }
 */
function extrairPeriodos_(texto) {
  var t = ' ' + normalizar_(texto) + ' ';
  var datas = [], meses = [], diasSemAno = [];
  var usado = t;
  var re, m;
  // dd/mm/aaaa, dd-mm-aaaa, dd.mm.aaaa (também com ano de 2 dígitos)
  re = /(^|[^\d])(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})(?!\d)/g;
  while ((m = re.exec(t)) !== null) {
    var y = m[4].length === 2 ? 2000 + +m[4] : +m[4];
    if (dataValida_(y, +m[3], +m[2])) {
      datas.push(ymd_(y, +m[3], +m[2]));
      usado = usado.replace(m[0].substr(m[1].length), ' ');
    }
  }
  // aaaa-mm-dd
  re = /(^|[^\d])(20\d{2})-(\d{2})-(\d{2})(?!\d)/g;
  while ((m = re.exec(t)) !== null) {
    if (dataValida_(+m[2], +m[3], +m[4])) { datas.push(ymd_(+m[2], +m[3], +m[4])); usado = usado.replace(m[0].substr(m[1].length), ' '); }
  }
  // mm/aaaa, mm-aaaa, mm_aaaa, mm.aaaa (sem dia na frente)
  re = /(^|[^\d\/\-.])(\d{1,2})\s?[\/\-_.]\s?(20\d{2})(?!\d)/g;
  while ((m = re.exec(usado)) !== null) {
    if (+m[2] >= 1 && +m[2] <= 12) meses.push(m[3] + '-' + pad2_(+m[2]));
  }
  // aaaa-mm (sem dia)
  re = /(^|[^\d])(20\d{2})[\-_\/](\d{2})(?![\d\-\/])/g;
  while ((m = re.exec(usado)) !== null) {
    if (+m[3] >= 1 && +m[3] <= 12) meses.push(m[2] + '-' + m[3]);
  }
  // nome do mês + ano (ex.: "novembro 2026", "nov/2026", "novembro de 2026")
  re = /(^|[^a-z])(janeiro|fevereiro|marco|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro|jan|fev|mar|abr|mai|jun|jul|ago|set|out|nov|dez)[\s\/\-_.]*(?:de\s+)?(20\d{2})(?!\d)/g;
  while ((m = re.exec(t)) !== null) meses.push(m[3] + '-' + pad2_(MESES_NOMES[m[2]]));
  // dd/mm sem ano (ex.: "15/09 - RECEBIMENTO")
  re = /(^|[^\d\/\-.])(\d{1,2})\/(\d{1,2})(?![\d\/])/g;
  while ((m = re.exec(usado)) !== null) {
    if (+m[3] >= 1 && +m[3] <= 12 && +m[2] >= 1 && +m[2] <= 31) diasSemAno.push({ d: +m[2], m: +m[3] });
  }
  return { datas: datas, meses: meses, diasSemAno: diasSemAno };
}

/** Período "puro" em nome de pasta: "11/2026", "11-2026 Vendas | X", "Novembro 2026". Datas completas são ignoradas. */
function periodoDePasta_(nome) {
  var p = extrairPeriodos_(nome);
  if (p.datas.length) return null;
  return p.meses.length ? p.meses[0] : null;
}

function extrairCnpjs_(texto) {
  var r = [], m, re = /(\d{2})\.?(\d{3})\.?(\d{3})\s?\/?\s?(\d{4})\s?-?\s?(\d{2})/g;
  var s = String(texto || '');
  while ((m = re.exec(s)) !== null) r.push(m[1] + m[2] + m[3] + m[4] + m[5]);
  return unicos_(r);
}

function soDigitos_(s) { return String(s || '').replace(/\D/g, ''); }
function unicos_(a) { var o = {}, r = []; a.forEach(function (x) { if (!o[x]) { o[x] = true; r.push(x); } }); return r; }

function contar_(lista) {
  var o = {};
  lista.forEach(function (x) { o[x] = (o[x] || 0) + 1; });
  return o;
}

/* ============================================================
 *  ACESSO AO DRIVE (REST, somente leitura nos originais)
 * ============================================================ */

function extrairIdPasta_(txt) {
  var s = String(txt || '').trim();
  if (!s) return '';
  var m = s.match(/folders\/([a-zA-Z0-9_-]{10,})/) || s.match(/[?&]id=([a-zA-Z0-9_-]{10,})/) || s.match(/^([a-zA-Z0-9_-]{15,})$/);
  return m ? m[1] : '';
}

function api_(metodo, url, corpo, comoTexto) {
  var opts = {
    method: metodo,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() },
    muteHttpExceptions: true
  };
  if (corpo) { opts.contentType = 'application/json'; opts.payload = JSON.stringify(corpo); }
  for (var tentativa = 0; tentativa < 3; tentativa++) {
    var resp = UrlFetchApp.fetch(url, opts);
    var cod = resp.getResponseCode();
    if (cod === 429 || cod >= 500) { Utilities.sleep(1000 * (tentativa + 1)); continue; }
    if (cod >= 200 && cod < 300) {
      if (comoTexto) return { ok: true, codigo: cod, texto: resp.getContentText() };
      var txt = resp.getContentText();
      return { ok: true, codigo: cod, dados: txt ? JSON.parse(txt) : {} };
    }
    var msg = resp.getContentText();
    try { msg = JSON.parse(msg).error.message; } catch (e) { msg = String(msg).substring(0, 300); }
    return { ok: false, codigo: cod, erro: msg };
  }
  return { ok: false, codigo: 503, erro: 'Serviço indisponível após 3 tentativas' };
}

function q_(s) { return encodeURIComponent(s); }

/** Lista recursivamente a pasta. Retorna {ok, erro, codigo, arquivos:[{...,caminho:[nomes], pastaPeriodo}]} */
function listarArvore_(pastaId) {
  var meta = api_('get', DRIVE_API + '/files/' + pastaId + '?supportsAllDrives=true&fields=id,name,mimeType,trashed');
  if (!meta.ok) return { ok: false, codigo: meta.codigo, erro: meta.erro, arquivos: [] };
  if (meta.dados.mimeType !== MIME_PASTA) return { ok: false, codigo: 400, erro: 'O ID informado não é uma pasta', arquivos: [] };
  if (meta.dados.trashed) return { ok: false, codigo: 410, erro: 'A pasta está na lixeira', arquivos: [] };
  var arquivos = [], fila = [{ id: pastaId, caminho: [], periodo: null }], visitadas = 0;
  while (fila.length && visitadas < 300) {
    var atual = fila.shift(); visitadas++;
    var token = '';
    do {
      var url = DRIVE_API + '/files?supportsAllDrives=true&includeItemsFromAllDrives=true&pageSize=1000' +
        '&q=' + q_("'" + atual.id + "' in parents and trashed = false") +
        '&fields=' + q_('nextPageToken,files(id,name,mimeType,modifiedTime,createdTime,size,md5Checksum,webViewLink,shortcutDetails)') +
        (token ? '&pageToken=' + q_(token) : '');
      var r = api_('get', url);
      if (!r.ok) {
        if (!atual.caminho.length) return { ok: false, codigo: r.codigo, erro: r.erro, arquivos: [] };
        arquivos.push({ erroSubpasta: true, nome: atual.caminho.join(' / '), erro: r.erro });
        break;
      }
      (r.dados.files || []).forEach(function (f) {
        if (f.mimeType === MIME_PASTA) {
          fila.push({ id: f.id, caminho: atual.caminho.concat([f.name]), periodo: periodoDePasta_(f.name) || atual.periodo });
        } else if (f.mimeType !== 'application/vnd.google-apps.shortcut') {
          f.caminho = atual.caminho; f.pastaPeriodo = atual.periodo; f.pastaPaiId = atual.id;
          arquivos.push(f);
        }
      });
      token = r.dados.nextPageToken || '';
    } while (token);
  }
  return { ok: true, nome: meta.dados.name, arquivos: arquivos };
}

/* ------------- Leitura de conteúdo (com cache) ------------- */

var TEMP_CRIADOS_ = {};

function pastaTemp_() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('PASTA_TEMP_ID');
  if (id) {
    var r = api_('get', DRIVE_API + '/files/' + id + '?fields=id,trashed');
    if (r.ok && !r.dados.trashed) return id;
  }
  var c = api_('post', DRIVE_API + '/files?fields=id', { name: NOME_PASTA_TEMP, mimeType: MIME_PASTA });
  if (!c.ok) throw new Error('Não foi possível criar a pasta temporária: ' + c.erro);
  props.setProperty('PASTA_TEMP_ID', c.dados.id);
  return c.dados.id;
}

function apagarTemp_(id) {
  // Proteção: só apaga arquivos criados por este script NESTA execução.
  if (!id || !TEMP_CRIADOS_[id]) return;
  api_('delete', DRIVE_API + '/files/' + id + '?supportsAllDrives=true');
  delete TEMP_CRIADOS_[id];
}

/**
 * Baixa o original (somente leitura) e envia uma CÓPIA TEMPORÁRIA convertida (OCR) para a pasta temporária.
 * Retorna {ok, dados:{id}, bytesCabecalho} ou {ok:false, codigo, erro, etapa}.
 */
function converterViaUpload_(f, mimeDestino) {
  var token = ScriptApp.getOAuthToken();
  var resp = UrlFetchApp.fetch(DRIVE_API + '/files/' + f.id + '?alt=media&supportsAllDrives=true', {
    headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true
  });
  var cod = resp.getResponseCode();
  if (cod !== 200) {
    var m = resp.getContentText();
    try { m = JSON.parse(m).error.message; } catch (e) { m = String(m).substring(0, 200); }
    return { ok: false, codigo: cod, erro: m, etapa: 'download' };
  }
  var bytes = resp.getContent();
  if (!bytes.length) return { ok: false, codigo: 422, erro: 'Arquivo vazio', etapa: 'assinatura' };
  if (!assinaturaConfere_(f.mimeType, bytes)) return { ok: false, codigo: 422, erro: 'Arquivo corrompido: o conteúdo não corresponde ao formato ' + f.mimeType, etapa: 'assinatura' };
  var limite = 'conc' + Date.now();
  var meta = JSON.stringify({ name: '[temp leitura] ' + f.name, mimeType: mimeDestino, parents: [pastaTemp_()] });
  var payload = Utilities.newBlob('--' + limite + '\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n' + meta + '\r\n--' + limite +
    '\r\nContent-Type: ' + f.mimeType + '\r\n\r\n').getBytes().concat(bytes).concat(Utilities.newBlob('\r\n--' + limite + '--').getBytes());
  var up = UrlFetchApp.fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&ocrLanguage=pt&fields=id', {
    method: 'post', contentType: 'multipart/related; boundary=' + limite, payload: payload,
    headers: { Authorization: 'Bearer ' + token }, muteHttpExceptions: true
  });
  var c2 = up.getResponseCode();
  if (c2 < 200 || c2 >= 300) {
    var m2 = up.getContentText();
    try { m2 = JSON.parse(m2).error.message; } catch (e) { m2 = String(m2).substring(0, 200); }
    return { ok: false, codigo: c2, erro: m2, etapa: 'conversao' };
  }
  var id = JSON.parse(up.getContentText()).id;
  TEMP_CRIADOS_[id] = true;
  return { ok: true, dados: { id: id } };
}

function assinaturaConfere_(mime, bytes) {
  function b(i) { return (bytes[i] + 256) % 256; }
  if (!bytes || !bytes.length) return false;
  if (mime === 'application/pdf') return b(0) === 0x25 && b(1) === 0x50 && b(2) === 0x44 && b(3) === 0x46; // %PDF
  if (/openxmlformats|opendocument|zip/.test(mime)) return b(0) === 0x50 && b(1) === 0x4B; // PK
  if (mime === 'application/vnd.ms-excel' || mime === 'application/msword') return b(0) === 0xD0 && b(1) === 0xCF;
  if (mime === 'image/jpeg') return b(0) === 0xFF && b(1) === 0xD8;
  if (mime === 'image/png') return b(0) === 0x89 && b(1) === 0x50;
  return true;
}

function textoPlanilhaGoogle_(id) {
  var meta = api_('get', SHEETS_API + '/' + id + '?fields=' + q_('sheets.properties.title'));
  if (!meta.ok) return { ok: false, codigo: meta.codigo, erro: meta.erro };
  var titulos = (meta.dados.sheets || []).map(function (s) { return s.properties.title; }).slice(0, 25);
  if (!titulos.length) return { ok: true, texto: '' };
  var url = SHEETS_API + '/' + id + '/values:batchGet?majorDimension=ROWS&' +
    titulos.map(function (t) { return 'ranges=' + q_("'" + t.replace(/'/g, "''") + "'!A1:Z4000"); }).join('&');
  var r = api_('get', url);
  if (!r.ok) return { ok: false, codigo: r.codigo, erro: r.erro };
  var partes = [];
  (r.dados.valueRanges || []).forEach(function (vr) {
    (vr.values || []).forEach(function (linha) { partes.push(linha.join(' | ')); });
  });
  return { ok: true, texto: partes.join('\n').substring(0, 400000) };
}

function exportarTexto_(idDoc) {
  var r = api_('get', DRIVE_API + '/files/' + idDoc + '/export?mimeType=text/plain', null, true);
  return r.ok ? { ok: true, texto: r.texto } : { ok: false, codigo: r.codigo, erro: r.erro };
}

/** Lê o conteúdo de um arquivo e devolve {status:'OK'|'ILEGIVEL'|'FALHA_ACESSO'|'NAO_SUPORTADO', erro, texto} */
function lerConteudo_(f) {
  var mime = f.mimeType;
  try {
    if (f.size !== undefined && +f.size === 0) return { status: 'ILEGIVEL', erro: 'Arquivo vazio (0 bytes)' };
    if (mime === 'application/vnd.google-apps.spreadsheet') {
      var s = textoPlanilhaGoogle_(f.id);
      return s.ok ? { status: 'OK', texto: s.texto } : { status: (s.codigo === 403 || s.codigo === 404) ? 'FALHA_ACESSO' : 'ILEGIVEL', erro: s.erro };
    }
    if (mime === 'application/vnd.google-apps.document') {
      var d = exportarTexto_(f.id);
      return d.ok ? { status: 'OK', texto: d.texto } : { status: (d.codigo === 403 || d.codigo === 404) ? 'FALHA_ACESSO' : 'ILEGIVEL', erro: d.erro };
    }
    if (mime === 'text/plain' || mime === 'text/csv') {
      var t = api_('get', DRIVE_API + '/files/' + f.id + '?alt=media&supportsAllDrives=true', null, true);
      return t.ok ? { status: 'OK', texto: t.texto.substring(0, 400000) } : { status: (t.codigo === 403 || t.codigo === 404) ? 'FALHA_ACESSO' : 'ILEGIVEL', erro: t.erro };
    }
    var ehPlanilha = /spreadsheetml|ms-excel|opendocument\.spreadsheet/.test(mime);
    var ehDocOuImagem = mime === 'application/pdf' || /^image\/(jpeg|png|gif|bmp|webp)/.test(mime) || /wordprocessingml|msword|opendocument\.text/.test(mime);
    if (!ehPlanilha && !ehDocOuImagem) return { status: 'NAO_SUPORTADO', erro: 'Tipo de arquivo não lido automaticamente: ' + mime };
    var destino = ehPlanilha ? 'application/vnd.google-apps.spreadsheet' : 'application/vnd.google-apps.document';
    var copia = converterViaUpload_(f, destino);
    if (!copia.ok) {
      if (copia.etapa === 'download') return { status: (copia.codigo === 403 || copia.codigo === 404) ? 'FALHA_ACESSO' : 'ILEGIVEL',
        erro: 'Não foi possível baixar o arquivo para leitura (' + copia.codigo + ': ' + copia.erro + ')' };
      if (copia.etapa === 'assinatura') return { status: 'ILEGIVEL', erro: copia.erro };
      return { status: 'ILEGIVEL', erro: 'Falha ao converter/ler (arquivo protegido por senha ou danificado?): ' + copia.erro };
    }
    try {
      var lido = ehPlanilha ? textoPlanilhaGoogle_(copia.dados.id) : exportarTexto_(copia.dados.id);
      return lido.ok ? { status: 'OK', texto: lido.texto } : { status: 'ILEGIVEL', erro: lido.erro };
    } finally {
      apagarTemp_(copia.dados.id);
    }
  } catch (e) {
    return { status: 'ILEGIVEL', erro: String(e.message || e).substring(0, 300) };
  }
}

function carregarCache_() {
  var mapa = {};
  lerTabela_(ABA.CACHE).forEach(function (r, i) {
    if (!r[0]) return;
    mapa[r[0]] = {
      modifiedTime: String(r[1]), status: String(r[2]), erro: String(r[3]), chars: +r[4] || 0,
      meses: r[5] ? String(r[5]).split(',').filter(String).reduce(function (o, x) { var p = x.split(':'); o[p[0]] = +p[1] || 1; return o; }, {}) : {},
      datas: r[6] ? String(r[6]).split(',').filter(String) : [],
      cnpjs: r[7] ? String(r[7]).split(',').filter(String) : [],
      lidoEm: String(r[8])
    };
  });
  return mapa;
}

function salvarCache_(mapa, idsUsados) {
  var linhas = [];
  Object.keys(mapa).forEach(function (id) {
    if (idsUsados && !idsUsados[id]) return; // descarta arquivos que saíram das pastas
    var c = mapa[id];
    linhas.push([id, c.modifiedTime, c.status, c.erro || '', c.chars || 0,
      Object.keys(c.meses || {}).map(function (k) { return k + ':' + c.meses[k]; }).join(','),
      (c.datas || []).slice(0, 1500).join(','), (c.cnpjs || []).join(','), c.lidoEm || '']);
  });
  escreverTabela_(ABA.CACHE, CAB.CACHE, linhas);
}

function analisarTexto_(texto) {
  var p = extrairPeriodos_(texto);
  var meses = p.meses.concat(p.datas.map(function (d) { return d.substr(0, 7); }));
  return { meses: contar_(meses), datas: unicos_(p.datas).sort(), cnpjs: extrairCnpjs_(texto), chars: String(texto || '').length };
}

/* ============================================================
 *  SINCRONIZAÇÃO / VERIFICAÇÃO
 * ============================================================ */

function sincronizar_(origem) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) return { resultado: 'Ignorada', resumoTexto: 'Outra sincronização já está em andamento.' };
  var t0 = Date.now();
  var inicio = agoraStr_();
  var msgs = [], stats = { itens: 0, periodos: 0, arquivos: 0, leituras: 0, falhas: 0, pendentes: 0 };
  var resultado = 'OK';
  try {
    prepararAbas_(SpreadsheetApp.getActive());
    var cfg = lerConfig_();
    var hoje = hojeStr_();
    var feriados = carregarFeriados_();
    var cadastro = lerCadastro_().filter(function (c) { return c.ativo; });
    var empresas = lerTabela_(ABA.EMPRESAS).map(function (r) { return { nome: String(r[0]), cnpj: soDigitos_(r[1]) }; });
    var cnpjsCadastrados = unicos_(empresas.map(function (e) { return e.cnpj; }).concat(cadastro.map(function (c) { return soDigitos_(c.cnpj); }))
      .filter(function (x) { return x.length === 14; }));
    var conciliacoes = lerConciliacoes_();
    var manuais = lerConferencias_();
    var cache = carregarCache_();
    var idsUsados = {};
    var maxLeituras = parseInt(cfg.MAX_LEITURAS_CONTEUDO_POR_EXECUCAO, 10) || 25;
    var tol = Number(String(cfg.TOLERANCIA_DIVERGENCIA).replace(',', '.')) || 0.01;
    var aviso = parseInt(cfg.DIAS_AVISO_VENCIMENTO, 10); if (isNaN(aviso)) aviso = 3;
    var arvores = {};
    var linhasVer = [], linhasFontes = [], alertasExtras = [];
    var verificadoEm = agoraStr_();

    cadastro.forEach(function (item) {
      stats.itens++;
      var periodos = gerarPeriodos_(item, cfg.INICIO_PADRAO, hoje, feriados);
      var linkPasta = item.pastaId ? 'https://drive.google.com/drive/folders/' + item.pastaId : '';
      var base = { item: item, link: linkPasta, verificadoEm: verificadoEm };

      if (!item.pastaId) {
        var pAtual = periodos[periodos.length - 1];
        if (pAtual) linhasVer.push(linhaVerificacao_(base, pAtual, hoje, {
          cor: 'AMARELO', situacao: 'Pasta não configurada', detalhe: 'O cadastro não informa a pasta do Drive para este documento.',
          acao: 'Criar/definir a pasta no Drive e informar o link na aba Cadastro.', arquivos: '', ultima: '', conc: '' }));
        linhasFontes.push([item.id, item.tipo, item.empresa, '', 'Pasta não configurada', 0, '', verificadoEm, '']);
        stats.periodos++;
        return;
      }

      var arv = arvores[item.pastaId] || (arvores[item.pastaId] = listarArvore_(item.pastaId));
      if (!arv.ok) {
        stats.falhas++;
        msgs.push('[' + item.id + '] Falha de acesso à pasta: ' + arv.erro);
        linhasFontes.push([item.id, item.tipo, item.empresa, linkPasta, 'FALHA (' + arv.codigo + ')', 0, '', verificadoEm, arv.erro]);
        periodos.forEach(function (p) {
          if (p.limite > somarDias_(hoje, aviso) && p.fim >= hoje) return;
          stats.periodos++;
          linhasVer.push(linhaVerificacao_(base, p, hoje, {
            cor: 'AMARELO', situacao: 'Falha de acesso',
            detalhe: 'Não foi possível ler a pasta (' + arv.erro + '). Isto NÃO significa que o documento esteja faltando.',
            acao: 'Verificar se a pasta existe e se a conta que instalou o painel tem acesso de leitura.', arquivos: '', ultima: '', conc: '' }));
        });
        return;
      }
      arv.arquivos.filter(function (f) { return f.erroSubpasta; }).forEach(function (f) {
        stats.falhas++; msgs.push('[' + item.id + '] Subpasta sem acesso: ' + f.nome + ' — ' + f.erro);
      });

      // Filtra arquivos do item
      var arquivos = arv.arquivos.filter(function (f) {
        if (f.erroSubpasta) return false;
        if (!item.palavrasLista.length) return true;
        var alvo = normalizar_(f.name + ' ' + f.caminho.join(' '));
        return item.palavrasLista.some(function (p) { return alvo.indexOf(p) >= 0; });
      });
      stats.arquivos += arquivos.length;

      // Leitura de conteúdo (com cache e limite por execução)
      arquivos.forEach(function (f) {
        idsUsados[f.id] = true;
        var c = cache[f.id];
        if (c && c.modifiedTime === f.modifiedTime && c.status !== 'PENDENTE') { f.conteudo = c; return; }
        if (stats.leituras >= maxLeituras || Date.now() - t0 > LIMITE_EXECUCAO_MS) {
          f.conteudo = { status: 'PENDENTE', meses: {}, datas: [], cnpjs: [] }; stats.pendentes++; return;
        }
        stats.leituras++;
        var lido = lerConteudo_(f);
        var an = lido.status === 'OK' ? analisarTexto_(lido.texto) : { meses: {}, datas: [], cnpjs: [], chars: 0 };
        var novo = { modifiedTime: f.modifiedTime, status: lido.status, erro: lido.erro || '', chars: an.chars, meses: an.meses,
          datas: an.datas, cnpjs: an.cnpjs, lidoEm: agoraStr_() };
        if (lido.status === 'FALHA_ACESSO' || lido.status === 'ILEGIVEL') { stats.falhas++; msgs.push('[' + item.id + '] ' + f.name + ': ' + lido.erro); }
        cache[f.id] = novo; f.conteudo = novo;
      });

      var ultimaFonte = arquivos.reduce(function (m, f) { return f.modifiedTime > m ? f.modifiedTime : m; }, '');
      linhasFontes.push([item.id, item.tipo, item.empresa, linkPasta, 'OK', arquivos.length, ultimaFonte ? isoParaBr_(ultimaFonte) : '—', verificadoEm, '']);

      // Alertas complementares: duplicados e pasta incorreta
      alertasExtras = alertasExtras.concat(detectarDuplicados_(item, arquivos, base), detectarPastaIncorreta_(item, arquivos, base, cnpjsCadastrados));

      periodos.forEach(function (p) {
        stats.periodos++;
        var av = item.arquivoUnico
          ? avaliarArquivoUnico_(item, p, arquivos, hoje, aviso)
          : avaliarPorPeriodo_(item, p, arquivos, hoje, aviso);
        var manual = manuais[item.id + '|' + normalizar_(p.label)] || manuais[item.id + '|' + normalizar_(p.chave)] || manuais[item.id + '|' + normalizar_(p.label.split(' ')[0])];
        aplicarManualEConciliacao_(av, item, p, manual, conciliacoes, tol);
        linhasVer.push(linhaVerificacao_(base, p, hoje, av));
      });
    });

    salvarCache_(cache, idsUsados);
    gravarResultados_(linhasVer, linhasFontes, alertasExtras, conciliacoes, tol);
    if (stats.falhas) resultado = 'Concluída com alertas';
    if (stats.pendentes) msgs.push(stats.pendentes + ' arquivo(s) aguardam leitura de conteúdo na próxima execução.');
  } catch (e) {
    resultado = 'ERRO';
    msgs.push('Erro: ' + (e && e.message ? e.message : e));
    console.error(e && e.stack ? e.stack : e);
  } finally {
    var fim = agoraStr_();
    try {
      var log = aba_(ABA.LOG);
      inserirNoTopo_(log, [inicio, fim, origem, resultado, stats.itens, stats.periodos, stats.arquivos, stats.leituras,
        stats.falhas, stats.pendentes, msgs.join('\n').substring(0, 45000)]);
      if (log.getLastRow() > 2001) log.deleteRows(2002, log.getLastRow() - 2001);
    } catch (e2) { console.error(e2); }
    var props = PropertiesService.getScriptProperties();
    props.setProperty('ULTIMA_SINCRONIZACAO', fim);
    props.setProperty('ULTIMO_RESULTADO', resultado);
    lock.releaseLock();
  }
  return { resultado: resultado, resumoTexto: stats.itens + ' itens, ' + stats.periodos + ' períodos, ' + stats.arquivos + ' arquivos, ' +
    stats.leituras + ' leituras de conteúdo, ' + stats.falhas + ' falhas, ' + stats.pendentes + ' leituras pendentes.' };
}

function isoParaBr_(iso) {
  if (!iso) return '';
  return Utilities.formatDate(new Date(iso), TZ, 'dd/MM/yyyy HH:mm');
}
function isoParaYmd_(iso) { return iso ? Utilities.formatDate(new Date(iso), TZ, 'yyyy-MM-dd') : ''; }

/** Associa um arquivo a competências (yyyy-mm) e datas. */
function competenciasDoArquivo_(f) {
  var nome = extrairPeriodos_(f.name);
  var res = { meses: [], datas: [], origem: '' };
  var anoPasta = f.pastaPeriodo ? +f.pastaPeriodo.substr(0, 4) : null;
  if (nome.datas.length) { res.datas = nome.datas; res.meses = unicos_(nome.datas.map(function (d) { return d.substr(0, 7); })); res.origem = 'nome'; }
  else if (nome.meses.length) { res.meses = unicos_(nome.meses); res.origem = 'nome'; }
  else if (nome.diasSemAno.length && (anoPasta || f.modifiedTime)) {
    var ano = anoPasta || +isoParaYmd_(f.modifiedTime).substr(0, 4);
    res.datas = nome.diasSemAno.filter(function (x) { return dataValida_(ano, x.m, x.d); }).map(function (x) { return ymd_(ano, x.m, x.d); });
    res.meses = unicos_(res.datas.map(function (d) { return d.substr(0, 7); }));
    res.origem = res.meses.length ? 'nome' : '';
  }
  if (!res.meses.length && f.pastaPeriodo) { res.meses = [f.pastaPeriodo]; res.origem = 'pasta'; }
  if (!res.meses.length && f.conteudo && f.conteudo.status === 'OK') {
    var dom = mesDominante_(f.conteudo.meses);
    if (dom) { res.meses = [dom]; res.origem = 'conteudo'; }
  }
  return res;
}

function mesDominante_(meses) {
  var melhor = '', n = 0;
  Object.keys(meses || {}).forEach(function (k) { if (meses[k] > n) { n = meses[k]; melhor = k; } });
  return melhor;
}

function arquivoNoPeriodo_(comp, p, periodicidade) {
  if (periodicidade === 'Mensal') return comp.meses.indexOf(p.comp) >= 0;
  if (comp.datas.length) return comp.datas.some(function (d) { return d >= p.ini && d <= p.fim; });
  return periodicidade === 'Semanal' ? false : false;
}

function conteudoConfirma_(f, p, periodicidade) {
  var c = f.conteudo;
  if (!c || c.status !== 'OK') return null;
  var temDatas = Object.keys(c.meses || {}).length > 0;
  if (!temDatas) return null; // não verificável (ex.: imagem sem texto)
  if (periodicidade !== 'Mensal') {
    // diário/semanal: exige data dentro do intervalo
    var okData = (c.datas || []).some(function (d) { return d >= p.ini && d <= p.fim; });
    return okData;
  }
  return !!c.meses[p.comp];
}

function estadoPrazo_(p, hoje, aviso) {
  var atraso = diffDias_(hoje, p.limite);
  if (atraso > 0) return { vencido: true, atraso: atraso };
  if (diffDias_(p.limite, hoje) <= aviso && p.fim < hoje) return { proximo: true, atraso: 0 };
  return { atraso: 0 };
}

function avaliarPorPeriodo_(item, p, arquivos, hoje, aviso) {
  var prazo = estadoPrazo_(p, hoje, aviso);
  var candidatos = arquivos.filter(function (f) { f._comp = f._comp || competenciasDoArquivo_(f); return arquivoNoPeriodo_(f._comp, p, item.periodicidade); });
  if (!candidatos.length) {
    if (prazo.vencido) return { cor: 'VERMELHO', situacao: 'Faltante', detalhe: 'Nenhum arquivo do período ' + p.label + ' foi encontrado na pasta.',
      acao: 'Solicitar o documento ao responsável e salvá-lo na pasta indicada.', atraso: prazo.atraso };
    if (prazo.proximo) return { cor: 'AMARELO', situacao: 'Próximo do vencimento', detalhe: 'Documento ainda não recebido; prazo em ' + br_(p.limite) + '.',
      acao: 'Lembrar o responsável de enviar o documento até o prazo.' };
    return { cor: 'CINZA', situacao: 'Ainda não exigível', detalhe: 'Prazo de entrega em ' + br_(p.limite) + '.', acao: 'Nenhuma ação por enquanto.' };
  }
  var nomes = candidatos.map(function (f) { return f.name; });
  var ultima = candidatos.reduce(function (m, f) { return f.modifiedTime > m ? f.modifiedTime : m; }, '');
  var legiveis = candidatos.filter(function (f) { return !f.conteudo || ['ILEGIVEL', 'FALHA_ACESSO'].indexOf(f.conteudo.status) < 0; });
  var res = { arquivos: nomes.join('\n'), ultima: ultima, atraso: 0 };
  if (!legiveis.length) {
    var acesso = candidatos.some(function (f) { return f.conteudo && f.conteudo.status === 'FALHA_ACESSO'; });
    res.cor = 'AMARELO';
    res.situacao = acesso ? 'Falha de leitura (acesso)' : 'Arquivo não pode ser aberto';
    res.detalhe = candidatos.map(function (f) { return f.name + ': ' + (f.conteudo ? f.conteudo.erro : ''); }).join('\n');
    res.acao = acesso ? 'Liberar acesso de leitura/download do arquivo para a conta do painel.' : 'Substituir por um arquivo íntegro (sem senha, não corrompido).';
    res.atraso = prazo.atraso;
    return res;
  }
  var pendentes = legiveis.filter(function (f) { return f.conteudo && f.conteudo.status === 'PENDENTE'; });
  var confirmados = legiveis.filter(function (f) { return conteudoConfirma_(f, p, item.periodicidade) === true; });
  var contrarios = legiveis.filter(function (f) { return conteudoConfirma_(f, p, item.periodicidade) === false; });
  if (confirmados.length) {
    var r = cobertura_(item, p, confirmados);
    if (r) { res.cor = 'AMARELO'; res.situacao = 'Incompleto'; res.detalhe = r; res.acao = 'Obter o documento completo (com todos os dias do período).'; return res; }
    res.recebido = true; res.conferido = true;
    res.detalhe = 'Conteúdo confirma a competência ' + p.label + ' (' + confirmados.length + ' arquivo(s)).';
    return res;
  }
  if (contrarios.length && contrarios.length === legiveis.length - pendentes.length && !pendentes.length) {
    var mesesVistos = unicos_([].concat.apply([], contrarios.map(function (f) { return Object.keys(f.conteudo.meses).sort().slice(-4); }))).map(ymLabel_);
    res.cor = 'AMARELO'; res.situacao = 'Competência incorreta';
    res.detalhe = 'O nome/pasta indica ' + p.label + ', mas o conteúdo traz datas de: ' + mesesVistos.join(', ') + '.';
    res.acao = 'Conferir se o arquivo é do período correto; substituir se necessário ou registrar CONFERIDO na aba Conferência manual.';
    return res;
  }
  res.recebido = true;
  res.cor = 'AMARELO';
  if (pendentes.length) { res.situacao = 'Recebido — leitura pendente'; res.detalhe = 'O conteúdo será lido na próxima sincronização.'; res.acao = 'Aguardar a próxima sincronização.'; }
  else { res.situacao = 'Recebido — competência não confirmada'; res.detalhe = 'Não foi possível confirmar o período pelo conteúdo (ex.: imagem sem texto legível).';
    res.acao = 'Conferir manualmente e registrar CONFERIDO na aba Conferência manual.'; }
  return res;
}

function cobertura_(item, p, arquivos) {
  if (!item.conferirCobertura) return '';
  var datas = {};
  arquivos.forEach(function (f) { (f.conteudo.datas || []).forEach(function (d) { datas[d] = true; }); });
  var faltam = [], d = p.ini, limite = p.fim < hojeStr_() ? p.fim : somarDias_(hojeStr_(), -1);
  var fer = carregarFeriadosCache_();
  while (d <= limite) { if (ehDiaUtil_(d, fer) && !datas[d]) faltam.push(br_(d).substr(0, 5)); d = somarDias_(d, 1); }
  return faltam.length ? 'Período sem movimentação nos dias úteis: ' + faltam.join(', ') + '.' : '';
}

var FERIADOS_CACHE_ = null;
function carregarFeriadosCache_() { return FERIADOS_CACHE_ || (FERIADOS_CACHE_ = carregarFeriados_()); }

function avaliarArquivoUnico_(item, p, arquivos, hoje, aviso) {
  var prazo = estadoPrazo_(p, hoje, aviso);
  if (!arquivos.length) {
    if (prazo.vencido) return { cor: 'VERMELHO', situacao: 'Faltante', detalhe: 'O arquivo de controle não foi encontrado na pasta.',
      acao: 'Salvar o arquivo de controle na pasta indicada (ou ajustar as palavras-chave do cadastro).', atraso: prazo.atraso };
    return { cor: 'CINZA', situacao: 'Ainda não exigível', detalhe: 'Prazo de atualização em ' + br_(p.limite) + '.', acao: 'Nenhuma ação por enquanto.' };
  }
  var f = arquivos.slice().sort(function (a, b) { return a.modifiedTime < b.modifiedTime ? 1 : -1; })[0];
  var res = { arquivos: f.name, ultima: f.modifiedTime, atraso: 0 };
  if (f.conteudo && (f.conteudo.status === 'ILEGIVEL' || f.conteudo.status === 'FALHA_ACESSO')) {
    res.cor = 'AMARELO'; res.situacao = f.conteudo.status === 'FALHA_ACESSO' ? 'Falha de leitura (acesso)' : 'Arquivo não pode ser aberto';
    res.detalhe = f.conteudo.erro; res.acao = 'Verificar o arquivo e o acesso de leitura.'; return res;
  }
  var mod = isoParaYmd_(f.modifiedTime);
  var temConteudo = f.conteudo && f.conteudo.status === 'OK' && Object.keys(f.conteudo.meses || {}).length > 0;
  var temPeriodo = temConteudo && !!f.conteudo.meses[p.comp];
  if (p.fim >= hoje) {
    return { cor: 'CINZA', situacao: 'Ainda não exigível', detalhe: 'Período em andamento. Última atualização do arquivo: ' + br_(mod) + '.',
      acao: 'Manter o arquivo atualizado.', arquivos: f.name, ultima: f.modifiedTime };
  }
  if (mod <= p.fim && !temPeriodo) {
    if (prazo.vencido) { res.cor = 'AMARELO'; res.situacao = 'Desatualizado'; res.atraso = prazo.atraso;
      res.detalhe = 'Última atualização em ' + br_(mod) + ', antes do fechamento de ' + p.label + '.'; res.acao = 'Atualizar o arquivo com os lançamentos de ' + p.label + '.'; return res; }
    if (prazo.proximo) { res.cor = 'AMARELO'; res.situacao = 'Próximo do vencimento'; res.detalhe = 'Aguardando atualização até ' + br_(p.limite) + '.'; res.acao = 'Atualizar o arquivo até o prazo.'; return res; }
    return { cor: 'CINZA', situacao: 'Ainda não exigível', detalhe: 'Prazo de atualização em ' + br_(p.limite) + '.', acao: 'Nenhuma ação por enquanto.', arquivos: f.name, ultima: f.modifiedTime };
  }
  if (temConteudo && !temPeriodo) {
    res.cor = 'AMARELO'; res.situacao = 'Incompleto'; res.atraso = prazo.atraso;
    res.detalhe = 'O arquivo foi alterado em ' + br_(mod) + ', mas não contém lançamentos datados de ' + p.label + '.';
    res.acao = 'Incluir os lançamentos de ' + p.label + '.'; return res;
  }
  res.recebido = true;
  if (temPeriodo) { res.conferido = true; res.detalhe = 'Arquivo atualizado em ' + br_(mod) + ' e com lançamentos de ' + p.label + '.'; return res; }
  res.cor = 'AMARELO';
  res.situacao = f.conteudo && f.conteudo.status === 'PENDENTE' ? 'Recebido — leitura pendente' : 'Recebido — competência não confirmada';
  res.detalhe = 'Arquivo atualizado em ' + br_(mod) + ', mas o conteúdo não pôde confirmar lançamentos de ' + p.label + '.';
  res.acao = 'Conferir manualmente e registrar CONFERIDO na aba Conferência manual.';
  return res;
}

function aplicarManualEConciliacao_(av, item, p, manual, conciliacoes, tol) {
  if (manual && manual.decisao === 'dispensado') {
    av.cor = 'CINZA'; av.situacao = 'Dispensado'; av.detalhe = 'Dispensado por ' + manual.por + (manual.obs ? ': ' + manual.obs : ''); av.acao = 'Nenhuma.'; av.atraso = 0; av.conc = '';
    return;
  }
  if (manual && manual.decisao === 'conferido' && av.arquivos) {
    av.recebido = true; av.conferido = true; av.detalhe = 'Conferido manualmente por ' + manual.por + (manual.obs ? ' — ' + manual.obs : '');
  }
  if (!av.recebido || !av.conferido) { av.conc = item.exigeConciliacao ? 'Pendente' : 'Não se aplica'; return; }
  av.atraso = 0;
  if (!item.exigeConciliacao) { av.cor = 'VERDE'; av.situacao = 'Completo e conferido'; av.acao = 'Nenhuma.'; av.conc = 'Não se aplica'; return; }
  var c = buscarConciliacao_(conciliacoes, item, p.comp);
  if (!c || c.status !== 'realizada') {
    av.cor = 'AZUL'; av.situacao = 'Recebido — aguardando conciliação'; av.conc = c ? (c.statusOriginal || 'Pendente') : 'Pendente';
    av.acao = 'Realizar a conciliação de ' + ymLabel_(p.comp) + ' e registrar na aba Conciliações.'; return;
  }
  if (c.diferenca !== null && Math.abs(c.diferenca) > tol) {
    av.cor = 'AMARELO'; av.situacao = 'Divergência financeira'; av.conc = 'Realizada com divergência';
    av.detalhe = 'Diferença de R$ ' + c.diferenca.toFixed(2).replace('.', ',') + ' entre documentos e lançamentos.';
    av.acao = 'Investigar e corrigir a divergência.'; return;
  }
  av.cor = 'VERDE'; av.situacao = 'Completo, conferido e conciliado'; av.conc = 'Realizada'; av.acao = 'Nenhuma.';
}

function lerConciliacoes_() {
  return lerTabela_(ABA.CONCILIACOES).map(function (r) {
    var comp = r[3] instanceof Date ? Utilities.formatDate(r[3], TZ, 'yyyy-MM') : (function () { var x = parseMesAno_(r[3]); return x ? x.y + '-' + pad2_(x.m) : ''; })();
    var doc = numero_(r[4]), lanc = numero_(r[5]);
    var dif = numero_(r[6]);
    if (dif === null && doc !== null && lanc !== null) dif = doc - lanc;
    return { empresa: normalizar_(r[0]), cnpj: soDigitos_(r[1]), id: String(r[2]).trim(), comp: comp, diferenca: dif,
      status: normalizar_(r[7]), statusOriginal: String(r[7]), responsavel: String(r[8]), linhaOriginal: r };
  }).filter(function (c) { return c.comp; });
}

function numero_(v) {
  if (v === '' || v === null || v === undefined) return null;
  if (typeof v === 'number') return v;
  var s = String(v).replace(/[R$\s]/g, '');
  if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
  var n = Number(s);
  return isNaN(n) ? null : n;
}

function buscarConciliacao_(lista, item, comp) {
  var cnpj = soDigitos_(item.cnpj), emp = normalizar_(item.empresa);
  var porId = lista.filter(function (c) { return c.comp === comp && c.id && c.id === item.id; });
  var geral = lista.filter(function (c) { return c.comp === comp && !c.id && ((cnpj && c.cnpj === cnpj) || (emp && c.empresa === emp)); });
  var cands = porId.length ? porId : geral;
  if (!cands.length) return null;
  return cands.filter(function (c) { return c.status === 'realizada'; })[0] || cands[0];
}

function lerConferencias_() {
  var m = {};
  lerTabela_(ABA.CONFERENCIA).forEach(function (r) {
    if (!r[0] || !r[1]) return;
    var per = r[1] instanceof Date ? Utilities.formatDate(r[1], TZ, 'dd/MM/yyyy') : String(r[1]).trim();
    m[String(r[0]).trim() + '|' + normalizar_(per)] = { decisao: normalizar_(r[2]), por: String(r[3] || '—'), obs: String(r[5] || '') };
  });
  return m;
}

function detectarDuplicados_(item, arquivos, base) {
  var grupos = {};
  arquivos.forEach(function (f) {
    var k = f.md5Checksum ? 'md5:' + f.md5Checksum : 'nome:' + normalizar_(f.name).replace(/\s*\(\d+\)\s*(\.\w+)?$/, '$1') + ':' + (f.size || '');
    (grupos[k] = grupos[k] || []).push(f);
  });
  var r = [];
  Object.keys(grupos).forEach(function (k) {
    var g = grupos[k];
    if (g.length < 2) return;
    r.push(alertaExtra_(base, 'Arquivo duplicado', g.map(function (f) { return (f.caminho.join(' / ') || '(raiz)') + ' / ' + f.name; }).join('\n'),
      'Manter apenas uma via. O painel não exclui arquivos: a remoção deve ser feita pelo responsável.',
      g.reduce(function (m, f) { return f.modifiedTime > m ? f.modifiedTime : m; }, ''), 'DUP|' + item.id + '|' + k));
  });
  return r;
}

function detectarPastaIncorreta_(item, arquivos, base, cnpjsCadastrados) {
  var r = [], cnpjItem = soDigitos_(item.cnpj);
  arquivos.forEach(function (f) {
    var nome = extrairPeriodos_(f.name);
    var mesNome = nome.datas.length ? null : (nome.meses[0] || null);
    if (mesNome && f.pastaPeriodo && mesNome !== f.pastaPeriodo) {
      r.push(alertaExtra_(base, 'Documento na pasta incorreta', f.name + ' (competência ' + ymLabel_(mesNome) + ') está na pasta de ' + ymLabel_(f.pastaPeriodo) + ': ' + f.caminho.join(' / '),
        'Mover o arquivo para a pasta da competência correta (o painel não move arquivos).', f.modifiedTime, 'PASTA|' + f.id));
      return;
    }
    if (cnpjItem.length === 14) {
      var doNome = extrairCnpjs_(f.name);
      var doConteudo = f.conteudo && f.conteudo.cnpjs ? f.conteudo.cnpjs : [];
      var conhecidos = unicos_(doNome.concat(doConteudo)).filter(function (c) { return cnpjsCadastrados.indexOf(c) >= 0; });
      if (conhecidos.length && conhecidos.indexOf(cnpjItem) < 0) {
        r.push(alertaExtra_(base, 'Documento na pasta incorreta', f.name + ' menciona o CNPJ ' + formatarCnpj_(conhecidos[0]) + ', diferente do CNPJ desta pasta (' + item.cnpj + ').',
          'Conferir a empresa do documento e movê-lo para a pasta correta.', f.modifiedTime, 'CNPJ|' + f.id));
      }
    }
  });
  return r;
}

function formatarCnpj_(d) { return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5'); }

function alertaExtra_(base, situacao, detalhe, acao, ultima, chave) {
  var it = base.item;
  return { prioridade: 'AMARELO', empresa: it.empresa, cnpj: it.cnpj, documento: it.tipo + (it.descricao ? ' — ' + it.descricao : ''), periodo: 'Geral',
    limite: '', atraso: 0, situacao: situacao, detalhe: detalhe, acao: acao, responsavel: it.responsavel, link: base.link,
    ultima: ultima ? isoParaBr_(ultima) : '', chave: chave };
}

function linhaVerificacao_(base, p, hoje, av) {
  var it = base.item;
  var atraso = av.atraso || 0;
  return [it.id + '|' + p.chave, it.id, it.empresa, it.cnpj, it.cidade, it.loja, it.banco, it.conta, it.operadora, it.tipo, it.descricao,
    it.periodicidade, p.label, ymLabel_(p.comp), br_(p.ini), br_(p.fim), br_(p.limite), atraso,
    av.cor, av.situacao, av.detalhe || '', av.acao || '', av.arquivos || '', av.ultima ? isoParaBr_(av.ultima) : '',
    av.conc || (it.exigeConciliacao ? 'Pendente' : 'Não se aplica'), it.responsavel, base.link, base.verificadoEm];
}

var CORES_FUNDO = { VERMELHO: '#f8d7da', AMARELO: '#fff3cd', VERDE: '#d4edda', CINZA: '#e9ecef', AZUL: '#d6e9f8' };
var ORDEM_COR = { VERMELHO: 0, AMARELO: 1, AZUL: 2, CINZA: 3, VERDE: 4 };

function gravarResultados_(linhasVer, linhasFontes, extras, conciliacoes, tol) {
  linhasVer.sort(function (a, b) { return (ORDEM_COR[a[18]] - ORDEM_COR[b[18]]) || (b[17] - a[17]) || String(a[0]).localeCompare(String(b[0])); });
  var sh = escreverTabela_(ABA.VERIFICACAO, CAB.VERIFICACAO, linhasVer);
  if (linhasVer.length) sh.getRange(2, 19, linhasVer.length, 1).setBackgrounds(linhasVer.map(function (l) { return [CORES_FUNDO[l[18]] || null]; }));
  escreverTabela_(ABA.FONTES, CAB.FONTES, linhasFontes);

  // Alertas = tudo que não está verde nem cinza + divergências + extras
  var agora = agoraStr_();
  var alertas = linhasVer.filter(function (l) { return l[18] !== 'VERDE' && l[18] !== 'CINZA'; }).map(function (l) {
    return { prioridade: l[18], empresa: l[2], cnpj: l[3], documento: l[9] + (l[10] ? ' — ' + l[10] : ''), periodo: l[12], limite: l[16], atraso: l[17],
      situacao: l[19], detalhe: l[20], acao: l[21], responsavel: l[25], link: l[26], ultima: l[23], chave: l[0] + '|' + l[19] };
  });
  conciliacoes.forEach(function (c) {
    if (c.status === 'realizada' && c.diferenca !== null && Math.abs(c.diferenca) > tol) {
      alertas.push({ prioridade: 'AMARELO', empresa: c.linhaOriginal[0], cnpj: c.linhaOriginal[1], documento: 'Conciliação' + (c.id ? ' (' + c.id + ')' : ''),
        periodo: ymLabel_(c.comp), limite: '', atraso: 0, situacao: 'Divergência financeira',
        detalhe: 'Diferença de R$ ' + c.diferenca.toFixed(2).replace('.', ',') + ' entre documentos e lançamentos.', acao: 'Investigar e corrigir a divergência.',
        responsavel: c.responsavel, link: '', ultima: '', chave: 'CONC|' + (c.id || c.cnpj || c.empresa) + '|' + c.comp });
    }
  });
  alertas = alertas.concat(extras);
  var unicosPorChave = {};
  alertas = alertas.filter(function (a) { if (unicosPorChave[a.chave]) return false; unicosPorChave[a.chave] = true; return true; });

  // Histórico: mantém data de abertura e registra regularização
  var hist = aba_(ABA.HISTORICO);
  var hDados = lerTabela_(ABA.HISTORICO);
  var abertos = {};
  hDados.forEach(function (r, i) { if (String(r[9]) === 'Aberto') abertos[r[0]] = { linha: i + 2, abertoEm: r[6] }; });
  var ativos = {};
  var novos = [];
  alertas.forEach(function (a) {
    ativos[a.chave] = true;
    if (abertos[a.chave]) { a.abertoEm = abertos[a.chave].abertoEm; hist.getRange(abertos[a.chave].linha, 2).setValue(a.prioridade); hist.getRange(abertos[a.chave].linha, 8).setValue(agora); }
    else { a.abertoEm = agora; novos.push([a.chave, a.prioridade, a.empresa, a.documento, a.periodo, a.situacao, agora, agora, '', 'Aberto']); }
  });
  Object.keys(abertos).forEach(function (k) {
    if (!ativos[k]) hist.getRange(abertos[k].linha, 9, 1, 2).setValues([[agora, 'Regularizado']]);
  });
  if (novos.length) {
    var ini = hist.getLastRow() + 1;
    garantirLinhas_(hist, ini + novos.length);
    hist.getRange(ini, 1, novos.length, CAB.HISTORICO.length).setNumberFormat('@').setValues(novos.map(function (l) { return l.map(textoCelula_); }));
  }

  alertas.sort(function (a, b) { return (ORDEM_COR[a.prioridade] - ORDEM_COR[b.prioridade]) || (b.atraso - a.atraso); });
  var linhasAl = alertas.map(function (a) {
    return [a.prioridade, a.empresa, a.cnpj, a.documento, a.periodo, a.limite, a.atraso, a.situacao, a.detalhe, a.acao, a.responsavel, a.link, a.ultima, a.abertoEm, a.chave];
  });
  var shA = escreverTabela_(ABA.ALERTAS, CAB.ALERTAS, linhasAl);
  if (linhasAl.length) shA.getRange(2, 1, linhasAl.length, 1).setBackgrounds(linhasAl.map(function (l) { return [CORES_FUNDO[l[0]] || null]; }));
  atualizarPainel_();
}

/* ============================================================
 *  INDICADORES, PAINEL E RESUMO DIÁRIO
 * ============================================================ */

function calcularIndicadores_(linhas, conciliacoes, tol) {
  var exigiveis = linhas.filter(function (l) { return l[18] !== 'CINZA'; });
  var recebidos = exigiveis.filter(function (l) { return ['VERDE', 'AZUL'].indexOf(l[18]) >= 0 || /^Recebido|Incompleto|Competência|Desatualizado|Divergência/.test(l[19]); });
  var porEmpresa = {};
  exigiveis.forEach(function (l) {
    var e = l[2] || '(sem empresa)';
    porEmpresa[e] = porEmpresa[e] || { total: 0, ok: 0 };
    porEmpresa[e].total++;
    if (l[18] === 'VERDE') porEmpresa[e].ok++;
  });
  var concExig = linhas.filter(function (l) { return l[24] !== 'Não se aplica' && l[18] !== 'CINZA'; });
  return {
    obrigatorios: exigiveis.length,
    recebidos: recebidos.length,
    faltantes: exigiveis.filter(function (l) { return l[19] === 'Faltante'; }).length,
    desatualizados: exigiveis.filter(function (l) { return l[19] === 'Desatualizado'; }).length,
    conciliacoesRealizadas: concExig.filter(function (l) { return /^Realizada/.test(l[24]); }).length,
    conciliacoesPendentes: concExig.filter(function (l) { return !/^Realizada/.test(l[24]); }).length,
    divergencias: conciliacoes.filter(function (c) { return c.diferenca !== null && Math.abs(c.diferenca) > tol; }).length,
    conclusaoGeral: exigiveis.length ? Math.round(100 * exigiveis.filter(function (l) { return l[18] === 'VERDE'; }).length / exigiveis.length) : 0,
    porEmpresa: Object.keys(porEmpresa).map(function (e) { return { empresa: e, total: porEmpresa[e].total, ok: porEmpresa[e].ok, pct: Math.round(100 * porEmpresa[e].ok / porEmpresa[e].total) }; })
  };
}

function atualizarPainel_() {
  var linhas = lerTabela_(ABA.VERIFICACAO);
  var cfg = lerConfig_();
  var tol = Number(String(cfg.TOLERANCIA_DIVERGENCIA).replace(',', '.')) || 0.01;
  var ind = calcularIndicadores_(linhas, lerConciliacoes_(), tol);
  var props = PropertiesService.getScriptProperties();
  var sh = aba_(ABA.PAINEL);
  sh.clear();
  formatoTexto_(sh);
  var dados = [
    ['Controle de Conciliações e Documentos Pendentes', ''],
    ['Última sincronização com o Google Drive', props.getProperty('ULTIMA_SINCRONIZACAO') || agoraStr_()],
    ['', ''],
    ['Total de documentos obrigatórios (exigíveis)', ind.obrigatorios],
    ['Total de documentos recebidos', ind.recebidos],
    ['Total de documentos faltantes', ind.faltantes],
    ['Total de documentos desatualizados', ind.desatualizados],
    ['Total de conciliações realizadas', ind.conciliacoesRealizadas],
    ['Total de conciliações pendentes', ind.conciliacoesPendentes],
    ['Total de divergências financeiras', ind.divergencias],
    ['Percentual de conclusão geral', ind.conclusaoGeral + '%'],
    ['', ''],
    ['Conclusão por empresa', '']
  ];
  ind.porEmpresa.forEach(function (e) { dados.push([e.empresa, e.pct + '% (' + e.ok + ' de ' + e.total + ')']); });
  sh.getRange(1, 1, dados.length, 2).setValues(dados);
  sh.getRange(1, 1).setFontSize(16).setFontWeight('bold');
  sh.getRange(13, 1).setFontWeight('bold');
  sh.setColumnWidth(1, 380); sh.setColumnWidth(2, 260);
  var ult = lerTabela_(ABA.RESUMOS)[0];
  if (ult) {
    sh.getRange(1, 4).setValue('Resumo diário — ' + ult[0]).setFontWeight('bold');
    sh.getRange(2, 4).setValue(ult[1]).setWrap(true).setVerticalAlignment('top');
    sh.setColumnWidth(4, 700);
  }
  sh.getRange(dados.length + 2, 1).setValue('Use o menu 📊 Conciliações > Abrir dashboard para filtros e alertas detalhados.').setFontStyle('italic');
}

function gerarResumoDiario_(manual) {
  sincronizar_(manual ? 'Resumo manual' : 'Resumo diário');
  var cfg = lerConfig_();
  var hoje = hojeStr_();
  var tol = Number(String(cfg.TOLERANCIA_DIVERGENCIA).replace(',', '.')) || 0.01;
  var linhas = lerTabela_(ABA.VERIFICACAO);
  var alertas = lerTabela_(ABA.ALERTAS);
  var conc = lerConciliacoes_();
  var mesAtual = ymLabel_(hoje.substr(0, 7));
  var diasRecentes = parseInt(cfg.DIAS_RECEBIDOS_RECENTES, 10) || 3;
  var corte = somarDias_(hoje, -diasRecentes);

  function lista(itens, fmt, max) {
    max = max || 15;
    if (!itens.length) return ['  • nenhum'];
    var r = itens.slice(0, max).map(function (x) { return '  • ' + fmt(x); });
    if (itens.length > max) r.push('  • … e mais ' + (itens.length - max));
    return r;
  }
  function doc(l) { return l[9] + (l[10] ? ' — ' + l[10] : '') + ' | ' + l[2] + ' | ' + l[12]; }

  var faltantes = linhas.filter(function (l) { return l[19] === 'Faltante'; });
  var recentes = linhas.filter(function (l) {
    if (!l[23]) return false;
    var m = String(l[23]).match(/(\d{2})\/(\d{2})\/(\d{4})/);
    return m && ymd_(+m[3], +m[2], +m[1]) >= corte && ['VERDE', 'AZUL', 'AMARELO'].indexOf(l[18]) >= 0;
  });
  var desat = linhas.filter(function (l) { return l[19] === 'Desatualizado'; });
  var concPend = linhas.filter(function (l) { return l[18] === 'AZUL'; });
  var diverg = conc.filter(function (c) { return c.diferenca !== null && Math.abs(c.diferenca) > tol; });
  var anteriores = linhas.filter(function (l) { return l[13] !== mesAtual && ['VERMELHO', 'AMARELO', 'AZUL'].indexOf(l[18]) >= 0; });
  var atencao = {};
  linhas.forEach(function (l) { if (l[18] === 'VERMELHO' || l[18] === 'AMARELO') atencao[l[2]] = (atencao[l[2]] || 0) + 1; });
  var logs = lerTabela_(ABA.LOG).slice(0, 30).filter(function (r) { return String(r[3]) !== 'OK' && String(r[3]) !== 'Ignorada'; }).slice(0, 5);
  var extrasAl = alertas.filter(function (a) { return /duplicado|pasta incorreta/i.test(a[7]); });

  var txt = [];
  txt.push('RESUMO DIÁRIO — ' + br_(hoje) + ' (competência vigente ' + mesAtual + ')');
  txt.push('');
  txt.push('DOCUMENTOS FALTANTES (' + faltantes.length + '):'); txt = txt.concat(lista(faltantes, function (l) { return doc(l) + ' — ' + l[17] + ' dia(s) de atraso — resp.: ' + (l[25] || '—'); }));
  txt.push(''); txt.push('RECEBIDOS RECENTEMENTE (últimos ' + diasRecentes + ' dias) (' + recentes.length + '):'); txt = txt.concat(lista(recentes, function (l) { return doc(l) + ' — ' + l[23]; }));
  txt.push(''); txt.push('DOCUMENTOS DESATUALIZADOS (' + desat.length + '):'); txt = txt.concat(lista(desat, function (l) { return doc(l) + ' — ' + l[20]; }));
  txt.push(''); txt.push('CONCILIAÇÕES PENDENTES (' + concPend.length + '):'); txt = txt.concat(lista(concPend, doc));
  txt.push(''); txt.push('DIVERGÊNCIAS IDENTIFICADAS (' + diverg.length + '):'); txt = txt.concat(lista(diverg, function (c) { return c.linhaOriginal[0] + ' | ' + ymLabel_(c.comp) + ' | diferença R$ ' + c.diferenca.toFixed(2).replace('.', ','); }));
  txt.push(''); txt.push('PENDÊNCIAS DE MESES ANTERIORES (' + anteriores.length + '):'); txt = txt.concat(lista(anteriores, function (l) { return doc(l) + ' — ' + l[19]; }));
  txt.push(''); txt.push('EMPRESAS QUE PRECISAM DE ATENÇÃO:'); txt = txt.concat(lista(Object.keys(atencao).sort(function (a, b) { return atencao[b] - atencao[a]; }), function (e) { return e + ' — ' + atencao[e] + ' pendência(s)'; }));
  txt.push(''); txt.push('OUTROS ALERTAS (duplicados / pasta incorreta) (' + extrasAl.length + '):'); txt = txt.concat(lista(extrasAl, function (a) { return a[7] + ': ' + String(a[8]).split('\n')[0]; }, 8));
  txt.push(''); txt.push('FALHAS DE SINCRONIZAÇÃO COM O GOOGLE DRIVE (' + logs.length + '):'); txt = txt.concat(lista(logs, function (r) { return r[0] + ' — ' + r[3] + ': ' + String(r[10]).split('\n')[0]; }, 5));
  var texto = txt.join('\n');

  var enviado = false, dest = String(cfg.EMAIL_DESTINATARIOS || '').trim();
  if (normalizar_(cfg.EMAIL_RESUMO_ATIVO) === 'sim' && dest) {
    try {
      MailApp.sendEmail({ to: dest, subject: 'Resumo diário — documentos e conciliações — ' + br_(hoje),
        body: texto + '\n\nPlanilha: ' + SpreadsheetApp.getActive().getUrl(),
        htmlBody: '<pre style="font-family:Arial,sans-serif;font-size:13px;white-space:pre-wrap">' + escapeHtml_(texto) + '</pre><p><a href="' + SpreadsheetApp.getActive().getUrl() + '">Abrir a planilha de controle</a></p>' });
      enviado = true;
    } catch (e) { texto += '\n\n(Falha ao enviar e-mail: ' + e.message + ')'; }
  }
  var sh = aba_(ABA.RESUMOS);
  inserirNoTopo_(sh, [agoraStr_(), texto, enviado ? 'SIM' : 'NÃO', enviado ? dest : '']);
  atualizarPainel_();
  return { texto: texto, enviado: enviado };
}

function escapeHtml_(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

/* ============================================================
 *  DADOS PARA O DASHBOARD (chamado pelo Dashboard.html)
 * ============================================================ */

function obterDadosDashboard() {
  var cfg = lerConfig_();
  var props = PropertiesService.getScriptProperties();
  var fmt = function (v) { return v instanceof Date ? Utilities.formatDate(v, TZ, 'dd/MM/yyyy HH:mm') : v; };
  var ver = lerTabela_(ABA.VERIFICACAO).map(function (r) { return r.map(fmt); });
  var alertas = lerTabela_(ABA.ALERTAS).map(function (r) { return r.map(fmt); });
  var cidadesPorEmpresa = {};
  lerTabela_(ABA.EMPRESAS).forEach(function (r) { cidadesPorEmpresa[normalizar_(r[0])] = String(r[2]); });
  var conc = lerConciliacoes_().map(function (c) {
    return { empresa: String(c.linhaOriginal[0]), cnpj: String(c.linhaOriginal[1]), id: c.id, comp: c.comp, diferenca: c.diferenca, status: c.statusOriginal, responsavel: c.responsavel };
  });
  var resumo = lerTabela_(ABA.RESUMOS)[0];
  return {
    hoje: hojeStr_(),
    ultimaSincronizacao: props.getProperty('ULTIMA_SINCRONIZACAO') || '—',
    ultimoResultado: props.getProperty('ULTIMO_RESULTADO') || '—',
    tolerancia: Number(String(cfg.TOLERANCIA_DIVERGENCIA).replace(',', '.')) || 0.01,
    cabVerificacao: CAB.VERIFICACAO,
    verificacao: ver,
    alertas: alertas,
    conciliacoes: conc,
    fontes: lerTabela_(ABA.FONTES).map(function (r) { return r.map(fmt); }),
    log: lerTabela_(ABA.LOG).slice(0, 15).map(function (r) { return r.map(fmt); }),
    resumo: resumo ? { data: fmt(resumo[0]), texto: resumo[1] } : null,
    planilhaUrl: SpreadsheetApp.getActive().getUrl()
  };
}

function sincronizarPeloDashboard() {
  var r = sincronizar_('Dashboard');
  return r.resultado + ' — ' + r.resumoTexto;
}

/* Exporta funções puras para testes locais em Node (ignorado pelo Apps Script). */
if (typeof module !== 'undefined') {
  module.exports = { extrairPeriodos_: extrairPeriodos_, periodoDePasta_: periodoDePasta_, gerarPeriodos_: gerarPeriodos_, ehDiaUtil_: ehDiaUtil_,
    pascoa_: pascoa_, semanaIso_: semanaIso_, extrairCnpjs_: extrairCnpjs_, extrairIdPasta_: extrairIdPasta_, competenciasDoArquivo_: competenciasDoArquivo_,
    avaliarPorPeriodo_: avaliarPorPeriodo_, avaliarArquivoUnico_: avaliarArquivoUnico_, aplicarManualEConciliacao_: aplicarManualEConciliacao_,
    analisarTexto_: analisarTexto_, numero_: numero_, proximoDiaUtil_: proximoDiaUtil_ };
}
