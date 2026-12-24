---
title: 'Resource Management'
description: 'Patterns in resource management'
---

When we write programs, we end up managing a great many resources. These include memory, transactions, threads, network connections, files and so on. All of them have limits. But resource usage mostly follows a predictable pattern. Even so, most developers fail to handle that pattern consistently when they manage resources. Today I want to look at the common patterns.



## Basic Resource Management Pattern

There is a pattern that applies in most situations when managing resources: make the allocator responsible for deallocation. In other words, once an allocator allocates a resource and uses it, it must always be the allocator that returns the resource in use. If you do not use the consistent pattern in which the allocator is responsible for deallocation, and a third party takes on responsibility for the resource allocation, at some point the resource will become unusable. Let us look at this concretely with an example program. 



### Common resource management mistake

```ruby
def read_customer
 @customer_file = File.open(@name + ".rec", "r+")
 @balance = BigDecimal(@customer_file.gets)
end
def write_customer
 @customer_file.rewind
 @customer_file.puts @balance.to_s
 @customer_file.close
end
def update_customer(transaction_amount)
 read_customer
 @balance = @balance.add(transaction_amount,2)
 write_customer
end
```

Suppose we have this Ruby program. It is a banking program that updates the balance of a user's account when a transaction occurs. Looking at it more closely, `read_customer` opens the file and `write customer` closes it. But this program has a critical problem: these two are too tightly coupled. read and write share the resource called `customer file`. And it is update that makes the request for `customer file`, yet `customer file` does not appear in the update program. Problems arise because there is a variable shared in this way. Let us look at the example below.

```ruby
def update_customer(transaction_amount)
 	read_customer
    if (transaction_amount >= 0.00)
     @balance = @balance.add(transaction_amount,2)
     write_customer
    end
end
```

The program's requirements changed, so the program was modified to change the balance in `customer file` only when `transaction amount` is 0 or more. In testing, the intended feature works well, so you may conclude that there is no problem. But once it actually goes to production, this program will collapse. You will probably see an error like `too many open file`. 

This program opens `customer file`, and only when `transaction amount` is 0 or more does it change the balance and close the file. That is, the file is opened even when `transaction amount` is not 0 or more, but closing it is conditional; `update customer` does not take responsibility for it, so the file stays open. 



### Responsible for deallocation

```ruby
def read_customer
 @customer_file = File.open(@name + ".rec", "r+")
 @balance = BigDecimal(@customer_file.gets)
end
def write_customer
 @customer_file.rewind
 @customer_file.puts @balance.to_s
 @customer_file.close
end
def update_customer(transaction_amount)
 read_customer
if (transaction_amount >= 0.00)
 @balance += BigDecimal(transaction_amount, 2)
 write_customer
else
 @customer_file.close # Bad idea!
end
end
```

The code above solves the problem. Whether or not `transaction amount` is 0 or more, it always closes the file. Now `update customer` requests both the allocation and the deallocation. But this is not enough, because the file is a variable shared by read and write. Tracking who opens and closes the file then takes several steps, so it becomes complicated. And this is not the ideal way to take responsibility for deallocation.

### Not shared with multiple routines

```ruby
def read_customer(file)
 @balance=BigDecimal(file.gets)
end
def write_customer(file)
 file.rewind
 file.puts @balance.to_s
end
def update_customer(transaction_amount)
 file=File.open(@name + ".rec", "r+") # >--
 read_customer(file) # |
 @balance = @balance.add(transaction_amount,2) # |
 write_customer(file) # |
 file.close # <--
end
```

 `update customer` should be the one that allocates and frees the resource. I changed the code so that `update customer` allocates and frees the resource. Now `update customer` has all the responsibility for the resource. The file is opened in `update customer`, the balance is changed, and the file is closed in `update customer`.



## Need one more resource 

Above, we saw the basic pattern in which whoever requested the resource allocation is also responsible for the deallocation. Until now, the pattern was to deallocate a resource once it had been allocated. From here, this basic pattern can be extended to a pattern in which another resource is requested while one resource is in use. Even so, the pattern covered above does not change. With slight variations, there are 2 ways.

- Deallocate starting from the resource that was allocated last. 
  - This way, no resource becomes orphaned even if there are references to other resources.
- Even when the same resources are allocated in different places, keep to the rule.
  - When there are processes A and B, if A requests B's resource and B requests A's resource, the processes end up waiting forever. This is called a deadlock. Make sure that A allocates the resource it holds, and that B likewise allocates the resource it holds. This makes a deadlock a little less likely.

The basic rule that whoever allocates must also deallocate does not change. You can see that it always applies from the perspective of programming languages as well.



### Object Resource management

In Object-Oriented Programming, you can see that it is useful for a class to encapsulate and hold variables. When you create a class instance, resources are allocated to the variables inside the class. And when the instance goes out of scope, the destructor destructs it and the garbage collector reclaims the resources.

An object being constructed and then calling the destructor when it goes out of scope can be seen as the same thing as the allocator being responsible for the deallocation.



### Exception Resource management

Some programming languages support exceptions. But exceptions make the process of deallocating resources more complicated. For example, how can you know that a resource was deallocated before the exception? In this case there are 2 options.

1. variable scope
2. try .. finally.. catch

Under the scoping rules of languages such as C++ and Rust, when execution leaves the scope and returns, the destructor is called as a hook function of the variable and the resource is deallocated. 

```rust
{
let mut accounts = File::open("mydata.txt")?; // >--
// use 'accounts' // |
 ... // |
} // <--
// 'accounts' is now out of scope, and the file is
// automatically close
```

Here, the account file is automatically deallocated when it goes out of scope.

The other option is the try, catch statement.

```
try
// some dodgy stuff
catch
// exception was raised
finally
// clean up in either case
```

But there is something to watch out for when using try, catch. 

```
begin
 thing = allocate_resource()
 process(thing)
finally
 deallocate(thing)
end
```

What happens if the allocation fails and we deallocate? Deallocation will be requested even though the resource was never allocated. 

```
thing = allocate_resource()
begin
 process(thing)
finally
 deallocate(thing)
end
```

Separating allocation and deallocation in try, finally can be called the correct pattern. 

## Basic pattern not applied

So far we have looked at the basic patterns for managing resources. But there are times when these patterns are not appropriate: when you use dynamic data structures. With a dynamic data structure, when some routine allocates memory, a larger data structure will point to it. The solution here is to define some semantic invariant and decide who is responsible for the deallocation. When freeing the top-level data structure, you choose and follow one of the following options.

1. The top-level structure is responsible for deallocating the resources held by its substructures. 
   1. The data of the substructures is deallocated recursively.
2. The top-level structure is simply freed.
   1. The resources that the top-level structure references become orphans.
3. If a substructure has resources allocated, the top-level structure refuses to be deallocated.

None of these choices is absolutely better; it depends on which data structure you use. But you must implement the option so that it works clearly and consistently.

 

In a procedural language like C, implementing these options can be a problem, because data structures are inactive. In C, a data structure is controlled not by internal methods but by external methods, threads or processes.

The way to do it is to write a module for each major structure that provides standard allocation and deallocation functions for that structure.

## Checking the Resource

Even with a strategy like this, you cannot be sure that resources are being freed properly. So it is a good idea to write code that tracks how much of each resource is being used.

### resource checking wrapper method

Most applications create wrappers for each type of resource. The wrapper is made to track allocation and deallocation. There is a useful point to consider when deciding where this code should do its tracking. The main program comes back to a certain point in the code after an iteration of its loop finishes. At that moment, checking whether memory usage has increased after the loop finished is a good option.
