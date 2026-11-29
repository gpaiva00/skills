A git rebase moves or replays a series of commits onto a new base commit. It makes your branch look as if you started it from a different point.

Here is a common case. You create a branch from `main`, and then `main` gets new commits. You can run this:

```
git switch my-feature
git rebase main
```

Git takes each commit unique to `my-feature` and sets it aside. It then moves the branch to the tip of `main`. Last, it replays your commits one by one on top. The result is a straight line of history with no merge commit.

Each replayed commit is a new commit with a new hash, even if the content is the same. The old commits still exist for a while, but the branch no longer points to them.

If your changes conflict with the new base, Git stops and asks you to fix the files. You then run `git add` on the fixed files and `git rebase --continue`. You can also run `git rebase --abort` to go back to the state before the rebase.

You can also use interactive mode, `git rebase -i HEAD~3`. It lets you reorder, squash (combine), edit, or drop commits before they are replayed.

The main risk is that rebase rewrites history. Do not rebase commits that other people already pulled, such as a shared branch. If you rebase a branch you already pushed, you must use `git push --force-with-lease`. This overwrites the remote branch, so confirm that no one else depends on it first.

Compare this with `git merge`. Merge keeps the original history and adds a merge commit. Rebase gives a cleaner history but changes the commit hashes.
