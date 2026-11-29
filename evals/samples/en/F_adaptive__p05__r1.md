A merge keeps every commit from the feature branch and joins it to the target branch. A squash combines all those commits into one new commit on the target branch.

With a merge, the full history of the branch stays visible. Git usually adds a merge commit that has two parents, so the log shows where the branch split and rejoined. Each small commit, including "fix typo" and "wip", stays in the log.

With a squash, the log stays short and linear. One commit holds the whole change, and you write one clear message for it. The cost is that the individual commits are lost from the target branch. The original author detail of each commit is also lost, and `git blame` points to the single squash commit.

A squash does not record a link to the feature branch. Git will not treat the branch as merged, so you must delete it yourself, and you must not reuse it for more work without care.

Commands:

```
# merge
git checkout main
git merge feature

# squash
git checkout main
git merge --squash feature
git commit
```

Use a merge when the detailed history has value. Use a squash when the branch has noisy commits and you want one clean commit per feature.
