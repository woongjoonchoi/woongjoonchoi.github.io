---
title: 'What is a Container? Docker from the Container perspective'
description: 'Docker and Container'
---

Docker is widely used to build development environments, so that the environment is the same across production and testing.  Most explanations say that, unlike a VM, you can use it without booting an OS. In fact, after following a Docker tutorial a few times, you can do a simple imitation of it. Many people know that it is used to unify development environments, but the principles by which it works internally are not often covered. If you are only going to use Docker, it is enough to read the Docker tutorial, check what each Docker command does, and remember the commonly used docker images. This is like studying only github because you are going to use github. If, instead of focusing on how each tool behaves, you break down and understand the basic concepts and working principles it is based on, then when another platform or another technology using the same techniques comes out, you will be able to learn it easily through transferred knowledge (Transfer learning).

# Container

## What is Container

### Definition

What is a Container? To understand Containers, we first have to start from the linux machine. 


![Docker runs three containers on one host operating system, and a container ends when its process exits](figure:system/containers "Containers are isolated processes that share the host OS.")

Simply put, an OS can be seen as a software package that encapsulates the interfaces to various Hardware and abstracts them, so that we can use them without worrying about them. Here the processes share resources such as memory. You may want to isolate these processes (this is different from isolation in the os sense). Particular processes, combined together with a namespace and cgroups and isolated inside a process namespace, are called a container in runtime. This is the definition. Since the processes are bound inside a namespace, they can only see the processes in the same namespace. (It is easy if you think of python's LEGB scope rule.)  Each Container can be seen as a sandbox at Runtime. 

### Container Life Cycle

A Container is a set of isolated processes. The Process starts only when the Container starts. The Process then performs its particular task and ends. The Container then has no more reason to exist, so it ends too. That is, the lifecycle of a Container matches the lifecycle of its Process exactly.  


## Image Tree

### pull

When we talk about Containers, what we usually refer to as a Container is an Image. An Image is a Tree.

![In a tree of images that starts at scratch, only the branch up to app is pulled to the host, where the container starts](figure:system/image-tree "Images form a tree. Only the branch that is needed is pulled.")


A Docker Image has a Tree structure. In the example above, busybox is stacked on scratch, then sshd, and then app. When you want to run App, you pull the app branch and run it.  That is, you can get just the particular branch you want without having to get the whole Tree. 

### share

![Another host pulls the image tree up to sshd, builds app2 on top and pushes it](figure:system/image-tree-share "The shared part is reused, and only the new layer is pushed.")


Other nodes can also share and use what I am running. For example, another node can take the branch up to sshd from the app tree and create a node called app2.   Using the Tree, images can be managed effectively.

### Weak point analysis

Because it is a hierarchical structure (Tree), when a problem occurs in some node (ex. busybox, sshd), we know which nodes are its child Nodes, so we can easily tell which Nodes are affected by the vulnerability. 


# Docker file, image, container

From the Definition of Container we learned how resources are isolated, and from the Tree structure we saw how images are managed effectively. Then what process creates a container? To find out, we need to know the relationship between Docker File, Image and container.

## DockerFile

As for the DockerFile, I brought in the Dockerfile as an example because Docker is well known. A Docker File is a kind of txt file.

```dockerfile
FROM python:3.8.7-slim-buster

COPY . /app
WORKDIR /app
ENV PYTHONPATH=/app
ENV PYTHONUNBUFFERED=1

RUN pip install pip==21.2.4 && \
    pip install -r requirements.txt

CMD ["python", "main.py"]
```

In a DockerFile we can RUN anything, as much as we like. From a Docker File, an image is created with the command docker build.

## Image

![Another host pulls the image tree up to sshd, builds app2 on top and pushes it](figure:system/image-tree-share "The shared part is reused, and only the new layer is pushed.")

An Image is a template. You can create countless instances of the Template. An Instance of the Template is called a container runtime   

## Container

![Docker runs three containers on one host operating system, and a container ends when its process exits](figure:system/containers "Containers are isolated processes that share the host OS.")

It is an instance created from an Image. When the Container starts, the process starts, and when the process ends, the container ends too.


## Relationship

The relationship between them is as follows.

- Docker File -> Image -> Container
- Container -> Image

An Image is created from a Docker File, and a Container is created from an Image. But you do not necessarily have to start from a Docker file.  After doing some work in a Container, you can turn it into an Image using commit.

## Not install dependency

We saw that Container, DockerFile and Image have the relationship above, and that the starting point for creating a Container does not have to be a Dockerfile. Usually, running processes requires libraries of different versions. We install these using apt-get. A Container, however, already includes everything, with no need to install them. Put another way, an Image is a package of some software, and a process is created from this package. Apps that need different library versions can run on a single OS. You create a Container Instance from an Image, and when the work ends the Container disappears. If you delete the image, everything disappears. That is, you do not need to install any dependency.


# Docker

We confirmed that Images can be managed efficiently because of their Tree structure, and that Containers are isolated from one another. We also looked at the relationship between Dockerfile, Image and Container. Now let us connect all of these.

## Docker Host

![The Docker daemon on the host receives docker build, pull and run from the client and works with registry, images and containers](figure:system/docker-architecture "Docker architecture. Redrawn after [DataFlair](https://data-flair.training/).")

There is something called the Docker Host. Inside it there is an image cache, and there is also something called the Registry. The Docker Host gets only the bits it needs from the Registry through docker pull, and it also pushes to it. 

### Docker Push & Pull

docker pull checks how many of the parent nodes are in the Image cache. It then decides which derivatives it has to fetch to build the child nodes. Since the parent node is already in the image cache, it only has to fetch the nodes needed to build app.

docker push pushes to the registry only the difference from the tree in the Image cache. That is, it records a snapshot. (It is similar to git.) Everything except the difference is already in the registry, so only the difference is pushed.

Because it records snapshots like git, it has the advantage that creating another image from an image is fast.


## Docker Client

There is something called the Docker Client.  Simply put, the Docker Client is what performs Docker pull, Docker create, Docker run and Docker commit.

Inside the Docker Host there is something called a daemon, and the Docker Client talks to the daemon. The daemon then exposes an API to the Client. 

The Docker Client can be said to have 2 roles.

1. It manages the container lifecycle of the Docker Host.
2. It configures the Infrastructure of the Docker Host.

Here, we should pay attention to number 2. 

This is the same as saying that Docker manages the Network and Storage. I haven't learned about the Network part yet, so I will skip its explanation. 

### Storage

Docker's Storage is preemptible by default. When a Container ends, what you were working on inside it disappears too. Then can't we make it a persistent disk? In Docker, a Persistent disk is called a Volume. If you want a Container to keep (store) its data (or state) even after the Container's lifetime ends, you use a Volume.
