---
title: Data Loading into Bigquery
description: GCP Bigquery
publishedAt: '2021-12-11'
topics:
- Data
language: ko
draft: false
legacyUrl: /bigquery/Data-Loading-into-Bigquery/
---

이 내용은 Course [Preparing for Google Cloud Certification: Cloud Data Engineer 특화 과정](https://www.coursera.org/specializations/gcp-data-engineering) 강의 Part2의 Data Warehouse를 듣고 제 표현대로 강의 내용을 정리한 것입니다. Closed Book으로 적고 부족한 내용은 다시 검토하면서 채워넣습니다.

## Data Loading

Bigquery에 Query를 요청하려면 Data에 access 할 수 있어야 합니다. 여러 방법이 있는데 , 그 중 Bigquery에 Data를 Loading을 하는방법이 있는데 이에 대해 알아보도록 하겠습니다. 

## EL ,ELT , ETL

![EL은 그대로 적재하고, ELT는 BigQuery 안에서, ETL은 적재하기 전에 변환하는 것을 비교하는 그림](figure:bigquery/load-methods "EL, ELT, ETL. 원은 원본 데이터, 사각형은 쓸 수 있는 데이터입니다. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

Data Loading 방법은 3가지가 있습니다. ***<u>EL, ELT, ETL</u>***이 있습니다. EL은 별도의 transformation 없이 Loading 하는 것입니다. Transformation을 거치지 않는다는 것은 ***<u>이미 데이터가 쓸모있는 형태</u>***라는 것입니다. ELT, ETL은 transformation이 필요할 경우 사용하는 방법입니다. Transformation이 을 Loading을 하고 하는가, Loading 하기 전에 하는 가의 차이입니다. Bigquery 의 경우 Read에 특화된 Data Warehouse입니다. 즉, UPDATE에 특화되지 않았다고 할 수 있습니다. 현재는 어떤지 모르지만, 제가 아는 한, Bigquery는 table마다 update를 1500번 이상 허용하지 않습니다. *<u>Loading 하기 전에 Transformation이 필요한 거 같으면 ETL을 사용하면 됩니다</u>*. 

## EL in Bigquery

![Data Transfer Service가 하루에 한 번 원본 데이터를 그대로 BigQuery로 옮기는 그림](figure:bigquery/el-transfer "EL: 원래 형태로 쓸 수 있는 데이터는 그대로 적재합니다. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

Bigquery에서의 EL은 앞에서 말했듯이 data가 Transformation이 필요하지 않고 usable하면 그냥 loading하면 됩니다. 


### supported format


Batch load가 지원하는 파일 형식은 다음과 같습니다.

- CSV
- NEWLINE_DELIMITED_JSON
- AVRO
- DATASTORE_BACKUP
- PARQUET
- ORC


지원되는 format은 CSV, JSON, PARQUET, etc 등등 다양한 format을 지원합니다. ***<u>CSV, JSON은 autodetect schema option</u>***으로 자동으로 schema를 정해줍니다. 하지만, ***<u>manually verification을 할 것을 권장</u>***한다고 합니다. ***<u>AVR,ORC, PARQUET은 self-describing format입니다.  auto-detection을 사용할 필요가 없습니다. inline-schema를 제공해줄 필요가 없습니다</u>***. Bigquery가 schema를 결정할 수 있습니다. 이 외에도, ***<u>User가 manually 하게 schema를 define 할 수 있습니다. 하지만, 이는 권장되는 방법은 아닙니다</u>***. 

Bigquery는 gzip format을 지원합니다. 하지만, Bigquery의 성능은 ***<u>uncompressed file을 loading 할 때 performance가 좋습니다.</u>*** 마찬가지로, Cloud Storage도 파일의 크기가 작은 것들을 여러 개 upload하는것보다 큰 파일을 여러 개 upload하는 것이 더 좋은 performance를 보여줍니다. time-sensitive 한 scenario와 bandwidth 제약과 시간 제약이 있고 uncompressed file을 loading 하는 scenario 둘 중에서 선택을 해야하는 경우가 있습니다. ***<u>빠른 loading test를 통해서 어느 대안이 잘 작동하는지 확인해야 합니다</u>***.

### DTS(data transfer system)

![파일, Cloud Dataflow, SaaS의 세 경로로 데이터가 BigQuery에 들어가는 그림](figure:bigquery/load-paths "BigQuery에 데이터를 적재하는 경로. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

Big query는 ***<u>Data transfer system</u>***을 지원합니다. 다양한 format의 파일을 load 하는 것은 위에서 확인했습니다. Big query는 ***<u>API</u>***를 통해서 Data를 Loading 할 수 있습니다. ***<u>code를 실행할 수 있는 어디에서든지</u>*** Bigquery로  data를 loading 할 수 있습니다. 예를 들어, GCP에는 ***<u>compute engine, container on kubernetess engine, app engine, cloud function</u>***이 있습니다. 이 service들의 API를 활용해서 loading 할 수 있습니다. 하지만, 이러면 여러분이 ***<u>custom data preprocess function을 만들어야 합니다</u>***. 따라서, 실제적으로는, Bigquery는 GCP의 ***<u>dataproc, datflow</u>*** 에서 API를 사용해서 data를 loading 하게 됩니다. DataProc, Dataflow 는 data를 processing 해주는 service입니다.  제가 아는바에 따르면  , OpenSource인 Hadoop, Spark가 Dataproc에 대응되고 , Apache Airflow가 Dataflow 에 대응됩니다. DataProc, Dataflow 는 process function을 제공함으로 저희가 process function을 다시 만들지 않아도 됩니다. (설명이 부정확 할 수 있습니다. 부정확한 부분이 있으면 피드백 부탁드립니다) ***<u>다른 Saas(Software as a service)를 통해  loading을 할 경우 pre-built 된 transformation function이 loading 하기 전에 transformation을 수행합니다</u>***. (ETL이라 생각이 들었는데, 강의에서는 EL 카테고리로 분류합니다.)

#### From Cloud Storage

![On-premise 시스템의 파일을 gsutil로 Cloud Storage에 복사하고 bq load로 BigQuery에 적재하는 그림](figure:bigquery/through-cloud-storage "Cloud Storage를 거치는 EL. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

***<u>다른 on-premise로부터 Cloud Stroage로 upload를 합니다 .그런 다음에 , Cloud Storage부터 Bigquery로 loading 할 수 있습니다.</u>*** 

```sql
gsutil -m cp *.csv gs:://mybucket 
bq load ...
```


![image](https://user-images.githubusercontent.com/50165842/145670226-69d071ad-af5e-453a-83d1-f7068ec0e1df.png)

Bigquery로 loading 하는 과정은 ***<u>scheduled query로 자동화</u>*** 할 수 있습니다. query는 standard SQL로 작성이 되어야 합니다. 이 SQL은 DDL(data definition langue) 와 DML(data manipulation language)을 포함합니다.  Query string과 destination table은 parameterized 되어 매일매일 정기적으로 수행됩니다


BigQuery는 service 차원에서 backup과 disaster recovery를 지원합니다(time travel).

특정 시점의 snapshot을 query합니다(최대 7일 전까지). Backup을 만들 때 사용합니다.

```sql
CREATE OR REPLACE TABLE ch10eu.restored_cycle_stations AS
SELECT
  *
FROM bigquery-public-data.london_bicycles.cycle_stations
FOR SYSTEM_TIME AS OF
  TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
```

2분 전의 사본을 복원합니다. 삭제된 테이블은 2일이 지나거나 같은 이름으로 다시 만들면 없어집니다.

```bash
NOW=$(date +%s)
SNAPSHOT=$(echo "($NOW - 120)*1000" | bc)
bq --location=EU cp \
  ch10eu.restored_cycle_stations@$SNAPSHOT \
  ch10eu.restored_table
```


. ***<u>Bigquery는 7일 동안 query의 history를 cache에 보관합니다</u>***. 따라서, ***<u>특정 시간대의 data의 snapshot을 query 할 수 있습니다</u>***. 즉, 쉽게 이전의 data로 revert 할 수 있습니다. Data는 Dataset 안에 같은 id를 가진 table이 없을 때만 recover 될 수 있습니다.  Streaming Pipeline의 경우, empty table을 만들 수 있기 때문에, recover를 할 수 없습니다. 


#### From Saas

![SaaS application과 Teradata의 데이터를 예약된 job이 transform template에 맞춰 정리해 dataset의 테이블에 쓰는 그림](figure:bigquery/dts-connectors "Data Transfer Service의 connector와 예약된 job. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

DTS는 정기적으로 transforamtion, scheduling , 을 제공합니다.

### Backfill in DTS


예를 들어 , 은행원이 Data warehouse에 접수기록을 보내는 시나리오를 가정해보겠습니다. 은행에서는 Data를 주기적으로 전송을 하는데, 은행원이 그 시간까지 기록을 못 보내는 경우가 발생할 수 있습니다. 이러면 , Data에 기록이 전부 오지 않았음을 detect 할 수 있어야 합니다. , 이러한 missing data를 fill in 해달라고 request를 하는 것을 Data backfills라고 합니다.

### DTS in Bigquery 


BigQuery Data Transfer Service(DTS)는 data warehouse를 만들고 관리하는 데 도움을 줍니다. EL을 위해 다음을 제공합니다.

- Managed service
- Automatic transfers
- Scheduled
- Data staging
- Data processing
- Data backfills


***<u>DTS는 managed service이기 때문에 overhead maintaining, secure 등등을 신경 쓸 필요가 없습니다</u>***. 예전의 Data Transfer service에는 많은 코드가 필요햇지만, Bigquery에서의 DTS는 그렇지 않습니다. ***<u>DTS의 핵심은 automatic, scheduled transfer가 가능</u>***하다는 것입니다. 이를 이용해서, 다른 on-premise로부터 data를 transfer 할 수 있습니다.


### How DTS work?

![image](https://user-images.githubusercontent.com/50165842/145670962-0a10ba8d-6f39-4587-92bc-acaa33f2b577.png)


Bigquery는 100개가 넘는 다양한 Saas Applications로 부터 Data Transfer를 수행할 수 있습니다.


![예약된 시간에 job이 SaaS report를 가져와 변환하고, 사용자의 dataset 안에 테이블과 view를 만드는 그림](figure:bigquery/dts-transfers "DTS transfer의 동작. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

| 설정 | 선택지 |
| --- | --- |
| Repeats | Daily (default), Weekly, Monthly, Custom, On-demand |
| Start time | Now (default), MM/DD/YY, HH:MM time zone |
| Notification | None (default), Email, Cloud Pub/Sub Topic |


Cloud Storage를 사용하지 않아도 되고 Saas로 부터 DTS를 이용해서 transfer를 수행하면 됩니다. 

## ELT in Bigquery


![SQL 한 문장이 가장 큰 값 60을 찾고 모든 행을 60으로 나누어 0에서 1 사이로 맞추는 그림](figure:bigquery/elt-scaling "ELT: scaling 같은 간단한 변환은 BigQuery에서 SQL로 합니다. 값은 만든 예시입니다.")

이번에는 Bigquery에서의 ELT를 알아보도록 하겠습니다.

### Loading data and Transforming in Bigquery

![Cloud Storage의 파일을 BigQuery staging 테이블에 적재한 뒤 SQL로 변환해 warehouse 테이블에 쓰는 그림](figure:bigquery/load-and-transform "ELT: 적재한 뒤 BigQuery 안에서 변환합니다. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

EL 챕터에서 봤던  사진에서 Transformation 과정이 추가되었습니다 . 다른 on-premise 나 other cloud services에서 Cloud storage로 loading하는 것은 변함이 없습니다. 


표준 DML 문으로 테이블의 데이터를 수정합니다. INSERT, UPDATE, DELETE, MERGE를 사용할 수 있습니다.

```sql
UPDATE table_A
SET
  y = table_B.y,
  z = table_B.z + 1
FROM table_B
WHERE table_A.x = table_B.x
  AND table_A.y IS NULL;

INSERT INTO table VALUES (1,2,3), (4,5,6), (7,8,9);

DELETE FROM table WHERE TRUE;
```


DML으로 data를 transformation 할 수 있습니다. 하지만, 위에서도 말했듯이 DML은 table당 1500의 daily quota가 있습니다 .


원본 테이블에서 `genres`는 `|`로 이어진 문자열입니다.

```sql
SELECT
  *
FROM
  movielens.movies_raw
WHERE
  movieId < 5;
```

| | movieId | title | genres |
| --- | --- | --- | --- |
| 0 | 3 | Grumpier Old Men (1995) | Comedy\|Romance |
| 1 | 4 | Waiting to Exhale (1995) | Comedy\|Drama\|Romance |
| 2 | 2 | Jumanji (1995) | Adventure\|Children\|Fantasy |
| 3 | 1 | Toy Story (1995) | Adventure\|Animation\|Children\|Comedy\|Fantasy |

SQL DDL로 새 테이블을 만들면서 `genres`를 배열로 바꿉니다.

```sql
CREATE OR REPLACE TABLE
  movielens.movies AS
SELECT
  * REPLACE(SPLIT(genres, "|") AS genres)
FROM
  movielens.movies_raw;
-- Execute multiple statements.
SELECT * FROM movielens.movies;
```

| | movieId | title | genres |
| --- | --- | --- | --- |
| 0 | 4 | Waiting to Exhale (1995) | [Comedy, Drama, Romance] |
| 1 | 3 | Grumpier Old Men (1995) | [Comedy, Romance] |
| 2 | 2 | Jumanji (1995) | [Adventure, Children, Fantasy] |
| 3 | 1 | Toy Story (1995) | [Adventure, Animation, Children, Comedy, Fantasy] |

질문: `CREATE OR REPLACE TABLE`과 `CREATE TABLE IF NOT EXISTS`의 차이는 무엇일까요? 각각 언제 사용할까요?


 

Bigquery는 또한 CREATE 나 REPLACE TABLE로 새로운 table을 만들어서 transformation을 수행할 수 있습니다. 

![BigQuery가 Cloud SQL, Cloud Storage, Cloud Bigtable, Google Drive에 있는 데이터를 적재하지 않고 연결을 통해 읽는 그림](figure:bigquery/federated-query "Federated query는 데이터를 옮기지 않고 원래 자리에서 읽습니다. [Coursera 강의](https://www.coursera.org/specializations/gcp-data-engineering)의 그림을 다시 그렸습니다.")

Bigquery는 fedearated query가 가능하지만 Bigquery로 load해서 query를 하는 것이 performance 측면에서 더 좋습니다. 하지만, 추가적인 storage cost가 발생한다는 단점이 있습니다.

GCP의 다른 Cloud service로 부터도 loading 할 수 있습니다. 하지만, export는 오직 cloud storage만 가능합니다. (GCP PDE시험기준으로는 그렇다고 하는데 지금은 잘 모르겠습니다.)


### Custom Transformation

![image](https://user-images.githubusercontent.com/50165842/145671303-51f49872-c2ac-4a16-933f-7fd8e6ec9329.png)

Transformation이 Bigquery에서 제공해주는것 이상의 Transformation이 필요하면 어떻게 해야 할까요? 저희가 Transformation function을 작성하면 됩니다 . Bigquery는 UDF(user defined function) 기능을 제공해줍니다. Bigquery는 standard sql을 빠르게 수행하도록 optimization 하기 때문에 standard sql로 작성하길 권장합니다. Sql 이외에는 Javascript만이  가능합니다.(저는 javascript를 잘 모르기에 pass하도록 하겠습니다. ) 

## ETL in Bigquery

강의에서 관련 예제를 따로 다루지는 않았습니다. 제 개인적인 생각으로는 ETL에서 T(Transformation) 의 과정을 제외하면 EL이랑 비슷하다고 생각을 합니다.
