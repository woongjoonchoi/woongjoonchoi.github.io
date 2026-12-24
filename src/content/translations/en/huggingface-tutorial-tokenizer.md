---
title: 'Huggingface tutorial: Tokenizer summary'
description: 'Tokenizer summary'
---

## Huggingface tutorial series : tokenizer

This is my summary after going through the tokenizer part of the Huggingface tutorial series. [Summary of the tokenizers](https://huggingface.co/docs/transformers/tokenizer_summary)

## What is tokenizer

A tokenizer is a program that splits a sentence into sub-words or words and then converts them into input ids through a look-up table. The Huggingface tutorial looks in particular at the tokenizers used in transformers-based models.

![Text becomes input ids in the tokenizer, logits in the model and probabilities after softmax: 99.99% POSITIVE.](figure:nlp/tokenizer-pipeline "From text to prediction. The probabilities are computed from the logits with softmax.")


## word-based tokenizer

There are several tokenizers that tokenize at the word level.

One is a tokenizer that tokenizes on spaces. Splitting on spaces gives the following.

![Let’s do tokenization! is cut at the spaces into 3 tokens.](figure:nlp/split-spaces "Split on spaces.")

You can also make a rule that tokenizes on punctuation.

![Let’s do tokenization! is cut at spaces and punctuation into 5 tokens.](figure:nlp/split-punctuation "Split on punctuation.")


The tokens are converted into input_ids with the look-up table.

![Each word is looked up in a table: Let’s is 250, do is 861, tokenization! is 345.](figure:nlp/word-ids "Words become input ids through a look-up table. The ids are for illustration.")

Let us look at the problems of the word-based approach.

very large vocabulary size


![In the vocabulary dog is number 14 and dogs number 15, and their two vectors are unrelated.](figure:nlp/vocab-dogs "dog and dogs are separate entries. The vectors are randomly initialised.")

Take the words dog and dogs. The two words have similar meanings. But with a split based tokenizer, each is mapped in the look-up table as a word with its own id. This leads to a vocabulary of enormous size. To embed all these words, more parameters are needed.

![As the vocabulary grows from 1 to 170,000 words, the embedding table grows with it to 130.6 million parameters.](figure:nlp/vocab-embedding "A larger vocabulary needs a larger embedding table. 768 is the vector size of BERT-base.")

### frequent words

Limiting the number of words by tokenizing mainly the words that appear frequently can solve the problem above.

![Only the 10,000 most frequent words are kept and the other 160,000 dropped, which leaves 7.7 million parameters.](figure:nlp/vocab-limit "A vocabulary limited to the 10,000 most frequent words.")

In that case, however, we are not free from the OOV (out of vocabulary) problem.

![Let’s, do and cool are found in the table, but malapropisms is not and becomes UNKNOWN.](figure:nlp/unknown-word "A word that is out of vocabulary. The ids are for illustration.")

Since the word malapromisms is not in the vocabulary, a loss of information occurs. You could say that the representation ability gets worse.![gonna and malapropisms both become UNKNOWN and so share one representation.](figure:nlp/same-unknown "Different words become the same UNKNOWN. The ids are for illustration.")

UNKNOWN WORDS all have the same representation, which differs from the human standard. When converted to input_ids, several sentences with different meanings can end up with the same representation. It is good to understand that information is lost because sentences with different meanings share the same representation.

### punctuation representation

This is in a similar vein to the above, but I considered it a different category and classified it separately.

```python
"Don't you love 🤗 Transformers? We sure do."

["Don't", "you", "love", "🤗", "Transformers?", "We", "sure", "do."]
```

These are a sentence and the tokens after a space-based split. What to notice here is "Transformers?" and "do.". Both tokens have punctuation attached at the end. As in the dog, dogs example above, there are many combinations of words and punctuation, so this increases the combinations in the vocabulary. This in turn leads to a large model. To solve it, we can apply a punctuation-based split.

```python
["Don", "'", "t", "you", "love", "🤗", "Transformers", "?", "We", "sure", "do", "."]
```

This method has a drawback too. The token "Don't" is tokenized into "Don" ,"'","t". "Don't" means "do not". So it would be better to tokenize it into "Do" , "n' t". This is where the cases start to get complicated. It is also why each model has its own tokenizer. If you apply different rules (tokenizers) to the same text, you get different representations (tokenized text) as the result. A PLM (Pretrained Language Model) does not perform well unless you use the rules (Tokenizer) that were used to tokenize its training data.  

### summary

Well-known libraries for such rule-based tokenizers are [spaCy](https://spacy.io/) and [Moses](http://www.statmt.org/moses/?n=Development.GetStarted). A well-known model is [Transformer XL](https://huggingface.co/docs/transformers/master/en/model_doc/transformerxl). The vocabulary size of this model is no less than 267,735. A big vocabulary usually makes the embedding layer larger, which increases time complexity and memory usage. Usually, a single-language model has a vocabulary size smaller than 50000.  


## Character-level

This is a tokenizer that tokenizes character by character. Its advantage is that the vocabulary size is small.


### small size vocabulary

![A character vocabulary has 256 entries, a word vocabulary 170,000.](figure:nlp/vocab-sizes "The size of a character vocabulary and of a word vocabulary.")

The out-of-vocabulary issue occurs relatively less.

![Split into words, one of 4 tokens is UNKNOWN; split into characters, all 23 get an id.](figure:nlp/words-and-characters "The same sentence split into words and into characters.")


In the earlier example malapromisms was classified as an UNKNOWN token, but a character-level tokenizer does tokenize that word.

### poor representation

There are drawbacks that come with this. First, ***<u>it is very hard to learn a meaningful representation of a single character</u>***. For example, it is easier to learn the representation of the word 'apple' than to learn the representation of the character 'a'. As another example, assuming that 'l' in the picture above holds a lot of information may not be true in every situation. In ideographic scripts such as Chinese characters, a character itself often carries a lot of meaning. But in phonetic scripts such as Roman letters, Hangul and English, each character does not carry much meaning by itself.

### large size sequence

![4 tokens in words, 23 in characters; with a limit of 16, seven characters are cut off.](figure:nlp/sequence-length "The number of tokens. The limit of 16 is made up for illustration.")

Since many tokens are returned, the sequence gets longer. Most of the transformer family have ***<u>a limited sequence length</u>***, so truncation happens, and ***<u>the tokenized sentence can no longer hold all the information of the original sentence</u>***.


## Subword Tokenizer


| Word-based | Character-based |
|---|---|
| Very large vocabularies | Very long sequences |
| Large quantity of out-of-vocabulary tokens | Less meaningful individual tokens |
| Loss of meaning across very similar words | |


The word-based approach needs a large vocabulary and duplicates many words that have similar semantics or differ only in punctuation. If you limit the vocab size by frequency because the vocab is large, the out of vocabulary (OOV) problem occurs. Also, words that differ but mean the same may not make it into the vocab, so words with similar meanings can be treated as OOV. At the character level, it is very hard for a single character to learn a meaningful representation. And since the sequence size of language models is limited, truncation becomes a problem. Subword is a tokenizing method that takes the strengths and weaknesses of both into account.

Meaningful words should not be split, and rare words should be split into units of meaning.


![dog is kept whole, dogs is split into dog and s.](figure:nlp/subword-rule "Frequent words stay whole, rare words are split into meaningful parts.")

For example, the word dog is used frequently, so it should not be split, and dogs should be split into dog and s.

![tokenization is split into token and ization, parts that tokens, tokenizing, modernization and immunization share.](figure:nlp/subword-parts "Subwords shared by several words, really split here with a small vocabulary.")

With the subword method, tokenizing the word tokenization gives token and ization.

In other words, the subword method helps separate tokens related to syntax (grammar) from tokens related to semantics (meaning).

![BERT splits tokenization into token and ##ization, and the ## tells how to join them again.](figure:nlp/wordpiece "The ## mark in BERT.")


Subword tokenizers distinguish whether a token is the start token or the end token of a word. For example, Bert uses ## to distinguish whether a token is a start token or an end token within a word. Other tokenizers use other prefixes.


| Subword tokenizer | Used by |
|---|---|
| WordPiece | BERT, DistilBERT |
| Unigram | XLNet, ALBERT |
| Byte-Pair Encoding | GPT-2, RoBERTa |


Besides Bert, there are various PLMs that use subword tokenizers. ***<u>Subword tokenizers reduce the size of the vocab, and use prefixes and suffixes to state which word a token belongs to.</u>***


## BPE(Byte-pair-encoding)

BPE was first introduced in [Neural Machine Translation of Rare Words with Subword Units (Sennrich et al., 2015)](https://arxiv.org/abs/1508.07909).

GPT 2 and Roberta used a space-split tokenizer, and models that used a somewhat more complex rule-based tokenizer (Moses) include XLM and FlauBert. GPT used Space. BPE goes through the following process.

1. Pre-tokenize with a rule-based tokenizer such as word-based or punct-based. Then compute the frequency of each word.
2. Build a base vocabulary that contains all the symbols (characters?) that appear in these words.
3. Considering the frequency of two symbols (2-grams), add the most frequent one to the vocab. (This is called a merge-rule.)
4. Stop merging when you have as many words as you want (desired vocabulary size).

That is, the desired vocabulary size (number of merges) and the base-vocab size become the hyperparameters.

Let me give an example.

```python
("hug", 10), ("pug", 5), ("pun", 12), ("bun", 4), ("hugs", 5)
```

Suppose that the words were separated like this after pre-tokenization. Here, the base vocab is "h","u" ,"p","g","n","s","b".

```python
("h" "u" "g", 10), ("p" "u" "g", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "u" "g" "s", 5)
```

Here, the two symbols with the highest frequency are "u" + "g" (15+5). So the first word the tokenizer adds (merge rule) is "ug".

```python
("h" "ug", 10), ("p" "ug", 5), ("p" "u" "n", 12), ("b" "u" "n", 4), ("h" "ug" "s", 5)
```

The two symbols with the next highest frequency are "u" + "n" (16 times). So "un" is added to the vocabulary. In the end, the vocabulary becomes `["b", "g", "h", "n", "p", "s", "u", "ug", "un", "hug"]`. So, for example, "bug" can be tokenized into "b" "ug", but "mug" will be tokenized into "UNK" , "ug". GPT sets 478 for the base vocab and 40,000 merge rules as hyperparameters, giving a total vocab of 40478.

### Byte-level Bpe

Putting every possible basic character into the base vocab would make it considerably large. For example, all unicode characters could be included in the base vocab. To get a better base vocab, GPT2 uses bytes as the base vocab, so that the size of the base vocab is 256. Even so, the base characters are still included in the base vocab. According to the literature, GPT2 applies special rules to punctuation and can tokenize any text without the `<unk>` symbol. GPT2 has a vocab size of 50257, which consists of 256 for the base vocab, 1 special end token, and 50000 learned merge rules.

### wordpiece

### sentencepiece
