---
title: 'PyTorch Subsampling: DataLoader & SubsetSampler, random_split, Subset'
description: 'Making a subset in PyTorch'
---

## Pytorch Subsampling

When you do model optimization with PyTorch, you have to run a large number of experiments. The purpose can be seen as POC (proof of correctness) rather than actually training a model to use. Rather than real training, the point is to find the best architecture, augmentation combination and hyperparameters, so search is the main purpose. So I thought it would be better to run the experiments on a tiny set. Let us look at several ways to do subsampling in PyTorch.



## random_split

![image](https://user-images.githubusercontent.com/50165842/144055253-5711b84c-3f45-4257-ae14-6f515df7d5b1.png)

You pass as arguments an instance of the Dataset class and a sequence of values saying in what proportions to split it.  

```python
        torch.manual_seed(0)
        
        ....
        train_length = int(len(train_dataset)* 0.8)
        train_dataset, val_dataset = random_split(
            train_dataset, [train_length, len(train_dataset) - train_length]
        )
        test_length = int(len(test_dataset) * 0.8) 
        test_dataset, test_abandon_dataset = random_split(
            test_dataset, [test_length, len(test_dataset) - test_length]
        )        
```

I say this every time, but this is pseudocode, so the syntax is not correct. The main use of this method is splitting train and valid. In that case, if you split train and valid, throw valid away and search only on train, you can use it while discarding the rest. If the sum of the sequence is not the dataset length, you will run into the error below.

```bash
ValueError: Sum of input lengths does not equal the length of the input dataset!
```









## Dataloader & Sampler

PyTorch 1.x supports 2 dataset types: map-style datasets and iterable-style datasets. For a map-style dataset, the Sampler specifies the indices/keys used in data loading. That is the definition in the PyTorch docs; roughly interpreted, it means the sampler decides how much to draw.

### RandomSampler

![image](https://user-images.githubusercontent.com/50165842/144062452-45375147-1cbf-4286-b33b-1e36ad5396ca.png)

```python
        tdss = torch.utils.data.RandomSampler(train_dataset,replacement=True,num_samples=train_len / 5)
        print(list(tdss))
        print(tdss)
        [21604, 11797, 47723, 35783]
        <torch.utils.data.sampler.RandomSampler object at 0x7f5887366f10>
        
        
        ..
        
        train_loader = DataLoader(dataset=train_dataset, shuffle=False, batch_size=4, sampler=train_sampler)
```

If you print it like this, index values are printed. It literally specifies indices. You can combine it appropriately with the batch size of the DataLoader. If you pass replacement=True as an argument, you can set the number of samples instead of random sampling over the whole dataset.

I have not used it properly yet, so I don't know whether it works correctly in the DataLoader when done this way. I will experiment and update this. For now, I will write on the assumption that it works.

### WeightedRandomSampler

![image](https://user-images.githubusercontent.com/50165842/144062286-2ac63ef0-70ac-432d-b448-2383be54fb06.png)

This is the same as RandomSampler above. The difference is that it samples with weights instead of at random.

### SubsetSampler

![image](https://user-images.githubusercontent.com/50165842/144059211-3ba533a1-20be-4705-ab44-21453b5d7176.png)

```python
np.random.seed(0)

...


dataset_size = len(train_dataset)
dataset_indices = list(range(dataset_size))
np.random.shuffle(dataset_indices)
...


train_idx, val_idx = dataset_indices[val_split_index:], dataset_indices[:val_split_index]
val_split_index = int(np.floor(0.8 * dataset_size))

train_idx, val_idx = dataset_indices[val_split_index:], dataset_indices[:val_split_index]

train_sampler = SubsetRandomSampler(train_idx)
val_sampler = SubsetRandomSampler(val_idx)

..

    train_loader = DataLoader(
        dataset=train_dataset,
        pin_memory=(torch.cuda.is_available()),
        shuffle=True,
        batch_size=batch_size,
        num_workers=10,
        sampler=train_sampler,
        drop_last=True
    )
    valid_loader = DataLoader(
        dataset=val_dataset,
        pin_memory=(torch.cuda.is_available()),
        shuffle=False,
        batch_size=batch_size,
        sampler=val_sampler,
        num_workers=5
    )
```

This is similar to random_split above. The difference is that here you create the indices with numpy, shuffle them, and then sample randomly from those indices. Unlike the 2 above, it has no replacement argument. 



## The drawback, as I see it

I think the sampler approach above has a big drawback. Keeping the original dataset in memory just to make a tiny dataset seems like a waste of memory to me. I wondered whether there was a way to draw a subset from the dataset itself, and found a solution in torch.

## Subset

![image](https://user-images.githubusercontent.com/50165842/144064664-d63f89e0-e6a5-4e0d-913a-ccde930026ce.png)

If you pass a dataset and indices, it returns a sub-dataset. 

```
        np.random.seed(0)
        ...
        def get_random_indicies(length : int) -> List[int] :
            indicies = list(range(0,length,5))
            np.random.shuffle(indicies)
            return indicies 
        ...
        train_indicies = get_random_indicies(len((train_dataset)))
        train_length = len(train_dataset)
        train_dataset, val_dataset = random_split(
            train_dataset, [train_length, len(train_dataset) - train_length ]
        )
        train_dataset = torch.utils.data.Subset(train_dataset , train_indicies)
        
        test_dataset = Dataset(
            root=data_path, train=False, download=False, transform=transform_test
        )
        
        test_indicies= get_random_indicies(len(test_dataset))
        test_dataset = torch.utils.data.Subset(test_dataset, test_indicies)
```

## subset vs random_split

So what on earth is the difference between these two?



![image](https://user-images.githubusercontent.com/50165842/144065417-53500da2-3828-447f-855e-828b808f5387.png)

Seen at a lower level, they are the same in that both call Subset. If you do the randperm part in the same way, the difference disappears. The difference is that one more stack frame is created. I don't know whether this makes a big difference in performance, but I think calling Subset directly will be faster.

## Reference

[PyTorch [Basics] — Sampling Samplers  by Akshaj Verma  Towards Data Science](https://towardsdatascience.com/pytorch-basics-sampling-samplers-2a0f29f0bf2a)

[torch.utils.data — PyTorch 1.10.0 documentation](https://pytorch.org/docs/stable/data.html#data-loading-order-and-sampler)
