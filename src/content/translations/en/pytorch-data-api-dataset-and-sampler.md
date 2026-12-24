---
title: 'PyTorch data API: sampler and dataset style'
description: 'Dataset and data sampler in PyTorch'
---

23.12.01  Fixed the CustomSampler code: the sampler has to pass indices/keys, so dic -> dic.keys()


Artificial intelligence algorithms are getting more and more complex, but if we consider only the level of deep learning 1.0, this means that the features are getting more and more complex. In other words, there is more hand engineering on the data. It means that features become increasingly complex and that the share of hand engineering on the data becomes larger. 

For example, object detection needs additional feature engineering for various things besides the label (bounding box, object, multi object label, etc.). It costs somewhat more than image recognition. Natural language processing needs feature engineering that tokenizes words and builds a lookup table. Question answering needs additional feature engineering, such as information about the answer span and computing the offset when a passage is too long and gets cut. Compared with text classification, which needs only 1 label, the cost is relatively high. 

Because deep learning 1.0 by nature learns the distribution of the given features, how you experiment with the features is important. So you need to know how to do data feature engineering, and for that you need to know how to use the pytorch data api. The trend will gradually move to deep learning 2.0, but deep learning 1.0 is still the mainstream for now, so this kind of data feature engineering can be seen as an important craft.



# Dataset 

To train a deep learning model you need to use data, and the api specification for using it is called a dataset. PyTorch implements this api as the torch.utils.data.Dataset class. So if you use the Dataset class in PyTorch, you do not have to implement it yourself. However, it is implemented so that you override a few methods, so I would say it is helpful for studying. 

## Map-style dataset

A map-style dataset represents a map from (non-integral) indices or keys to data samples. 

A map-style dataset has to implement the following protocol (methods).

- `__getitem(idx)__ `
-  `__len__` 

The class that provides the api for map-style datasets is torch's utils.data.Dataset class. It is an abstract class; the method you must implement is `__ getitem(idx)__`, and the optional part is `__len()__`. 

`__getitem(idx)__` helps you fetch a data sample when a key (idx) is given. The key does not have to be an integer.

The `__len__` method is always required when you iterate over a dataloader. The docs say that many sampler implementations and the default options of the dataloader expect it to return the dataset size.

In other words, sequentialsampler is used as the default, and since this sequentialsampler needs the dataset's len() method inside its `iter` method, you have to implement the len method. Python's built-in iter method does not need the `__len__` method, so PyTorch has probably overridden it. 

###  Using with Dataloader

When you pass no argument for the sampler, it creates an index sampler that yields integer indices.

By nature a map-style dataset can have non-integer indices, and in that case you need a custom sampler. (I will explain this in detail later, in the Sampler part.)

## Iterable-style dataset

An instance of a subclass of IterableDataset is called an iterable-style dataset.

An iterable-style dataset has to implement the following protocol (method).

- `__iter__()` 

The iterable style is an iterable over data samples. Since it does not implement the `__getitem__` method, it suits cases where random reads are expensive or impossible, and where the batch size depends on the fetched data.

Because the `iter` method returns a stream, it suits databases that cannot fit in memory at once, remote servers, real-time logs, and so on. 

### Using with Dataloader

Unlike a map-style dataset, the dataset returns an iterator that yields each item.

# Data loading in map-style dataset

An iterable dataset has the following characteristics.

- The order of data loading is determined by the user-defined iterable.
- You can easily implement arbitrary chunk reading and dynamic batch sizes.

Q. Then what should we do for a map-style dataset?

A. For map-style, we use a sampler.

## Sampler

`torch.utils.data.Sampler` has the following characteristics.

- It specifies a sequence of [indices/or(key)], and this sequence is used for data loading.
- It is an iterable object over the indices. 

Which sampler is used is determined by the sampler-related arguments of the Dataloader.

- In the Dataloader, if the shuffle argument is None, SequentialSampler is assigned as the default sampler; otherwise a shuffled sampler is. 

