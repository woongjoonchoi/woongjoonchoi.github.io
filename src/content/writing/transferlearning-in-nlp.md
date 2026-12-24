---
title: TransferLearning in NLP
description: DeepLearning.ai nlp course
publishedAt: '2021-11-20'
topics:
- Deep Learning
- NLP
language: ko
draft: false
legacyUrl: /deeplearningainlp%20qa/transferlearning-in-nlp/
---

## 개요

deeplearning.ai 의 NLP 특화 과정의 일부를 듣고 기록하는 것입니다. 본 글은 상업적인 목적으로 작성하는 것이 아니기 때문에 , deeplearning.ai 의 post를 이용하도록 하겠습니다.


## QA task

Qa task는 크게 2가지 방법으로 문제를 해결합니다. 

### 1.Context-based QA

![모델이 질문과 context를 함께 읽고 context 안에서 답인 3월 14일을 표시한다.](figure:nlp/qa-context "Context-based QA. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

context-based는 ***<u>Question</u>*** 과 ***<u>context</u>***  가 동시에 주어지면 Model에서 이를 읽고 정답을 찾아내는 것입니다.

### 2. Closed Domain QA

![모델이 context 없이 질문만 받고 답을 낸다.](figure:nlp/qa-closed-book "Context가 없는 closed-book QA. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

이는 ***<u>question</u>***이 주어지면 바로 정답을 찾아내는 것입니다.   PLM이 학습한 데이터의 양이 방대해서 ***<u>context 없이</u>*** 정답을 찾아낼 수 있습니다. 


## Transformer 기반 PLM

![강의 리뷰로 학습한 모델이 같은 종류의 새 리뷰에 별점을 매긴다.](figure:nlp/classical-training "한 task만을 위한 학습. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

기존의 NLP는 각 task의 특화되도록 parameter를 학습해왔기에 downstream task  가 불가능했습니다. 

![영화 리뷰로 pre-training한 weight를 question answering 학습의 출발점으로 쓴다.](figure:nlp/transfer-tasks "Sentiment classification에서 question answering으로 옮기는 transfer learning. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

하지만, Transformer,더 정확히는 Bert 등장 이후에는 ***<u>Fine-tuning</u>***이  가능해졌습니다. 위의 예시는, Sentiment Classification으로 pre-training을 한후 downstream task로 QA를 푸는 예시입니다.


## Bert, T5

![Uni-directional 모델은 앞의 단어만, bi-directional 모델은 앞뒤의 단어를 모두 본다.](figure:nlp/bi-context "한 단어를 이해할 때 쓰는 문맥. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

Bert의 특징은 ***<u>Bi-directional</u>*** 이라는 것입니다. Bert는  Transformer 가 Encoder-Decoder 형식인것에 비해 Encoder만을 사용하여 ***<u>attention mask</u>***를 적용하지 않습니다.


![왼쪽은 task마다 모델이 따로 있고, 오른쪽은 한 모델이 리뷰 평가와 질문 답변을 모두 한다.](figure:nlp/single-multi "Single task와 multi task. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

기존의 모델은 ***<u>한 모델당 하나의 task</u>***를 할 수 있습니다. 하지만 , T5는 한 모델이 classification , QA 등등 ***<u>multi task</u>***를 하는 multi task model입니다.


![영어 Wikipedia는 약 13 GB, C4는 약 800 GB다. 사각형 하나가 1 GB다.](figure:nlp/corpus-size "영어 Wikipedia와 C4의 크기. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

T5는 800GB나 되는 데이터를 사용했고, 일반적으로 데이터가 많을 수록 좋은 performance를 보여주기에 T5의 성능이 더욱 더 좋습니다.


## TransferLearning in NLP

NLP에서 transferlearning은 여러 case로 나눌 수 있습니다.


![Transfer 방법, pre-train 데이터, pre-training task라는 세 가지 선택을 ELMo, GPT, BERT의 예로 보여 준다.](figure:nlp/transfer-options "Transfer learning의 세 가지 선택. 예로 든 모델은 새로 추가했습니다.")


우선 ***<u>Feature-based, Fine-tuning</u>***의 차이부터 살펴보겠습니다.


### Feature based vs Fine-tuning

![Feature-based는 embedding을 꺼내 새 모델에 넣고, fine-tuning은 같은 모델을 이어서 학습한다.](figure:nlp/feature-vs-fine-tuning "Feature-based와 fine-tuning. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

Feature-based는 word embedding 모델을 pre-training 한뒤 다른 Model에서 ***<u>embedding layer</u>***로 사용하는 것입니다. 

Fine-tuning은 ***<u>어떤 task에 대하여 Pre-train</u>***을 한 다음에 Downstream task를 정한후 ***<u>fine-tuning</u>*** 하는 것입니다. 

### Fine-tuning

![영화 리뷰로 학습한 layer는 freeze하고, class가 5개인 새 output layer만 강의 리뷰로 학습한다.](figure:nlp/add-layer "Output layer를 바꾸는 fine-tuning. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

Fine-tuning을 할 때는 모든 layer를 freeze를 풀고 훈련시키는 것이 아니라 ***<u>output layer의 freeze</u>***만을 해제한 후에 학습을 합니다.

![점 10개로 학습한 모델보다 점 120개로 학습한 모델이 실제 곡선에 더 가깝다.](figure:nlp/data-performance "데이터 양과 성능. 7차 다항식을 실제로 학습한 작은 예제이며, 언어 모델의 결과가 아닙니다.")

일반적으로 Data가 많을 수록 pre-training의 성능이 높습니다.


### self-supervised learning

![텍스트를 label이 있는 것과 없는 것으로 나누면 없는 쪽이 훨씬 많다.](figure:nlp/labeled-unlabeled "Label이 있는 텍스트와 없는 텍스트. 비율은 설명을 위한 값입니다.")

세상에는 unlabeled text data가 labeled text data보다 더 많습니다. 

![Label이 없는 문장에서 마지막 단어를 가려 target으로 쓰고, 예측의 loss로 모델을 update한다.](figure:nlp/self-supervised "Self-supervised learning. 예측과 확률은 설명을 위한 값이고 loss는 −ln p입니다.")

따라서, self-supervised task인  masked language model을 학습합니다.  

![Pre-training한 모델 하나를 복사해 translation, summarization, Q&A에 맞춰 각각 fine-tuning한다.](figure:nlp/downstream-tasks "Downstream task마다 하는 fine-tuning. deeplearning.ai 강의의 그림을 다시 그렸습니다.")

그런 다음, 원하는 downstream task에 대하여 fine-tuning을 진행합니다.
