---
title: 'NAS from Scratch Using Optuna'
description: 'Boostcamp AI model optimization practice'
---

## What is NAS?

NAS stands for neural architecture search. NAS is an attempt to find a new architecture by taking block modules that already exist and combining them appropriately. Since a computer builds it, the resulting model can be far from human intuition. Still, there are more and more cases where the computer finds better ones, so I think it is a valuable research topic. Boost Course provided code with NAS implemented as a practice file, and there was also baseline code without it. I took on the code without it.

## Why did I do it from scratch?

In the theory lectures I had built up a rough, top-down concept of NAS. I had gone through the optuna tutorial code and felt I was familiar with optuna's methods, so I tried to build NAS into ordinary image classification training code (the baseline code). (I had never seen the optuna library imported in the baseline, so I considered this implementing NAS from scratch.)


## optuna pipeline

![A loop in which the study suggests values, a trial builds, trains and evaluates a model, and the score returns to the study](figure:system/optuna-pipeline "The Optuna pipeline. The loss values are made up.")

This is the Optuna pipeline as I see it. From a high-level view, it goes through the following 3 steps.

1. Create a study.
2. Define the objective function.
3. Optimize the objective function.

I thought of the ordinary training pipeline of a model as going inside the objective. I used the bayesian search algorithm. The optuna pipeline I wrote is as follows.


```python
    
    def objective(trial) :
    test_loss, test_f1, test_acc , n_params= train(
        model_config=model_config,
        data_config=data_config,
        log_dir=log_dir,
        fp16=data_config["FP16"],
        device=device,
        trial =trial
    )
    return test_loss,test_f1,test_acc , n_params
    
    ....
   	study = optuna.create_study(
        study_name="repeat_search", 
        storage="postgresql://optuna:optuna@my_ip:myport/optuna",
        directions=["minimize", "maximize","maximize","minimize"],
        load_if_exists=True)
    study.optimize(objective, n_trials=50, timeout=300)
```

I chose 4 objectives: loss, f1, acc, params. The goal was to find a model that performs well in both accuracy and latency. Since I thought accuracy was more important, I used 3 objectives related to accuracy and 1 objective related to latency.


## Modifying the dataset size


## Modifying the modules

First, I wanted to find the number of module blocks with bayesian search. For this I had to pass trial as an argument all the way down to the module. I wrote the code as below to pass it.

```python
model_instance = Model(model_config, verbose=True , trial = trial,log_dir=log_dir)
```

```python
class Model(nn.Module):
    """Base model class."""

    def __init__(
        self,
        cfg: Union[str, Dict[str, Type]] = "./model_configs/show_case.yaml",
        verbose: bool = False,
        trial : optuna.trial.Trial = None,
        log_dir : str = None
    ) -> None:
        
        ...
        
         self.model_parser = ModelParser(cfg=cfg, verbose=verbose ,trial = trial ,log_dir = log_dir)
```

```python
class ModelParser:
    """Generate PyTorch model from the model yaml file."""

    def __init__(
        self,
        cfg: Union[str, Dict[str, Type]] = "./model_configs/show_case.yaml",
        verbose: bool = False,
        trial : optuna.trial.Trial = None,
        log_dir : str = None
    ) -> None:
        
        
        
```

```python
def _parse_model(self , trial, log_dir) -> nn.Sequential:
        """Parse model."""
        layers: List[nn.Module] = []
        log: str = (
            f"{'idx':>3} | {'n':>3} | {'params':>10} "
            f"| {'module':>15} | {'arguments':>20} | {'in_channel':>12} | {'out_channel':>13}"
        )
		...
        
        for i, (repeat, module, args) in enumerate(self.model_cfg):  # type: ignore
            repeat = (
                max(round(repeat * self.depth_multiply), 1) if repeat > 1 else repeat
            )
            if i>=1 and i<=15 and args[-1] == 1:
                n = trial.suggest_int("n_layers_{0}".format(i),low=1, high=5)
                repeat = n* (i//5) *repeat
```

The input and output layers are edge cases, so I fixed their number of layers to 1. I also fixed the number of repeats to 1 for the blocks whose stride is 2. In blocks with stride 2, the image size shrinks after passing through the block, and since I had fixed the input size and output size of each block, I fixed repeat to 1. 

## A bug appears

Now here is where the problem occurs. 

The code below is the part that loads best_pt at the beginning of train.

```python
    model_instance = Model(model_config, verbose=True , trial = trial,log_dir=log_dir)
    model_path = os.path.join(log_dir, "best.pt")
    print(f"Model save path: {model_path}")
    if os.path.isfile(model_path):
        model_instance.model.load_state_dict(
            torch.load(model_path, map_location=device)
        )
    model_instance.model.to(device)
```