- If you pass nothing for the sampler argument, SequentialSampler is used by default. 
- If you pass a custom sampler to the sampler argument, you can use the custom sampler.
- For the batch sampler argument, you can use a custom sampler that yields batch indices.

## Integer Indices Sampler

```python
class MySamplerTestDataset(torch.utils.data.Dataset) :

    def __init__(self , inp):
        self.inp  =inp

    def __getitem__(self , idx) :
        return self.inp[idx]
        
    def __len__(self):

        return len(self.inp)

    
    
```



#### default sampler



```python
a = np.arange(100)

IntegerIndiciesSamplerdataset = MySamplerTestDataset(a)

print(list(torch.utils.data.DataLoader(IntegerIndiciesSamplerdataset,sampler=None )))



```

```bash
[tensor([0]), tensor([1]), tensor([2]), tensor([3]), tensor([4]), tensor([5]), tensor([6]), tensor([7]), tensor([8]), tensor([9]), tensor([10]), tensor([11]), tensor([12]), tensor([13]), tensor([14]), tensor([15]), tensor([16]), tensor([17]), tensor([18]), tensor([19]), tensor([20]), tensor([21]), tensor([22]), tensor([23]), tensor([24]), tensor([25]), tensor([26]), tensor([27]), tensor([28]), tensor([29]), tensor([30]), tensor([31]), tensor([32]), tensor([33]), tensor([34]), tensor([35]), tensor([36]), tensor([37]), tensor([38]), tensor([39]), tensor([40]), tensor([41]), tensor([42]), tensor([43]), tensor([44]), tensor([45]), tensor([46]), tensor([47]), tensor([48]), tensor([49]), tensor([50]), tensor([51]), tensor([52]), tensor([53]), tensor([54]), tensor([55]), tensor([56]), tensor([57]), tensor([58]), tensor([59]), tensor([60]), tensor([61]), tensor([62]), tensor([63]), tensor([64]), tensor([65]), tensor([66]), tensor([67]), tensor([68]), tensor([69]), tensor([70]), tensor([71]), tensor([72]), tensor([73]), tensor([74]), tensor([75]), tensor([76]), tensor([77]), tensor([78]), tensor([79]), tensor([80]), tensor([81]), tensor([82]), tensor([83]), tensor([84]), tensor([85]), tensor([86]), tensor([87]), tensor([88]), tensor([89]), tensor([90]), tensor([91]), tensor([92]), tensor([93]), tensor([94]), tensor([95]), tensor([96]), tensor([97]), tensor([98]), tensor([99])]
```



The default sampler uses sequentialsampler, so you can see that the output comes out in order, as above.

#### shuffle sampler

```python
Randomsampler = torch.utils.data.RandomSampler(IntegerIndiciesSamplerdataset)

print(list(torch.utils.data.DataLoader(IntegerIndiciesSamplerdataset , shuffle = True)))
```

```
[tensor([63]), tensor([32]), tensor([15]), tensor([25]), tensor([9]), tensor([31]), tensor([87]), tensor([68]), tensor([10]), tensor([42]), tensor([21]), tensor([72]), tensor([24]), tensor([56]), tensor([71]), tensor([70]), tensor([78]), tensor([14]), tensor([73]), tensor([83]), tensor([76]), tensor([16]), tensor([18]), tensor([5]), tensor([49]), tensor([29]), tensor([39]), tensor([77]), tensor([26]), tensor([45]), tensor([52]), tensor([8]), tensor([86]), tensor([17]), tensor([7]), tensor([88]), tensor([59]), tensor([55]), tensor([54]), tensor([35]), tensor([22]), tensor([0]), tensor([57]), tensor([92]), tensor([20]), tensor([64]), tensor([75]), tensor([43]), tensor([85]), tensor([1]), tensor([2]), tensor([89]), tensor([46]), tensor([28]), tensor([11]), tensor([82]), tensor([80]), tensor([91]), tensor([27]), tensor([6]), tensor([79]), tensor([44]), tensor([19]), tensor([58]), tensor([4]), tensor([47]), tensor([90]), tensor([51]), tensor([81]), tensor([33]), tensor([67]), tensor([50]), tensor([61]), tensor([3]), tensor([97]), tensor([93]), tensor([84]), tensor([48]), tensor([34]), tensor([66]), tensor([62]), tensor([41]), tensor([53]), tensor([23]), tensor([74]), tensor([60]), tensor([96]), tensor([30]), tensor([69]), tensor([12]), tensor([37]), tensor([65]), tensor([98]), tensor([13]), tensor([36]), tensor([38]), tensor([94]), tensor([95]), tensor([99]), tensor([40])]

```

