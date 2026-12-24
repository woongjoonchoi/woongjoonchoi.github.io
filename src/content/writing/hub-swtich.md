---
title: Hub and Switch
description: Network System device
publishedAt: '2022-02-15'
topics:
- Networking
series: computer-networking
language: ko
draft: false
legacyUrl: /network/hub-swtich/
---

![cable 하나로 연결된 두 device에서 시작해 device가 늘 때마다 필요한 cable 수가 1, 3, 6, 10, 15개로 늘어나는 그림](figure:network/point-to-point "모든 device를 point-to-point로 연결하면 cable이 빠르게 늘어납니다.")

cable이 있으면 point-to-point 연결이 가능하다. 하지만, 이는 더 많은 유저들을 연결할 때 Point-to-Point 만으로는 한계가 있다. 이를 가능하게 해주는 것이 Hub,Switch이다.


# Hub

![Hub가 Workstation 1의 frame을 나머지 모든 Workstation에 내보내고, 받을 대상이 아닌 쪽은 버리는 그림](figure:network/hub-flood "Hub는 받은 신호를 모든 port로 내보냅니다. Coursera의 그림을 다시 그렸습니다.")


Hub 는 여러 Node들을 연결하는 Physical Layer의 Device이다 .

![두 Workstation이 동시에 전송해 Hub에서 data가 충돌하고, 모두 기다린 뒤 하나씩 다시 전송하는 그림](figure:network/hub-collision "Collision domain: 동시에 보내면 data가 깨지고 재전송을 기다려야 합니다. Coursera의 그림을 다시 그렸습니다.")

하지만, Hub는  data를 전송하면 모든 node가 이 data를 수신하게 된다. 따라서, 한번에 여러 node들이 data를 전송하게 되면 이 data가 corrupt된다. 이를 Collision domain이라고 한다.  

복수의 system이 data를 전송할려 하면 전기 pulse가 cable에 영향을 끼친다. Collision domain이 발생하게 되면 , data를 재전송해야 하므로 재전송하는동안 기다려야 한다. 

이것이 Hub가 잘 쓰이지 않는 이유입니다 .


# Switch

![Switch가 frame의 destination 주소를 표에서 찾아 해당 port로만 보내서 두 전송이 동시에 이루어지는 그림](figure:network/switch-forward "Switch는 destination의 port로만 전송합니다. Coursera의 그림을 다시 그렸습니다.")

Switch는 DataLink Layer의 device이다. 

Switch는 Ethernet protocol을  검사할 수 있다.  따라서,이 data가 어떤 source로 부터 왔으며 어떤 destination으로 가는지 알 수 있다. 따라서, 모든 system에 전송하지 않고 destination에만 전송하게 된다. 


collsion domain이 줄어들어 재전송률이 줄어든다. 


# Reference

[Hubs and Switches  Coursera](https://www.coursera.org/learn/computer-networking/lecture/8rMWU/hubs-and-switches)
