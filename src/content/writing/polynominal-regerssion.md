---
title: Polynomial Regression
description: Standford ML
publishedAt: '2022-06-02'
topics:
- Machine Learning
language: ko
draft: false
legacyUrl: /standfordml/polynominal-regerssion/
---

# Polynomial Regression in Multiple Features

Linear Regression 모델을 1개의 독립변수 x와 1개의 의존변수 y로 나타내는 것을 Simple Linear Regression이라 한다. 이를 , 수식으로 표현하면  
$$
y = \theta_{1} x + \theta_{0}
$$
로 표현할 수 있다. 이는 단순하게 x,y 축을 가진 그래프로 표현할 수 있기에 쉽게 이해할 수 있습니다. 하지만, 의존변수 y를 예측해야하는 Linear Regression 모델을 만들때 , 독립변수는 1개가 아닐 수 있습니다. 이때 , 사용하는 LInear Regerssion 모델은 다른 equation입니다. 

## What is Polynomial Regression

Polynomial Regression이란 독립변수가 1개가 아닌 여러개인 경우의 Linear Regression 모델입니다.  

이를 식으로 표현하면  아래와 같습니다.


$$
\begin{aligned}
y &= \theta_{0} + \theta_{1}x_{1} + \theta_{2}x_{2} + ... + \theta_{n}x_{n} \\
y &= \sum_{i=1}^{n} \theta_{i}x_{i} + \theta_{0} \\
\end{aligned}
$$

여기서 주의할 점은 모든 feature를사용하는 것이 아니라 , 필요한 만큼의 feature를 사용한다는 것입니다.

![거의 직선으로 늘어선 데이터에 feature 하나로 직선을 맞춘 모습](figure:regression/one-feature "점은 원래 스케치를 따라 놓았고, 모델은 least squares로 계산했습니다.")

예를 들어, 위와 같이 데이터가 주어진 경우에는 feature를 1개만 사용하면 충분합니다.

![빠르게 오르다가 완만해지는 데이터에 x와 x²로 맞춘 포물선이 데이터 오른쪽에서 떨어지는 모습](figure:regression/quadratic-feature "점은 원래 스케치를 따라 놓았고, 모델은 least squares로 계산했습니다.")

이렇게 데이터가 주어진 경우 , feature를 2개 (x, x*x) 를 사용하게 된다면 , 빨간색과 같은  model을 얻게 될 것입니다. 이는 데이터를 잘 표현하지 못하는 model입니다. 

![같은 데이터에 x, x², x³으로 맞춘 3차 곡선이 데이터 오른쪽에서 급격히 올라가는 모습](figure:regression/cubic-feature "점은 원래 스케치를 따라 놓았고, 모델은 least squares로 계산했습니다.")


만약에 , feature를 3개(x,x*x,x*x*x) 사용하게 된다면, 3차 함수가 되어서 , 위와 같은  model을 만들게 될 것입니다.


![같은 데이터에 x와 x의 제곱근으로 맞춘 곡선이 완만하게 계속 증가하는 모습](figure:regression/root-feature "점은 원래 스케치를 따라 놓았고, 모델은 least squares로 계산했습니다. Feature는 x와 √x입니다.")

하지만 , feature를 다르게 사용한다면(x,x*x x*(1/2) (root x) ) 위와같이 점진적으로 증가하는 model이 되어서 데이터를 잘 표현하는 model이 될 것입니다. 


위의 데이터의 경우 , feature가 x1 ,x2... xn 만큼 주어졋다하더라도, 임의의 feature xk만을 사용하여 표현할 수 있고 , 이 feature의 지수를 어떻게 설정하느냐에 따라 data를 저 잘 표현할 수 있습니다.


## Learning Polynomial Regression 

model을 설정하였으면 ,  model을 학습해야 합니다. Polynomial Regression model 역시 Gradient Descent를 이용하여 학습을 진행합니다.

### Gradient Descent in Multiple Variables

