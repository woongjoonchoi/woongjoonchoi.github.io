---
title: CI(Continuous Integration)
description: Continuous integratoin
publishedAt: '2022-01-01'
topics:
- Software Engineering
series: git-and-ci
language: ko
draft: false
legacyUrl: /ci/cd/Why-CI/
---

CI에 대해 한번 다뤄보았습니다. github action에 대해서 간단하게 적을 수 있을거라 생각했는데, 생각보다 내용을 더 자세하게 다루는게 좋을거 같다고 생각되어서 다른 글에서 githb action을 자세하게 다루고, 이번 글에서는 간단히 소개만 하도록 하겠습니다.

## Why CI 

개발자들은 여러 개발자가 팀을 이루어서 프로젝트를 진행하게 됩니다. Alice, Bob이 서로 간에 소통없이 자기가 담당하는 기능을 개발해서 6개월 후에 만났습니다. 이제 , 서로가 만든 코드를 프로젝트 main branch 에 병합을 할려 합니다. merge가 되지 않습니다. 서로의 코드가 충돌을 일으킵니다.

* Alice, Bob : 무엇이 문제지?? 
* Alice : 내 로컬에서는 잘 돌아갓어  . 
* Bob : 나도야 !!
* 둘은 서로의 코드를 비교합니다.
* Alice : 뭐야, 나 이 함수 삭제 했는데 , 니 코드에는 이게 있네
* Bob : 아니 !!!! 언제 삭제했어?? 나 이 함수 필요한데 !
* Alice : 필요없으니까 삭제했지, 왜 안 물어봤어!!!???

이를 계속 반복해서 어떻게든 코드를 merge하게 됩니다. 이러한 상황을 가르켜 *merge hell* 이라고 합니다. 되게 , 옛날에 있엇던 일인데, 사실 저도 부스트캠프 2기 최종프로젝트를 하면서 이와 같은 현상을 경험했습니다. 이것을 방지할려면 어떻게 해야할까요? ***기능을 작은 단위로 나누어 기능을 만들때 마다 주기적으로 main branch에 merge 합니다.*** 

- Alice (3줄을 작성후): 음, 잘 돌아가네 . main branch 에 merge해야지 .
- Alice : Bob, 기능 추가 했어 . 코드 최신화해
- Bob : 알았어 .(그리고는 , Bob은 main branch에서 code를 pull 해서 최신화합니다.)

이렇게 하면 코드는 항상 최신 버전을 유지합니다. (이러한 버전을 관리하는 것도 중요한데 , 이는 다른 글에서 다루도록 하겠습니다. ) .따라서, main branch에 merge를 할 때 충돌도 적게 일어납니다. ***"한번에 아프게 맞으면 회복이 안되니까 덜 아프게 많이 맞는다."*** 이게 바로 Continuos Integration 입니다.

### CI automation

Alice가 새로운 기능을 만드는 상황을 예시로 들어보겠습니다.

- Alice : (3줄을 작성후)새로운 코드를 작성했으니 Mike 불러야겠다. Mike 이거 test좀 해줘 !!
- Mike : Alice 코드 나한테 보내주면 test해줄게. 일단 코드를 build해야지
- Mike : (Build 성공후) 음, Build는 성공했고 , 다음에는 unit test를 해야지 .
- Mike  :(Unit Test 실패) 실패했네 .   코드가 충돌 나는데 , 최근에 Alice랑 Bob이 이 코드를 수정했었네. 둘을 불러야겠따.
- Mike :(이메일 ) To, Alice , Bob , 다른 팀원 : Alice,Bob의 코드가 충돌이 나서 test가 실패합니다.

이렇게 매번 build 하는 반복적인 과정을 자동화 시키면 반복적인 작업에 대한 시간을 줄일 수 있습니다. Server에 자동화 된 tool을 설정해서 새로운 코드를 작성하면 Build-Test의 과정을 자동적으로 진행하도록 합니다.성공하면 merge를 합니다. 이것이, 실패하거나 성공하면 팀원들에게 알람이나 이메일이 가도록 설정할 수 있을 것입니다. 

  

## github action

![image](https://user-images.githubusercontent.com/85585681/147851770-4ff9772f-9cf4-4bef-95a2-66278f14ce4e.png)

github에서는 이러한 CI/CD pipeline을 자동화 할 수 있는 service를 제공합니다. 바로, github action이라는 service입니다.

Pull Request옆에 Actions가 있음을 확인할 수 있습니다.

![image](https://user-images.githubusercontent.com/50165842/147851812-18db5494-b458-40ec-861d-f66125404ebc.png)

Github Actions에 들어가면 원하는 Action의 workflow를 선택할 수 있습니다. 

![image](https://user-images.githubusercontent.com/50165842/147851828-52de9fe9-f397-4f87-868a-4c9135af5bfb.png)

이미 workflow가 존재하면 New Workflow로 추가하고 싶은 workflow를 추가할 수 있습니다.

![YAML 파일 안에서 workflow가 job을, job이 step을, step이 action을 포함하는 그림](figure:git/workflow-nesting "Workflow, job, step, action의 포함 관계")

github action은 이러한 workflow라는 것으로 이루어져 있습니다.

### workflow

![image](https://user-images.githubusercontent.com/50165842/147851897-3f0d8a59-a187-43c6-a03c-65b640902a27.png)

가장 최상위 개념입니다. 여러 Job으로 구성이 되어집니다. Workflow는 `.github.workflows` 디렉토리에 `yaml`파일로 저장이 됩니다.

### Event


![image](https://user-images.githubusercontent.com/50165842/147851972-b9ed5f62-8cc1-4601-8e2d-93a8df31dce9.png)

on 이라는 key에 workflow를 trigger하는 event를 정의합니다.(어떤 습관을 발생시키는 cue라 봐도 괜찮습니다.) 여기서 정의할 수 있는 event는 push, pull_request 가 있습니다. 

여기 코드에는 안적혀있지만, schedule 옵션을 사용하면 언제 실행될지도 정할 수 있습니다. 이러한 다양한 옵션들은 github documentatino에 상세히 적혀있습니다. 자신이 필요한 기능이 있나 찾아보고 적용하면 좋을거 같습니다.

### jobs

job은 runner에서 실행되는 step의 조합입니다. 이 job들은 순차적으로 실행되도록 혹은, 병렬적으로 실행되도록 지정할 수 있습니다.


### step

step은  job에서 실행되는 개별 작업들입니다. Action을 실행하거나 shell command를 실행합니다. step안에서는 서로 data를 공유할 수 있습니다.

### action

action은 workflow안에 속해있는 가장 작은 단위입니다.  Workflow의 가장 작은 단위입니다. 여러  step을 job을 생성하기 위해 묶은 개념입니다.


## Reference

[What is Continuous Integration? - YouTube](https://www.youtube.com/watch?v=1er2cjUq1UI)

[CI/CD 5분 개념 정리 (현업에서 쓰는 개발 프로세스) - YouTube](https://www.youtube.com/watch?v=0Emq5FypiMM&t=193s)

BoostCourse AITech CI/CD 에 githubaction을 곁들인 by Socar AI Lead 변성윤

[DevOps Engineering Course for Beginners - YouTube](https://www.youtube.com/watch?v=j5Zsa_eOXeY&t=2157s)

[DevOps CI/CD Explained in 100 Seconds - YouTube](https://www.youtube.com/watch?v=scEDHsr3APg)

[GitHub Actions로 개발 주기 자동화 | ep2-2. GitHub Actions 소개 | 애저듣보잡 - YouTube](https://www.youtube.com/watch?v=9OCy-KNetws)
