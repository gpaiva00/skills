Checklist, na ordem em que costuma dar resultado:

**1. O Postgres está de fato pronto?**
```bash
docker compose ps
docker compose logs db    # troque "db" pelo nome do seu serviço
```
Procure por `database system is ready to accept connections`. Se ele reiniciar em loop, o erro costuma estar nos logs (senha ausente, volume com dados de outra versão etc.).

**2. Host errado na connection string**
Esse é o erro mais comum. Dentro do container do app, `localhost` aponta para o próprio container, não para o Postgres.
- Use o **nome do serviço** do compose: `postgresql://user:pass@db:5432/mydb`
- `localhost` só vale se o app rodar **fora** do Docker, e aí a porta precisa estar publicada (`ports: "5432:5432"`).

**3. Porta**
- Entre containers, use a porta interna (`5432`), não a mapeada no host.
- Se você mapeou `5433:5432`, o app no host usa `5433` e o app em container usa `5432`.

**4. Ordem de inicialização**
`depends_on` só espera o container subir, não o Postgres ficar pronto. Use healthcheck:
```yaml
db:
  image: postgres:16
  healthcheck:
    test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
    interval: 5s
    retries: 10
app:
  depends_on:
    db:
      condition: service_healthy
```

**5. Credenciais e volume antigo**
`POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` só são aplicados na **primeira** inicialização do volume. Se você mudou depois, o banco continua com os valores antigos:
```bash
docker compose down -v   # apaga o volume, perde os dados!
docker compose up
```

**6. Rede**
App e banco precisam estar na mesma network. Sem `networks:` explícito, o compose já cria uma padrão, mas confira se você não definiu redes diferentes para cada um.

**7. Teste de dentro do container do app**
```bash
docker compose exec app sh
# dentro:
nc -zv db 5432        # ou: pg_isready -h db -p 5432
env | grep -i -E "database|postgres|DB_"
```
Isso mostra se o problema é DNS/rede ou a configuração do app (variável de ambiente não carregada, `.env` não lido etc.).

**8. A mensagem de erro exata**
- `connection refused` → host/porta errados ou banco ainda não pronto
- `could not translate host name` → nome do serviço errado ou redes diferentes
- `password authentication failed` → volume antigo ou credenciais diferentes
- `database "x" does not exist` → `POSTGRES_DB` não bate com o que o app usa

Se me mandar o `docker-compose.yml` (ou colar aqui) e a mensagem de erro do app, aponto o problema exato.
