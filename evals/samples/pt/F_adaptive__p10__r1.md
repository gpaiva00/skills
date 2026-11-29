Use replicação contínua (CDC, change data capture) do MySQL para o Postgres e troque a aplicação quando o atraso chegar a zero. A carga inicial de 50GB leva algumas horas. O corte final pausa as escritas por poucos segundos.

1. Prepare o MySQL para ler o binlog. O binlog é o log de alterações que o CDC consome. Mantenha retenção de pelo menos 3 dias, para ele não expirar durante a carga.

```
log_bin = ON
binlog_format = ROW
binlog_row_image = FULL
gtid_mode = ON
enforce_gtid_consistency = ON
binlog_expire_logs_seconds = 259200
```

2. Converta o schema. Use `pgloader` só para gerar a estrutura, ou escreva o DDL à mão. Confira estes pontos:
   - `tinyint(1)` vira `boolean`.
   - `unsigned int` vira `bigint`.
   - Datas `0000-00-00` não existem no Postgres.
   - `auto_increment` vira `identity`.
   - Comparação de texto no MySQL ignora maiúsculas e minúsculas por padrão. No Postgres não ignora.

3. Faça a carga inicial junto com o CDC. O `pgloader` sozinho não resolve, porque ele não replica mudanças depois do snapshot. Use uma destas opções:
   - Debezium com Kafka Connect e um sink JDBC para o Postgres.
   - AWS DMS em modo "full load + CDC", se você estiver na AWS.

   Toda tabela precisa de primary key. Crie os índices secundários depois da carga inicial, para ela terminar mais rápido.

4. Valide os dados enquanto o CDC roda. Compare a contagem de linhas e o checksum por faixa de PK. Confira também uma amostra de registros recentes.

5. Adapte a aplicação e teste em staging contra o Postgres. Os pontos que mais quebram são:
   - Backticks nas queries.
   - `ON DUPLICATE KEY UPDATE`, que vira `ON CONFLICT`.
   - `IFNULL`, que vira `COALESCE`.
   - `GROUP BY` mais estrito.

6. Faça o corte em ordem:
   - Mude as leituras para o Postgres com uma feature flag e compare os resultados.
   - Pause as escritas por alguns segundos.
   - Espere o atraso do CDC chegar a zero.
   - Acerte as sequences.
   - Aponte as escritas para o Postgres.

```
SELECT setval(pg_get_serial_sequence('tabela','id'), (SELECT MAX(id) FROM tabela));
```

7. Prepare o rollback antes do corte. Configure a replicação reversa, do Postgres para o MySQL, para poder voltar sem perder escritas. Mantenha o MySQL por 1 a 2 semanas em modo read-only. Rode `ANALYZE` no Postgres depois do corte.

Riscos principais:
- O binlog expira durante a carga e você precisa refazer o snapshot.
- Tabelas sem PK replicam mal.
- Mudanças de schema durante a migração quebram o CDC. Congele os DDLs até o fim.
- Se a aplicação não aceita nem alguns segundos sem escrita, você precisa de dual-write (gravar nos dois bancos). Isso é mais complexo e exige cuidado com consistência.
