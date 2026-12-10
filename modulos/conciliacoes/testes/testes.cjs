const fs=require('fs'), vm=require('vm');
const src=fs.readFileSync(__dirname+'/../apps-script/Codigo.gs','utf8');
const ctx={module:{exports:{}}, console,
  Utilities:{formatDate:(d,tz,f)=>{const x=new Date(d.getTime()-3*3600e3);const p=n=>String(n).padStart(2,'0');
    if(f==='yyyy-MM-dd')return `${x.getUTCFullYear()}-${p(x.getUTCMonth()+1)}-${p(x.getUTCDate())}`;
    if(f==='dd/MM/yyyy HH:mm')return `${p(x.getUTCDate())}/${p(x.getUTCMonth()+1)}/${x.getUTCFullYear()} ${p(x.getUTCHours())}:${p(x.getUTCMinutes())}`;
    return 'X';}}};
vm.createContext(ctx); vm.runInContext(src,ctx);
const M=ctx.module.exports; const assert=require('assert'); const eq=(a,b,m)=>assert.equal(JSON.stringify(a),JSON.stringify(b),m);
const fer={extras:{},anuais:{},moveis:true};
// parsing
let r=M.extrairPeriodos_('FECHAMENTO VENDAS - JAQUELINE 11/2026.pdf'); eq(r.meses,['2026-11']); assert.equal(r.datas.length,0);
r=M.extrairPeriodos_('01/09/2026  Fatura Cartão  Maringá final  3854.pdf'); eq(r.datas,['2026-09-01']); assert.equal(r.meses.length,0);
r=M.extrairPeriodos_('11-2026  Vendas Maringá'); eq(r.meses,['2026-11']);
r=M.extrairPeriodos_('BOLETO PEDIDO  07  12-2026  I FALCON'); eq(r.meses,['2026-12']);
r=M.extrairPeriodos_('02 MAQ. REDE ITAU I CASA NOVA CNPJ: 28.239.765/0001-06'); assert.equal(r.meses.length+r.datas.length,0, JSON.stringify(r));
r=M.extrairPeriodos_('15/09 - RECEBIMENTO VENDA TANIA.pdf'); eq(r.diasSemAno,[{d:15,m:9}]);
r=M.extrairPeriodos_('Extrato novembro de 2026'); eq(r.meses,['2026-11']);
r=M.extrairPeriodos_('relatorio 2026-10-05 e 2026-11'); eq(r.datas,['2026-10-05']); eq(r.meses,['2026-11']);
assert.equal(M.periodoDePasta_('12/2026 Vendas | JAQUELINE'),'2026-12');
assert.equal(M.periodoDePasta_('21/07/2026 Em diante'),null);
assert.equal(M.periodoDePasta_('Saída'),null);
eq(M.extrairCnpjs_('CNPJ 28.239.765/0001-06 e 38031569000197'),['28239765000106','38031569000197']);
assert.equal(M.extrairIdPasta_('https://drive.google.com/drive/folders/1V5Hdzx48p19OW6gzP1bkQQej-4skfgTy?usp=x'),'1V5Hdzx48p19OW6gzP1bkQQej-4skfgTy');
// holidays
assert.equal(M.pascoa_(2026),'2026-04-05');
assert.equal(M.ehDiaUtil_('2026-12-25',fer),false);
assert.equal(M.ehDiaUtil_('2026-12-12',fer),false); // sábado
assert.equal(M.ehDiaUtil_('2026-12-10',fer),true);
assert.equal(M.ehDiaUtil_('2026-11-20',fer),false);
assert.equal(M.ehDiaUtil_('2026-02-16',fer),false); // carnaval
assert.equal(M.semanaIso_('2026-12-10'),'2026-S50');
assert.equal(M.semanaIso_('2027-01-01'),'2026-S53');
// periods
let item={periodicidade:'Mensal',prazo:5,inicio:'09/2026'};
let ps=M.gerarPeriodos_(item,'09/2026','2026-12-10',fer);
eq(ps.map(p=>p.label),['09/2026','10/2026','11/2026','12/2026']);
assert.equal(ps[1].limite,'2026-11-05'); assert.equal(ps[0].limite,'2026-10-05');
ps=M.gerarPeriodos_({periodicidade:'Diária',prazo:1,inicio:'12/2026'},'','2026-12-10',fer); assert.equal(ps.length,8); assert.equal(ps[3].limite,'2026-12-07');
ps=M.gerarPeriodos_({periodicidade:'Semanal',prazo:2,inicio:'12/2026'},'','2026-12-10',fer); assert.equal(ps[0].ini,'2026-11-30');
// evaluation
const P=M.gerarPeriodos_(item,'09/2026','2026-12-10',fer);
const mk=(name,extra)=>Object.assign({id:name,name,mimeType:'application/pdf',modifiedTime:'2026-11-04T12:00:00Z',caminho:['10/2026'],pastaPeriodo:null},extra||{});
const it={id:'X',periodicidade:'Mensal',prazo:5,exigeConciliacao:true,palavrasLista:[]};
let files=[mk('Caixa Lojas Maringá - 10/2026.pdf',{conteudo:{status:'OK',meses:{'2026-10':30},datas:[]}}),
           mk('Caixa Lojas Maringá - 09/2026.pdf',{conteudo:{status:'OK',meses:{'2026-08':3},datas:[]}})];
