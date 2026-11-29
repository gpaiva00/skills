O merge junta duas branches e preserva todos os commits originais, enquanto o squash junta todos os commits da branch em um único commit na branch de destino.

Merge:
- Mantém o histórico completo da branch, commit por commit.
- Cria um merge commit que une as duas linhas de histórico (ou faz fast-forward, se não houver divergência).
- O histórico fica mais fiel ao que aconteceu, mas pode ficar poluído com commits como "fix typo" e "wip".

Squash:
- Pega todos os commits da branch e cria um único commit novo na branch de destino.
- Os commits originais não entram no histórico da branch de destino.
- O histórico fica linear e limpo, com um commit por feature ou pull request.
- Você perde o detalhe de cada passo. Isso dificulta usar `git bisect` (busca binária do commit que introduziu um bug) em commits pequenos.

Comandos:

```
git merge feature
git merge --squash feature && git commit
```

O `--squash` só prepara as mudanças na área de staging. Você precisa rodar o `git commit` depois.

Use merge quando o histórico detalhado importa. Use squash quando a branch tem muitos commits de rascunho e você quer um histórico enxuto.
