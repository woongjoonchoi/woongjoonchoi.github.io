---
title: 'Hugging Face: TrainerCallback'
description: 'Hugging Face TrainerCallback'
---

## TrainerCallback

In Hugging Face, the Trainer class makes training a model very easy. But its logging behavior is fixed, so while looking for a way to log differently depending on the situation, I came across TrainerCallback. Hugging Face provides a class called TrainerCallback, along with various callback classes that subclass it. Since subclassing lets you override various callback methods, I think that if you understand the concept of inheritance, you can write your own as if you were writing it from scratch. The code in this post is taken from the Hugging Face docs. This is very much the point of view of a beginner Python coder, so intermediate or advanced readers may find some of it puzzling. I would appreciate your kind understanding. (I will cover the detailed definitions more closely later.)

## How callbacks are implemented

Let us look at how TrainerCallback works in Hugging Face. It is implemented as several different callback classes subclassing a parent class called TrainerCallback.

```python
class DefaultFlowCallback(TrainerCallback):
    """
    A :class:`~transformers.TrainerCallback` that handles the default flow of the training loop for logs, evaluation
    and checkpoints.
    """
```

I brought DefaultFlowCallback, one example of a callback. You can see that it subclasses TrainerCallback. Personally, I think the callbacks Hugging Face provides can be classified into two kinds: the callback classes Hugging Face provides by default, and the integration callback classes that are integrated with external services. If you go into the Hugging Face repository, you can see that they are stored in two separate files, trainer_callback.py and integrations.py. You can see that integrations.py has integrations with several metric logging services such as wandb, mlflow and azure. 

- Default Callback
  - DefaultFlowCallback
  - ProgressCallback
  - PrinterCallback
  - EarlyStoppingCallback
- Integration Callback
  - TensorboardCallback
  - WandbCallback
  - CometCallback
  - AzureMLCallback
  - MLFlowCallback
  - CodeCarbonCallback

These are the callback classes currently defined in the repo.

## Adding and removing callbacks

Once you add a callback class, the callback is called every time a certain condition is met. You add an integration callback by specifying it in the report_to argument when instantiating the Trainer. For example, to add WandbCallback, you pass "wandb" as the argument. Among the default callbacks, DefaultFlowCallback is added automatically. To add callbacks manually, use the Trainer method add_callback. To remove a callback, use the Trainer method remove_callback.

## Callback Method

In Hugging Face, once you instantiate a Trainer, CallbackHandler, TrainerState and TrainerControl are set as attributes of the Trainer instance. Various methods are called through the callback handler. I don't know other frameworks well, but in Hugging Face, callback methods such as on_init_end, on_train_begin, on_step_end and so on are called at specific points during training. TrainerState passes along the training metrics, best_checkpoint, epoch, step and so on, and TrainerControl uses boolean values such as should_evaluation, should_save and should_log to decide whether to run the called method. 



Let us look at an example.

```python

                    model.zero_grad()
                    self.state.global_step += 1
                    self.state.epoch = epoch + (step + 1) / steps_in_epoch
                    self.control = self.callback_handler.on_step_end(args, self.state, self.control)
```

In this example, you can see that every time a step ends, callback_handler calls a method named on_step_end.



```python
    def on_step_end(self, args: TrainingArguments, state: TrainerState, control: TrainerControl):
        return self.call_event("on_step_end", args, state, control)
```

In this way, the on_step_end method calls a method named call_event.

```python
    def call_event(self, event, args, state, control, **kwargs):
        for callback in self.callbacks:
            result = getattr(callback, event)(
                args,
                state,
                control,
                model=self.model,
                tokenizer=self.tokenizer,
                optimizer=self.optimizer,
                lr_scheduler=self.lr_scheduler,
                train_dataloader=self.train_dataloader,
                eval_dataloader=self.eval_dataloader,
                **kwargs,
            )
            # A Callback can skip the return of `control` if it doesn't change it.
            if result is not None:
                control = result
        return control
```

For every callback added to the Trainer, call_event uses getattr to check whether there is a method corresponding to the event. Here, that method is 'on_step_end'. The boolean values of TrainerControl are changed through result. (This may not be true of every event, but on_step_end does change the boolean values.)

```python

                    model.zero_grad()
                    self.state.global_step += 1
                    self.state.epoch = epoch + (step + 1) / steps_in_epoch
                    self.control = self.callback_handler.on_step_end(args, self.state, self.control)
                    self._maybe_log_save_evaluate(tr_loss, model, trial, epoch, ignore_keys_for_eval)
```

```python
    def _maybe_log_save_evaluate(self, tr_loss, model, trial, epoch, ignore_keys_for_eval):
        if self.control.should_log:
            logs: Dict[str, float] = {}

            # all_gather + mean() to get average loss over all processes
            tr_loss_scalar = self._nested_gather(tr_loss).mean().item()

            # reset tr_loss to zero
            tr_loss -= tr_loss

            logs["loss"] = round(tr_loss_scalar / (self.state.global_step - self._globalstep_last_logged), 4)
            logs["learning_rate"] = self._get_learning_rate()

            self._total_loss_scalar += tr_loss_scalar
            self._globalstep_last_logged = self.state.global_step
            self.store_flos()

            self.log(logs)

        metrics = None
        if self.control.should_evaluate:
            metrics = self.evaluate(ignore_keys=ignore_keys_for_eval)
            self._report_to_hp_search(trial, epoch, metrics)

        if self.control.should_save:
            self._save_checkpoint(model, trial, metrics=metrics)
            self.control = self.callback_handler.on_save(self.args, self.state, self.control)
```



After that, we return to the stack frame of the trainer. Then, through a method called maybe_log_save_evaluate, logging is done according to the attributes of control. I have not tried it yet, but if you override _maybe_log_save_evaluate and the train method of the Trainer class, you can do logging to suit your situation. However, if you are simply curious about the metrics on the train data, I think it is more efficient to use a subset of train as the eval set and check for overfitting.

## Custom Callback

```python
class MyCallback(TrainerCallback):
    "A callback that prints a message at the beginning of training"

    def on_train_begin(self, args, state, control, **kwargs):
        print("Starting training")
```

```python
class PrinterCallback(TrainerCallback):
    """
    A bare :class:`~transformers.TrainerCallback` that just prints the logs.
    """

    def on_log(self, args, state, control, logs=None, **kwargs):
        print(logs)
        print(state.log_history)
        _ = logs.pop("total_flos", None)
        if state.is_local_process_zero:
            print(logs)
```

You can use the existing callbacks as they are, but you can also customize them and make your own callback class. The second example is one where I redefined PrinterCallback. However, when you override a method, it has to be a method defined in the callback handler class. As we saw above, the methods defined in the callback handler call call_event. If you override, in a callback class, a method that is not defined in the callback handler, it will not be called.
