Use `git reset --soft HEAD~1`. Esse comando desfaz o último commit e mantém as alterações na staging area (área de preparo), prontas para um novo commit.

Se você prefere manter as alterações no working directory, mas fora da staging area, use:

```
git reset HEAD~1
```

Esse é o modo padrão (`--mixed`). Os arquivos continuam modificados, mas você precisa rodar `git add` de novo antes do próximo commit.

Não use `git reset --hard HEAD~1`. Esse comando apaga as alterações e você as perde.

Se você já fez push do commit, o `reset` muda o histórico local e o remoto fica diferente. Nesse caso, prefira `git revert HEAD`, que cria um novo commit que desfaz o anterior e não exige force push.
