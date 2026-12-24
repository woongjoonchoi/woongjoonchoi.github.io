---
title: 'Hugging Face: Datasets'
description: 'Hugging Face Datasets'
---

## Huggingface Datasets

Hugging Face provides a module called Datasets. In this post I want to introduce Hugging Face Datasets and some simple methods and attributes I use often. 

## Datasets Arrow

When Hugging Face Datasets loads a dataset from an external filesystem, it caches it locally as Arrow. Arrow was designed to process large amounts of data quickly. It is especially specialized for column-oriented data.

I will update this again once I know more about its other characteristics.

## load_dataset


| Data format | Loading script | Example |
|---|---|---|
| CSV | `csv` | `load_dataset('csv', data_files='my_file.csv')` |
| Text files | `text` | `load_dataset('text', data_files='my_file.txt')` |
| JSON | `json` | `load_dataset('json', data_files='my_file.json')` |
| Parquet | `parquet` | `load_dataset('parquet', data_files='my_file.parquet')` |


Hugging Face Datasets supports creating a Datasets class from the csv, txt, json and parquet formats. load_dataset returns a Dataset dict, and if you do not specify a key, the data is mapped to the key 'train' by default.

### txt

```python
load_dataset('txt' , data_files='my_file.txt')
```

To load a txt file, pass the path in data_files and specify that it is the txt type. A text file is read line by line to create the datasets dict.

### csv

```python
load_dataset('csv' , data_files='my_file.csv')
```

To load a csv file, pass the path in data_files and specify that it is the csv type. A csv file is likewise read line by line to create the datasets dict.

### json

```python
from datasets import  load_dataset

load_dataset('json' , data_files='my_file.json')
```

When loading json files, there are 2 cases. The first is when every row of the file is a json object. In this case, pass the path of the file to the data_files argument.

```python
load_dataset('json' , data_files = 'my_file.json' , field='data')
```

The second case is when the json file is nested, made up of several fields. Personally, I think of it as similar to having several tables in one big dataset and loading only the table you need. In this case, you have to specify in the field argument which field to load.

~~~python
load_dataset('json' , data_files = {'train' : 'my_train.json' , 'validation' : 'my_valid.json'} ,field = 'data')

```
    DatasetDict({
        train: Dataset({
            features: ['id', 'context', 'question', 'answers', 'class_type'],
            num_rows: 226887
        })
        validation: Dataset({
            features: ['id', 'context', 'question', 'answers', 'class_type'],
            num_rows: 18116
        })
    })
```
~~~

You can also map 2 or more files to the keys you specify in the datasets dict. 


### summary

In summary, txt, csv and json can all be loaded by reading the data line by line. For json, however, if the structure is nested, you can choose which field to read.


## slice,shuffle

```python
load_dataset('json' , data_files = 'my_file.json' , field='data').select(1000)
```

If you do not need to load all of the data, you can use the select method to load only part of it. select returns a Datasets dict. The code above loads only 1000 data items. However, select creates the subset sequentially.

```python
indicies = [10,20,30,40]
load_dataset('json' , data_files = 'my_file.json' , field='data').select(indicies)
```

You can also create the index list you want and draw a subset with it.

```python
load_dataset('json' , data_files = 'my_file.json' , field = 'data').shuffle(seed=1).select(1000)
```

If you want to create a subset randomly, apply shuffle first and then select. To run the experiment the same way every time, it is good to always fix the seed to the same value.

## filter,map

```python
dataset.filter(lambda x  : x["title"].startswith('L'))
```

With the filter method, you can return a dataset dict that satisfies a certain condition.

```python
dataset.map(tolower)
```

A dataset provides the map method. It plays the same role as Python's map method. You mainly use it when you need preprocessing row by row.

```python
dataset.map(tokenizing_word , batched= True, batch_size = 5000)
```

The map method also allows passing rows of the dataset to the function all at once as a batch. This is used especially for tokenizing. Several batches are processed at once with multithreading.

## remove_columns , rename_columns , flatten

```python
datasets.rename_columns("context" , "passage")
```

The code above renames the column "context" to "passage". Unlike the code before it, rename_columns is a method that changes the datasets dict object itself. So it does not return a dataset dict.

```python
datasets.remove_columns(["context" ,"passage"])
```

The code above removes the columns "context" and "passage". 

```python
datasets.flatten(["answers"])
```

flatten is a method that denormalizes nested columns. 

## to_json,to_csv,..etc


| File type | Export method |
|---|---|
| CSV | `datasets.Dataset.to_csv()` |
| JSON | `datasets.Dataset.to_json()` |
| Parquet | `datasets.Dataset.to_parquet()` |
| In-memory Python object | `datasets.Dataset.to_pandas()` or `datasets.Dataset.to_dict()` |


Finally, you can export the dataset returned this way to another format.
