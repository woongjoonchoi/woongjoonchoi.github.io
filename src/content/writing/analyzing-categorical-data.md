---
title: Categorical variable's representation and interpretation
description: one-way table, two-way table, bar graph, distribution
publishedAt: '2022-03-11'
topics:
- Mathematics
language: ko
draft: false
legacyUrl: /statistics/Analyzing-Categorical-data/
---

Machine Learning 혹은 Deep Learning이라는 어떤 주어진 data의 distribution을 구하는 것입니다. 이를 위해서는 statistics에 대한 이해도가 필요합니다. 물론 , statistics를 모르고도 deep learning을 할 수 있지만, data를 어떻게 분석하고,  model을 해석하는데 statistics는 유용한 tool이 되어줍니다. 따라서, statistics를 공부를 하는것은 machine learning에 있어서 필수적이라 볼 수 있습니다.

khan academy의 statistics 강의를 듣고 정리하는 식으로 공부할려 합니다. 


# Analyzing Categorical data

## Variable ,individual

| Drink             | Type | Calories | Sugars(g) | Caffeine(mg) |
| ----------------- | ---- | -------- | --------- | ------------ |
| Brewed Coffe      | Hot  | 4        | 0         | 260          |
| Caff'e latte      | Hot  | 100      | 14        | 75           |
| Caff'e latte      | Hot  | 170      | 27        | 95           |
| Cappucino         | Hot  | 60       | 8         | 75           |
| Iced brewed coffe | Cold | 60       | 15        | 120          |
| Chai latte        | Hot  | 120      | 25        | 60           |

이러한 coffee data가 예시로 주어졋다고 가정하겠습니다. 

여기서, Individual은 drink가 됩니다. 왜냐하면, 각 drink가 개별적인 data를 나타내기 때문입니다. 

>여기서, individual을 제외한 나머지 column은 variable이고 각 row가 data를 의미합니다.

variable은 두 가지 종류가 있는데 , quantitive 와 categorical 입니다.

> quantitive는  어떤 목록에 fit할 수 없는 값들을 나타냅니다.
>
> categorical은 몇 개의 목록(bucket)을 가지는 값을 의미합니다.

## analyzing One categorical variable

1개의 categroical variable을 여러개의 representaion으로 나타낼 수 있습니다. 그에 대해 알아보고자 합니다.

### pictographs

![심볼 하나가 다람쥐 5마리를 뜻하는 pictograph. Tap 3개, Ballet 4개, Jazz 6개, Hip hop 5개](figure:regression/pictograph "[Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data)의 그림을 다시 그렸습니다.")

pictograph란 "이미지나 심볼을 사용하여 data를 representation하는 방법"을 의미합니다.

통계학을 처음 배울때 , visualizing하기 쉬우므로 많이 사용되는 방법이기도 합니다.

위의 예제에서, symbol 1개는 5개의 다람쥐를 의미합니다. 이를 수식적으로 표현하면 5마리의 다람쥐 / 심볼 입니다.

pictograph 를 읽는 방법은 아래와 같습니다.

> Jazz에 참가한 다람쥐의 symbol수는 5개입니다. 
>
> 5 개의 심볼* (5마리의 다람쥐 / 심볼) 을 계산한다.
>
> 심볼이 약분되어서 5 * 5마리의 다람쥐 = 25마리의 다람쥐 

### bar charts


| 공룡 종류 | 오케스트라 인원 |
| :--- | ---: |
| Stegosaurus | 42 |
| Raptor | 63 |
| Triceratops | 35 |
| T-Rex | 49 |


bar chart의 경우 one-way table이 있는 경우 , bar chart로 변환할 수 있습니다. 

bar chart를 만들 때에는 scale 단위를 잘 정해야 합니다. scale의 단위가 너무 작으면 data를 bar chart내에서 표현할 수 없습니다. 예를들어 , max 값이 40이 제한이라면 50이라는 값을 넘기는 variable이 4개중 3개이기에 의미 있는 정보를 도출할 수 없습니다. 만약에 , max 값이 10000이라면 4개간의 비교를 시각적으로 하기 어려울 것입니다. 따라서, 위의 예제의 경우 이상적인 scale은 min값 0 에 max값 70으로 볼 수 있을 것입니다. 

