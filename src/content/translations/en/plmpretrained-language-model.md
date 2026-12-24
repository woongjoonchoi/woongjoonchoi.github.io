---
title: 'Pretrained Language Model'
description: 'PLM'
---

## PLM (Pretrained Language Model)

PLMs (Pretrained Language Models) with billions of parameters are shared as open source. Since Bert appeared, there have been continued attempts to learn representations of language and fine-tune them for various downstream tasks. And large research institutions (e.g. Google, DeepMind, OpenAI…. etc) keep publishing large PLMs in papers. I also used to think that I should know how to build a large PLM, but lately I have changed my mind. Various PLMs are already shared with the world as open source. Their modules are similar, but the configurations they were trained with and the tasks they learned are different. On top of that, training a PLM causes enormous CO2 emissions. The earth's carbon problem is serious enough already, and if everyone tries to build a Pretrained Model amid the AI boom, it will get even worse. If you know the differences between the models well, you can find a solution that fits your situation without training a PLM. (This post uses lecture material from the 2nd cohort of Naver BoostCamp AI Tech.)

2021-12-27 Only Bert, Roberta and GPT2 written

## Bidirectional Encoder

![BERT uses only the encoder of the Transformer; the decoder is greyed out.](figure:transformer/bert-encoder "The part of the Transformer that BERT uses. Redrawn after [Attention Is All You Need](https://arxiv.org/abs/1706.03762).")

The Bidirectional Encoder takes only the Encoder part of the original Transformer structure. First, let us look at the most representative one, Bert.

### Bert

![A CLS token and two sentences enter BERT, and the output at CLS predicts whether the second sentence follows the first.](figure:transformer/bert-input "Next Sentence Prediction in BERT. The probabilities are made up.")

Bert (Bidirectional Encoder Representations from Transformers) is, as mentioned above, a model built with the Encoder structure of the Transformer. It performed the Next Sentence Prediction Task, in which Sentence1 and Sentence2 are given as input and the model guesses whether the two sentences are consecutive. 

![An encoder restores a picture with holes and a sentence with MASK tokens.](figure:transformer/masked-lm "Masked language model. Based on a picture in the BoostCamp course material.")

It also performs a task in which Masks are put on tokens and the model predicts them. This image is taken from the BoostCamp lecture material. In terms of images, it is like punching holes and having the model restore them. However, it is hard to say that Bert's Masked Token Prediction achieved a true Bidirectional Encoder, because the predictions of the Mask tokens are independent. Let me give an example to explain this.

```python
A = ['일론' ,'머스크는'  ,'테슬라의' ,'Co-Founder이다' ]
Masked_A [ 'MASK' , 'MASk' ,'테슬라의' ,'Co-Founder이다' ]
```

When two tokens are masked like this, `'일론'` ("Elon") and `'머스크는'` ("Musk") are each predicted independently. In reality, when the first word is `'일론'`, the probability that the next word is `'머스크는'` will be high. In other words, `'일론'` and `'머스크는'` are not independent, but they are predicted independently. Nevertheless, Bert can be called a sensational model, because it showed good performance on various downstream tasks when it first came out.  

```python
 A = ['일론' ,'주커버그는' '테슬라의' , 'Co-Founder이다' ]
```

Bert also replaces tokens at random. This is called random replacing.   

Bert randomly selected 15% of the tokens in the input sequence; 80% of those were replaced with a mask, 10% were randomly replaced, and 10% were left unchanged. 

In other words, to say it again, Bert performed Next Sentence Prediction and the Masked LM task as its pretraining tasks.

### Roberta

Roberta (A Robustly Optimized BERT Pretraining Approach) is a model that considers how Bert should be trained.

| Bert          | Roberta         |
| ------------- | --------------- |
| NSP           | WithoutNSP      |
| 128           | 512             |
| Fixed Masking | Dynamic Masking |
| 256           | 2K ,8K          |
| 16gb          | 160gb           |

- First, the Roberta paper removed the NSP task from pretraining, based on papers that questioned whether the NSP task is important for Bert's performance. 
- Also, while bert trained 90% of the data with token sequences of length 128, roberta trained with token sequences of length 512. 
- While Bert was trained to predict the same Mask tokens in every epoch with Fixed Masking, Roberta used Dynamic Masking, which changes the Mask positions in every epoch. 
- While Bert used a batch size of 256, roberta used batch sizes of 2K and 8K.
- Bert is said to have used about 16gb, but Roberta used a 160gb corpus. This leads to more data and more training time.


Dev set, single-task single models:

| | MNLI | QNLI | QQP | RTE | SST | MRPC | CoLA | STS | WNLI | Avg |
|---|---|---|---|---|---|---|---|---|---|---|
| BERT-LARGE | 86.6/- | 92.3 | 91.3 | 70.4 | 93.2 | 88.0 | 60.6 | 90.0 | - | - |
| XLNet-LARGE | 89.8/- | 93.9 | 91.8 | 83.8 | 95.6 | 89.2 | 63.6 | 91.8 | - | - |
| RoBERTa | **90.2/90.2** | **94.7** | **92.2** | **86.6** | **96.4** | **90.9** | **68.0** | **92.4** | **91.3** | - |

Test set, ensembles (from the leaderboard as of July 25, 2019):

| | MNLI | QNLI | QQP | RTE | SST | MRPC | CoLA | STS | WNLI | Avg |
|---|---|---|---|---|---|---|---|---|---|---|
| ALICE | 88.2/87.9 | 95.7 | **90.7** | 83.5 | 95.2 | 92.6 | **68.6** | 91.1 | 80.8 | 86.3 |
| MT-DNN | 87.9/87.4 | 96.0 | 89.9 | 86.3 | 96.5 | 92.7 | 68.4 | 91.1 | 89.0 | 87.6 |
| XLNet | 90.2/89.8 | 98.6 | 90.3 | 86.3 | **96.8** | **93.0** | 67.8 | 91.6 | **90.4** | 88.4 |
| RoBERTa | **90.8/90.2** | **98.9** | 90.2 | **88.2** | 96.7 | 92.3 | 67.8 | **92.2** | 89.0 | **88.5** |


The paper says that the results came out as above.

## Autoregressive Decoder


### GPT2


## Encoder-Decoder


### XLM


### T5
