Rebase é um comando do Git que move os commits de uma branch para cima de outro ponto do histórico, reescrevendo esses commits como novos.

Exemplo: você criou a branch `feature` a partir da `main`. Depois, a `main` recebeu novos commits. Com o rebase, o Git pega os commits da `feature` e os reaplica no final da `main` atualizada. O resultado parece que você começou o trabalho agora.

```
git checkout feature
git rebase main
```

Antes do rebase:

```
main:     A---B---C
               \
feature:        D---E
```

Depois do rebase:

```
main:     A---B---C
                   \
feature:            D'---E'
```

Os commits `D'` e `E'` têm o mesmo conteúdo de `D` e `E`, mas hashes (identificadores) diferentes. Isso acontece porque o pai deles mudou.

Diferença para o merge: o merge cria um commit extra que junta as duas branches e mantém o histórico original. O rebase deixa o histórico linear, sem esse commit de junção.

Existe também o `git rebase -i` (modo interativo). Ele permite juntar commits (squash), reordenar, renomear mensagens ou apagar commits.

Risco: o rebase reescreve o histórico. Não faça rebase de uma branch que outras pessoas já usam, como a `main`. Se você fizer rebase de uma branch já enviada ao remoto, precisa de `git push --force-with-lease`, e isso sobrescreve o histórico remoto.

Se ocorrer conflito durante o rebase, resolva os arquivos, rode `git add` neles e continue com `git rebase --continue`. Para desistir, use `git rebase --abort`.
