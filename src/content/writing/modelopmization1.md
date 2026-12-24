---
title: ModelOptimization Introduction
description: Boostcampai model optimziation 1
publishedAt: '2021-11-23'
topics:
- Machine Learning
language: ko
draft: false
legacyUrl: /modeloptimization/modelopmization1/
---

이 자료는 필자가 만든 자료가 아닌 부스트코스 ai tech 2기 교육자료임을 명시합니다. 이 자료는 상업적으로 이용할 수 없습니다.


## 모델 경량화란?


**On-device AI**

- Vision: text recognition, image labeling, barcode scanning, object detection and tracking, face detection
- Natural language: language identification, smart reply, on-device translation
- 대상 기기: 스마트폰, 스마트워치, 그 밖의 IoT 기기
- 제약: 전력 사용량(배터리), RAM 사용량, 저장 공간, 컴퓨팅 파워


기존의 ai는 외부 서버(ex클라우드) 에 데이터를 전송하여 추론을 한후 다시 단말기기(edge-device)에 전달하여 결과를 보여주는 방식이였습니다. 이는 , 단말기기(ex,스마트폰,센서 etc)의  ***<u>컴퓨팅 파워 , 램 사용량 , 저장공간 , 저전력사용(수명)</u>***   등의 ***<u>제약사항</u>*** 으로 인해 어쩔수 없는 선택이였습니다. 하지만, 요새 많은 기업들은 on-device ai 에 집중하고 있습니다.  그 이유는 아래와 같습니다.

> 1. low latency
>
>    클라우드 에 전송하고 결과를 다시 받는 과정을 거치지 않고 edge-device내에서 직접 연산을 수행하기 때문에 지연시간이 상대적으로 적어지게 됩니다.
>
> 2. 보안
>
>    클라우드로 모든 데이터가 집결되기 때문에 , 중앙화로 인한 보안문제가 이슈가 되는데 , 제 개인적인 생각으론 이건 클라우드 서비스를 제공하는 회사의 보안 기술 레벨에 따라 다르지 않을까 싶습니다.
>
> 3. 서버의 에너지사용량
>
>    대용량의 서버가 운용이 되다보면 그 서버들이 단말기에서 수집한 데이터를 갖고있어야 하는 경우도 있고 ,이를 항상 켜놓은다면 이에 따른 ***<u>탄소 배출량</u>***도 어마어마할 것입니다.


## 경량화의 여러 분야

경량화의 여러 분야를 소개해보도록 하겠습니다.


### Efficient Architecture design

