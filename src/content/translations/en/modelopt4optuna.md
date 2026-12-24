---
title: 'AutoML: Optuna'
description: 'Boostcampai model optimization 4'
---

Please note that this material was not created by me; it is educational material from the 2nd cohort of Boostcourse AI Tech. It may not be used commercially.

## What is Optuna?

The reason the lecture uses optuna is that SOTA algorithms are already implemented, parallelization is easy, and conditional hyperparameters are easy to set up. It also has the advantage of being easy to use, since you import it as a library rather than as a framework.

(Actually, I don't know any others besides this one, so I'm not really sure.)

The order in which Optuna works is as follows.

```python
if __name__ == "__main__": 
 study = optuna.create_study(directions=”maximize") 
 study.optimize(objective, n_trials=500) 
 print(f"Best trial {study.best_trial}")
```

1. Create a study.
2. Define the objective.
3. Optimize.

## Optuna Sample Code

![A loop that picks a setting λ, trains, measures f(λ) and uses the result to choose the next λ.](figure:compress/blackbox-loop "Black-box optimization. f(λ) is made up; the search is really computed. Redrawn after a boostcamp AI Tech slide.")

Expressed as a logical view, it looks like the above.

![The search functions, train_model, evaluate and study.optimize form the same loop.](figure:compress/optuna-loop "The same loop written as functions. The curve is an example. Redrawn after a boostcamp AI Tech slide.")

If we replace that with code blocks, it looks like the above.

### objective

```python
def objective(trial: optuna.trial.Trial, device) -> Tuple[float, int, float]:
    """Optuna objective.
    Args:
        trial
    Returns:
        float: score1(e.g. accuracy)
        int: score2(e.g. params)
    """
    
    ...
    ...
    hyperparams = search_hyperparam(trial)

    model = Model(model_config, verbose=True)
    trainer = TorchTrainer(
        model,
        criterion,
        optimizer,
        scheduler,
        device=device,
        verbose=1,
        model_path=RESULT_MODEL_PATH,
    )
    trainer.train(train_loader, hyperparams["EPOCHS"], val_dataloader=val_loader)
    loss, f1_score, acc_percent = trainer.test(model, test_dataloader=val_loader)
    params_nums = count_model_params(model)

    model_info(model, verbose=True)
    return f1_score, params_nums, mean_time
```

```python
    study = optuna.create_study(
        directions=["maximize", "minimize", "minimize"],
        study_name="automl101",
        sampler=sampler,
        storage=rdb_storage,
        load_if_exists=True,
    )
    study.optimize(lambda trial: objective(trial, device), n_trials=500)
```


Written roughly as pseudocode, it comes out like the above. We define the objective and optimize it as we saw earlier.

### architecture config


**ResNet, ResNeXt**

| stage | output | ResNet-50 | ResNeXt-50 (32×4d) |
|---|---|---|---|
| conv1 | 112×112 | 7×7, 64, stride 2 | 7×7, 64, stride 2 |
| conv2 | 56×56 | 3×3 max pool, stride 2 | 3×3 max pool, stride 2 |
| conv2 | 56×56 | (1×1, 64; 3×3, 64; 1×1, 256) × 3 | (1×1, 128; 3×3, 128, C=32; 1×1, 256) × 3 |
| conv3 | 28×28 | (1×1, 128; 3×3, 128; 1×1, 512) × 4 | (1×1, 256; 3×3, 256, C=32; 1×1, 512) × 4 |
| conv4 | 14×14 | (1×1, 256; 3×3, 256; 1×1, 1024) × 6 | (1×1, 512; 3×3, 512, C=32; 1×1, 1024) × 6 |
| conv5 | 7×7 | (1×1, 512; 3×3, 512; 1×1, 2048) × 3 | (1×1, 1024; 3×3, 1024, C=32; 1×1, 2048) × 3 |
|  | 1×1 | global average pool, 1000-d fc, softmax | global average pool, 1000-d fc, softmax |
| # params. |  | $25.5 \times 10^6$ | $25.0 \times 10^6$ |
| FLOPs |  | $4.1 \times 10^9$ | $4.2 \times 10^9$ |

