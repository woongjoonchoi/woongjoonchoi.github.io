---
title: 'Transfer Learning in NLP'
description: 'DeepLearning.ai nlp course'
---

## Overview

These are my notes from taking part of the NLP specialization by deeplearning.ai. Since this post is not written for commercial purposes, I will use posts from deeplearning.ai.


## QA task

A QA task is solved in broadly 2 ways. 

### 1.Context-based QA

![The model reads a question and a context and marks the answer, March 14, in the context.](figure:nlp/qa-context "Context-based QA. Redrawn after the deeplearning.ai course.")

In context-based QA, the ***<u>question</u>*** and the ***<u>context</u>*** are given together, and the Model reads them and finds the answer.

### 2. Closed Domain QA

![The model receives only a question, without a context, and gives the answer.](figure:nlp/qa-closed-book "Closed-book QA, without a context. Redrawn after the deeplearning.ai course.")

Here, given a ***<u>question</u>***, the model finds the answer right away. Because the amount of data the PLM was trained on is vast, it can find the answer ***<u>without context</u>***. 


## Transformer-based PLM

![A model trained on course reviews rates a new review of the same kind.](figure:nlp/classical-training "Training for a single task. Redrawn after the deeplearning.ai course.")

Conventional NLP trained parameters to be specialized for each task, so downstream tasks were not possible. 

![Weights pre-trained on movie reviews are the starting point for training on question answering.](figure:nlp/transfer-tasks "Transfer learning from sentiment classification to question answering. Redrawn after the deeplearning.ai course.")

But after the Transformer, or more precisely Bert, appeared, ***<u>Fine-tuning</u>*** became possible. The example above pre-trains on Sentiment Classification and then solves QA as the downstream task.


## Bert, T5

![A uni-directional model sees only the words before, a bi-directional one the words on both sides.](figure:nlp/bi-context "The context used for one word. Redrawn after the deeplearning.ai course.")

The characteristic of Bert is that it is ***<u>Bi-directional</u>***. While the Transformer has an Encoder-Decoder form, Bert uses only the Encoder and does not apply an ***<u>attention mask</u>***.


![Left, one model per task; right, one model that both rates reviews and answers questions.](figure:nlp/single-multi "Single task and multi task. Redrawn after the deeplearning.ai course.")

Conventional models can do ***<u>one task per model</u>***. T5, however, is a multi task model in which one model does ***<u>multiple tasks</u>*** such as classification and QA.


![English Wikipedia has about 13 GB, C4 about 800 GB; one square is 1 GB.](figure:nlp/corpus-size "The size of English Wikipedia and of C4. Redrawn after the deeplearning.ai course.")

T5 used as much as 800GB of data, and since more data generally gives better performance, T5 performs even better.


## Transfer Learning in NLP

Transfer learning in NLP can be divided into several cases.


![Three choices, the kind of transfer, the pre-training data and the pre-training task, shown for ELMo, GPT and BERT.](figure:nlp/transfer-options "Three choices in transfer learning. The example models were added.")


First, let us look at the difference between ***<u>Feature-based and Fine-tuning</u>***.


### Feature based vs Fine-tuning

![Feature-based transfer feeds the embeddings to a new model, fine-tuning trains the same model further.](figure:nlp/feature-vs-fine-tuning "Feature-based transfer and fine-tuning. Redrawn after the deeplearning.ai course.")

Feature-based means pre-training a word embedding model and then using it as an ***<u>embedding layer</u>*** in another Model. 

Fine-tuning means ***<u>pre-training on some task</u>***, then choosing a downstream task and doing ***<u>fine-tuning</u>***. 

### Fine-tuning

![The layers trained on movie reviews are frozen, and only a new output layer with 5 classes is trained on course reviews.](figure:nlp/add-layer "Fine-tuning with a new output layer. Redrawn after the deeplearning.ai course.")

When fine-tuning, you do not unfreeze all the layers and train them; you train after ***<u>unfreezing only the output layer</u>***.

![A model fitted to 120 points is closer to the true curve than one fitted to 10 points.](figure:nlp/data-performance "Amount of data and performance. A small example with a real fit of a degree-7 polynomial, not a result for language models.")

In general, the more data there is, the better pre-training performs.


### self-supervised learning

![Texts sorted into labeled and unlabeled: the unlabeled pile is far larger.](figure:nlp/labeled-unlabeled "Labeled and unlabeled text. The ratio is made up for illustration.")

There is more unlabeled text data in the world than labeled text data. 

![The last word of an unlabeled sentence is hidden and used as the target, and the loss of the prediction updates the model.](figure:nlp/self-supervised "Self-supervised learning. Predictions and probabilities are made up; the loss is −ln p.")

So a masked language model, which is a self-supervised task, is trained.  

![One pre-trained model is copied and fine-tuned separately for translation, summarization and Q&A.](figure:nlp/downstream-tasks "Fine-tuning for each downstream task. Redrawn after the deeplearning.ai course.")

Then fine-tuning is carried out on the desired downstream task.
