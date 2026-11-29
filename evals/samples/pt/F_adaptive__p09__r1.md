O motivo mais comum é o app usar `localhost` como host do banco. Dentro de um container, `localhost` aponta para o próprio container do app, não para o Postgres. Use o nome do serviço do compose como host (por exemplo `db`).

Confira nesta ordem:

1. Veja se o container do banco está de pé e sem erro.

```bash
docker compose ps
docker compose logs db
```

2. Veja quais variáveis o app recebe de fato.

```bash
docker compose exec app env | grep -i -E 'DATABASE|POSTGRES|DB_|PG'
```

O host deve ser o nome do serviço, a porta deve ser `5432` e usuário, senha e nome do banco devem bater com o `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` do serviço do banco.

3. Teste a resolução de nome e a porta a partir do container do app.

```bash
docker compose exec app getent hosts db
docker compose exec app nc -zv db 5432
```

Se o nome não resolve, os dois serviços estão em redes diferentes. Coloque ambos na mesma `networks` no compose.

4. Teste o login direto no banco.

```bash
docker compose exec db pg_isready -U meu_usuario
docker compose exec db psql -U meu_usuario -d meu_banco -c '\conninfo'
```

5. Verifique se o app tenta conectar antes de o Postgres ficar pronto. O Postgres leva alguns segundos para aceitar conexões. `depends_on` simples só espera o container iniciar, não o banco ficar pronto. Use um healthcheck:

```yaml
db:
  image: postgres:16
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
    interval: 3s
    timeout: 3s
    retries: 10

app:
  depends_on:
    db:
      condition: service_healthy
```

6. Verifique se o volume já existia. As variáveis `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` só valem na primeira inicialização do volume. Se você mudou a senha depois, o banco mantém a antiga. Para recriar do zero, rode `docker compose down -v`. Atenção: esse comando apaga todos os dados do volume.

7. Se o app roda fora do Docker, use `localhost` e a porta publicada em `ports` (por exemplo `5432:5432`). Se a porta 5432 do host já está ocupada por outro Postgres, mude para `5433:5432` e conecte na `5433`.

Se o problema continuar, cole aqui o erro literal do app e o trecho do `docker-compose.yml`.