**MobileNetV2**

| Input | Operator | $t$ | $c$ | $n$ | $s$ |
|---|---|---|---|---|---|
| 224² × 3 | conv2d | - | 32 | 1 | 2 |
| 112² × 32 | bottleneck | 1 | 16 | 1 | 1 |
| 112² × 16 | bottleneck | 6 | 24 | 2 | 2 |
| 56² × 24 | bottleneck | 6 | 32 | 3 | 2 |
| 28² × 32 | bottleneck | 6 | 64 | 4 | 2 |
| 14² × 64 | bottleneck | 6 | 96 | 3 | 1 |
| 14² × 96 | bottleneck | 6 | 160 | 3 | 2 |
| 7² × 160 | bottleneck | 6 | 320 | 1 | 1 |
| 7² × 320 | conv2d 1×1 | - | 1280 | 1 | 1 |
| 7² × 1280 | avgpool 7×7 | - | - | 1 | - |
| 1 × 1 × 1280 | conv2d 1×1 | - | k | - |  |

**EfficientNet**

| Stage $i$ | Operator | Resolution | #Channels | #Layers |
|---|---|---|---|---|
| 1 | Conv3x3 | 224 × 224 | 32 | 1 |
| 2 | MBConv1, k3x3 | 112 × 112 | 16 | 1 |
| 3 | MBConv6, k3x3 | 112 × 112 | 24 | 2 |
| 4 | MBConv6, k5x5 | 56 × 56 | 40 | 2 |
| 5 | MBConv6, k3x3 | 28 × 28 | 80 | 3 |
| 6 | MBConv6, k5x5 | 14 × 14 | 112 | 3 |
| 7 | MBConv6, k5x5 | 14 × 14 | 192 | 4 |
| 8 | MBConv6, k3x3 | 7 × 7 | 320 | 1 |
| 9 | Conv1x1 & Pooling & FC | 7 × 7 | 1280 | 1 |


As shown above, papers express architectures in the form of a table. So you might think that the modules (blocks) of the model could be written as a configuration file.

![Each row of the ResNet-50 table turns into one config line with repeat count, module name and arguments.](figure:compress/resnet-config "From the ResNet-50 table to resnet50.yaml. Redrawn after a boostcamp AI Tech slide.")

![The values n, c, t and s of the MobileNetV2 table move to their places in a config line for InvertedResidualv2.](figure:compress/mobilenet-config "From the MobileNetV2 table to mobilenetv2.yaml. Redrawn after a boostcamp AI Tech slide.")

### hyperparameter config

The lecture introduced 3 configurations for hyperparameter search. When I did hyperparameter search in wandb, categorical, continuous, integer, log_uniform and exponential_uniform covered everything. The lecture did not introduce log, discrete and so on, but I looked them up myself and wrote them down.

#### categorical suggest

