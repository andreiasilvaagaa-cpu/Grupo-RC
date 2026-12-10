# Módulo — Controle de Conciliações e Documentos Pendentes

Painel integrado ao Google Drive que acompanha os documentos financeiros obrigatórios das lojas de Maringá, identifica o que falta, o que está desatualizado ou errado e controla as conciliações.

Funciona dentro de uma **Planilha Google + Apps Script** (o serviço de automação do Google). Não precisa de servidor, chave de API nem custo: o próprio Google executa a verificação periódica e o resumo das 08h.

## Arquivos

| Arquivo | O que é |
|---|---|
| `apps-script/Codigo.gs` | Motor: leitura do Drive, verificação, alertas, histórico, log, resumo diário, e-mail |
| `apps-script/Dashboard.html` | Dashboard com indicadores, filtros e central de alertas |
| `apps-script/appsscript.json` | Manifesto: fuso de Brasília e permissões (somente leitura no Drive) |
| `planilha/gerar_planilha_modelo.py` | Gera a planilha modelo com o cadastro inicial |
| `testes/testes.cjs` | Testes das regras (datas, competência, feriados, status). Rode com `node testes/testes.cjs` |

## Ativação (uma vez, cerca de 5 minutos)

1. Abra a planilha **Controle de Conciliações e Documentos Pendentes — Maringá** no seu Google Drive.
2. Menu **Extensões > Apps Script**.
3. No editor: apague o conteúdo de `Código.gs` e cole o conteúdo de `apps-script/Codigo.gs`.
4. Clique em **+ > HTML**, nomeie como `Dashboard` (exatamente assim) e cole o conteúdo de `apps-script/Dashboard.html`.
5. Em **Configurações do projeto** (engrenagem), marque **"Mostrar arquivo de manifesto appsscript.json"**. Volte ao editor, abra `appsscript.json` e substitua pelo conteúdo de `apps-script/appsscript.json`.
6. Salve, selecione a função **`instalar`** e clique em **Executar**. O Google vai pedir autorização: escolha sua conta, clique em *Avançado > Acessar (não seguro)* (aviso padrão para scripts pessoais) e **Permitir**.
7. Volte à planilha e recarregue a página. Vai aparecer o menu **📊 Conciliações > Abrir dashboard**.

O `instalar` cria as abas que faltam, agenda a verificação a cada 2 horas e o resumo diário às 08h (dias úteis) e roda a primeira sincronização.

**Opcional, dashboard em página própria:** no Apps Script, *Implantar > Nova implantação > App da Web* (executar como: eu; acesso: só eu). O link abre o mesmo dashboard fora da planilha.

## Requisitos e permissões

| Permissão pedida | Para quê |
|---|---|
| Ver arquivos do Google Drive (`drive.readonly`) | Listar pastas e ler os documentos originais. **Não permite alterar nem excluir.** |
| Arquivos criados por este app (`drive.file`) | Criar cópias temporárias para ler o texto de PDFs, imagens e Excel (OCR). Ficam na pasta `_CONCILIACAO_TEMP (pode apagar)` e são apagadas logo após a leitura. O app só consegue apagar o que ele mesmo criou. |
| Planilha atual (`spreadsheets.currentonly`) | Gravar resultados apenas nesta planilha de controle. |
| Serviço externo (`script.external_request`) | Chamar as APIs do Drive e do Sheets. |
| Gatilhos (`script.scriptapp`) | Agendar a verificação e o resumo diário. |
| Enviar e-mail (`script.send_mail`) | Enviar o resumo diário, se ativado. |

Limites do Google em contas gratuitas: 90 min de automação por dia e 100 e-mails por dia. O módulo usa bem menos que isso. O resumo das 08h roda entre 08h00 e 08h15, porque o Google agenda os gatilhos em janelas de 15 minutos.

## Como usar

* **Cadastro**: uma linha por documento obrigatório. Informe empresa, CNPJ, loja, banco, conta, operadora, tipo, pasta do Drive, responsável, periodicidade, prazo (dias corridos após o fim do período), palavras-chave do nome do arquivo e se exige conciliação. Para acrescentar um documento novo, basta incluir uma linha.
  * *UM ARQUIVO POR PERÍODO*: espera um arquivo por mês, semana ou dia (ex.: extrato de novembro).
  * *ARQUIVO ÚNICO ATUALIZADO*: uma planilha contínua que precisa estar atualizada (ex.: controle de cheques).
* **Conciliações**: registre cada conciliação feita (competência, totais, status). Diferenças acima da tolerância viram alerta de divergência.
* **Conferência manual**: use para marcar como CONFERIDO um documento que o sistema não conseguiu ler (ex.: foto sem texto) ou DISPENSADO quando não se aplica.
* **Configurações**: e-mail do resumo, horário, intervalo, tolerância e outros ajustes.
* **Feriados**: inclua os feriados municipais. Os nacionais, Carnaval, Sexta-feira Santa e Corpus Christi já são calculados.

## Regras de verificação

1. A competência de cada arquivo vem do nome (`11/2026`, `11-2026`, `01/11/2026`, `novembro 2026`), da subpasta (`11/2026`) ou, em último caso, do conteúdo.
2. **Estar na pasta não basta**: o texto do documento é lido (OCR em PDFs e imagens; planilhas são lidas célula a célula) e as datas encontradas precisam pertencer ao período. Se não pertencem, o status é *Competência incorreta*. Se não for possível ler, fica *Recebido, competência não confirmada* até alguém conferir.
3. **Falha de acesso ≠ documento faltante**: se a pasta ou o arquivo não puder ser lido, o alerta diz *Falha de acesso* ou *Falha de leitura*, nunca *Faltante*.
4. Também detecta: arquivos que não abrem (vazios, corrompidos ou com senha), duplicados (mesmo conteúdo), arquivo na subpasta de outro mês ou com CNPJ de outra empresa, planilhas contínuas desatualizadas ou sem lançamentos do mês, e extratos com dias sem movimento (quando a cobertura diária está ligada).
5. Cores: **Vermelho**, faltante com prazo vencido. **Amarelo**, incompleto, desatualizado, divergente, ilegível ou perto do prazo. **Azul**, recebido e aguardando conciliação. **Verde**, completo e conferido (e conciliado, quando exigido). **Cinza**, ainda não exigível ou dispensado.
6. Os alertas continuam ativos até a pendência ser regularizada. A aba *Histórico de alertas* guarda quando cada um abriu e quando foi resolvido.

## Segurança

* Os documentos originais **nunca** são alterados, movidos, renomeados ou excluídos. Para duplicados e pastas incorretas, o painel só avisa; a correção é manual.
* Toda execução fica registrada na aba *Log de sincronização* (início, fim, resultado, falhas).
