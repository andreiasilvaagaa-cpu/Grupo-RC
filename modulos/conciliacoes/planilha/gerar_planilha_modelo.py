from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.datavalidation import DataValidation
import sys
CN='CASA NOVA COMERCIO DE MOVEIS LTDA'; CNc='28.239.765/0001-06'
RC='R. C. COMÉRCIO DE MÓVEIS LTDA'; RCc='38.031.569/0001-97'
LJ='LOJAS MARINGÁ (CASA NOVA / R.C.)'
F=lambda i:'https://drive.google.com/drive/folders/'+i
CAD=['ID','Ativo (SIM/NÃO)','Empresa','CNPJ','Cidade','Loja','Banco','Conta bancária','Operadora de cartão','Tipo de documento','Descrição','Pasta no Drive (link ou ID)','Responsável','E-mail do responsável','Periodicidade (Diária/Semanal/Mensal)','Prazo (dias corridos após o fim do período)','Palavras-chave no nome do arquivo (separe com ;)','Modo (UM ARQUIVO POR PERÍODO / ARQUIVO ÚNICO ATUALIZADO)','Exige conciliação (SIM/NÃO)','Conferir cobertura diária do período (SIM/NÃO)','Exigível a partir de (MM/AAAA)','Observações']
P='UM ARQUIVO POR PERÍODO'; U='ARQUIVO ÚNICO ATUALIZADO'
def r(id,emp,cnpj,banco,conta,oper,tipo,desc,pasta,resp,per,prazo,kw,modo,conc,cob='NÃO',ini='09/2026',obs=''):
    return [id,'SIM',emp,cnpj,'Maringá','Maringá',banco,conta,oper,tipo,desc,F(pasta) if pasta else '',resp,'',per,prazo,kw,modo,conc,cob,ini,obs]
rows=[
 r('VEN-01',LJ,'','','','','Relatórios de vendas','Planilha mensal "MM-AAAA Vendas Maringá"','1OlLGAuTll2VklX3YxZl7d9l4BKX3JBnD','A definir','Mensal',5,'vendas maringa',P,'SIM'),
 r('VEN-02',LJ,'','','','','Relatórios de vendas','Fechamento de vendas — Jaqueline','1sVcRJVS4AYpLn0o4HORo5L6vdR4FPHiW','Jaqueline','Mensal',5,'fechamento vendas',P,'NÃO'),
 r('VEN-03',LJ,'','','','','Relatórios de vendas','Fechamento de vendas — Monalisa','1hOxPBUotTJridF1FtC8OP1m9-RfFvjfj','Monalisa','Mensal',5,'fechamento vendas',P,'NÃO'),
 r('CX-01',LJ,'','','','','Fechamento de caixa','"Caixa Lojas Maringá - MM/AAAA.pdf"','1T_s2kDjRaFvxSEOfg8Fmd6OF7oSpm1gp','A definir','Mensal',5,'caixa lojas',P,'SIM'),
 r('CHQ-01',LJ,'','','','','Controle de cheques','Planilha "Caixa Cheques e PROTOCOLO - MARINGÁ"','1ecME1drPRXENOVPcWzCIuizttMG3jeZQ','A definir','Mensal',5,'cheques',U,'NÃO'),
 r('REC-01',LJ,'','','','Cielo','Relatórios de recebimentos','Link de pagamento Cielo','1--yiOhIcB1DkNX6mlPJbIL8nO4MMdr9T','A definir','Mensal',5,'',P,'SIM'),
 r('PAG-01',LJ,'','','','','Comprovantes de pagamentos','Solicitações de pagamento (subpastas MM/AAAA)','1bWXJlwPK6u_u0dJVO5DkZCnYLShY2epP','A definir','Mensal',5,'solicitacao pagamento',P,'NÃO',obs='A planilha MODELO fica fora das subpastas mensais e é ignorada por não ter competência.'),
 r('PAG-02',LJ,'','','','','Comprovantes de pagamentos','Planilha "Despesas Fixas Maringá - Lucas" (contas a pagar)','112IC2e2mZfpyQ_rK4dllxpKyyNTSfGxp','Lucas','Mensal',5,'despesas fixas',U,'NÃO'),
 r('CC-01',LJ,'','','','','Faturas dos cartões corporativos','Fatura cartão final 3854','19DCMywcKBg5amf3-hO-qgdeSN4YASuS3','A definir','Mensal',10,'fatura',P,'SIM'),
 r('CC-02',LJ,'','','','','Comprovantes de despesas dos cartões','Respostas do formulário "Despesas de Cartão Final 3854"','18NiASIf9ieCHFxhHFbc5bRSNjg7k4FX6','A definir','Mensal',5,'respostas',U,'NÃO'),
 r('MAQ-01',CN,CNc,'','','Cielo','Extratos das máquinas de cartão','Extrato máquina Cielo — Casa Nova','1aLI-k3JaDv-815MPF8rGEienvPtYi0pj','A definir','Mensal',5,'',P,'SIM'),
 r('MAQ-02',RC,RCc,'','','Cielo','Extratos das máquinas de cartão','Extrato máquina Cielo — R.C.','1e5lde5B72Jnvhbx-JQFj-x4UMO2MVgpk','A definir','Mensal',5,'',P,'SIM'),
 r('MAQ-03',CN,CNc,'Itaú','','Rede','Extratos das máquinas de cartão','Extrato máquina Rede/Itaú — Casa Nova','1i0HUTqAQtSqVWXywCGSuv-K6id9Ur7R5','A definir','Mensal',5,'',P,'SIM'),
 r('MAQ-04',RC,RCc,'Itaú','','Rede','Extratos das máquinas de cartão','Extrato máquina Rede/Itaú — R.C.','1rnpZRKcSn2DaWqL8BRENNacewuYH9PZZ','A definir','Mensal',5,'',P,'SIM'),
 r('TAX-01',LJ,'','','','Cielo / Rede','Relatórios de taxas das operadoras de cartão','Planilha "TAXA MÁQUINA REDE & CIELO"','1CQ0AZW9nCR_SEGkE0dyf53xXSEa7-vQZ','A definir','Mensal',5,'taxa maquina',U,'NÃO'),
]
for emp,cnpj,suf in [(CN,CNc,'CN'),(RC,RCc,'RC')]:
    rows+=[
     r('EXT-'+suf,emp,cnpj,'A definir','A definir','','Extratos bancários','Extrato bancário mensal','', 'A definir','Mensal',5,'extrato',P,'SIM','SIM',ini='12/2026',obs='Pasta ainda não existe no Drive. Uma linha por conta bancária.'),
     r('TAR-'+suf,emp,cnpj,'A definir','A definir','','Relatórios de tarifas bancárias','Tarifas bancárias do mês','', 'A definir','Mensal',5,'tarifa',P,'NÃO',ini='12/2026',obs='Pasta ainda não existe no Drive.'),
    ]