let av=M.avaliarPorPeriodo_(it,P[1],files,'2026-12-10',3); assert.ok(av.recebido&&av.conferido, JSON.stringify(av));
M.aplicarManualEConciliacao_(av,it,P[1],null,[],0.01); assert.equal(av.cor,'AZUL');
let av2=M.avaliarPorPeriodo_(it,P[1],files,'2026-12-10',3);
M.aplicarManualEConciliacao_(av2,it,P[1],null,[{comp:'2026-10',id:'X',status:'realizada',diferenca:0}],0.01); assert.equal(av2.cor,'VERDE');
let av3=M.avaliarPorPeriodo_(it,P[1],files,'2026-12-10',3);
M.aplicarManualEConciliacao_(av3,it,P[1],null,[{comp:'2026-10',id:'X',status:'realizada',diferenca:12.5}],0.01); assert.equal(av3.situacao,'Divergência financeira');
av=M.avaliarPorPeriodo_(it,P[0],files,'2026-12-10',3); assert.equal(av.situacao,'Competência incorreta');
av=M.avaliarPorPeriodo_(it,P[2],files,'2026-12-10',3); assert.equal(av.cor,'VERMELHO'); assert.equal(av.atraso,3);
av=M.avaliarPorPeriodo_(it,P[3],files,'2026-12-10',3); assert.equal(av.cor,'CINZA');
// folder-based period + image without text
files=[mk('foto.jpg',{mimeType:'image/jpeg',pastaPeriodo:'2026-11',conteudo:{status:'OK',meses:{},datas:[]}})];
av=M.avaliarPorPeriodo_(it,P[2],files,'2026-12-10',3); assert.equal(av.situacao,'Recebido — competência não confirmada');
M.aplicarManualEConciliacao_(av,it,P[2],{decisao:'conferido',por:'Andréia'},[],0.01); assert.equal(av.cor,'AZUL');
files=[mk('x.pdf',{pastaPeriodo:'2026-11',conteudo:{status:'ILEGIVEL',erro:'corrompido',meses:{},datas:[]}})];
av=M.avaliarPorPeriodo_(it,P[2],files,'2026-12-10',3); assert.equal(av.situacao,'Arquivo não pode ser aberto');
// unique file
const iu={id:'U',periodicidade:'Mensal',prazo:5,arquivoUnico:true,exigeConciliacao:false};
files=[mk('Caixa Cheques.xlsx',{modifiedTime:'2026-09-15T12:00:00Z',conteudo:{status:'OK',meses:{'2026-09':10,'2026-08':4},datas:[]}})];
av=M.avaliarArquivoUnico_(iu,P[1],files,'2026-12-10',3); assert.equal(av.situacao,'Desatualizado');
av=M.avaliarArquivoUnico_(iu,P[0],files,'2026-12-10',3); assert.ok(av.recebido&&av.conferido,JSON.stringify(av));
files=[mk('Despesas.gsheet',{modifiedTime:'2026-12-02T12:00:00Z',conteudo:{status:'OK',meses:{'2026-11':10},datas:[]}})];
av=M.avaliarArquivoUnico_(iu,P[1],files,'2026-12-10',3); assert.equal(av.situacao,'Incompleto');
av=M.avaliarArquivoUnico_(iu,P[2],files,'2026-12-10',3); assert.ok(av.conferido);
assert.equal(M.numero_('R$ 1.234,56'),1234.56);
console.log('OK - todos os testes passaram');
