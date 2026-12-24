---
title: 'Merge patterns in git'
description: 'branch and merge basic'
---

When you develop a new feature in git, you create a new branch.  Most developers know this well. What is less known is that there are patterns in the relationship between any two branches. The way they are merged also changes depending on this pattern. 

# Fast-forward pattern

![Commits C0, C1 and C2 are added one by one on the branch master](figure:git/linear-history "The current commit history")

Issues can come up during development.  When that happens, you create a new issue branch and work there. 

```
git checkout -b iss53
```

![git checkout -b iss53 creates the branch iss53 at C2 and moves HEAD to it](figure:git/issue-branch "git checkout -b creates a branch and switches to it")

While the service is running, a sudden bug is found and a hotfix is needed. But the issue is not resolved yet, so the hotfix branch and the issue branch must not get mixed. In this case, you just move from the issue branch to the master branch.

```
$ git checkout master
Switched to branch 'master'

$ git checkout -b hotfix
Switched to a new branch 'hotfix'
$ vim index.html
$ git commit -a -m 'fixed the broken email address'
[hotfix 1fb7853] fixed the broken email address
 1 file changed, 2 insertions(+)


```

![After C3 on iss53, HEAD returns to master, a branch hotfix is made, and the fix is committed as C4](figure:git/hotfix-branch "The hotfix branch is kept apart from iss53")

When the hotfix is complete, it has to be merged so that it can finally be deployed to the production environment. This is where merge is used. 

```
$ git checkout master
$ git merge hotfix
Updating f42c576..3a0874c
Fast-forward
 index.html | 2 ++
 1 file changed, 2 insertions(+)

```


The message says that the Merge was done as Fast-forward. When you want to merge branch B into branch A, if branch B points to a commit that comes after branch A, branch A moves to the commit that B points to. This pattern is called the Fast-forward pattern. 

![Merging hotfix moves the pointer master from C2 forward to C4, a fast-forward](figure:git/fast-forward "Fast-forward: only the pointer master moves")


The hotfix branch is no longer needed, so we delete it.

```
$ git branch -d hotfix
Deleted branch hotfix (3a0874c).

```


# 3-way-merge pattern

![The branch hotfix is deleted, HEAD goes back to iss53, and C5 is committed there](figure:git/issue-continues "hotfix is deleted and work continues on iss53")

Now we go back to the iss53 branch and work on the issue. 

```
$ git checkout iss53
Switched to branch "iss53"
$ vim index.html
$ git commit -a -m 'finished the new footer [issue 53]'
[iss53 ad82d7a] finished the new footer [issue 53]
1 file changed, 1 insertion(+)
```


The important point is that, for now, what was handled in hotfix does not affect iss53. Once the issue is handled, we merge the master branch into the iss53 branch right away. 

```
$ git checkout master
Switched to branch 'master'
$ git merge iss53
Merge made by the 'recursive' strategy.
index.html | 1 +
1 file changed, 1 insertion(+)
```

![Starting from C4 and C5, Git follows the parents back to their common ancestor C2](figure:git/merge-base "The three commits of a three-way merge: C2, C4 and C5")

At this point, the iss53 branch does not point to a commit that comes after the master branch. Here the merge pattern is a little different. First, the common ancestor of the two branches is found. A new commit is made from the common ancestor, master and iss53, and merged into the iss53 branch.  Because it uses 3 commits, it is called a 3-way merge. 

## merge conflict


![C2, C4 and C5 are combined, a conflict is resolved, and the merge commit C6 with the parents C4 and C5 is made](figure:git/merge-commit "The merge commit C6, made after the conflict is resolved")


```
$ git merge iss53
Auto-merging index.html
CONFLICT (content): Merge conflict in index.html
Automatic merge failed; fix conflicts and then commit the result.
```


Since the merge is made from 3 commits, the same part may have been modified. When the same part has been modified on both sides, git cannot merge automatically. 


With git status, you can see which parts were not merged.

```
$ git status
On branch master
You have unmerged paths.
  (fix conflicts and run "git commit")
Unmerged paths:
  (use "git add <file>..." to mark resolution)
  both modified: index.html
no changes added to commit (use "git add" and/or "git commit -a")

```

```
<<<<<<< HEAD:index.html
<div id="footer">contact : email.support@github.com</div>
=======
<div id="footer">
 please contact us at support@github.com
</div>
>>>>>>> iss53:index.html
```

The conflicting part is displayed like this. Above ==== is the file content that the HEAD pointer refers to, and below it is the content that iss53 refers to. Edit it, remove <<<<.=====,>>>>, and store it in git again with the git add command, and it is resolved. 

```
$ git status
On branch master
All conflicts fixed but you are still merging.
  (use "git commit" to conclude merge)
Changes to be committed:
  modified: index.html

```

It says that the conflict is resolved. If you now use git commit to include the merge in the commit history, a commit message is written as below.

```
Merge branch 'iss53'
Conflicts:
  index.html
#
# It looks like you may be committing a merge.
# If this is not correct, please remove the file
# .git/MERGE_HEAD
# and try again.
# Please enter the commit message for your changes. Lines starting
# with '#' will be ignored, and an empty message aborts the commit.
# On branch master
# All conflicts fixed but you are still merging.
#
# Changes to be committed:
# modified: index.html
```

If you record how you resolved the conflict, why you did it that way, and which parts need more checking, the message will be easier to understand when you look at it again later.
