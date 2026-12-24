---
title: Data Engineering 개요
description: Data Engineering,DataLake,Data Warehouse란?
publishedAt: '2021-11-14'
topics:
- Data
language: ko
draft: false
legacyUrl: /data%20engineering%EA%B8%B0%EB%B3%B8/What-is-de/
---

## DataEngineering 이란?

Data Engineering은 ***<u>고급 레스토랑에서 음식을 서빙하는 것</u>*** 이랑 유사하다고 생각합니다. 

- 매일 아침 4시 새벽에 식자재를 식당 뒷문으로 들여옵니다.
- 막내들이 식자재를 손질합니다.(ex,조개 해감, 야채 씻기)
- 밑준비를 합니다. 준비가 된 재료들을 용기에 담아놓습니다
- 사수 한테 검사를 맡습니다. 그리고, 혼납니다.
- 오픈 시간이 되면서, 헤드 셰프가 오더를 하기 시작합니다.
- 준비된 재료를 이용해서 테이블로 나갈 요리를 만듭니다.
- 플레이트에 요리를 담고 요리가 테이블로 나갑니다.

Coursera에선 이것이 토목 공사 과정과 유사하다고 했지만, 저는 공부를 위해서 다른 예제를 들어서 생각을 해보았습니다.

Data Engineering Process를 4단계로 나눌 수 있게 됩니다.

> 1. **Data를 수집해서 한 곳에 모은다.**
> 2. **Data를 가공을 한다.**
> 3. **Data를 ML,Anayltics 등 여러 사용처에 보낸다.**
> 4. **감독한다.**


## DataLake 란?

DataLake란 Data가 모이는 공간을 지칭하는 개념입니다. DataLake는 ***<u>Data의 모든 특징</u>*** 을 잡을 수 있어야 합니다. 그러기 위해 ,Data는 raw format으로 저장됩니다.,보통 object blobs(binary object blob) 이나 file 형태로 저장이 됩니다. Datalake는 이를 위해서 **<u>모든 형식의 파일</u>**을 지원합니다. 모든 수집되는 데이터를 저장할 수 있기 위해 **<u>Update</u>** 에 특화되어있습니다.


## Data Warehouse란?

DataWarehouse는 ***<u>정제가 된 데이터</u>***  들이 모이는 곳입니다. 즉, **<u>쓸만한 데이터</u>** 데이터들만이 Data Warehouse로 loading이 될 수 있습니다.  여기서 모인 정제된(processed,transformed,organized) 데이터들은 Analytics,ML..etc등등 다양한 곳에서 사용이 되어집니다. Data Warehouse의 schema는 **<u>consistent</u>** 하고 이 schema들은 다른 downstream들 data analyts, data scientist, 에서 **<u>같습니다</u>** .Data Warehouse의 data들은 **<u>structured data</u>** 이거나 **<u>semi-structured data</u>**입니다. 그리고 , **<u>organized</u>** 되어 있습니다. 위와 같은 특징을 갖는 이유는 , **<u>즉각적이고 쉽게 query와 analytics</u>**를 하기 위함입니다.


## DataLake vs DataWarehouse

DataLake와 Data Warehouse를 비교해보면 아래와 같습니다.

|        DataLake         |                        Data Warehouse                        |
| :---------------------: | :----------------------------------------------------------: |
|   모든 형식의 데이터    |                 sturctured, semi-structured                  |
|     Update 에 특화      |                  query 와 analytics 에 특화                  |
| Data의 모든 특징을 잡음 | processed, transformed,organized 된 쓸만한 데이터,consistent schema |

## Goolge Cloud Platform에서의 Data Engineering

![수집, 저장, 처리와 분석, 탐색과 시각화 단계별 Google Cloud 서비스와 예시 pipeline 세 개의 경로](figure:bigquery/data-lifecycle "Data lifecycle 단계별 Google Cloud 서비스. 경로는 예시입니다. [Google Cloud](https://cloud.google.com/architecture)의 그림을 다시 그렸습니다.")

GCP(Google Cloud Platform)에서는 Data Engineering을 각 단계별로 위 service들을 이용해서 처리를 합니다.

Storage에서 가장 특징 적인 것은 ***<u>Cloud Storage</u>***입니다. Cloud Storage는 **<u>*모든 format의 데이터*</u>**를 저장할 수 있습니다. 반면에, 예를들어 **<u>*Cloud SQL*</u>**은 **<u>*relational data*</u>**만 저장이 가능합니다. 

## 마무리

 필자는 이것들에 대해서 이론적으로는 알지만, 실제로 파이프라인을 구축하면서 써본적은 없습니다. 

진짜 클라우드에서의 실력적으로 강점을 가질려면, 이론 뿐만 아니라, 실제로 사용 했을때, **<u>*이 service들을 적재적소에 사용하는 능력*</u>**이라고 생각합니다.
