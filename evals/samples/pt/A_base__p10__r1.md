# Plano: MySQL → Postgres (50GB, sem downtime)

**Recomendação:** carga inicial + CDC (replicação contínua via binlog) + cutover curto controlado. 50GB é pequeno o bastante para isso ser tranquilo.

## 1. Preparação (dias antes)
- **Schema:** converta manualmente ou com `pgloader`/`mysql2pgsql` e revise à mão. Pontos de atrito comuns:
  - `AUTO_INCREMENT` → `IDENTITY`/sequences
  - `TINYINT(1)` → `boolean`
  - `DATETIME`/`TIMESTAMP` e timezones
  - `ENUM`, `UNSIGNED`, `utf8mb4` e collations (case-insensitive no MySQL vs case-sensitive no Postgres)
  - `0000-00-00` em datas e strings com bytes inválidos
- **Queries:** ache SQL específico de MySQL na aplicação (`ON DUPLICATE KEY`, `LIMIT x,y`, backticks, `GROUP BY` permissivo, `IFNULL`, etc.). Se usar ORM, o trabalho é menor.
- **Pré-requisitos no MySQL:** `binlog_format=ROW`, `binlog_row_image=FULL`, GTID ligado e retenção de binlog suficiente (pelo menos alguns dias).
- **Todas as tabelas precisam de PK**, senão o CDC não consegue aplicar updates/deletes.

## 2. Carga inicial + CDC
Escolha uma ferramenta:
- **Debezium + Kafka Connect** (sink JDBC para Postgres): mais controle e mais peças para operar.
- **AWS DMS** (se estiver na AWS): mais simples, com full load + CDC prontos.
- **pgloader** só para a carga inicial, e depois CDC com outra ferramenta. Cuidado para não perder mudanças entre o snapshot e o início do CDC. Por isso o ideal é uma ferramenta que faça os dois de forma consistente.

Fluxo: snapshot consistente → carga no Postgres → CDC aplica tudo o que mudou desde o snapshot → lag cai para segundos.

## 3. Validação (a fase mais importante)
- Contagem de linhas por tabela e checksums por faixa de PK (ex.: hash de chunks).
- Ferramentas: `pg_comparator`, scripts próprios, ou amostragem estatística em tabelas grandes.
- Rode a suíte de testes e o tráfego de leitura (shadow reads) contra o Postgres e compare resultados.
- Reconstrua índices, rode `ANALYZE` e ajuste sequences (`setval`) para o valor máximo das PKs antes do cutover.

## 4. Cutover (janela de segundos a poucos minutos)
Há duas opções:

**A. Cutover direto (mais simples):**
1. Deploy da aplicação já com suporte a Postgres, atrás de feature flag.
2. Coloque o MySQL em read-only (`SET GLOBAL read_only=1`) ou pause escritas por poucos segundos.
3. Espere o lag do CDC chegar a zero e valide contagens.
4. Ajuste as sequences e vire a flag/connection string para o Postgres.
5. Libere escritas.

Isso é "quase zero" downtime: as escritas ficam bloqueadas por alguns segundos, mas leituras continuam.

**B. Dual-write + reconciliação (zero real, mais complexo):** a aplicação grava nos dois bancos, com leitura migrando gradualmente. Só vale a pena se nem segundos de escrita pausada são aceitáveis, porque exige tratar divergências e idempotência.

## 5. Rollback
- Antes do cutover, configure **replicação reversa** (Postgres → MySQL) via CDC, para poder voltar sem perder escritas feitas no Postgres.
- Mantenha o MySQL intacto por 1–2 semanas.

## 6. Pós-migração
- Monitore planos de query lentos (`pg_stat_statements`), bloat e autovacuum.
- Ajuste `shared_buffers`, `work_mem`, pooling (PgBouncer) — conexões no Postgres custam mais que no MySQL.
- Desligue a replicação e desative o MySQL só depois do período de segurança.

## Estimativa
- Conversão de schema e código: **1–3 semanas**, dependendo da aplicação
- Carga inicial de 50GB: **poucas horas**
- CDC rodando e validação: **1–2 semanas** em paralelo
- Cutover: **minutos**

Se me disser onde roda (AWS/GCP/on-prem), qual ORM usa e se há tabelas sem PK, ajusto o plano para a ferramenta e os riscos específicos. Também posso gerar os scripts de validação ou a config do Debezium/DMS.