![축의 최댓값을 40, 10,000, 70으로 바꿀 때 같은 bar chart가 어떻게 보이는지 비교](figure:regression/bar-scale "위 표의 bar chart입니다. [Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data)의 그림을 다시 그렸습니다.")


### bar chart comparing two sets

bar chart를 이용하면 1개의 set 뿐만 아니라 2개의 set을 비교할 수도 있습니다.


![학생 다섯 명의 중간 점수와 기말 점수를 나란히 놓은 bar chart](figure:regression/exam-scores "[Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data)의 그림을 다시 그렸습니다.")

예를 들면 , 한 사람의 시험 점수를 기말, 중간 으로 나누어서 표현할 수 있습니다.

### bar chart question

Q . bar chart로 부터 물어볼 수 있는 정보는 무엇이 있을까요?

A. 

-  range
- mid-range
-  median
- 최빈값(mode) 
- average


## Two-way table

여태까지는 1개의 variable만을 table이나 cahrt에 표현하는 방법에 대해서만 알아보았습니다. 하지만,2개의 variable을 한번에 table에 표현할 수도 있습니다. 이번에는 2개의 variable을 table에 표현하는 방법을 알아보도록 하겠습니다 .

> 100명의 사람이 있는데, 남자는 48명 , 여자가 52명이 있습니다. 이 사람들에게 어떤 동물을 선호하는지 조사하였습니다. 남자는 36명이 개를 , 10명이 고양이를 , 2명은 선호하는 동물이 없다고 합니다. 여자는 20명이 개를, 26명이 고양이를, 6명은 선호하는 동물이 없다고 합니다.

위의 조사한 내용을 여러 표현 방법으로 표현해보도록 하겠습니다.


### two-way frequency table


| 선호 | 남자 | 여자 |
| :--- | ---: | ---: |
| 개를 선호 | 36 | 20 |
| 고양이를 선호 | 10 | 26 |
| 선호 없음 | 2 | 6 |


1. 위 data는 2개의 categorical variable을 가지고 있습니다. 이 variable은 성별, 선호도를 나타냅니다.
2. 성별 variabl이 2개의 bucket, 선호도의 variable이 3개의 bucket을 가지므로 6개의 cell에 value를 넣어야 합니다.
3. 3개의 row에 선호도 variable , 2개의 column이 성별을 나타내도록 합니다.
4. (row,column) 에 해당하는 위치에 해당하는 value를 기입합니다.


위와 같이 count를 채워 넣는 것을 frequency table이라고 합니다.


### venn diagram


| 나이 | Facebook 사용 | Facebook 사용 안 함 |
| :--- | ---: | ---: |
| 18~22세 | 78 | 4 |
| 23세 이상 | 70 | 67 |


각 variable이 2개의 bucket을 가진다면 쉽게 venn diagram으로 표현할 수 있습니다.

![219명을 나이와 Facebook 사용 여부로 나눈 Venn diagram. 둘 다 78명, 18~22세만 4명, Facebook만 70명, 둘 다 아님 67명](figure:regression/venn-diagram "위 표를 Venn diagram으로 옮겼습니다. 점 하나가 한 사람입니다.")


### two-way relative frequency table


|  | 스포츠를 함 | 스포츠를 안 함 | 합계 |
| :--- | ---: | ---: | ---: |
| 악기를 연주함 | 6 | 7 | 13 |
| 악기를 연주하지 않음 | 8 | 3 | 11 |
| 합계 | 14 | 10 | 24 |


frequency table을 다르게 나타낼 수도 있습니다. 각 column에 대한 percentage(relative-frequency)가 궁금할 수도 있고 , row에 대한 percentage(relative-frequency)가 궁금할 수 도 있습니다.

한 variable을 기준으로 다른 variable의 가능성을 비교할 수 있게 됩니다. 

예를 들어서 , 위 data에서는 sports를 play 하지 않는 학생은 sports를 play 하는 학생들 보다 악기를 play할 가능성이 높습니다.

### interprete two-way table


