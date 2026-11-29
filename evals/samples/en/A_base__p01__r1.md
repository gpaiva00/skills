`git rebase` takes a series of commits and replays them on top of a different base commit, rewriting history so it looks like the work was done from that new starting point.

## The basic idea

Say you branched `feature` off `main`, and then `main` got new commits:

```
Before:
          A---B---C  feature
         /
    D---E---F---G  main
```

Running `git rebase main` while on `feature`:

```
After:
                  A'--B'--C'  feature
                 /
    D---E---F---G  main
```

Git finds the commits unique to `feature` (A, B, C), temporarily sets them aside, moves the branch to the tip of `main`, and reapplies each commit in order. The primed names (A', B', C') indicate they are **new commits** with different hashes, even though the changes are the same.

## Rebase vs. merge

- **Merge** joins the two histories with a merge commit, preserving what actually happened. History is accurate but can get tangled.
- **Rebase** produces a linear history, as if you had started your work after the latest `main`. History is cleaner but is rewritten.

## Common uses

- **Updating a branch** with the latest upstream changes: `git rebase main`
- **Cleaning up commits** before opening a PR, using interactive mode: `git rebase -i HEAD~4`. This lets you squash, reorder, reword, edit, or drop commits.
- **Transplanting a branch** onto a different base: `git rebase --onto newbase oldbase branch`

## Handling conflicts

Because commits are replayed one at a time, you may hit conflicts at any step. You resolve them, then run:

```
git add <files>
git rebase --continue
```

Other options are `git rebase --skip` to drop the current commit, or `git rebase --abort` to return to the state before you started.

## The golden rule

**Don't rebase commits that others have already pulled** (such as shared branches like `main`). Because rebase creates new commits with new hashes, collaborators' copies of the old commits will diverge from yours and cause confusing duplicate commits and conflicts. Rebasing your own local or unshared feature branch is safe. If you've already pushed that branch, you'll need `git push --force-with-lease` afterward, which is safer than a plain `--force`.

## Recovery

If a rebase goes wrong, `git reflog` shows where your branch used to point, so you can restore it with `git reset --hard <old-commit>`.
