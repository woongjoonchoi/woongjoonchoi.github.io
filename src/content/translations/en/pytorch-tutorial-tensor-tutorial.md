---
title: 'PyTorch Tutorial: Tensor'
---

I felt that repeated practice is important for using basic Pytorch code without having to think about it. So I decided to work through the torch tutorial. While going through the official Pytorch tutorial, I am writing down the additional things I learned.

### Tensor

A torch Tensor can be created in 3 ways.

1. Enter the data directly

   ```python
   data = torch.tensor([[1,2] , [3,4]])
   print(data)
   
   data = torch.tensor(np.array([[1,2] , [3,4]]))
   ```

   2. Create it from a numpy array

   ```python
   np_array= np.array([[1,2] , [3,4]])
   data = torch.from_numpy(np_array)
   
   
   ```

   You can also create a numpy array from a tensor.

   ```python
   data = torch.tensor([[1,2] , [3,4]])
   print(data)
   
   data = data.numpy()
   print(data)
   ```

   

### torch.from_numpy vs torch.Tensor

There is no difference between these two in that both create a tensor. However, from_numpy has the characteristic of sharing memory with the numpy array.

***<u>Creating a tensor with torch.from_numpy does not allocate new memory, but torch.Tensor does allocate new memory.</u>***