It creates a model from model_config and loads best_tensor. Up to here it looks perfect, but there is one problem.

```yaml
input_channel: 3

depth_multiple: 1.0
width_multiple: 1.0

backbone:
    # [repeat, module, args]
    [
        # Conv argument: [out_channel, kernel_size, stride, padding_size]
        # if padding_size is not given or null, the padding_size will be auto adjusted as padding='SAME' in TensorFlow
        [1, Conv, [16, 3, 2, null, 1, "HardSwish"]],
        # k t c SE HS s
        [1, InvertedResidualv3, [3, 1, 16, 0, 0, 1]],
        [1, InvertedResidualv3, [3, 4, 24, 0, 0, 2]], # 2-P2/4, 24 # stride 1 for cifar, 2 for others
        [1, InvertedResidualv3, [3, 3, 24, 0, 0, 1]],     
        [1, InvertedResidualv3, [5, 3, 40, 1, 0, 2]], # 4-P3/8, 40
        [1, InvertedResidualv3, [5, 3, 40, 1, 0, 1]],     
        [1, InvertedResidualv3, [5, 3, 40, 1, 0, 1]],     
        [1, InvertedResidualv3, [3, 6, 80, 0, 1, 2]], # 7-P4/16, 80   
        [1, InvertedResidualv3, [3, 2.5, 80, 0, 1, 1]],     
        [1, InvertedResidualv3, [3, 2.3, 80, 0, 1, 1]],     
        [1, InvertedResidualv3, [3, 2.3, 80, 0, 1, 1]],     
        [1, InvertedResidualv3, [3, 6, 112, 1, 1, 1]],     
        [1, InvertedResidualv3, [3, 6, 112, 1, 1, 1]], # 12 -P5/32, 112 
        [1, InvertedResidualv3, [5, 6, 160, 1, 1, 2]],    
        [1, InvertedResidualv3, [5, 6, 160, 1, 1, 1]],     
        [1, InvertedResidualv3, [5, 6, 160, 1, 1, 1]],     
        [1, Conv, [960, 1, 1]],
        [1, GlobalAvgPool, []],
        [1, Conv, [1280, 1, 1]],
        [1, Flatten, []],
        [1, Linear, [6]]
    ]
```

model_config was a fixed constant value, so it was bound to differ from the config of best_model. Since model config and the config of best_model are different, the architectures are different, and when state_dict() is loaded, there are parameters that cannot be mapped. 

However, this is not where the problem starts.

```python
         def save_model(model, path, data, device):
                """save model to torch script, onnx."""
                try:
                    torch.save(model.state_dict(), f=path)
                    ts_path = os.path.splitext(path)[:-1][0] + ".ts"
                    convert_model_to_torchscript(model, ts_path)
                    except Exception:
                        print("Failed to save torch")
    ...
    		print(f"Model not saved. Current best test f1: {best_test_f1:.3f}")
            save_model(
                model=self.model,
                path=self.model_path,
                data=data,
                device=self.device,
            )
```

After one trial ends, the best model is saved. Instead of saving the model itself as a binary value, I saved the values of the model's parameters by calling the state_dict() method. 


```python
    # Create trainer
    trainer = TorchTrainer(
        model=model_instance.model,
        criterion=criterion,
        optimizer=optimizer,
        scheduler=scheduler,
        scaler=scaler,
        device=device,
        model_path=model_path,
        verbose=1,
    )
    best_acc, best_f1 = trainer.train(
        train_dataloader=train_dl,
        n_epoch=data_config["EPOCHS"],
        val_dataloader=val_dl if val_dl else test_dl,
    )

    # evaluate model with test set
    model_instance.model.load_state_dict(torch.load(model_path))
    test_loss, test_f1, test_acc = trainer.test(
        model=model_instance.model, test_dataloader=val_dl if val_dl else test_dl
    )
```

After train ends, the state of best_model is loaded, and if the model of the last epoch happens to be best_model, the bug will not occur. Otherwise, as above, model_config and the config of best_model are different, so the same bug will occur.


## What should we do?

What should we do to prevent a problem like this? There are probably several solutions. Let us look at the ones I know.

### Save the model as a binary file instead of a Tensor.

Saving the model itself as a binary object can also be a solution. If we save the model as a binary object, the structure of the model 

I will write this again later. I do not know this part well.

### Modify the yaml

Another method I thought of is to create and save a new yaml file every time a model instance is created. If we save it only for best_model, then whenever we load best_model we can create a new model_instance from this yaml file, and the problem above will not occur.

I came up with the idea but have not implemented it yet.


## What I felt

I tried to implement it from scratch, but it seems it was hard to bring it to a level where it could be used with other models, like a framework or a library. My original plan was to search over kernel, input and stride as well, but that was a bit difficult. If I get the chance, I would like to implement it at the level of a framework or a library.
