---
title: 'Representing and Interpreting Categorical Variables'
description: 'one-way table, two-way table, bar graph, distribution'
---

Machine Learning, or Deep Learning, is about finding the distribution of some given data. This requires an understanding of statistics. Of course, you can do deep learning without knowing statistics, but statistics is a useful tool for analyzing data and interpreting models. So studying statistics can be seen as essential for machine learning.

I plan to study by taking the statistics course at khan academy and writing up summaries.


# Analyzing Categorical data

## Variable ,individual

| Drink             | Type | Calories | Sugars(g) | Caffeine(mg) |
| ----------------- | ---- | -------- | --------- | ------------ |
| Brewed Coffee     | Hot  | 4        | 0         | 260          |
| Caffe latte       | Hot  | 100      | 14        | 75           |
| Caffe latte       | Hot  | 170      | 27        | 95           |
| Cappuccino        | Hot  | 60       | 8         | 75           |
| Iced brewed coffee | Cold | 60       | 15        | 120          |
| Chai latte        | Hot  | 120      | 25        | 60           |

Suppose that we are given this coffee data as an example.

Here, the Individual is the drink, because each drink represents a separate piece of data.

>Here, the columns other than the individual are variables, and each row is a piece of data.

There are two kinds of variables, quantitative and categorical.

> quantitative refers to values that cannot be fit into a list.
>
> categorical means values that have a certain number of lists (buckets).

## analyzing One categorical variable

One categorical variable can be shown in several representations. Let us look at them.

### pictographs

![A pictograph in which one symbol stands for 5 squirrels: Tap 3, Ballet 4, Jazz 6, Hip hop 5 symbols](figure:regression/pictograph "Redrawn after [Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data).")

A pictograph is "a way of representing data using images or symbols".

It is easy to visualize, so it is often used when people first learn statistics.

In the example above, one symbol means 5 squirrels. Expressed as a formula, that is 5 squirrels / symbol.

This is how to read a pictograph.

> The number of squirrel symbols that took part in Jazz is 5.
>
> Compute 5 symbols * (5 squirrels / symbol).
>
> The symbols cancel out, so 5 * 5 squirrels = 25 squirrels

### bar charts


| Dinosaur type | Number in orchestra |
| :--- | ---: |
| Stegosaurus | 42 |
| Raptor | 63 |
| Triceratops | 35 |
| T-Rex | 49 |


If you have a one-way table, you can convert it into a bar chart.

When making a bar chart, you have to choose the unit of the scale well. If the unit of the scale is too small, the data cannot be shown within the bar chart. For example, if the max value is limited to 40, no meaningful information can be drawn, because 3 of the 4 variables exceed the value 50. If the max value is 10000, on the other hand, it will be hard to compare the 4 visually. So for the example above, the ideal scale can be seen as a min value of 0 and a max value of 70.

![The same bar chart with an axis up to 40, up to 10,000 and up to 70](figure:regression/bar-scale "Bar chart of the table above. Redrawn after [Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data).")


### bar chart comparing two sets

With a bar chart you can compare not only one set but also two sets.


![A bar chart with the midterm and final scores of five students side by side](figure:regression/exam-scores "Redrawn after [Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data).")

For example, you can show one person's test scores split into final and midterm.

### bar chart question

Q . What information can we ask for from a bar chart?

A. 

-  range
- mid-range
-  median
- mode
- average


## Two-way table

So far we have looked only at how to show one variable in a table or chart. But you can also show two variables in one table. This time, let us look at how to do that.

> There are 100 people, 48 men and 52 women. They were asked which animal they prefer. Among the men, 36 prefer dogs, 10 prefer cats, and 2 have no preferred animal. Among the women, 20 prefer dogs, 26 prefer cats, and 6 have no preferred animal.

Let us represent this survey in several ways.


### two-way frequency table


