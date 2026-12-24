---
title: 'To manage software releases, git uses tags'
description: 'tag and release'
---

Like other VCSs, git supports tags. Tags are used for software releases, that is, at the deployment stage. For example, you could use one like `v.12.4. patch notes`. Let us look at the operations git supports for tags.

## Creating a tag

There are 2 kinds of tags in git. One is the annotated tag and the other is the lightweight tag. Let us look at how to create each of them.

### lightweight tag

```
$git tag v1.4-lw
$ git tag
v0.1
v1.3
v1.4
v1.4-lw
v1.5

```

To create a lightweight tag in git, use the command `git tag <tag name>`. A lightweight tag is just a pointer to a specific commit. So it is used for temporary tags or when no additional information is needed.

```
$ git show v1.4-lw
commit ca82a6dff817ec66f44342007202690a93763949
Author: Scott Chacon <schacon@gee-mail.com>
Date: Mon Mar 17 21:52:11 2008 -0700
  changed the version number

```

You can see that this tag shows only information about the commit.

### annotated tag

```
$git tag -a v1.4 -m "my version 1.4"
$ git tag
v0.1
v1.3
v1.4
```

You can create an annotated tag with the `-a` option. With the `-m` option you can specify a message. 

An annotated tag stores information such as the tagger, email, tag creation date and message in the git database. It can also be signed with GPG (GNU Privacy Guard). In general, when creating a tag, it is better to make it an annotated tag so that all this information is available. 

```
$ git show v1.4
tag v1.4
Tagger: Ben Straub <ben@straub.cc>
Date: Sat May 3 20:19:12 2014 -0700
my version 1.4
commit ca82a6dff817ec66f44342007202690a93763949
Author: Scott Chacon <schacon@gee-mail.com>
Date: Mon Mar 17 21:52:11 2008 -0700
  changed the version number
```

You can see that, unlike a lightweight tag, it shows other information as well.

### tag on past commit

In git, if you know the checksum of a commit, you can create a tag on a past commit. Use the command `git tag -a <tag name> <commit checksum>`.

```
$ git tag -a v1.2 9fceb02
```



## Listing tags

```
$ git tag
v0.1
v1.3

```

To list tags, use the git tag command. This command shows all tags in alphabetical order. If the project has had a great many releases, they will not all fit on the command line.

```
$ git tag -l "v.1.8.5*"
v1.8.5
v1.8.5-rc0
v1.8.5-rc1
v1.8.5-rc2
v1.8.5-rc3
v1.8.5.1
v1.8.5.2
v1.8.5.3
v1.8.5.4
v1.8.5.5
```

If you use a search pattern, that is, a regular expression, with the `-l` option, you can find the tags that match the pattern.

## Sharing

```
$ git push origin v1.5
Counting objects: 14, done.
Delta compression using up to 8 threads.
Compressing objects: 100% (12/12), done.
Writing objects: 100% (14/14), 2.05 KiB | 0 bytes/s, done.
Total 14 (delta 3), reused 0 (delta 0)
To git@github.com:schacon/simplegit.git
 * [new tag] v1.5 -> v1.5

```

```
$ git push origin --tags
Counting objects: 1, done.
Writing objects: 100% (1/1), 160 bytes | 0 bytes/s, done.
Total 1 (delta 0), reused 0 (delta 0)
To git@github.com:schacon/simplegit.git
 * [new tag] v1.4 -> v1.4
 * [new tag] v1.4-lw -> v1.4-lw
```



Creating a tag in git does not automatically reflect it on the remote server. You have to push it to the server with the command `git push <remote repository> <tag name>`. This command pushes a single tag. To push several tags, use the command `git push <remote repository> --tags`. This command reflects on the server all the tags that are not on the remote server.

## Checkout

```
$ git checkout 2.0.0
Note: checking out '2.0.0'.
You are in 'detached HEAD' state. You can look around, make experimental
changes and commit them, and you can discard any commits you make in this
state without impacting any branches by performing another checkout.
If you want to create a new branch to retain commits you create, you may
do so (now or later) by using -b with the checkout command again. Example:
  git checkout -b <new-branch>
HEAD is now at 99ada87... Merge pull request #89 from schacon/appendixfinal
$ git checkout 2.0-beta-0.1
Previous HEAD position was 99ada87... Merge pull request #89 from
schacon/appendix-final
HEAD is now at df3f601... add atlas.json and cover imag
```

```
$ git checkout -b version2 v2.0.0
Switched to a new branch 'version2'

```



You can check out a specific tag. If you are not checking out a tag that a branch points to, the commit you are working on goes into the `detached HEAD` state. If you work in the `detached HEAD` state, the tag stays as it is and one new commit is added on top. However, you cannot access this commit unless you know its hash. If the commit is meaningful, it is better to create a branch.