rows+=[
 r('PIX-01',LJ,'','A definir','','','Comprovantes de PIX','Comprovantes de PIX recebidos/enviados','','A definir','Mensal',5,'pix',P,'NÃO',ini='12/2026',obs='Pasta ainda não existe no Drive.'),
 r('BOL-01',LJ,'','A definir','','','Relatórios de boletos recebidos','Boletos liquidados no mês','','A definir','Mensal',5,'boleto',P,'SIM',ini='12/2026',obs='Pasta ainda não existe no Drive.'),
 r('BOL-02',LJ,'','A definir','','','Relatórios de boletos em aberto','Posição de boletos em aberto','','A definir','Mensal',5,'aberto',P,'NÃO',ini='12/2026',obs='Pasta ainda não existe no Drive.'),
 r('CON-01',LJ,'','','','','Planilhas de conciliação bancária e financeira','Planilha de conciliação do mês','','A definir','Mensal',10,'conciliacao',P,'NÃO',ini='12/2026',obs='Pasta ainda não existe no Drive.'),
]
HDR=Font(bold=True,color='FFFFFF'); FILL=PatternFill('solid',fgColor='1F3A5F')
wb=Workbook()
def aba(nome,cab,linhas=(),larg=None,texto_cols=()):
    ws=wb.create_sheet(nome)
    ws.append(cab)
    for c in ws[1]: c.font=HDR; c.fill=FILL; c.alignment=Alignment(wrap_text=True,vertical='center')
    for l in linhas: ws.append(l)
    ws.freeze_panes='A2'
    for i,_ in enumerate(cab):
        ws.column_dimensions[ws.cell(1,i+1).column_letter].width=(larg[i] if larg else 18)
    for col in texto_cols:
        for row in range(1,1001): ws.cell(row,col).number_format='@'
    return ws
