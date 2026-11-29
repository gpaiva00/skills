**Merge** e **squash** são duas formas de integrar uma branch em outra.

## Merge (commit de merge)
- Mantém **todos os commits** da branch, preservando o histórico original.
- Cria um **commit de merge** que une as duas linhas de histórico.
- O histórico fica fiel ao que aconteceu, mas pode ficar poluído (commits como "fix typo", "wip").

```
main:     A───B───────M
               \     /
feature:        C───D
```

## Squash (squash and merge)
- Junta **todos os commits** da branch em **um único commit** na branch de destino.
- Não há commit de merge, e o histórico fica linear e limpo.
- Perde-se o detalhe dos commits individuais (e a branch original não fica ligada ao novo commit no grafo).

```
main:     A───B───S      (S = C + D combinados)
```

## Quando usar

| Situação | Melhor opção |
|---|---|
| Branch com muitos commits "sujos" ou de WIP | Squash |
| Quer um histórico linear, um commit por feature/PR | Squash |
| Commits individuais são significativos e bem escritos | Merge |
| Branch de longa duração ou com colaboração entre várias pessoas | Merge |
| Precisa preservar o histórico exato | Merge |

## Comandos

```bash
# Merge
git checkout main
git merge feature

# Squash
git checkout main
git merge --squash feature
git commit -m "Adiciona feature X"
```

**Observação:** após um `merge --squash`, o Git não registra a branch como "mergeada" (já que o commit tem apenas um pai). Por isso, ao deletar a branch, você precisa usar `git branch -D feature` em vez de `-d`.

Se quiser, posso explicar também o **rebase**, que é a terceira opção comum.
