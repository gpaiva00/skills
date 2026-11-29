The most common cause is that the app uses `localhost` as the database host. Inside a container, `localhost` means the app container itself. The app must use the Compose service name instead, such as `db`.

Check these items in order:

1. Read the Postgres logs to confirm it started and did not crash.
2. Check the host in the connection string. Use the service name, not `localhost` or `127.0.0.1`.
3. Check the port. Containers on the same network must use the container port (5432), not the published host port (for example 5433).
4. Check startup order. `depends_on` alone does not wait for Postgres to accept connections. Add a healthcheck and use `condition: service_healthy`.
5. Check the credentials. The variables `POSTGRES_USER`, `POSTGRES_PASSWORD`, and `POSTGRES_DB` only apply when the data volume is empty. If you changed them later, the old values stay in the volume.
6. Check that both services share the same network. This is automatic unless you defined custom networks.
7. Check that the app receives the right environment variable, such as `DATABASE_URL`.

Useful commands:

```
docker compose ps
docker compose logs db
docker compose exec app env | grep -i -E "db|postgres|database"
docker compose exec db pg_isready -U <user> -d <dbname>
docker compose exec app getent hosts db
```

A healthcheck example:

```yaml
services:
  db:
    image: postgres:16
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $${POSTGRES_USER} -d $${POSTGRES_DB}"]
      interval: 5s
      timeout: 3s
      retries: 10
  app:
    depends_on:
      db:
        condition: service_healthy
```

If the credentials are wrong because of an old volume, you can reset it with `docker compose down -v`. This command deletes all data in the Postgres volume, so back up first if the data matters.

If the problem remains, share the exact error message from the app and your `docker-compose.yml`, with passwords removed.