![image](https://user-images.githubusercontent.com/50165842/143770755-523bcb73-faac-46f7-a855-661306026fbc.png)

```python
        m2_activation = trial.suggest_categorical(
            "m2/activation", ["ReLU", "Hardswish"]
        )
        ...
    model_config["depth_multiple"] = trial.suggest_categorical(
        "depth_multiple", [0.25, 0.5, 0.75, 1.0]
    )
     
        
        This is written as pseudo code, so don't worry about tabs and things like that.
```


suggest_categorical is defined in the docs as in the picture above. The first argument is the name parameter, and the second parameter is the set of choices. It seems you don't have to specify whether it is a string type or a numerical type.

#### continuous suggest

![image](https://user-images.githubusercontent.com/50165842/143770820-3d71c4ab-b134-4d89-af5a-88489ce7cbc5.png)

```python
m2_t = round(trial.suggest_float("m2/v3_t", low=1.0, high=6.0, step=0.1), 1)
        
```

You just set low and high. I'm not sure about step=0.1. With log=False, it is possible to search in the log domain.

This one probably searches with Bayesian search.

#### integer suggest

```python
m2_kernel = trial.suggest_int("m2/kernel_size", low=1, high=5, step=2)
```

Given low and high, it will explore the given interval with Bayesian search.

#### log uniform suggest

![image](https://user-images.githubusercontent.com/50165842/143771000-22825590-c643-4cb8-b7eb-3e5fbd613b7f.png)

It samples a continuous parameter in the log domain.

#### discrete uniform suggest

![image](https://user-images.githubusercontent.com/50165842/143771363-04c22e53-8a1c-49af-bf8b-d252698fedf3.png)

```python
subsample = trial.suggest_discrete_uniform("subsample", 0.1, 1.0, 0.1)
```

It does discrete sampling at intervals of q.

#### uniform suggest

![image](https://user-images.githubusercontent.com/50165842/143771209-e6731755-5a67-461b-a48e-c9f22e090a89.png)

```python
momentum = trial.suggest_uniform("momentum", 0.0, 1.0)
```


It is said to sample a continuous parameter within the range low to high in the linear domain. I think you can use it when you need a continuous parameter.

#### conditional

```python
m2 = trial.suggest_categorical(
        "m2", ["Conv", "DWConv", "InvertedResidualv2", "InvertedResidualv3", "Pass"]
    )
    m2_args = []
    m2_repeat = trial.suggest_int("m2/repeat", 1, 5)
    m2_out_channel = trial.suggest_int("m2/out_channels", low=16, high=128, step=16)
    m2_stride = trial.suggest_int("m2/stride", low=1, high=UPPER_STRIDE)
    # force stride m2
    if n_stride == 0:
        m2_stride = 2
    if m2 == "Conv":
        # Conv args: [out_channel, kernel_size, stride, padding, groups, activation]
        m2_kernel = trial.suggest_int("m2/kernel_size", low=1, high=5, step=2)
        m2_activation = trial.suggest_categorical(
            "m2/activation", ["ReLU", "Hardswish"]
        )
        m2_args = [m2_out_channel, m2_kernel, m2_stride, None, 1, m2_activation]
    elif m2 == "DWConv":
        # DWConv args: [out_channel, kernel_size, stride, padding_size, activation]
        m2_kernel = trial.suggest_int("m2/kernel_size", low=1, high=5, step=2)
        m2_activation = trial.suggest_categorical(
            "m2/activation", ["ReLU", "Hardswish"]
        )
        m2_args = [m2_out_channel, m2_kernel, m2_stride, None, m2_activation]
    elif m2 == "InvertedResidualv2":
        m2_c = trial.suggest_int("m2/v2_c", low=16, high=32, step=16)
        m2_t = trial.suggest_int("m2/v2_t", low=1, high=4)
        m2_args = [m2_c, m2_t, m2_stride]
    elif m2 == "InvertedResidualv3":
        m2_kernel = trial.suggest_int("m2/kernel_size", low=3, high=5, step=2)
        m2_t = round(trial.suggest_float("m2/v3_t", low=1.0, high=6.0, step=0.1), 1)
        m2_c = trial.suggest_int("m2/v3_c", low=16, high=40, step=8)
        m2_se = trial.suggest_categorical("m2/v3_se", [0, 1])
        m2_hs = trial.suggest_categorical("m2/v3_hs", [0, 1])
        # k t c SE HS s
        m2_args = [m2_kernel, m2_t, m2_c, m2_se, m2_hs, m2_stride]
    if not m2 == "Pass":
        if m2_stride == 2:
            n_stride += 1
            if n_stride >= MAX_NUM_STRIDE:
                UPPER_STRIDE = 1
        model.append([m2_repeat, m2, m2_args])
```

You can configure hyperparameters conditionally like this.

### Let's focus on the architecture rather than the inside of the module.

![The structures for CIFAR-10 and ImageNet: normal cells repeated N times, with reduction cells that halve the size.](figure:compress/scalable-architecture "Networks built from normal and reduction cells. Redrawn after [Learning Transferable Architectures for Scalable Image Recognition](https://arxiv.org/abs/1707.07012). The ImageNet input size of 224 is an example.")

To mention the NAS paper, what it is saying here is that, from an engineering point of view, ***<u>instead of researching modules (micro), we should research how to connect modules well</u>***.


### Example 1

![image](https://user-images.githubusercontent.com/50165842/143771733-d607f35e-64e0-4daf-9f04-09e7699d65d5.png)

If you look at this model, it extracts low-level features and high-level features in the same way. We can change this so that it extracts more high-level features as the layers get deeper.

### Example 2

![image](https://user-images.githubusercontent.com/50165842/143771891-f7896d54-8902-4863-ae11-802d7d8649e6.png)

Instead of repeating n times across the board, we can have it repeat n1, n2 and n3 times.

## Model code

Now let us look at how a model is created from a yaml file.


### model parser

![image](https://user-images.githubusercontent.com/50165842/143772004-b7202ac8-bbec-497b-a9ba-196db4ea07b6.png)

```python
model = Model(model_config, verbose=True)
```

We pass a yaml file like the one in the picture above to a class called Model.

Let us say the class called Model is defined as below.

```python
class Model(nn.Module):
    """Base model class."""

    def __init__(
        self,
        cfg: Union[str, Dict[str, Type]] = "./model_configs/show_case.yaml",
        verbose: bool = False,
    ) -> None:
        """Parse model from the model config file.

        Args:
            cfg: yaml file path or dictionary type of the model.
            verbose: print the model parsing information.
        """
        super().__init__()
        self.model_parser = ModelParser(cfg=cfg, verbose=verbose)
        self.model = self.model_parser.model

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """Forward."""
        return self.forward_one(x)

    def forward_one(self, x: torch.Tensor) -> torch.Tensor:
        """Forward onetime."""

        return self.model(x)
```

Let us look at the class called Model_Parser.

```python
class ModelParser:
    """Generate PyTorch model from the model yaml file."""

    def __init__(
        self,
        cfg: Union[str, Dict[str, Type]] = "./model_configs/show_case.yaml",
        verbose: bool = False,
    ) -> None:
        """Generate PyTorch model from the model yaml file.

        Args:
            cfg: model config file or dict values read from the model config file.
            verbose: print the parsed model information.
        """

        self.verbose = verbose
        if isinstance(cfg, dict):
            self.cfg = cfg
        else:
            with open(cfg) as f:
                self.cfg = yaml.load(f, Loader=yaml.FullLoader)

        self.in_channel = self.cfg["input_channel"]

        self.depth_multiply = self.cfg["depth_multiple"]
        self.width_multiply = self.cfg["width_multiple"]
        self.model_cfg: List[Union[int, str, float]] = self.cfg["backbone"]  # type: 				ignore
        ....
		self.model = self._parse_model()
```

When it receives the yaml file, it reads the file line by line. 

![The entries input_channel, depth_multiple, width_multiple and backbone of a YAML file go into the attributes of ModelParser.](figure:compress/config-fields "YAML entries and attributes of ModelParser. Redrawn after a boostcamp AI Tech slide.")


For example, the first 3 lines above are assigned to in_channel, depth_multiply and width_multiply, respectively.


### module generator

```python
        for i, (repeat, module, args) in enumerate(self.model_cfg):  # type: ignore
            repeat = (
                max(round(repeat * self.depth_multiply), 1) if repeat > 1 else repeat
            )
            module_generator = ModuleGenerator(module, in_channel)(  # type: ignore
                *args,
                width_multiply=self.width_multiply,
            )
```

Above, model_cfg was assigned from 'backbone' in the config. It loops over this, unpacks repeat, module_name and module_args, and passes them to ModuleGenerator. As a picture, it looks like this.

![The config is read line by line, a generator is chosen, and the module is appended to layers while in_channel is updated.](figure:compress/module-generator "From config lines to modules. Redrawn after a boostcamp AI Tech slide.")

The picture below talks about repeat.

![depth_multiple reduces how often the bottleneck blocks repeat, and width_multiple increases their channels.](figure:compress/repeat-scaling "depth_multiple and width_multiple. Redrawn after a boostcamp AI Tech slide.")

The concept of repeat is said to come from mobilenetv2. A trained model can be used in many applications: small devices, the web, really large servers and so on. ***<u>Because the module may be too large on an edge device</u>***, something called depth_multiple is used to reduce the number of repeats.  

For example, if depth_multiple is 0.5, the number of repeats is cut in half.


It is not mentioned here, but width_multiple adjusts the output size of the model. For example, if width_multiple is 2.0, the output becomes 128 instead of 64. The instructor says he thinks this is effective for tuning the model.


```python
            module_generator = ModuleGenerator(module, in_channel)(  # type: ignore
                *args,
                width_multiply=self.width_multiply,
            )
            m = module_generator(repeat=repeat)

            layers.append(m)
            in_channel = module_generator.out_channel    
```

This is the module_generator part taken from above; now, when you pass it the arguments, it creates a module. 

As modules are appended to layers, the model is stacked up piece by piece. Then out_channel becomes the next in_channel, and this is repeated iteratively.

##  Module Implementations

### AbstractClass (module generator)


`GeneratorAbstract` is an abstract class with the minimum needed to parse each module.

| Name | Function |
|---|---|
| `out_channel` | Number of output channels (the in channel of the next module) |
| `__call__` | Creates the `nn.Module` |


Let us define the ModuleAbstract class. As the minimum functionality, to determine out_channel, you only need to define out_channel and callable.


### Adding a Module


![An inverted residual block: 1 × 1 expansion, depthwise 3 × 3 and a linear 1 × 1. There is a shortcut for stride 1 and none for stride 2.](figure:conv/inverted-residual "The inverted residual block. Redrawn after [MobileNetV2](https://arxiv.org/abs/1801.04381).")

| Input | Operator | Output |
|---|---|---|
| $h \times w \times k$ | 1×1 conv2d, ReLU6 | $h \times w \times (tk)$ |
| $h \times w \times tk$ | 3×3 dwise s=$s$, ReLU6 | $\frac{h}{s} \times \frac{w}{s} \times (tk)$ |
| $\frac{h}{s} \times \frac{w}{s} \times tk$ | linear 1×1 conv2d | $\frac{h}{s} \times \frac{w}{s} \times k'$ |


Let us add the inverted residual block presented here as a module.

```python
class InvertedResidualv2Generator(GeneratorAbstract):
    """Bottleneck block generator."""

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)

    @property
    def out_channel(self) -> int:
        """Get out channel size."""
        return self._get_divisible_channel(self.args[0] * self.width_multiply)

    @property
    def base_module(self) -> nn.Module:
        """Returns module class from src.common_modules based on the class name."""
        return getattr(__import__("src.modules", fromlist=[""]), self.name)

    def __call__(self, repeat: int = 1):
        """call method.
        InvertedResidualv2 args consists,
        repeat(=n), [c, t, s] // note original notation from paper is [t, c, n, s]
        """
        module = []
        _, t, s = self.args  # c is equivalent as self.out_channel
        inp, oup = self.in_channel, self.out_channel
        for i in range(repeat):
            stride = s if i == 0 else 1
            module.append(
                self.base_module(inp=inp, oup=oup, expand_ratio=t, stride=stride)
            )
            inp = oup
        return self._get_module(module)
```

It appends the block to module as many times as repeat, and then passes it to get_module.
