---
title: Network Cable
description: Networking Cable
publishedAt: '2022-02-03'
topics:
- Networking
series: computer-networking
language: ko
draft: false
legacyUrl: /network/Cable/
---

서로 연결이 된 많은 device들이 있습니다. 이 device들은 어떻게 연결이 되는 것일까요? 우리는 cable을 이용해서 연결하고 , 그 다음에 data를 전송합니다. 하지만, 여기에는 굉장히 많은 종류의 cable들이 있습니다.


# Cooper cable

Cooper cable은 여러 개의 wire pair로 이루어져 있는데, voltage의 차이로 binary data를 전송, 수신 합니다. 이 Cooper에도 Cat5,Cat5e,Cat6 등 여러 종류가 있는데, 이 종류별로 차이점이 있습니다. 

## Cooper Difference

physical characterstic 차이로 transfer rate , usable length 의 차이가 발생합니다 .

### how twisted

![꼬지 않은 pair, 느슨하게 꼰 pair, 촘촘하게 꼰 pair가 이웃한 wire의 pulse에서 받는 noise를 비교하는 그림](figure:network/twisted-pair "꼬임이 crosstalk을 줄이는 이유입니다. 이상적인 cable을 가정하고 계산했으며, 꼬지 않은 pair의 noise를 100 %로 두었습니다.")

twisted pair가 어떻게 배치되었는가에 따라서 , transfer rate가 달라집니다. 또한, 얼마나 외부 간섭에 대해 저항력이 있는지 달라지게 됩니다 . 현재는 , Cat5  에서 Cat5e , cat6 로 변화하는 추세입니다. 

### crosstalk

crosstalk란 wire가 여러개 있을 때 , 한 wire에서 발견된 전기 pulse가 다른 wire에 영향을 미치는 것입니다  .  이 cross talk는 Cat5e에서 Cat5보다 덜 발생합니다.  crostalk인해서 receiving end는 network error를 일으키는 data를 이해할 수 없습니다. higher level protocol에서 missing data를 감지하고 다시 전송하는 solution이 존재하지만, 시간이 너무 오래 걸립니다.

Cat5e에서는 cross talk가 덜 발생하기에 재전송률이 줄어듭니다. 즉, 평균적으로 더 많은 데이터를 보내게 됩니다. 성능은 Cat5,Cat5e,Cat6 순으로 숫자가 클 수록 좋습니다. 하지만, cable의 길이는 숫자가 작을수록 더 깁니다.


# Fiber Cable

사람 머리 두께의 유리로 만들어진 cable입니다. 빛을 전송합니다. Cooper cable이 voltage 차이로 0,1을 표현하지만, fiber cable은 light의 pulse로 0,1을 표현합니다. Fiber는 전자간섭이 많은 곳에서 사용합니다. Cooper를 사용하면 cross talk가 일어나지만 fiber cable은 정상적이라면 일어나지 않습니다.  

## Fiber vs Cooper in performance perspective

속도는 Fiber 가 Cooper보다 더  빠르고 , 전송거리도 상대적으로 data loss 없이 cooper보다 더 먼 거리를 전송할 수 있습니다. 하지만, Fiber는 Cooper에 비해 더 비싸고 , 더 부서지기 쉽습니다.
