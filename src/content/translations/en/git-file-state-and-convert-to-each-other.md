---
title: 'Git file states and converting between them'
description: 'git file state'
---

## Git file state and convert to each other

Until now I had divided the state of files in git only into committed and not committed, and that is in fact how I managed versioned files. But files in git exist in more fine-grained states. To be honest, you may have no problem using a VCS (Version Control System) with only the two categories of committed and uncommitted files. Still, I am sure that knowing it in more detail lets you use a VCS better and in a way that fits the situation. Today I studied the File state part of Git Pro, wrote this post closed book, and then filled in what was missing. Let me explain File State in detail.


## Git File State

![The file README moves between the states untracked, staged, unmodified and modified](figure:git/file-states "The states of a file and the commands that change them. Redrawn after [Pro Git](https://git-scm.com/book/en/v2).")

The state of a file in git is broadly divided into UNTRACKED and TRACKED. (I will explain what these mean in detail later.) TRACKED files are files that git manages, that is, files that were already in a snapshot. UNTRACKED means files that git does not manage. TRACKED is further divided into MODIFIED, UNMODIFIED and STAGED. UNTRACKED files are the files in the working directory that were not included in the Staging Area. When you first Clone with Git, the files are in the UNMODIFIED state, because nothing has been modified since the first checkout. If you modify them, they become MODIFIED. MODIFIED means that a file has been modified compared with the latest version, and UNMODIFIED means that it is identical to the latest version. You can then put this MODIFIED FILE into the staged state. STAGED is the state right before a file is stored on the git server. Once files are STAGED, you commit the files in the STAGED state.

### git status

```bash
$ git status
On branch master
Your branch is up-to-date with 'origin/master'.
nothing to commit, working directory clean
```

You can check the state of files with the `git status` command. The output above means that nothing has been modified.

```bash
$ echo 'My Project' > README
$ git status
On branch master
Your branch is up-to-date with 'origin/master'.
Untracked files:
  (use "git add <file>..." to include in what will be committed)
  README
nothing added to commit but untracked files present (use "git add" to
track)

```

If you add a new `README` file, you can see that `README` has been added to the UNTRACKED FILES. I said above that the TRACKED state means files that were in a snapshot. UNTRACKED means the state of not being in a snapshot.

### git add

#### UNTRACKED FILE -> STAGING AREA

```
$ git add README

$ git status
On branch master
Your branch is up-to-date with 'origin/master'.
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  new file: README
```

It says `Changes to be committed`, which means that the files below it are now in the STAGED state.

The git add command says "start tracking (TRACKED) this file from now on". When you use git add, the file goes up to the STAGING AREA. You can give a file or a directory as an argument, and if you give a directory, all the files in it are put into the STAGING AREA recursively.


#### MODIFIED FILE

```bash
$ git status
On branch master
Your branch is up-to-date with 'origin/master'.
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  new file: README
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working
directory)
  modified: CONTRIBUTING.md
```

`Changes not staged for commit` means that the file is TRACKED and has changes, but is not yet in the STAGED state. In other words, it means the MODIFIED state.  

The git add command is also used to put a MODIFIED FILE into the STAGED state.


#### Another use of git add

git add is also used to resolve conflicts that occur when merging. That is because you are going to commit after the merge.


### Modified after git add

This time, let us put `CONTRIBUTING.md` into the STAGING AREA with the git add command.

```bash
$ git add CONTRIBUTING.md
$ git status
On branch master
Your branch is up-to-date with 'origin/master'.
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  new file: README
  modified: CONTRIBUTING.md
```

Now let us modify it and check the state of the file again.

```bash
$ vim CONTRIBUTING.md
$ git status
On branch master
Your branch is up-to-date with 'origin/master'.
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  new file: README
  modified: CONTRIBUTING.md
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working
directory)
  modified: CONTRIBUTING.md
```

You can see that the `CONTRIBUTING.md` file is STAGED and MODIFIED at the same time. If you run COMMIT at this point, the file as of the last add is committed. If you want to commit the modified file, you have to run git add to change the MODIFIED file to the STAGED state.


### git diff

git status only shows the fact that a file was MODIFIED. To see what exactly changed, you have to use git diff. git diff shows the differences in the content before it goes into the STAGED AREA.