If you set the shuffle argument to true, you can see that the output comes out shuffled, as above.



## Non-integral sampler

```
a = np.arange(100)

b = np.arange(100 , 200)

c = np.arange(200,300)

dic = {'a' : a, 'b' :b , 'c' : c}

class MySamplerTestDataset(torch.utils.data.Dataset) :

    def __init__(self , inp):
        self.inp  =inp

    def __getitem__(self , idx) :
        print(f"idx : {idx}")
        return self.inp[idx]
        ...
    def __len__(self):

        return len(self.inp)

    
```

```
class CustomSampler(torch.utils.data.Sampler) :
    def __init__(self, data_source) :
        self.data_source = data_source
    def __iter__(self) :
        print('hi')

        return iter(self.data_source)
        # return iter(['a' , 'b' , 'c'])
    def __len__(self) :
        return len(self.data_source)
```

```
NonintegerSamplerTestDataset = MySamplerTestDataset(dic)

nonintegersampler = CustomSampler(dic.keys())

print(list(torch.utils.data.DataLoader(NonintegerSamplerTestDataset , sampler = nonintegersampler)))
```

```
hi
idx : a
idx : b
idx : c
[tensor([[ 0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12, 13, 14, 15, 16, 17,
         18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35,
         36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 53,
         54, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71,
         72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84, 85, 86, 87, 88, 89,
         90, 91, 92, 93, 94, 95, 96, 97, 98, 99]]), tensor([[100, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113,
         114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127,
         128, 129, 130, 131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141,
         142, 143, 144, 145, 146, 147, 148, 149, 150, 151, 152, 153, 154, 155,
         156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169,
         170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183,
         184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194, 195, 196, 197,
         198, 199]]), tensor([[200, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213,
         214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224, 225, 226, 227,
         228, 229, 230, 231, 232, 233, 234, 235, 236, 237, 238, 239, 240, 241,
         242, 243, 244, 245, 246, 247, 248, 249, 250, 251, 252, 253, 254, 255,
         256, 257, 258, 259, 260, 261, 262, 263, 264, 265, 266, 267, 268, 269,
         270, 271, 272, 273, 274, 275, 276, 277, 278, 279, 280, 281, 282, 283,
         284, 285, 286, 287, 288, 289, 290, 291, 292, 293, 294, 295, 296, 297,
         298, 299]])]
```



This time, let us look at an example with non-integral indices. 

In the example above, the items are the numpy arrays a, b, c, and their keys are set to a, b, c.  

When overriding the `iter` method, I made it print the word hi, and you can see that the iterator for the sampler is assigned only once. This is because the iterator is called only once and the data samples are then yielded with the next method.

## Custom batch Sampler

In the example above, the sampler yielded all the indices, and we iterated over each data sample one at a time with a for loop. With a custom batch sampler, however, you can iterate over the data samples in batches. 

```python
class MySamplerTestDataset(torch.utils.data.Dataset) :

    def __init__(self , inp):
        self.inp  =inp

    def __getitem__(self , idx) :
        return self.inp[idx]
        ...
    def __len__(self):

        return len(self.inp)

    
class CustomSampler(torch.utils.data.Sampler) :
    def __init__(self, data_source) :
        self.data_source = data_source
    def __iter__(self) :
        print('hi')

        return iter(np.split(self.data_source,10))
    def __len__(self) :
        return len(self.data_source)
a = np.arange(100)
dds  = MySamplerTestDataset(a)
customsampler = CustomSampler(a)
```

