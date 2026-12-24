---
title: 'What is VCS'
description: 'VCS and Git'
---

While working on several projects, I found it a real pity that more time went into setting up the development environment and managing Git than into developing the project. At first I felt I had to study Git because I did not know it well. I listened to several Git tutorials on YouTube, but the more I listened, the more empty-headed I seemed to become. YouTube content is advanced knowledge that has been watered down along the way, so even if you listen to it, it only tells you to memorize things without understanding them. I felt this was the limit of free video lectures. Then I googled "best git book". A book called "Pro Git" was the most recommended, it was free, and there was a Korean translation. So I decided to study Git with this book. After reading a few pages, I felt that it does not simply explain Git commands but explains Git from the perspective of a version control system. So through this book I want to learn about Git from the perspective of a version control system. 

## VCS as I think of it

It would be nice to know everything about version control systems, but I realized that this topic is huge in itself. So I decided on a direction: draw a diagram of the version control system as I think of it, and study by resolving the questions that come up from it.

![Four developers send commits to the main branch and exchange commits with each other](figure:git/team-flow "How I picture a VCS. The letter in a circle is the author of the commit.")


This is VCS as I think of it. There is a main branch, and several people, each on their own local branch, apply their work to the main branch as commits. (In reality, it will be applied after going through code review, tests, builds and so on.) The branches also pull commit logs from each other and push commits out. 


![The repository of Developer A holds the commits and branch pointers of teammates, and HEAD moves to an earlier version](figure:git/team-repository "The commit history and the pointers of one repository")

And this is the commit history of the main branch of a personal repo, as I think of it. Here I, the owner of the WoongjoonChoi repo, have to look at this commit history and move to previous versions whenever an issue comes up. These versions must include not only the commits of the main repo but also the commits of other team members. 

Looking at this picture and at several YouTube lectures, I wrote down the questions that remained unresolved for me.

1. Why is a pointer drawn as pointing to the previous commit log?
2. What is the HEAD pointer for?
3. What does each branch pointer mean?
4. Can't local branches be written with a / ? Is it only remotes that are written like origin/main?
5. In untracked files and in branch tracking, what does tracking mean in each case?
6. Does .git store only what is local?
7. What exactly is the difference between what is in the working directory and what is in the staging directory?
8. When I commit locally, is it reflected in the commit history of the local (working directory)? My GitHub reflects the commit only after a push, so what is the difference between local and the GitHub repo?
9. What is the difference between the options git push and git push -u?

Roughly 10 questions like this came up. I plan to study Git with a focus on resolving them. 

## What is VCS?

VCS stands for Version Control System. A VCS records changes to files over time so that you can refer to earlier versions. I think a VCS is essential in any software domain. With it, we can revert a whole project to a previous version, compare a changed file with its previous version, find out who caused a problem when one occurs, and find out who created an issue and when. Since a computer does all this in place of people recording and managing it by hand, it is really great that we can enjoy this convenience at a low cost.

## History of VCS

Reading the above, you can tell that VCSs existed before Git. Let us look at how VCSs were implemented and used before.


### local version

This can be seen as the simplest form of version management. You copy the directory and save it locally. A thoughtful programmer will put in some kind of identifier (a timestamp). But when you copy and paste everything by hand, directories can be left out or deleted by mistake. 

![A local database stores a patch per version, and applying the patches in order rebuilds version 2 of the file](figure:git/local-versions "A local VCS. The file content is a made-up example. Redrawn after [Pro Git](https://git-scm.com/book/en/v2).")

So people made what is called a local VCS. A local DB is created to record how files have changed. According to the book, one of the widely used VCS tools is RCS (revision control system), and many companies still use it today. RCS basically manages patch sets (the parts of files that change) and stores these patch sets in a special file format. By applying a series of patch sets, it can return every file to a specific point in time.

### centralized version

However, when several developers collaborate, it can be convenient to manage files on a central server. CVCS (centralized version control system) was created to meet this need. Representative CVCSs are CVS, Subversion and Perforce. These CVCS systems designate a separate server that manages the files, and clients check out files from the central server to use them.  

For collaboration, a CVCS has several advantages over the local version. Because files are managed on a central server, an administrator can easily see what other developers are doing. It is also easy to find out who caused an error or created an issue. With the local version you have to manage databases on several servers, but with the centralized version you only have to manage 1 server. 

If it had been perfect, Git would not have appeared.  As expected, there are drawbacks. When the main server goes down, developers cannot get any work done in the meantime. You have to work while receiving, in real time, what other developers have done on the main server, but you cannot receive file changes from the main server. By analogy, it is like configuring a cloud storage service as single region instead of multi region: when a disaster hits that region, there is no server to communicate with, so the cloud server is down. 

And if there is a problem with the hard disk on the main server, there is no way to back it up. Even if the snapshots on the local server are fine, there is no way to recover if the hard disk of the main server breaks. From the local point of view as well, if the local hard disk fails, there is no way to recover unless you prepared a backup in advance.

### distributed version


![The server and the computers A and B all hold every version, and a copy restores the server after a disk failure](figure:git/distributed-versions "A distributed VCS: every copy holds the whole history. Redrawn after [Pro Git](https://git-scm.com/book/en/v2).")

The way to solve this problem is simple: go from centralized to decentralized. I think it is just like moving to blockchain to overcome the problems of a bank's centrally managed system. This is called DVCS (distributed VCS). Representative DVCS tools are git, mercurial, Bazaar and Darcs. Unlike the earlier CVCSs, they do not check out only the last snapshot. They clone the entire repository with all of its history. If a server has a problem, you can clone the repository and the entire history from another server and go back to work. 

Also, most DVCSs have remote repositories. There can be more than one. So developers can collaborate with workflows that were not possible in a centrally managed CVCS. For example, we could work in the way I drew above, with the pointers of several repos pointing to the commit history of my personal repo.
