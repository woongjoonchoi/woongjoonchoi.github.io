---
title: 'Remote Branch: What Is origin/master?'
description: 'git remote server'
---

When we collaborate, we inevitably use a remote repository. A typical example of a remote server is github. I have used github a lot, but I did not know exactly how changes are reflected on the github server. I just thought it was fine as long as the push and pull commands gave no errors. If we know how an update to the github server works, and how changes on the github server are reflected locally, we can collaborate better. (See the bottom of the post for the Reference.) (I read the Remote Tracking branch part of progit and organized it here.)


# Remote Tracking branch

## Property

A remote branch is a branch on the remote server. When a repository on the remote server is brought to local, a remote-tracking branch that tracks the remote branch is created automatically. 

This remote-tracking branch has the following characteristics.

1. It cannot be moved at will.
2. Its name has the form `<remote><branch>`.

To explain `1`: a remote-tracking branch reflects the data as of the last time we were connected to the remote repository. This is because a remote-tracking branch is a reference that tracks a branch in the remote repository. Since it is a reference, it moves as the remote repository is updated. The time it last moved is the time we were last connected to the repository. 

To explain `2`, here is an example. Say some issue came up and I pushed an iss12 branch to the server. I also have an iss12 branch locally. Then the branch that iss12 on the server points to is `origin/iss12` locally.

For reference, the name origin has no special meaning. It is just the default value when a remote repository is first cloned. 


## Scenario

progit explains a scenario well, so I will use it for the explanation.


![git clone copies three commits from the server to my computer and creates origin/master and master](figure:git/clone-repository "What git clone creates. Redrawn after [Pro Git](https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches).")


git clone downloads the remote repository at git.ourcompany.com to local. So locally the remote-tracking branch becomes `origin/master`, and a branch called `master` is created. 

![My computer and the server receive different commits while origin/master stays at f4265](figure:git/diverged-from-remote "The local repository and the server have diverged. Redrawn after [Pro Git](https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches).")

We work on the local `master` branch and commit. The local `master` branch moves. 

Another team member pushes to the remote repository. The `master` branch of the remote repository moves. The repository of the other team member and the server now differs from mine. The remote repository and the local repository are independent unless we update to the latest information, so they can have different states. 

![git fetch origin downloads 31b8e and 190a3 and moves origin/master to 190a3](figure:git/fetch-origin "git fetch origin downloads new commits and moves origin/master. Redrawn after [Pro Git](https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches).")

Let us use git fetch origin to bring the repository of the remote server to local. Based on commit f4265, 2 commits are brought to local, and `origin/master` is moved. In other words, it receives the new information that is not in local, updates local with it, and moves the remote branch to the latest position.  


![git remote add saves the address of a second server under the name teamone](figure:git/add-remote "Adding the remote teamone. Redrawn after [Pro Git](https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches).")


Now suppose that, instead of having just a local and a main repository, we add one more repository to run the application. Let us call the added repository git.team1.ourcompany.com. 


![git fetch teamone downloads no commits and only adds teamone/master at 31b8e](figure:git/fetch-teamone "git fetch teamone adds only a pointer. Redrawn after [Pro Git](https://git-scm.com/book/en/v2/Git-Branching-Remote-Branches).")

We bring in the latest data from the new remote server (team1), but since this data (the commits) already exists locally, the commit log does not change. One remote-tracking branch, `teamone/master`, is added. 


# Updating the remote server

The command used in git to update a remote server is `git push`. Let us look at this command in detail.

## git push	

The general format of git push is `git push <remote>  <branch>`. It means that we want to apply a local branch to the remote server whose alias is stored locally. 

To explain the internal behavior of git briefly, master in `git push <remote> master` means `refs/heads/master:refs/heads/master`. This means that the local branch named master is pushed to the remote server and updates the branch named master on the remote server. So it can be rewritten as the command `git push <remote>  master:master`. This form can be used when the name of the local branch differs from the name of the branch we want to update on the remote server. For example, `git push <remote> master:dev` means "update the branch called dev on the remote server with the local master branch".  

# Getting from the remote server

We have looked at how to apply changes to a remote server in git, so now let us look at how to get changes from a remote server.

## git fetch

The `git fetch <remote>` command downloads data that is on the remote server but not in local. Remember here that a remote-tracking branch is a branch that cannot be moved at will.

To merge a remote-tracking branch into the current branch, merge with a command such as `git merge origin/master`. 

To make a new branch, you can use a command such as `git checkout -b newma origin/master `.


## Tracking branch

A tracking branch is created automatically when you checkout a remote-tracking branch as a local branch. If you pull on this tracking branch, data is automatically fetched from the remote repository and merged into the tracking branch. 

When you git clone, the remote-tracking branch `origin/master` and the tracking branch `master` are created automatically.

You can also create a tracking branch yourself, with the command `git checkout -b <branch> <remote>/<branch>`. 

With a command such as `git --track <remote><branch>`, the name of the tracking branch is generated automatically.

If exactly one remote has the branch you typed and it does not exist locally, `git checkout <branch>` creates a tracking branch in the same way.

If you want to use the current branch as a tracking branch, the command `git branch -u <remote><branch>` sets the current branch as a tracking branch. You can use the option `--set-upstream-to` instead of `-u`. Several tracking branches can be set for one remote branch.

To cancel tracking for a branch set as a tracking branch, use the command `git branch <branch> --unset-upstream`.

To see information about tracking branches, use the command `git branch -vv`. It shows the list of local tracking branches and whether each one is ahead or behind. 


## git pull

What to be careful about with the git pull command is that it performs git fetch + git merge together. git fetch gets the latest data that is not in local from the server. Then git merge merges this data with the current branch. 

When a tracking branch is set, the git pull command gets data from the remote server, updates the remote-tracking branch, and merges the tracking branch with the remote-tracking branch.

For the sake of explicit operations, the book recommends running git fetch and then git merge.


# Reference

[Git - Remote Branches (git-scm.com)](https://git-scm.com/book/ko/v2/Git-브랜치-리모트-브랜치)
