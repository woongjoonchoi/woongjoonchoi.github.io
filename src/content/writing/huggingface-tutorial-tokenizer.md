---
title: 'Huggingface tutorial: Tokenizer summary'
description: Tokenizer summary
publishedAt: '2021-12-02'
topics:
- Deep Learning
- NLP
language: ko
draft: false
legacyUrl: /huggingface/Huggingface-tutorial-tokenizer/
---

## Huggingface tutorial 시리즈 : tokenizer

Huggingface tutorial 시리즈중 tokenizer 편을 듣고 정리한 글입니다. [Summary of the tokenizers](https://huggingface.co/docs/transformers/tokenizer_summary)

## What is tokenizer

tokenizer란 sentence를 sub-word 혹은 word 단위로 쪼갠후 이를 look-up-table을 통해 input ids로 변환하는 프로그램입니다. Huggingface tutorial에서는 특히 transfomers 기반의 모델들에 사용되는 tokenizer를 살펴보게 됩니다.

![텍스트가 tokenizer에서 input id로, 모델에서 logit으로, softmax를 거쳐 확률로 바뀐다. POSITIVE가 99.99%다.](figure:nlp/tokenizer-pipeline "텍스트에서 예측까지. 확률은 logit에 softmax를 적용해 계산했습니다.")


## word-based tokenizer

word-level 단위로 tokenizing하는 tokenizer는 여러개가 있습니다.

space를 기준으로 tokenizing 하는 tokenizer 입니다. space를 기준으로 split하게 되면 아래와 같이 됩니다.

![Let’s do tokenization!을 공백에서 잘라 token 3개로 나눈다.](figure:nlp/split-spaces "공백을 기준으로 나누기.")

문장부호를 기준으로 tokenizing 하는 rule을 만들 수도 있습니다.

![Let’s do tokenization!을 공백과 문장 부호에서 잘라 token 5개로 나눈다.](figure:nlp/split-punctuation "문장 부호를 기준으로 나누기.")


이를 look-up-table에서 input_ids 로 변환합니다. 

![단어마다 look-up table에서 번호를 찾는다. Let’s는 250, do는 861, tokenization!은 345다.](figure:nlp/word-ids "Look-up table로 단어를 input id로 바꾸기. id는 설명을 위한 값입니다.")

word-based의 문제점에 대해서 알아보도록 하겠습니다.

very large vocabulary size


![단어장에서 dog는 14번, dogs는 15번이고 두 벡터는 서로 관련이 없다.](figure:nlp/vocab-dogs "dog와 dogs는 서로 다른 항목입니다. 벡터는 무작위로 초기화한 값입니다.")

dog, dogs라는 단어가 있습니다. 이 두 단어는 비슷한 의미를 지닙니다. 하지만, split based tokenizer를 사용하게 되면 각각 다른 ids를 가진 단어로 look-up table에 mapping이 됩니다. 그러므로, 엄청난 크기의 vocabulary가 생기게 됩니다. 이 많은 단어를 embedding 하기 위해서 더 많은 parameters 들이 필요하게 됩니다.

![단어가 1번부터 170,000번까지 늘어나면서 embedding table도 함께 커져 parameter가 130.6 M개가 된다.](figure:nlp/vocab-embedding "단어장이 커지면 embedding table도 커집니다. 768은 BERT-base의 벡터 크기입니다.")

### fequently word

단어 수를 제한하기 위해서 출현 빈도가 높은 단어들을 위주로 tokenzing을 하는 것은 위의 문제를 해결할 수 있습니다.

![자주 나오는 단어 10,000개만 남기고 나머지 160,000개는 버린다. Parameter는 7.7 M개로 줄어든다.](figure:nlp/vocab-limit "출현 빈도가 높은 단어 10,000개로 제한한 단어장.")

하지만, 이렇게 될 경우 OOV(out of vocabulary)문제에서 자유롭지 못합니다. 

![Let’s, do, cool은 표에서 id를 찾지만 malapropisms는 표에 없어서 UNKNOWN이 된다.](figure:nlp/unknown-word "단어장에 없는 단어. id는 설명을 위한 값입니다.")

단어장에 malapromisms라는 단어가 없기에 정보의 손실(loss of information) 이 발생합니다. Representation 능력이 떨어진다고 볼 수 있습니다.![gonna와 malapropisms가 모두 UNKNOWN이 되어 같은 표현을 갖는다.](figure:nlp/same-unknown "서로 다른 단어가 같은 UNKNOWN이 됩니다. id는 설명을 위한 값입니다.")

UNKNOWN WORDS는 동일한 표현을 가지고 있으며 인간의 기준과 다릅니다. 그러나 input_ids로 변환하면 같은 표현을 가진 여러 개의 다른 의미 문장이 나타날 수 있습니다. 의미가 다른 문장이 같은 표현을 하기 때문에 정보 손실이 발생한다는 점을 이해하는 것이 좋을 것입니다. 

### punctation representation

위의 얘기와 비슷한 맥락이긴 하지만 다른 category라 생각하고 분류해봤습니다.

```python
"Don't you love 🤗 Transformers? We sure do."

["Don't", "you", "love", "🤗", "Transformers?", "We", "sure", "do."]
```

문장과 space-based split을 한 토큰들입니다. 여기서 주목해야 하는것은  "Transformers?"와 "do." 입니다. 이 두 개의 토큰 뒤에는 문장부호가 붙어있습니다. 위에서의 dog, dogs의 예시처럼 문장부호 단어의 조합은 많기 때문에 vocabulary의 조합을 증가시키게 됩니다. 이는, large size의 model로 이어지게 됩니다. 이를 해결하기 위해서 punctuation-based split을 적용할 수 있습니다.

```python
["Don", "'", "t", "you", "love", "🤗", "Transformers", "?", "We", "sure", "do", "."]
```

하지만, 이 방법에도 단점은 있습니다. "Don't"라는 토큰은 "Don" ,"'","t"로 토크나이징이 됩니다. "Don't" 는 "do not"을 의미합니다. 따라서, "Do" , "n' t" 로 토크나이징 되는 것이 바람직합니다. 여기서부터 case가 복잡해지기 시작합니다. 각 모델들이 고유한 tokenizer를 가지고 있는 이유이기도 합니다. 동일한 텍스트에 대해서 다른 규칙(tokenizer)을 적용하게 되면 다른 representation(token화된 text)이 결괏값으로 도출됩니다.PLM(Pretrained Language Model) 은 training data를 토큰화하는데 사용한 규칙을(Tokenizer) 사용하지 않으면 성능이 잘 나오지 않습니다.  

### summary

이러한 rule-based tokenizer의 유명한 라이브러리는[spaCy](https://spacy.io/)와 [Moses](http://www.statmt.org/moses/?n=Development.GetStarted)가 있습니다. 유명한 모델로는  [Transformer XL](https://huggingface.co/docs/transformers/master/en/model_doc/transformerxl) 가 있습니다. 이 모델의 vocabulary size는 무려 267,735입니다. 보통, big size vocabulary는 embedding layer의 size가 커지는 것을 야기하기 때문에 time complexity 와 memory 사용량을 증가시킵니다. 보통 , 단일언어모델은 50000개 보다 작은 vocabualry size 를 가집니다.  


## Character-level

문자 단위로 tokenizing을 하는 tokenizer입니다.  장점으로는 vocabulary size가 작다는 것에 있습니다. 


### small size vocabulary

![문자 단위 단어장은 256개, 단어 단위 단어장은 170,000개다.](figure:nlp/vocab-sizes "문자 단위와 단어 단위 단어장의 크기.")

out-of-vocabulary issue가 상대적으로 덜 발생하게 됩니다.

![같은 문장을 단어로 나누면 4개 중 하나가 UNKNOWN이고, 문자로 나누면 23개 모두 id를 얻는다.](figure:nlp/words-and-characters "단어 단위와 문자 단위로 나눈 같은 문장.")


아까 위의 예시에서는 , malapromisms를 UNKNOWN 토큰으로 분류했지만, character-level tokenizer는 그 단어를 토큰화 합니다.

### poor representation

이에 따른 단점도 존재합니다. 우선, ***<u>single character의 meaningful representation을 학습하는 것이 매우 어렵습니다</u>***. 예를 들면 , 'a'라는 character의 representation을 학습하는 것보다 'apple'이라는 단어의 representation을 학습하기가 더 쉽습니다. 또 다른 예로는, 위 사진에서 'l'이  많은 정보를 보유한다고 가정하는 것은 모든 상황에 대해서 사실이 아닐 수 있습니다. 한자 같은 표의 문자의 경우 문자 자체가 많은 의미를 담는 경우가 많습니다. 하지만,  로마자, 한글, 영어 같은 표음문자는 각 문자 자체가 많은 의미를 담고 있지는 않습니다.

### large size sequence

![단어로는 token 4개, 문자로는 23개다. 길이 한계가 16이면 문자 7개가 잘린다.](figure:nlp/sequence-length "Token 수의 차이. 한계 16은 설명을 위한 값입니다.")

많은 토큰이 반환되기 때문에, sequence의 길이가 길어집니다. 대부분 transformer 계열들은 ***<u>sequence의  length가 제한</u>***이 되었기에 truncation 이 되고 ***<u>token 화 된 문장은 원래 문장의 정보를 다 담지 못하게 됩니다</u>***.


## Subword Tokenizer


| Word-based | Character-based |
|---|---|
| 단어장이 매우 큼 | sequence가 매우 김 |
| out-of-vocabulary token이 많음 | token 하나하나의 의미가 적음 |
| 매우 비슷한 단어 사이의 의미가 사라짐 | |


word-based는 많은 단어장, semantic 이 비슷하고 , pucntation이 다른  단어들을 많이 복제를 하게 됩니다.large size의 vocab이여서 빈도수를 기준으로 vocab size를 제한하게 되면 out of vocabulary(OOV)문제가 발생합니다.  또한 의미가 같지만 다른 단어들이 vocab안에 들어가지 못해서 , 비슷한 의미의 단어들이 OOV로 처리될 수 있습니다. character level은 single character가 meaningful representation 을 학습하는 것이 매우 어렵습니다. 그리고,  language 모델은 sequence의 size가  제한이 되어있기 때문에 , truncation이 되는 문제가 발생합니다.subword는 둘의 장.단점을 모두 고려한 tokenizing 방식입니다.

의미가 있는 단어들(meaningful words)은 split 되면 안되고, 빈도가 낮은 단어들(rare words) 들은 의미 단위로 split 되어야 합니다.


![dog는 나누지 않고 그대로 두고, dogs는 dog와 s로 나눈다.](figure:nlp/subword-rule "자주 쓰는 단어는 그대로 두고, 드문 단어는 의미 단위로 나눕니다.")

예를 들어 , dog라는 단어는 자주 사용되는 단어 이므로 , split 되면 안되고 , dogs는 dog , s로 split 되어야 할 것입니다. 

![tokenization이 token과 ization으로 나뉘고, 두 조각을 tokens, tokenizing, modernization, immunization이 공유한다.](figure:nlp/subword-parts "여러 단어가 공유하는 subword. 작은 단어장으로 실제로 나눈 결과입니다.")

subword방식은 tokenization이라는 단어를 tokenizing을 할 때 , token과 ization으로 토큰화가 될 것입니다. 

즉 ,subword방식은 sytatic(문법) 과 관련된 토큰과 , semantic(의미) 와 관련된 토큰으로 분리하는데 도움을 줍니다.

![BERT는 tokenization을 token과 ##ization으로 나누고, ##을 보고 다시 한 단어로 합친다.](figure:nlp/wordpiece "BERT의 ## 표시.")


Subword 토크나이저는 단어의 start 토큰인지 end 토큰인지 구별을 해줍니다. 예를들어 , Bert는 단어 안의 start token인지 end token인지 ## 을 이용해서 구별을 해줍니다. 다른 토크나이저들은 다른 접미사(prefix)를 사용합니다.


| Subword tokenizer | 사용하는 모델 |
|---|---|
| WordPiece | BERT, DistilBERT |
| Unigram | XLNet, ALBERT |
| Byte-Pair Encoding | GPT-2, RoBERTa |


Bert 외에도 다양한 subword tokenizer를 사용하는 PLM들이 있습니다. ***<u>Subword 토크나이저는 vocab의 size를 줄여주고 , prefix와 suffix를 사용해서 어느 단어의 토큰인지 명시를 해줍니다.</u>***


## BPE(Byte-pair-encoding)

BPE는  [Neural Machine Translation of Rare Words with Subword Units (Sennrich et al., 2015)](https://arxiv.org/abs/1508.07909) 에서 처음으로 소개되었습니다.

GPT 2, Roberta는 space-split 토크나 이자를 사용하였고, 좀 더 복잡한 rule-based 토크나이저(Moses)를 사용한 모델로는 XLM, FlauBert가 있습니다. GPT는 Space를 사용하였습니다. BPE는 아래와 같은 과정을 거치게 됩니다.

1. word-based, punct-based 같은 rule-based tokenizer로 pre-tokenizing을 합니다. 그리고, 각 word의 빈도수(frequency)를 계산합니다. 
2. 이 단어들에서 등장한 모든 symbol(character?)들을 포함하는 base vocabulary를 만듭니다. 
3. two symbol(2-gram)들의 빈도수를 고려하여 가장 빈도수가 높은 단어를 vocab에 추가합니다. (이를 merge-rule이라고 합니다)
4. 원하는 만큼 단어의 수(desired vocbualry size)가 생기면 merge를 중단합니다. 

즉, desired vocabulary size(number of merge) 와 base-vocab size가 hyperparameter가 되는 것입니다.

예시를 들어보겠습니다. 

```python
("hug", 10), ("pug", 5), ("pun", 12), ("bun", 4), ("hugs", 5)
```

pre-tokenization 후 이렇게 단어가 분리가 되었다고 하겠습니다. 여기서, base vocab은 "h","u" ,"p","g","n","s","b" 가 됩니다.

```python
("h" "u" "g", 10), ("p" "u" "g", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "u" "g" "s", 5)
```

여기서, two symbol의 frequency가 가장 높은 것은 "u" + "g" (15+5)가 됩니다. 따라서, tokenizer가 추가하는 첫번째 단어는(merge rule) "ug" 가 됩니다. 

```python
("h" "ug", 10), ("p" "ug", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "ug" "s", 5)
```

다음 빈도수가 가장 높은 two symobl은 "u" + "n" 이 됩니다.(16번) 따라서, "un" 이 단어장에 추가가 됩니다. 결국에는 , 단어장은 `["b", "g", "h", "n", "p", "s", "u", "ug", "un", "hug"]` 가 됩니다. 따라서, 예를들어 "bug"의 경우  "b"  "ug"로 토크나이징이 될 수 있지만 , mug" 의 경우 "UNK" , "ug" 로 토크나이징이 될 것입니다. GPT는 base vocab 을 478 개 , merge rule을 4만개를 hyperparameter로 설정하여 총 40478개의 vocab 을 가지게 됩니다.

### Byte-level Bpe

가능한 모든 기본 문자를 base vocab에 넣게 되면 상당한 큰 사이즈가 될것입니다. 예를들어, 모든 unicode 문자가 base vocab에 포함될 수 도 있습니다. 하지만, GPT2는 더 나은 base vocab을 가지기 위해서 , bytes를 base vocab으로 사용하고 , base vocab의 size가 256이 되도록 하였습니다. 그렇지만, base character들은 base vocab안에 포함이 되도록 하였습니다. GPT2는 문헌상의 설명으로는 문장부호에 특별한 rule을 적용하여 <unk>symbol 없이 모든 text를 tokenize를 할 수 있다고 합니다. GPT2는 50257의 vocab size를 가지는데, 이는 base vocab size로 256 , special end token으로 1개 , 학습한 merge rules 50000개로 구성되어 있습니다.

### wordpiece

### sentencepiece
