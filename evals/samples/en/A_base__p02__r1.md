Use a soft reset:

```bash
git reset --soft HEAD~1
```

This removes the last commit but keeps all of its changes staged. You can then edit, re-commit, or unstage as needed.

Other options:

- **`git reset HEAD~1`** (mixed, the default): undoes the commit and unstages the changes, but keeps them in your working directory.
- **`git reset --hard HEAD~1`**: this one **discards** your changes, so avoid it if you want to keep them.

If you've already pushed the commit, resetting will rewrite history. In that case, either use `git revert HEAD` to add a new commit that undoes it (safe for shared branches), or reset locally and then `git push --force-with-lease` (only if no one else is relying on that branch).

Note: the working directory here (`/tmp/tmp.U12MOzdV30`) isn't a git repository, so you'll need to run this in your actual project folder.
