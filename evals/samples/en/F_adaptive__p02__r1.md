Run this command to undo the last commit and keep your changes:

```
git reset --soft HEAD~1
```

This removes the commit but leaves all its changes staged (ready to commit again). If you want the changes unstaged instead, use `git reset HEAD~1`, which is the same as `--mixed` and is the default mode.

Do not use `git reset --hard HEAD~1`. That option deletes your changes.

If you already pushed the commit to a shared branch, resetting rewrites history. In that case, use `git revert HEAD` instead. It adds a new commit that cancels the old one and does not need a force push.

Note that the current working directory (/tmp/tmp.MmFmrcPEmy) is not a git repository, so run these commands inside your actual project folder.
