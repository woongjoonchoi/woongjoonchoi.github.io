---
title: 'What Is a Commit, and What Is a Branch? In a Little More Detail'
description: 'Commit and Branch'
---

If you use git, you will have heard of branches at least once. Everyone creates their own branch and collaborates. When you collaborate, work sometimes gets overwritten or lost. This happens because we cannot formalize how to do version control with branches. To be more specific, it is because we do not know what a commit is. I was the same. In the next few posts I want to look into branches and commits.

# Commit

I mentioned before that git treats data as a stream of snapshots, not as changes. This information is in .git, git's database, and a commit can be seen as the key that gives access to it. (Later I also plan to cover the low level, that is, how it works inside git.) 

## What happens when you commit?

We need to know what is created when we commit. Before the commit, you will have changed files in the working directory. When you add those changes to the staging area, they are stored in .git in the form of blob files. This is the snapshot. The checksums for them are stored too. When you commit, a tree object is created, made up of the names of the root directory and its subdirectories. This tree object holds pointers to the blob files. Then a commit object is created, containing the author, a pointer to the previous commit, the message and so on. 

There can be one pointer to a previous commit, or several. The first commit has no such pointer. (I also plan to cover this part in detail later, when explaining branches.)

When you run git add and commit, the following things are created.

- blob
- commit object 
  - author
  - pointer to the previous commit
  - root pointer to the tree object
- tree objects of the root directory and its subdirectories

## Example

Let me explain with a more concrete example. 

> There is a directory with 3 files. We store them in the Staging Area and commit. 

```

$ git add README test.rb LICENSE
$ git commit -m 'The initial commit of my project'
```


First, storing files in the Staging Area saves files called blobs in the git repository. It then stores their checksums in the staging area; these checksums are SHA keys. Then a commit object is created, and the metadata and a pointer object pointing to the root directory are stored in it.

![Three files become blobs with git add, and git commit then creates a tree object and a commit object](figure:git/commit-objects "The five objects stored by git add and git commit")

In the example above, 5 files are newly created: a tree object, a commit object, and 3 blob files.

![Three commits are made one after another, each pointing to its snapshot and to the previous commit](figure:git/commit-chain "Commits linked by the checksum of the previous commit")

As you keep committing, each commit stored points to the previous commit, and it comes to look like the picture above. 

# Branch

Every version control system supports branches. During development you sometimes need to use several versions of the code, and branches let you copy the whole code and then develop independently of the original. Git in particular stores snapshots rather than changes as other VCSs do, so moving between branches is fast. A branch is a pointer that lets you move between commits. In other words, it is a pointer to a commit.

![master moves to each new commit, and in the end both v1.0 and master point to the last commit f30ab](figure:git/branch-pointers "Branches are pointers to commits")

Here, v1.0 and master are the branches.

## Creating a branch

![git branch testing creates a pointer testing at f30ab, the commit that master points to](figure:git/new-branch "git branch testing: a new pointer to the same commit")

```
git branch testing
```

To create a branch in git, you use the git branch command. 

![HEAD points to master and master to f30ab; git log follows these pointers and then prints each commit](figure:git/head-pointer "git log starts at HEAD and follows the commits")

When working with git, you will see the word HEAD. The HEAD pointer refers to the local branch you are currently working on.


```
$ git log --oneline --decorate
f30ab (HEAD -> master, testing) add feature #32 - ability to add new
formats to the central interface
34ac2 Fixed bug #1328 - stack overflow under certain conditions
98ca9 The initial commit of my project
```

You can also use the --decorate option of git log to see which commit a branch points to. This output means that the branches master and testing point to commit f30ab, and that the HEAD pointer points to the master branch.

## Moving between branches

Since a branch is a pointer, you can move between branches. Moving to another branch means making the branch you are working on, that is, HEAD, point to another branch.

```
git  checkout testing	
```

![git checkout testing moves HEAD from master to testing](figure:git/checkout-testing "git checkout testing: only HEAD moves")

Now let us make a commit.

![A new commit 87ab2 is made and only testing, the branch that HEAD points to, moves forward](figure:git/commit-on-testing "A commit moves the branch that HEAD points to")

```
$ vim test.rb
$ git commit -a -m 'made a change'
```

After the new commit, you can see that the testing branch, which HEAD points to, is one step ahead. You can see that the master branch is still where it was.

![git checkout master moves HEAD back to master and returns the working directory to the version of f30ab](figure:git/checkout-master "The two things that git checkout master does")

```
git checkout master
```

You can see that HEAD points to the master pointer. git checkout does 2 things.

- It makes HEAD point to another branch.
- It also returns the files in the directory to that point in time.

When you commit, master and testing proceed independently because they are separate branches, so a workflow where you work temporarily in testing and then move to the master branch is possible. 

## Diverging branches

![A new commit c2b9e on master splits the history at f30ab into c2b9e and 87ab2](figure:git/diverged-history "The history splits at f30ab")

```
vim test.rb
git commit -a -m "mad other chagnes"
```

If you modify files and commit again, the project history diverges and proceeds separately. As I said earlier, the work in c2b9e and 87ab2 exists independently in the commits that each branch points to. 

```
 git log --oneline --decorate --graph --all
 
 * c2b9e (HEAD, master) made other changes
| * 87ab2 (testing) made a change
|/
* f30ab add feature #32 - ability to add new formats to the
* 34ac2 fixed bug #1328 - stack overflow under certain conditions
* 98ca9 initial commit of my project

```

With the command above, you can see how the git commits have diverged and which branch points to which commit. Even if you create countless git branches, you are not copying the project but only changing which snapshot the pointer points to, so switching between branches is fast compared to other VCSs.