![image](https://user-images.githubusercontent.com/50165842/143047428-7f4ded62-4453-4f57-8fd8-8c05de8d75e4.png)


매년 여러 아키텍쳐들이 쏟아져 나오는데 , 이 중 오른쪽에 보이는 SqueezeNet이 파라미터 대비 성능이 가장 좋다고 합니다. 저도 안써봐서 딱히 할말은 없네요.

#### AutoML, Neural Architecture Search

![Controller가 확률에 따라 architecture를 뽑고, child network의 accuracy로 다시 controller를 갱신하는 반복 과정.](figure:compress/nas-loop "Neural architecture search. Accuracy는 만든 예시이고, controller의 학습은 실제로 계산했습니다. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")

위 그림은 ***<u>모델을 찾는 네트워크</u>***를 학습을 시키는 것입니다. 

모델을 찾는 네트워크가 모델을 제안하고 , 학습을 통해 accuracy를 구하고 , 이 accuracy로 모델을 찾는 네트워크를 학습하는 iterative 한 방식으로 작동합니다.

![탐색으로 찾은 normal cell과 reduction cell에서 데이터가 여러 연산과 add, concat을 지나는 그림.](figure:compress/nasnet-cells "탐색으로 찾은 두 cell의 구조. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")


결국 이 과정이 진행 되다 보면 왼쪽은 사람이 이해할 수 있는 직관적인 아키텍쳐 였지만, 오른쪽의 모델과 같은 ***<u>직관적인지는 않지만 성능은 더 좋은 모델</u>***을 찾아내게 됩니다.


#### Netowrk Pruning

![작은 weight의 연결부터 제거한 뒤 중요도가 낮은 neuron을 통째로 제거해 weight가 38개에서 15개로 줄어드는 과정.](figure:compress/network-pruning "Synapse pruning과 neuron pruning. Weight는 예시 값입니다. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")


이는 모델이 추론하는데 중요도가 낮은 파라미터를 제거하는것입니다. 예를들어, L2 norm이 크면, 그 weight의 모델이 끼치는 영향력이 크다는 것을 의미하고 , parameter에 대한 loss gradient가 크면 , parameter에 따라서 ,loss값이 잘 변한다는 의미이므로 중요하다고 기준을 잡을 수도 있습니다.


![Scaling factor가 0에 가까운 채널을 통째로 제거해 작은 network를 만드는 과정과, structured와 unstructured pruning의 모양 비교.](figure:compress/structured-pruning "Structured pruning. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")

Structured Pruning은 ***<u>파라미터 그룹 단위</u>***를 기준으로 하는 pruning입니다. 예를들어, conv network에서의 conv layer가  중요도를 계산했을 때 중요하지 않은  것들을 지울 수 있습니다. 

![3 × 9 sparse 행렬을 읽으며 0이 아닌 weight, index, R_pointer, offset 목록으로 압축하는 과정.](figure:compress/sparse-compression "Sparse 행렬의 압축. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")

pruning을 진행할 수록 matrix는 sparse 하게 되는데 ,device 상에서는 이를 compress 한 정보만을 들 고 있습니다. 여기서 , matrix를 다시 복원해서 계산할 수도 있고 , 아니면 compress 된 정보를 연산에 사용할 수 있습니다.후자의 경우에 대한 ***<u>알고리즘을 잘 짠다면 굉장히 효율적</u>***일 것입니다.


#### Knowledge distillation


![같은 입력에 대한 teacher의 soft target과 실제 label로 student를 학습시켜 분포가 teacher와 비슷해지는 과정.](figure:compress/distillation "Knowledge distillation. Logit은 예시 값이고, student의 학습은 실제로 계산했습니다. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")

이건 아직 잘 모르겠습니다. 다시 알게되면 수정해서 올리겠습니다.


Loss는 두 부분으로 구성됩니다.

1. Student network와 ground truth label의 cross-entropy
2. Teacher network와 student network의 inference 결과에 대한 KLD loss

$$
\mathcal{L}_{KD} = (1-\alpha)\,CE(\hat{y}^S, y) + \alpha T^2\,KL\big(\sigma(\hat{y}^T/T),\, \sigma(\hat{y}^S/T)\big)
$$

$T$는 large teacher network의 출력을 smoothing(soften)하는 역할을 하고, $\alpha$는 두 loss의 균형을 조절하는 parameter입니다.


#### Matrix/Tensor decomposition


![12 × 12 × 3 tensor를 vector 세 개의 outer product로 하나씩 근사해 오차를 줄이는 과정.](figure:compress/cp-decomposition "CP decomposition. 예시 tensor를 실제로 분해한 결과입니다. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")

![일반 convolution을 1 × 1, d × 1, 1 × d, 1 × 1의 네 단계로 나누어 weight가 36,864개에서 4,288개로 줄어드는 비교.](figure:compress/cp-convolution "Convolution에 적용한 CP decomposition. 크기는 예시입니다. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")


이것도 잘 모르겟어요.. ㅠㅠ


#### Network Quantization

![Float32 행렬곱을 int8로 quantize해 계산하고 다시 dequantize했을 때 원래 결과와 조금 다른 값이 나오는 과정.](figure:compress/quantization "Int8 quantization. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")


데이터의 ***<u>비트 수를 줄여서</u>*** 연산을 수행하면 차지하는 메모리의 수가 줄어들기 때문에 효율적이게 됩니다.하지만,

비트를 변환한 후 다시 변환하게 되면 , 결과값이 달라지게 됩니다. 하지만 , 이러한 ***<u>Quantization Error에 대해서 robust하게 작동한다는 것이 경험적으로 밝혀져 있다</u>***.   


- 크기: 감소
- 성능(accuracy): 일반적으로 약간 하락
- 속도: hardware 지원 여부와 사용하는 라이브러리에 따라 다름(향상되는 추세)

Int8 quantization의 예시입니다(CPU inference, 속도는 Pixel 2 스마트폰에서 측정).

| Model | Top-1 accuracy (original) | Top-1 (post training quantized) | Top-1 (quantization aware training) | Latency, original (ms) | Latency, post training quantized (ms) | Latency, quantization aware training (ms) | Size, original (MB) | Size, optimized (MB) |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Mobilenet-v1-1-224 | 0.709 | 0.657 | 0.70 | 124 | 112 | 64 | 16.9 | 4.3 |
| Mobilenet-v2-1-224 | 0.719 | 0.637 | 0.709 | 89 | 98 | 54 | 14 | 3.6 |
| Inception_v3 | 0.78 | 0.772 | 0.775 | 1130 | 845 | 543 | 95.7 | 23.9 |
| Resnet_v2_101 | 0.770 | 0.768 | N/A | 3973 | 2868 | N/A | 178.3 | 44.9 |


어떤 경우는 , int 로변환해도 특정 cpu에서 속도가 느려지는 경우도 있다고 한다. 하드웨어마다 천차만별이다. 


#### Network Compiling


![image](https://user-images.githubusercontent.com/50165842/143059389-d8310fd6-09c2-46b4-90fc-c18cdfe10689.png)

사실상 ***<u>속도에 가장 큰 영향</u>***을 미친다. 자세하게 다루기엔 어려운 분야이다.

![입력 graph의 conv와 relu 쌍 두 개가 rule에 따라 연산 하나로 합쳐지는 과정.](figure:compress/layer-fusion "Rule 기반의 graph optimization. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")


pre-defined된 rule이 tf-lite에는 200개가 있다고 합니다. 제가 정확히 이해햇는지는 모르겟지만, tf-lite의 conv는 기존의 convolution연산을 수행하면서 clamping연산(relu)을 같이 하도록 하는것 입니다. 라고 이해했습니다. tf-lite의 convolution을 수행하면 기존의 convolution 연산후 relu연산을 하는것과 같다고 이해가 됩니다.


![Framework 6개와 하드웨어 6종류를 잇는 선이 하나씩 늘어나 36개 조합이 되는 그림.](figure:compress/deploy-combinations "하드웨어와 라이브러리 이름은 예시입니다. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")


문제는  프레임워크도 다양하고 , 적용해야할 하드웨어의 조합도 많습니다. 이러한 하드웨어들의 코어,유닛수,instruction set, 가속 라이브러리가 달라서 문제가 발생합니다.


![1 × 1 conv를 3 × 3으로 키운 뒤 conv, add, relu를 차례로 합쳐 graph가 연산 두 개로 줄어드는 네 단계.](figure:compress/fusion-steps "최종 graph는 V100에서 30% 빠르지만 K80에서는 10% 느립니다. 부스트캠프 AI Tech 강의 자료의 그림을 다시 그렸습니다.")  


같은 하드웨어 회사임에도 성능의 차이가 발생한다고 합니다. 위예시는 , V100 ,K80에서의 compile 성능차이를보여줍니다.

![image](https://user-images.githubusercontent.com/50165842/143059792-5239b4a7-7077-4d32-9459-86656782ce54.png)

software 2.0(AutoML)로 좋은 graph fusion을 찾아내고자 하는 시도가 있습니다. Compile의 경우 성과가 있지만, 앞에서 보았던 문제점들이 있습니다.


경량화의 전체 과정은 다음과 같습니다.

1. 경량 모델 탐색(AutoML)
2. 찾은 모델 쪼개기(Tensor Decomposition)
3. 쪼갠 모델 꾸겨넣기(Quantization & Compile)


이상입니다.