| Preference | Male | Female |
| :--- | ---: | ---: |
| Prefers dogs | 36 | 20 |
| Prefers cats | 10 | 26 |
| No preference | 2 | 6 |


1. The data above has two categorical variables. The variables represent gender and preference.
2. The gender variable has 2 buckets and the preference variable has 3 buckets, so values have to go into 6 cells.
3. Let the 3 rows represent the preference variable and the 2 columns represent gender.
4. Write the corresponding value at the position given by (row,column).


Filling in counts like this is called a frequency table.


### venn diagram


| Age | Uses Facebook | Does not use Facebook |
| :--- | ---: | ---: |
| 18 to 22 | 78 | 4 |
| 23+ | 70 | 67 |


If each variable has 2 buckets, the data can easily be shown as a venn diagram.

![A Venn diagram of 219 people by age and use of Facebook: both 78, only 18 to 22 4, only Facebook 70, neither 67](figure:regression/venn-diagram "The table above as a Venn diagram. One dot is one person.")


### two-way relative frequency table


|  | Play sports | Do not play sports | Total |
| :--- | ---: | ---: | ---: |
| Play a musical instrument | 6 | 7 | 13 |
| Do not play a musical instrument | 8 | 3 | 11 |
| Total | 14 | 10 | 24 |


A frequency table can also be shown differently. You may be curious about the percentage (relative-frequency) for each column, or about the percentage (relative-frequency) for each row.

This lets you compare the likelihood of one variable based on the other.

For example, in the data above, students who do not play sports are more likely to play an instrument than students who play sports.

### interpret two-way table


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


Let us look a little more at the two-way table.

With a two-way table, you can see how one variable changes with respect to the other. There are several ways to interpret it, so let us go through them.

1.

With respect to the variable Computer time, the variable Hours/night changes as follows.

- minimal :   5 or fewer   <  5-7   <  7 or more
- Moderate :   5 or fewer   ~= 5-7  ~=  7 or more
- Extreme :    5 or fewer >  5-7  > 7 or more

The less Computer Time there is, the more time is spent sleeping, so we can conclude that minimal and 7 or more are related.


2.

Within 7 or more, the share of Minimal is 55 %. Within 7 or more, the share of Extreme is 20 %. So Minimal is the majority in 7 or more, and we can see 7 or more and Minimal as related.


3.

Within 7 or more, the share of Minimal is 55 %. Minimal is 35.8 % of the total. Since Minimal does not make up most of the total, the share of Minimal is not the majority in the other usage times. So we can see 7 or more and Minimal as related.

Thinking about this based on the other variable, the share of 7 or more within Minimal is 51.1 %, and 7 or more is 33.3 % of the total, so we can see Minimal and 7 or more as related.


## Marginal distribution and conditional distribution

Above we looked at the two-way table. Since it follows 2 dimensions (2 variables), it can be seen as a joint distribution.

This time, let us look at two types of distribution among these.

### marginal distribution


|  | Undergraduate | Graduate | Total |
| :--- | ---: | ---: | ---: |
| Straight A's | 240 | 60 | 300 |
| Not | 3,760 | 440 | 4,200 |
| **Total** | **4,000** | **500** | **4,500** |


In a two-way table like this, there is a part highlighted in green. It shows how many people out of the total are Graduate and Undergraduate, that is, at each student level.

Looking at how much is in each bucket, based on only one variable over the whole, is called the marginal distribution.

You can also think of the marginal distribution as focusing on one variable.


### conditional distribution

Q . Find the conditional distribution of the A status variable for each student level


|  | Undergraduate | Graduate |
| :--- | ---: | ---: |
| Straight A's | 6% | 12% |
| Not | 94% | 88% |


With a variable a and a variable b, when some value is given for b, expressing this as percentages is called the conditional distribution of a given b.


# Reference

[ Analyzing categorical data  Statistics and probability Khan Academy](https://www.khanacademy.org/math/statistics-probability/analyzing-categorical-data)