| Computer time | Hours/night | 5 or fewer | 5-7 | 7 or more | Row total |
| :--- | :--- | ---: | ---: | ---: | ---: |
| **Minimal** | Row % | 16.3 | 32.6 | 51.1 | 100 |
|  | Column % | 17.5 | 35.0 | 55.0 |  |
|  | Total % | 5.8 | 11.7 | 18.3 | 35.8 |
| **Moderate** | Row % | 37.1 | 34.3 | 28.6 | 100 |
|  | Column % | 32.5 | 30.0 | 25.0 |  |
|  | Total % | 10.8 | 10.0 | 8.3 | 29.1 |
| **Extreme** | Row % | 47.6 | 33.3 | 19.1 | 100 |
|  | Column % | 50.0 | 35.0 | 20.0 |  |
|  | Total % | 16.7 | 11.7 | 6.7 | 35.1 |
| **Column total** | Row % |  |  |  | 100 |
|  | Column % | 100 | 100 | 100 | 100 |
|  | Total % | 33.3 | 33.4 | 33.3 | 100 |


two-way table을 좀더 보도록 하겠습니다. 

two-way table을 사용하면 한 variable에 대해서 다른 variable이 어떻게 변하는지를 알 수 있습니다 .  이를 해석하는 방법은 여러가지가 있는데 , 이에 대해 다루어보겠습니다.

1.

Computer time이라는 variable에 대해서 Hours/night라는 variable은 아래와 같이 변해갑니다.

- minimal :   5 or fewer   <  5-7   <  7 or more
- Moderate :   5 or fewer   ~= 5-7  ~=  7 or more
- Extreme :    5 or fewer >  5-7  > 7 or more

Computer Time 이 줄어 들수록 잠을 자는 시간이 늘어나므로 , minimal 과 7 or more는 관련이 있다는 결과를 도출해 낼 수 있습니다.


2.

7 or more 에서 Minimal 의 비율은 55 %입니다.  7 or more에서 Extreme의 비율은 20 %입니다. 따라서, Minimal 이 7 or more에서 majority이므로 , 7 or more과 Minimal 이 관계가 있다고 볼 수 있습니다.


3.

7 or more에서 Minimal 의 비율은 55 %입니다. Minimal은 전체의 35.8 %입니다. Minimal이 전체의 대부분이 아니므로 , 다른 이용 시간에서  Minimal 의 비율이 majority가 아닙니다. 따라서 , 7 or more과 Minimal이 관련이 있다고 볼 수 있습니다.

이를 다른 variable을 기준으로 생각하면 Minimal 에서 7 or more의 비율이 51.1 % 이고 , 7 or more은 전체의 33.3 %이므로 Minimal 과 7 or more는 관련이 있다고 볼 수 있습니다. 


## Marginal distribution and conditional distribution

위에서 two-way table을 보았는데 , 이는 2개의 dimension (2개의 variable)을 따르므로 joint distribution이라 볼 수 있습니다.

이번에는 이 distribution 중 2가지 type의 distribution에 대해서 알아보도록 하겠습니다.

### marginal distribution


|  | Undergraduate | Graduate | 합계 |
| :--- | ---: | ---: | ---: |
| 전 과목 A | 240 | 60 | 300 |
| 그 외 | 3,760 | 440 | 4,200 |
| **합계** | **4,000** | **500** | **4,500** |


이러한 two-way table이 있을때 초록색으로 highlight 된 부분이 있습니다. 이 부분은 전체에서 , Graduate, Undergraduate , 즉 각 student level 얼마만큼의 사람이 있는지를 보여줍니다.

이와 같이, 전체에 대해서 한가지 variable만을 기준으로 각  bucket에 얼마나 있는지 보는 것을 marginal distribution 이라고 합니다.

 marginal distribution은 1가지 variable에 집중한다 보셔도 됩니다.


### conditional distribution

Q . 각 student level 에 대한 A status variable의 conditional distribution을 구하시오


|  | Undergraduate | Graduate |
| :--- | ---: | ---: |
| 전 과목 A | 6% | 12% |
| 그 외 | 94% | 88% |


Conditional Distribution이라 함은 a라는  variable이 있고  , b라는 variable에 대하여 어떤 값이 주어졌을 때 이를 percentage로 나타낸 것이, 이를 b에 대한 a의   conditional distribution 이라고 합니다.


# Reference

[ Analyzing categorical data  Statistics and probability Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data)