This time, when defining the dataset, I split the data set into 10 groups and returned an iterator over them. 

### using default sampler argument

```
# Groups sequences of 10 elements into batches of 2, turns them into a tensor and returns it.


#for indices in batch_sampler:
    # yield collate_fn([dataset[i] for i in indices])
ddd = list(torch.utils.data.DataLoader(dds,sampler = customsampler , batch_size = 1 ))
for dd in ddd :
    print(dd)
```



```
hi
tensor([[0, 1, 2, 3, 4, 5, 6, 7, 8, 9]])
tensor([[10, 11, 12, 13, 14, 15, 16, 17, 18, 19]])
tensor([[20, 21, 22, 23, 24, 25, 26, 27, 28, 29]])
tensor([[30, 31, 32, 33, 34, 35, 36, 37, 38, 39]])
tensor([[40, 41, 42, 43, 44, 45, 46, 47, 48, 49]])
tensor([[50, 51, 52, 53, 54, 55, 56, 57, 58, 59]])
tensor([[60, 61, 62, 63, 64, 65, 66, 67, 68, 69]])
tensor([[70, 71, 72, 73, 74, 75, 76, 77, 78, 79]])
tensor([[80, 81, 82, 83, 84, 85, 86, 87, 88, 89]])
tensor([[90, 91, 92, 93, 94, 95, 96, 97, 98, 99]])
```



You can see that with the default sampler argument, the result is a list of lists. 

With the batch_size and drop_last arguments, the dataloader yields batched samples instead of individual samples. In the example above, the samples were used as 10 groups, so the 10 groups become individual batch_samples, and batch_size of those individual batch samples are passed as a list to the argument of collate_fn. As a result, a list of lists comes out.

```python
# Groups sequences of 10 elements into batches of 2, turns them into a tensor and returns it.

#for index in sampler:
    # yield collate_fn(dataset[index])

ddd = list(torch.utils.data.DataLoader(dds,sampler = customsampler , batch_size = 2 ))
for dd in ddd :
    print(dd)
    
hi
tensor([[ 0,  1,  2,  3,  4,  5,  6,  7,  8,  9],
        [10, 11, 12, 13, 14, 15, 16, 17, 18, 19]])
tensor([[20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
        [30, 31, 32, 33, 34, 35, 36, 37, 38, 39]])
tensor([[40, 41, 42, 43, 44, 45, 46, 47, 48, 49],
        [50, 51, 52, 53, 54, 55, 56, 57, 58, 59]])
tensor([[60, 61, 62, 63, 64, 65, 66, 67, 68, 69],
        [70, 71, 72, 73, 74, 75, 76, 77, 78, 79]])
tensor([[80, 81, 82, 83, 84, 85, 86, 87, 88, 89],
        [90, 91, 92, 93, 94, 95, 96, 97, 98, 99]])
```

If you set batch_size to 2, the result comes out as above.



### using batch sampler argument



```python
ddd = list(torch.utils.data.DataLoader(dds,batch_sampler = customsampler  ))

#for indices in batch_sampler:
    # yield collate_fn([dataset[i] for i in indices])
for dd in ddd :
    print(dd)
```

```
hi
tensor([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
tensor([10, 11, 12, 13, 14, 15, 16, 17, 18, 19])
tensor([20, 21, 22, 23, 24, 25, 26, 27, 28, 29])
tensor([30, 31, 32, 33, 34, 35, 36, 37, 38, 39])
tensor([40, 41, 42, 43, 44, 45, 46, 47, 48, 49])
tensor([50, 51, 52, 53, 54, 55, 56, 57, 58, 59])
tensor([60, 61, 62, 63, 64, 65, 66, 67, 68, 69])
tensor([70, 71, 72, 73, 74, 75, 76, 77, 78, 79])
tensor([80, 81, 82, 83, 84, 85, 86, 87, 88, 89])
tensor([90, 91, 92, 93, 94, 95, 96, 97, 98, 99])
```



