---
title: 'AutoML Theory'
description: 'Boostcamp AI: Model Optimization 3'
---

I state that this material was not made by me; it is educational material from Boostcourse AI Tech, 2nd cohort. It may not be used commercially.


## Conventional DL Training Pipeline

![A person chooses a model architecture and hyperparameters, trains, evaluates and repeats](figure:optim/human-tuning "Tuning with a human in the loop.")

The traditional deep learning training pipeline was a repeated process in which a person does hyperparameter tuning and model selection, and then runs train/evaluation.

![image](https://user-images.githubusercontent.com/50165842/143347960-9cbdbd3a-fde1-4182-9286-7747452ad408.png)

The picture above is a short cartoon that shows this process in a funny way.

## AutoML

![The same loop in AutoML, where an algorithm instead of a person chooses the architecture and the hyperparameters](figure:optim/auto-ml "AutoML takes the human out of the loop.")

AutoML came from the idea of automating the above. It is an attempt to remove the human work in the middle of this tuning process and make it end-to-end.

### define


**Definition: Hyperparameter Optimization (HPO)**

- $$\boldsymbol{\lambda}$$ are the hyperparameters of a machine learning algorithm $$A$$ with domain $$\boldsymbol{\Lambda}$$.
- $$\mathcal{L}(A_{\boldsymbol{\lambda}}, D_{train}, D_{valid})$$ is the loss of $$A$$, using the hyperparameters $$\boldsymbol{\lambda}$$, trained on $$D_{train}$$ and evaluated on $$D_{valid}$$.

The HPO problem is to find a hyperparameter configuration $$\boldsymbol{\lambda}^*$$ that minimizes this loss.

$$
\boldsymbol{\lambda}^* \in \underset{\boldsymbol{\lambda} \in \boldsymbol{\Lambda}}{\arg\min}\ \mathcal{L}(A_{\boldsymbol{\lambda}}, D_{train}, D_{valid})
$$


Given train and dev data and a hyperparameter set $$\lambda$$ , the goal is to find the $$\lambda$$ that minimizes the objective function of the model.

### configuration

- Categorical
  - Optimizer(SGD,Adam,AdamW,RMSProp .. etc)
  - Learning Rate
- ***<u>Conditional</u>***
  - ADAM needs the parameters beta1 and beta2, but SGD does not.
  - The configuration settings vary slightly depending on the module (Conv, LSTM, RNN, Transformer.. etc).

The search space can vary slightly depending on the conditional configuration.

### automl pipeline

![An AutoML pipeline: train with a configuration λ, evaluate f(λ), and let black-box optimization propose the next λ](figure:optim/search-loop "f(λ) is a toy function made for this figure.")

Given some hyperparameter set $$\lambda$$ , we train the model. Whether this trained model performs well is a black box. We compute the objective function f for it. This objective function can vary depending on the purpose. For example, you may need accuracy more than speed, or there may be a requirement that a certain speed be reached. The goal is to find the hyperparameter lambda that maximizes this objective function. 

## bayesian optimization

![A Bayesian optimization pipeline: after f(λ) is evaluated, the surrogate and the acquisition function are updated and give the next λ](figure:optim/bayes-loop "f(λ) is a toy function made for this figure.")


One of the optimization methods for AutoML is Bayesian optimization. It is a pipeline that updates a surrogate function and searches for lambda through an acquisition function.

Here the surrogate function is a regression model of $$f(\lambda) $$ .

The acquisition function is the function that determines the search space of $$f(\lambda) $$ .

### GPR

![The mean and uncertainty of a Gaussian process above its acquisition function; the next observation is made at the maximum, then both are updated](figure:optim/bayesian-optimization "Computed with a real Gaussian process. f(λ) is a toy function made for this figure.")

One of these is Gaussian Process Regression. (For the details, I will listen to Professor Sungjoon Choi's edwith lecture, organize it and update the link.)

1. First, sample (observe) $$f(\lambda) $$ .
2. Compute the objective function.
3. Then update the surrogate function. (The purple area is the surrogate function, and it is the area not yet observed.)
4. Update the acquisition function and decide the next search space.

The advantage of a Gaussian process is that it can model uncertainty.

#### A brief explanation with formulas


- A regression task estimates the function $$f$$ that fits the data most closely. The train data is $$(X, Y)$$, the test data $$(X_*, Y_*)$$, and $$Y \approx f(X) + e$$.
- The value $$Y_*$$ we want is probably related to the $$X, Y, X_*$$ we know. We estimate $$Y_*$$ from them and express the relation with a kernel function $$K$$.
- We see $$f(x)$$ as a random variable, the possible output of the function at input $$x$$, and assume that these variables follow a multivariate Gaussian distribution. In other words, the function $$f$$ follows a Gaussian process.

$$
\begin{bmatrix} \mathbf{f} \\ \mathbf{f}_* \end{bmatrix} \sim \mathcal{N}\left( \mathbf{0}, \begin{bmatrix} K(X,X) & K(X,X_*) \\ K(X_*,X) & K(X_*,X_*) \end{bmatrix} \right)
$$


A regression task can be defined as the problem of predicting the output as well as possible when some input is given.

Let X, Y be train, and $$X_{\displaystyle *}$$  $$Y_{\displaystyle *}$$ be test.

What we want to know is $$Y_{\displaystyle *}$$ . The motivation for using Gaussian Process Regression is the thought that X, Y and $$X_{\displaystyle *}$$ might have some correlation, whether positive or negative, so we try to solve the problem through GPR. The relationship between X, Y,  $$X_{\displaystyle *}$$ and  $$Y^{\displaystyle *}$$ is expressed with the kernel function K.

Here, f is defined as a multivariate Gaussian joint distribution over X, Y.

So we can obtain its probability distribution (mean, covariance).

For example, when there are 50 known points and we want to obtain $$f_{\displaystyle *}$$ , $$K(X,X)$$ has the shape $$ 50\times50 $$ , and $$K(X,X_*) $$ has the form $$ 50\times 1$$ . $$K(X_*,X) $$ has the shape $$1\times50$$ , and   $$K(X_*,X_*) $$ has the form $$1\times1$$ .


We define the relation between the values we want to know (test), $$\mathbf{f}_* \approx Y_*$$, and the values we know (train), $$\mathbf{f} \approx Y$$.

$$
\begin{bmatrix} \mathbf{f} \\ \mathbf{f}_* \end{bmatrix} \sim \mathcal{N}\left( \mathbf{0}, \begin{bmatrix} K(X,X) & K(X,X_*) \\ K(X_*,X) & K(X_*,X_*) \end{bmatrix} \right)
$$

Then we add the Gaussian identities: the marginal and the conditional of a Gaussian are Gaussian too.

$$
\begin{bmatrix} \mathbf{x} \\ \mathbf{y} \end{bmatrix} \sim \mathcal{N}\left( \begin{bmatrix} \boldsymbol{\mu}_x \\ \boldsymbol{\mu}_y \end{bmatrix}, \begin{bmatrix} A & C \\ C^\top & B \end{bmatrix} \right) = \mathcal{N}\left( \begin{bmatrix} \boldsymbol{\mu}_x \\ \boldsymbol{\mu}_y \end{bmatrix}, \begin{bmatrix} \tilde{A} & \tilde{C} \\ \tilde{C}^\top & \tilde{B} \end{bmatrix}^{-1} \right)
$$

$$
\begin{aligned}
\mathbf{x} &\sim \mathcal{N}(\boldsymbol{\mu}_x, A) \\
\mathbf{x} \mid \mathbf{y} &\sim \mathcal{N}\left(\boldsymbol{\mu}_x + C B^{-1} (\mathbf{y} - \boldsymbol{\mu}_y),\ A - C B^{-1} C^\top\right) \\
\text{or}\quad \mathbf{x} \mid \mathbf{y} &\sim \mathcal{N}\left(\boldsymbol{\mu}_x - \tilde{A}^{-1} \tilde{C} (\mathbf{y} - \boldsymbol{\mu}_y),\ \tilde{A}^{-1}\right)
\end{aligned}
$$


The good thing about the above is that once you define the distribution of $$f ,f_*$$ , you can compute it using the Gaussian identities. (I don't know the details. I will listen to Professor Sungjoon Choi's lecture and organize it properly.)

#### Visualization

![A joint Gaussian with correlation 0.8: its marginals and its conditionals at y = 1 and x = −1 are all Gaussian](figure:optim/gaussian-identities "Means 0 and 1, variances 1, correlation 0.8.")

The picture on the left shows that the marginal distribution is a Gaussian distribution.

The picture on the right shows that the conditional distribution is also a Gaussian distribution.

It is said to be material to help understanding, not a proof.


$$
\begin{bmatrix} \mathbf{f} \\ \mathbf{f}_* \end{bmatrix} \sim \mathcal{N}\left( \mathbf{0}, \begin{bmatrix} K(X,X) & K(X,X_*) \\ K(X_*,X) & K(X_*,X_*) \end{bmatrix} \right)
$$

$$
\begin{aligned}
\mathbf{f}_* \mid X_*, X, \mathbf{f} \sim \mathcal{N}\big( & K(X_*,X)\, K(X,X)^{-1}\, \mathbf{f}, \\
& K(X_*,X_*) - K(X_*,X)\, K(X,X)^{-1}\, K(X,X_*) \big)
\end{aligned}
$$


Organizing the steps above into formulas gives the result above.

#### surrogate model

Given the objective function $$f(\lambda)$$ , this is a regression model that predicts it.

#### Acquisition model


![With a larger κ the upper confidence bound moves the next trial from the best known region to an uncertain one; EI and PI choose in their own way](figure:optim/acquisition-functions "Computed with a real Gaussian process. f(λ) is a toy function made for this figure.")

The Upper Confidence Bound (UCB), for example, is

$$
\alpha_t = \mu_{t-1} + \kappa\, \sigma_{t-1}
$$

$$\mu_{t-1}$$ is the posterior mean (exploitation), $$\sigma_{t-1}$$ the posterior uncertainty (exploration), and $$\kappa$$ the parameter that balances the two.


- A function that decides, based on the surrogate model, where to start searching for $$\lambda$$ .
- Exploration("places not visited yet") vs Exploitation("places already visited")
  - The next place to search is decided by a proper balance between places not visited yet and places already visited.
- It is a function that calculates along the lines of "the maximum value is probably in an unvisited area near a visited place, and it would be good to find it".

### TPE

The problems with GPR are:

- It has a complexity of $$O(n**3)$$ .
- ***<u>It is hard to apply when you consider that conditional and continuous/discrete configurations are mixed together.</u>***


Computing $$P(\lambda\lvert f)   ,P(\lambda)$$ instead of computing $$ P(f \rvert\lambda) $$ is called TPE.

How to compute with TPE 

- Split the observations so far by quantile (inverse CDF). 

  (75% bad, 25% good)

- Write good observations as p(g) and bad observations as p(b)

- It is known that p(g)/p(b) is proportional to EI (Expected Improvement, one of the acquisition functions)

- 

#### Proof of EI


The likelihood is defined by two functions, separated by a quantile.

$$
p(x \mid y) = \begin{cases} \ell(x) & \text{if } y < y^* \\ g(x) & \text{if } y \geq y^* \end{cases} \qquad p(y < y^*) = \gamma
$$

$$
\mathrm{EI}_{y^*}(x) = \int_{-\infty}^{y^*} (y^* - y)\, p(y \mid x)\, dy = \int_{-\infty}^{y^*} (y^* - y)\, \frac{p(x \mid y)\, p(y)}{p(x)}\, dy
$$

Since $$\gamma = p(y < y^*)$$ and $$p(x) = \int p(x \mid y)\, p(y)\, dy = \gamma \ell(x) + (1 - \gamma) g(x)$$,

$$
\int_{-\infty}^{y^*} (y^* - y)\, p(x \mid y)\, p(y)\, dy = \ell(x) \int_{-\infty}^{y^*} (y^* - y)\, p(y)\, dy = \gamma y^* \ell(x) - \ell(x) \int_{-\infty}^{y^*} y\, p(y)\, dy
$$

and so finally

$$
\mathrm{EI}_{y^*}(x) = \frac{\gamma y^* \ell(x) - \ell(x) \int_{-\infty}^{y^*} y\, p(y)\, dy}{\gamma \ell(x) + (1 - \gamma) g(x)} \propto \left( \gamma + \frac{g(x)}{\ell(x)} (1 - \gamma) \right)^{-1}
$$

![The tried configurations are split into the best 25% and the other 75%, and the next trial is where the expected improvement from the two densities ℓ(x) and g(x) is largest](figure:optim/parzen-estimator "Computed with real kernel densities. The loss is a toy function made for this figure.")


Intuitively, this can be read as: prefer places where l(x) is high, but also look for places where g(x) is low.

## Limitations and research

### Problems

![In the AutoML pipeline training takes almost all the time: at 3 days per run, 100 trials take 300 days](figure:optim/slow-training "The 3 days per run are an example.")

In my case I mostly fine-tune simple models, so it takes 30 to 40 minutes, but training a very large model can take around 3 to 4 days, so repeating it hundreds of times takes a very long time.


There are several methods for solving this.

- Try to find the hyperparameters by applying gradient descent to them
  - Search at the same time as training.
- Meta-Learning (Auto applied to AutoML: find a model that is good at AutoML.)
- Multi-fidelity optimization
  - Use a subset of the data
  - Use fewer epochs
  - Fewer trials using RL
  - Image downsampling


### Compromises

- Narrow the search space using human priors.
- Find a good data subset that represents the data well.
- Watch the training process and terminate early.

What this lecture wanted to say was that, ***<u>instead of a person doing it over and over, what we learned today lets us find a good configuration</u>***.


Next lecture: know-how on the compromises, how to build models, how to sample hyperparameters
