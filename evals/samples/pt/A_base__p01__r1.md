# O que é um rebase

**Rebase** é um comando do Git que **move ou "reaplica" os commits de uma branch sobre outro ponto base**, reescrevendo o histórico. O nome vem de "re-base": você muda a *base* da sua branch.

## Exemplo visual

Imagine que você criou a branch `feature` a partir da `main`, e depois a `main` recebeu novos commits:

```
        A---B---C  feature
       /
  D---E---F---G    main
```

Depois de `git rebase main` (estando na `feature`):

```
                  A'--B'--C'  feature
                 /
  D---E---F---G              main
```

Os commits `A`, `B`, `C` são **recriados** (`A'`, `B'`, `C'`) em cima do último commit da `main`. Eles têm novos hashes, pois o pai mudou.

## Comandos básicos

```bash
git checkout feature
git rebase main
```

Se houver conflitos:

```bash
# resolva os arquivos, depois:
git add <arquivo>
git rebase --continue

# ou para desistir:
git rebase --abort
```

## Rebase interativo

```bash
git rebase -i HEAD~4
```

Permite, sobre os últimos 4 commits:
- `pick`: manter
- `reword`: alterar a mensagem
- `squash` / `fixup`: juntar com o commit anterior
- `drop`: remover
- reordenar as linhas para reordenar commits

## Rebase vs. Merge

| | **Merge** | **Rebase** |
|---|---|---|
| Histórico | Preserva o real, com commit de merge | Linear e "limpo" |
| Commits | Mantidos como são | Recriados (novos hashes) |
| Segurança | Não reescreve histórico | Reescreve histórico |
| Rastreabilidade | Mostra quando as branches divergiram | Perde esse contexto |

## Regra de ouro

> **Nunca faça rebase de commits que já foram publicados e que outras pessoas usam** (ex.: `main` compartilhada).

Como o rebase reescreve o histórico, quem já tem os commits antigos terá divergências e conflitos. Em branches só suas, é seguro, mas depois você precisará de:

```bash
git push --force-with-lease
```

## Quando usar

- **Rebase**: atualizar sua branch de feature com a `main`, limpar commits antes de abrir um PR.
- **Merge**: integrar branches compartilhadas, preservando o histórico real.

Se quiser, posso mostrar um exemplo prático com um repositório de teste.
