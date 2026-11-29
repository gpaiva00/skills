A **merge** combines two branches and keeps all of the branch's individual commits; a **squash** collapses all of the branch's commits into a single new commit.

**Merge (`git merge feature`)**
- Brings every commit from `feature` into the target branch.
- Usually creates a merge commit with two parents (unless it can fast-forward).
- History shows the full, true development path, including WIP and fixup commits.
- The original commits remain reachable, so the branch's history is preserved.

**Squash (`git merge --squash feature`, or "Squash and merge" on GitHub/GitLab)**
- Takes the combined diff of the branch and applies it as one new commit on the target branch.
- No merge commit is created, and the individual commits don't appear on the target branch.
- The new commit has a single parent, so history is linear and tidy.
- Authorship of individual commits is lost unless you add `Co-authored-by` lines.

**Practical tradeoffs**

| | Merge | Squash |
|---|---|---|
| History | Detailed, non-linear | Clean, linear |
| Granularity | Keeps each commit | One commit per feature |
| `git bisect` / blame | Finer-grained | Coarser (whole feature in one commit) |
| Reverting a feature | Revert the merge commit | Revert one commit |
| Branch afterward | Safe to keep using | Should be deleted; git doesn't see it as merged, so later merges can cause conflicts |

**Rule of thumb:** use squash when the branch has messy, incremental commits and you want one commit per feature on `main`. Use a regular merge when the individual commits are meaningful and you want to preserve them.

There's also a third option, **rebase and merge**, which replays each commit onto the target branch for a linear history without squashing them.
