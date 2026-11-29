Use `git reset --soft HEAD~1`:

```bash
git reset --soft HEAD~1
```

Isso desfaz o commit, mas mantém as alterações **staged** (prontas para um novo commit).

**Outras opções:**

- `git reset HEAD~1` (equivalente a `--mixed`, o padrão): desfaz o commit e tira as alterações do stage, mas elas continuam nos arquivos.
- `git reset --hard HEAD~1`: **cuidado**, isso descarta as alterações. Não use se quiser mantê-las.

**Observações:**

- Se o commit já foi enviado (`git push`), desfazê-lo localmente vai divergir do remoto. Nesse caso, ou você usa `git push --force-with-lease` (só se ninguém mais estiver usando a branch), ou prefere `git revert HEAD`, que cria um novo commit que desfaz o anterior sem reescrever o histórico.
- Se você errar, dá para recuperar com `git reflog` e `git reset --soft <hash>`.

Obs.: o diretório atual (`/tmp/tmp.XvHJuMIlTI`) não é um repositório git, então rode esses comandos dentro do seu projeto.
