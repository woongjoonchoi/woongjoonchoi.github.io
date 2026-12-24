---
title: 'CI (Continuous Integration)'
description: 'Continuous integration'
---

This post is about CI. I thought I could write something short about github action, but it seemed better to cover it in more detail, so I will do that in another post and only introduce it briefly here.

## Why CI 

Developers work on projects as a team of several developers. Alice and Bob each developed the features they were in charge of, without communicating with each other, and met 6 months later. Now they want to merge the code they each wrote into the project's main branch. It does not merge. Their code conflicts.

* Alice, Bob : What's the problem?? 
* Alice : It worked fine on my local. 
* Bob : Mine too!!
* The two compare their code.
* Alice : What, I deleted this function, but it's in your code.
* Bob : What!!!! When did you delete it?? I need this function!
* Alice : I deleted it because it wasn't needed. Why didn't you ask!!!???

They keep repeating this and somehow get the code merged. This situation is called *merge hell*. It is something that happened a long time ago, but in fact I went through the same thing myself during the final project of Boostcamp, 2nd cohort. What should we do to prevent this? ***Split features into small units, and merge into the main branch regularly, every time you build one.*** 

- Alice (after writing 3 lines) : Hmm, it works well. I should merge it into the main branch.
- Alice : Bob, I added a feature. Update your code.
- Bob : Got it. (Then Bob pulls the code from the main branch and brings his up to date.)

This way the code always stays at the latest version. (Managing these versions is also important, but I will cover that in another post.) So there are fewer conflicts when merging into the main branch. ***"One hard beating is something you can't recover from, so you take many less painful ones."*** This is exactly what Continuous Integration is.

### CI automation

Let us take the situation where Alice builds a new feature as an example.

- Alice : (after writing 3 lines) I've written new code, so I should call Mike. Mike, please test this!!
- Mike : Send me your code, Alice, and I'll test it. First I have to build the code.
- Mike : (after the build succeeds) Hmm, the build succeeded, so next I should run the unit tests.
- Mike : (the Unit Test fails) It failed. The code conflicts, and Alice and Bob both modified this code recently. I should call them.
- Mike : (email) To Alice, Bob, and the other team members: Alice's and Bob's code conflicts, so the test fails.

If we automate this repetitive process of building every time, we can cut the time spent on repetitive work. We set up an automated tool on a server so that when new code is written, the Build-Test process runs automatically. If it succeeds, the code is merged. We can also set it up so that team members get a notification or an email when it fails or succeeds. 

  

## github action

![image](https://user-images.githubusercontent.com/85585681/147851770-4ff9772f-9cf4-4bef-95a2-66278f14ce4e.png)

github provides a service that can automate this CI/CD pipeline. It is a service called github action.

You can see Actions next to Pull Request.

![image](https://user-images.githubusercontent.com/50165842/147851812-18db5494-b458-40ec-861d-f66125404ebc.png)

In Github Actions, you can choose the workflow of the Action you want. 

![image](https://user-images.githubusercontent.com/50165842/147851828-52de9fe9-f397-4f87-868a-4c9135af5bfb.png)

If a workflow already exists, you can add the workflow you want with New Workflow.

![In a YAML file, the workflow contains a job, the job contains steps, and a step uses an action](figure:git/workflow-nesting "A workflow contains jobs, a job contains steps, and a step can use an action")

github action is made up of these workflows.

### workflow

![image](https://user-images.githubusercontent.com/50165842/147851897-3f0d8a59-a187-43c6-a03c-65b640902a27.png)

This is the topmost concept. It consists of several Jobs. A Workflow is saved as a `yaml` file in the `.github.workflows` directory.

### Event


![image](https://user-images.githubusercontent.com/50165842/147851972-b9ed5f62-8cc1-4601-8e2d-93a8df31dce9.png)

Under the key on, we define the events that trigger the workflow. (You can think of it as the cue that sets off a habit.) Events that can be defined here include push and pull_request. 

It is not in the code here, but with the schedule option you can also set when it runs. These various options are described in detail in the github documentation. It would be good to look for the features you need there and apply them.

### jobs

A job is a combination of steps that run on a runner. You can specify whether the jobs run sequentially or in parallel.


### step

A step is an individual task that runs in a job. It runs an Action or a shell command. Data can be shared within a step.

### action

An action is the smallest unit that belongs to a workflow. It is the smallest unit of a Workflow. It is a concept that groups several steps to create a job.


## Reference

[What is Continuous Integration? - YouTube](https://www.youtube.com/watch?v=1er2cjUq1UI)

[CI/CD Concepts in 5 Minutes (the development process used in the field) - YouTube](https://www.youtube.com/watch?v=0Emq5FypiMM&t=193s)

BoostCourse AITech: CI/CD with a side of githubaction, by Socar AI Lead 변성윤

[DevOps Engineering Course for Beginners - YouTube](https://www.youtube.com/watch?v=j5Zsa_eOXeY&t=2157s)

[DevOps CI/CD Explained in 100 Seconds - YouTube](https://www.youtube.com/watch?v=scEDHsr3APg)

[Automating the Development Cycle with GitHub Actions | ep2-2. Introduction to GitHub Actions | 애저듣보잡 - YouTube](https://www.youtube.com/watch?v=9OCy-KNetws)