우선 기존의 linear regression에서의 Gradient Descent를 equation으로 적으면 아래와 같습니다.
$$
\begin{aligned}
\theta_{0} := \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{0}} \\
\theta_{1} :=  \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{1}}

\end{aligned}
$$
Polynomial Regression의 경우에는 variable의 개수가 늘어나므로 여러번 update를 해주면 됩니다.
$$
\begin{aligned}
\theta_{0} &:= \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{0}} \\
\theta_{1} &:=  \theta_{1} - \alpha * {\partial J(\theta) \over \partial\theta_{1}} \\
\theta_{2} &:=  \theta_{2} - \alpha * {\partial J(\theta) \over \partial\theta_{2}} \\
\theta_{3} &:=  \theta_{3} - \alpha * {\partial J(\theta) \over \partial\theta_{3}} \\
&...


\end{aligned}
$$
이를 일반화시키면 아래와 같은 eqation을 얻을 수 있습니다.
$$
\begin{aligned}

\theta_{k} &:=  \theta_{k} - \alpha * {\partial J(\theta) \over \partial\theta_{k}} \\

(k &= 1 ... n)

\end{aligned}
$$


### Convergence Speed

Polynomial Regression model을 학습할 방법을 알아봤습니다. 바로 학습에 들어가도 되지만, model 빠르게 convergence할수록 model을 학습하는 시간을 줄일 수 있습니다. 여러 hyperparameter들에 의해서 이 model이 convergence하는 시점이 빨라질 수 있습니다. 

#### Scaling Variables

![Scale이 다른 두 feature에서는 loss 등고선이 길쭉해 gradient descent가 지그재그로 움직이고, scaling한 뒤에는 곧바로 최솟값으로 가는 모습](figure:regression/feature-scaling "두 parameter의 2차 loss에서 gradient descent를 직접 계산했습니다.")

Variable간의 scale 차이가 크다면 Loss Function이  위와 같은 형태를 보일 것입니다.  scale이 큰 variable의  parameter를 update하면 loss function의 값이 상대적으로 크게 변하고 , scale이 작은 variable의 parameter를 update하면 loss function의 값이 상대적으로 작게  변하기 때문에 위와같이 찌그러진 모양이 나오게 됩니다. 

#### Learning Rate

$$
\begin{aligned}
\theta_{k} &:=  \theta_{k} - \alpha * {\partial J(\theta) \over \partial\theta_{k}} \\
(k &= 1 ... n)
\end{aligned}
$$

Model의 weight를 update할 때  , $$\alpha$$ 라는 term을 곱하게 됩니다. 이 값을 learning rate라고 합니다. 만약에  , 이 learning rate값이 크다면,  loss function의 값이 아래와 같이 convergence 할 것입니다. convergence 값이 일정하게 감소하지 않을 것입니다.


![Learning rate가 커서 step마다 최솟값을 넘어 반대편으로 건너뛰는 gradient descent](figure:regression/learning-rate-large "J(θ) = θ²/2에서 gradient descent를 직접 계산했습니다.")

만약에 , learning rate 값이 작다면 , loss function의 값이 convergence하는데 시간이 오래 걸릴 것입니다.

![Learning rate가 작아서 24번 update해도 최솟값에 도달하지 못하는 gradient descent](figure:regression/learning-rate-small "J(θ) = θ²/2에서 gradient descent를 직접 계산했습니다.")

learning rate값이 적절한 값을 가진다면, loss function의 값은 상대적으로 잘 convergence할 것입니다.


![적절한 learning rate로 몇 번 만에 최솟값에 도달하는 gradient descent](figure:regression/learning-rate-good "J(θ) = θ²/2에서 gradient descent를 직접 계산했습니다.")

즉, 적절한 learning rate 값이란, 매 update마다 loss function의 값이 감소하면서 , 너무 적지 않게 감소하게 하는 값이라 할 수 있습니다. 


# References

Standford-ml [기계 학습  Coursera](https://www.coursera.org/learn/machine-learning)