painel=wb.active; painel.title='Painel'
painel['A1']='Controle de Conciliações e Documentos Pendentes'; painel['A1'].font=Font(bold=True,size=16)
painel['A3']='Para ativar: Extensões > Apps Script, cole os arquivos Codigo.gs, Dashboard.html e appsscript.json e execute a função "instalar". Instruções completas no LEIA-ME.'
ws=aba('Cadastro',CAD,rows,[9,8,30,20,10,10,12,14,14,30,40,45,14,22,14,12,24,26,12,14,12,40],texto_cols=(4,21))
v=DataValidation(type='list',formula1='"SIM,NÃO"',allow_blank=True); ws.add_data_validation(v); v.add('B2:B500'); v.add('S2:S500'); v.add('T2:T500')
v2=DataValidation(type='list',formula1='"Diária,Semanal,Mensal"'); ws.add_data_validation(v2); v2.add('O2:O500')
v3=DataValidation(type='list',formula1='"UM ARQUIVO POR PERÍODO,ARQUIVO ÚNICO ATUALIZADO"'); ws.add_data_validation(v3); v3.add('R2:R500')
aba('Empresas',['Empresa','CNPJ','Cidade','Lojas','Observações'],[[CN,CNc,'Maringá','Maringá',''],[RC,RCc,'Maringá','Maringá','']],[40,22,12,14,40],texto_cols=(2,))
wc=aba('Conciliações',['Empresa','CNPJ','ID do cadastro (vazio = conciliação geral da empresa)','Competência (MM/AAAA)','Total dos documentos (extrato/relatório)','Total dos lançamentos financeiros','Diferença','Status (Realizada/Em andamento/Pendente)','Responsável','Data da conclusão','Observações'],[],[34,20,22,14,18,18,14,18,16,14,30],texto_cols=(2,4))
for i in range(2,501): wc.cell(i,7).value=f'=IF(OR(E{i}="",F{i}=""),"",E{i}-F{i})'
v4=DataValidation(type='list',formula1='"Realizada,Em andamento,Pendente"'); wc.add_data_validation(v4); v4.add('H2:H500')
wf=aba('Conferência manual',['ID do cadastro','Período (ex.: 11/2026, 05/11/2026, 2026-S45)','Decisão (CONFERIDO/DISPENSADO)','Conferido por','Data','Observações'],[],[14,22,18,16,12,40],texto_cols=(2,))
v5=DataValidation(type='list',formula1='"CONFERIDO,DISPENSADO"'); wf.add_data_validation(v5); v5.add('C2:C500')
cfg=[['EMAIL_RESUMO_ATIVO','NÃO','SIM para enviar o resumo diário por e-mail.'],['EMAIL_DESTINATARIOS','','E-mails separados por vírgula.'],
 ['HORA_RESUMO',8,'Hora do resumo diário (dias úteis, horário de Brasília). Após alterar, use o menu > Instalar/atualizar automações.'],
 ['INTERVALO_SINCRONIZACAO_HORAS',2,'Intervalo da verificação automática (1, 2, 4, 6, 8 ou 12 horas).'],
 ['INICIO_PADRAO','09/2026','Competência inicial quando o cadastro não informa "Exigível a partir de".'],
 ['DIAS_AVISO_VENCIMENTO',3,'Quantos dias antes do prazo o documento fica amarelo (próximo do vencimento).'],
 ['DIAS_RECEBIDOS_RECENTES',3,'Janela (dias) para "documentos recebidos recentemente" no resumo.'],
 ['TOLERANCIA_DIVERGENCIA',0.01,'Diferença (R$) aceita entre documentos e lançamentos.'],
 ['MAX_LEITURAS_CONTEUDO_POR_EXECUCAO',25,'Limite de arquivos novos lidos (OCR/conversão) por execução.'],
 ['CONSIDERAR_CARNAVAL_CORPUS_CHRISTI','SIM','Tratar Carnaval e Corpus Christi como dias não úteis.']]
wcf=aba('Configurações',['Chave','Valor','Descrição'],cfg,[36,30,90])
wcf['B6'].number_format='@'
aba('Feriados',['Data (DD/MM/AAAA ou DD/MM para todo ano)','Descrição'],[['10/05','Aniversário de Maringá (confirmar se a loja fecha)']],[24,50],texto_cols=(1,))
out=sys.argv[1]; wb.save(out); print('ok',len(rows))