```bash
$ git status
On branch master
Your branch is up-to-date with 'origin/master'.
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  modified: README
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working
directory)
  modified: CONTRIBUTING.md
```

Let us use git diff.

```bash
$ git diff
diff --git a/CONTRIBUTING.md b/CONTRIBUTING.md
index 8ebb991..643e24f 100644
--- a/CONTRIBUTING.md
+++ b/CONTRIBUTING.md
@@ -65,7 +65,8 @@ branch directly, things can get messy.
 Please include a nice description of your changes when you submit your
PR;
 if we have to read the whole diff to figure out why you're contributing
 in the first place, you're less likely to get feedback and have your
change
-merged in.
+merged in. Also, split your changes into comprehensive chunks if your
patch is
+longer than a dozen lines.
 If you are starting to work on a particular area, feel free to submit a
PR
 that highlights your work in progress (and note in the PR title that it's
```

This command compares the files in the WORKING DIRECTORY (MODIFIED) with the files in the STAGED AREA. If you have already put a file into the STAGING AREA and want to compare the COMMITTED file with the file in the STAGING AREA, use `git diff --staged`.

```bash
$ git diff --staged
diff --git a/README b/README
new file mode 100644
index 0000000..03902a1
--- /dev/null
+++ b/README
@@ -0,0 +1 @@
+My Project
```

git diff does not show everything you modified since the last commit. You should know that it shows only the modified parts that are Unstaged.

#### External tools

Comparing with external tools: in this book we keep using the git diff command here and there. If there is a Diff tool that you like or that displays the results nicely, you can use it. Use the git difftool command instead of git diff to compare with tools such as emerge or vimdiff. You can also use commercial products. The command git difftool --tool-help shows the tools that are available.


## Git file state revert

Sometimes you Commit a file and then find a small typo that needs fixing. In such cases I usually made a new commit, but with the commands below you can change the state of the file.

### amend

Sometimes you commit with some minor content left out and need to add it to the commit. In that case, modify the file, put it into the STAGING AREA, and use git commit --amend. git commit --amend merges the files newly put into the STAGED state with the last COMMIT.

The amend option turns the previous commit history into a new commit history. So what you committed before disappears, and only the newly merged content remains in the commit log.

#### Application 

I tried to apply this to my blog posts. I blog with github, and I thought it would be nice if, when I got a date wrong or made a typo by mistake, I could combine the commit logs at once with git commit --amend. But github is a remote repository, and I did not know how to modify the commit log in a remote repository, only how to modify the local commit log, so I failed.

### reset

This time, let us look at how to turn a file in the STAGED AREA into an UNSTAGED (WORKING DIRECTORY) file.

Suppose that you modified two files and wanted to put only one of them into the STAGED state, but by mistake you put both into the STAGED state with `git add *`.

```bash
$ git add *
$ git status
On branch master
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  renamed: README.md -> README
  modified: CONTRIBUTING.md
  
```

Let us use the `git reset HEAD <file>` command.


```
$ git reset HEAD CONTRIBUTING.md
Unstaged changes after reset:
M CONTRIBUTING.md
$ git status
On branch master
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  renamed: README.md -> README
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working
directory)
  modified: CONTRIBUTING.md
```

`git reset HEAD <filename>` puts the file, as of the commit that HEAD points to, into the UNSTAGED state.

You do have to be careful when using the git reset command, though. It is really dangerous when used with the --hard option. But if you use it without options as above, it does not touch the files in the working directory. (I will cover git reset later.)


### git checkout --

How can we revert a file in the MODIFIED state? (How can we return it to the most recent COMMIT version?)

git status kindly tells us.

```bash
Changes not staged for commit:
  (use "git add <file>..." to update what will be committed)
  (use "git checkout -- <file>..." to discard changes in working
directory)
  modified: CONTRIBUTING.md

```

Let us do just that.

```bash
$ git checkout -- CONTRIBUTING.md
$ git status
On branch master
Changes to be committed:
  (use "git reset HEAD <file>..." to unstage)
  renamed: README.md -> README

```

You can see that the file has gone back to the state before it was MODIFIED.

git checkout is also a very dangerous command. git can recover things that went into the STAGED AREA and were committed. But things that were never put into the STAGED AREA cannot be recovered once they are deleted. (I will cover this later.) If you are sure that the content is really not important, you can use the git checkout command.
