Here are the usual causes, roughly in order of how often they're the culprit:

**1. Wrong host in the connection string**
- Inside a container, `localhost` or `127.0.0.1` points to the app container itself, not Postgres. Use the compose service name, e.g. `postgres://user:pass@db:5432/mydb` if the service is called `db`.
- Use `localhost:<published port>` only when the app runs on the host, outside Docker.

**2. Postgres isn't ready when the app starts**
- `depends_on` alone only waits for the container to start, not for Postgres to accept connections. Add a healthcheck:
  ```yaml
  db:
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
- Or make the app retry on startup.

**3. Credentials or database name mismatch**
- `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` are only applied on the first initialization of the data directory. If a volume already exists from an earlier run, changing them has no effect. Fix it with `docker compose down -v` (this deletes the data) or by changing the user/password inside Postgres.

**4. Port confusion**
- Container-to-container traffic uses the internal port (`5432`), not the published host port. With `"5433:5432"`, the host uses 5433 but other containers still use 5432.
- If the host already has a Postgres on 5432, the published port can conflict.

**5. Network**
- Both services must share a network. By default they do, but a custom `networks:` block on only one of them breaks that.

**6. Postgres crashed or is failing**
- Check `docker compose ps` and `docker compose logs db`. Common causes are a bad volume, permission errors, or a major-version upgrade over an old data directory.

**Quick diagnostics**
```bash
docker compose ps
docker compose logs db | tail -50
docker compose exec db pg_isready
docker compose exec db psql -U <user> -d <db> -c '\conninfo'
docker compose exec app getent hosts db     # does the name resolve?
docker compose exec app env | grep -i -E 'DATABASE|PG|POSTGRES'
```

If you paste your `docker-compose.yml` and the app's error message (e.g. `ECONNREFUSED`, `password authentication failed`, `could not translate host name`), I can pinpoint it. I can also look at the files in this directory if you'd like.