What happens if we use the batch_sampler argument?

If you use batch_sampler, it iterates over the batch_sampler to get 10 indices, turns them into a list with a list comprehension, and applies collate_fn. So the result is a list. 

```python
ddd = list(torch.utils.data.DataLoader(dds,batch_sampler = customsampler ,batch_size= 3 ))

#for indices in batch_sampler:
    # yield collate_fn([dataset[i] for i in indices])
for dd in ddd :
    print(dd)
    
    
```

```
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
<ipython-input-16-05e1dcc877a7> in <module>()
----> 1 ddd = list(torch.utils.data.DataLoader(dds,batch_sampler = customsampler ,batch_size= 3 ))
      2 
      3 #for indices in batch_sampler:
      4     # yield collate_fn([dataset[i] for i in indices])
      5 for dd in ddd :

/usr/local/lib/python3.7/dist-packages/torch/utils/data/dataloader.py in __init__(self, dataset, batch_size, shuffle, sampler, batch_sampler, num_workers, collate_fn, pin_memory, drop_last, timeout, worker_init_fn, multiprocessing_context, generator, prefetch_factor, persistent_workers)
    249             # auto_collation with custom batch_sampler
    250             if batch_size != 1 or shuffle or sampler is not None or drop_last:
--> 251                 raise ValueError('batch_sampler option is mutually exclusive '
    252                                  'with batch_size, shuffle, sampler, and '
    253                                  'drop_last')

ValueError: batch_sampler option is mutually exclusive with batch_size, shuffle, sampler, and drop_last
```

If you use batch_size and drop_last together with the batch_sampler argument when it is not None, you should know that they cannot be used together, because batch_sampler is mutually exclusive with the batch_size, shuffle, sampler and drop_last arguments.

## Iterative with Sampler not allowed



```
a = np.arange(100)

b = np.arange(100 , 200)

c = np.arange(200,300)

dic = {'a' : a, 'b' :b , 'c' : c}

class MySamplerTestIterableDatset(torch.utils.data.IterableDataset) :
    def __init__(self,inp) :
        self.inp =inp 
    def __iter__(self) :
        return iter(self.inp)
    def __len__(self) :
        return len(self.inp)

itercustomsamplerdataset = MySamplerTestIterableDatset(dic)

```

```
itersampler  = torch.utils.data.RandomSampler(itercustomsamplerdataset)

# Do not apply sampler, batch_sampler, batch_size to an iterable dataset.

print(list(torch.utils.data.DataLoader(itercustomsamplerdataset ,batch_size = 4, batch_sampler = itersampler)))
```

```
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
<ipython-input-36-5a86c478aaf9> in <module>()
      1 # Do not apply sampler, batch_sampler, batch_size to an iterable dataset.
      2 
----> 3 print(list(torch.utils.data.DataLoader(itercustomsamplerdataset ,batch_size = 4, batch_sampler = itersampler)))

/usr/local/lib/python3.7/dist-packages/torch/utils/data/dataloader.py in __init__(self, dataset, batch_size, shuffle, sampler, batch_sampler, num_workers, collate_fn, pin_memory, drop_last, timeout, worker_init_fn, multiprocessing_context, generator, prefetch_factor, persistent_workers)
    238                 raise ValueError(
    239                     "DataLoader with IterableDataset: expected unspecified "
--> 240                     "batch_sampler option, but got batch_sampler={}".format(batch_sampler))
    241         else:
    242             self._dataset_kind = _DatasetKind.Map

ValueError: DataLoader with IterableDataset: expected unspecified batch_sampler option, but got batch_sampler=<torch.utils.data.sampler.RandomSampler object at 0x7f5511cf1690>
```


Since a Sampler yields indices, it cannot be used together with an Iterable Dataset, which iterates using an iterator.

In other words, the batch_sampler and sampler arguments cannot be used with an Iterable Dataset.
