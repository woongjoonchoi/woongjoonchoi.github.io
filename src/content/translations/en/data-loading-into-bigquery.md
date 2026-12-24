---
title: 'Data Loading into BigQuery'
description: 'GCP BigQuery'
---

This post organizes, in my own words, the lecture on data warehouses in Part 2 of the course [Preparing for Google Cloud Certification: Cloud Data Engineer Professional Certificate](https://www.coursera.org/specializations/gcp-data-engineering). I write closed book, then review and fill in what is missing.

## Data Loading

To send a query to BigQuery, it has to be able to access the data. There are several ways to do this, and one of them is loading the data into BigQuery, which is what we will look at here. 

## EL ,ELT , ETL

![Comparison: EL loads data as it is, ELT transforms it inside BigQuery, and ETL transforms it before loading](figure:bigquery/load-methods "EL, ELT and ETL. Circles are raw data, squares are usable data. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

There are 3 ways to load data: ***<u>EL, ELT and ETL</u>***. EL is loading without a separate transformation. Not going through a transformation means that ***<u>the data is already in a usable form</u>***. ELT and ETL are used when a transformation is needed. The difference is whether the transformation is done after loading or before loading. BigQuery is a data warehouse specialized for reads. In other words, it is not specialized for UPDATE. I don't know how it is now, but as far as I know, BigQuery does not allow more than 1500 updates per table. *<u>If you think a transformation is needed before loading, use ETL</u>*. 

## EL in Bigquery

![The Data Transfer Service copies source data into BigQuery unchanged once a day](figure:bigquery/el-transfer "EL: data that is usable in its original form is simply loaded. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

As said above, for EL in BigQuery, if the data is usable and needs no transformation, you just load it. 


### supported format


Batch load supports these file formats:

- CSV
- NEWLINE_DELIMITED_JSON
- AVRO
- DATASTORE_BACKUP
- PARQUET
- ORC


Various formats are supported, such as CSV, JSON, PARQUET, etc. For ***<u>CSV and JSON, the autodetect schema option</u>*** determines the schema automatically. However, ***<u>manual verification is recommended</u>***. ***<u>AVRO, ORC and PARQUET are self-describing formats. There is no need to use auto-detection, and no need to provide an inline schema</u>***. BigQuery can determine the schema. Besides this, ***<u>the user can define the schema manually. However, this is not the recommended way</u>***. 

BigQuery supports the gzip format. However, BigQuery ***<u>performs better when loading uncompressed files.</u>*** Likewise, Cloud Storage also shows better performance when uploading several large files than when uploading many small ones. Sometimes you have to choose between a time-sensitive scenario and a scenario where you load uncompressed files under bandwidth and time constraints. ***<u>You should run a quick loading test to see which alternative works well</u>***.

### DTS(data transfer system)

![Data enters BigQuery on three paths: from files, from Cloud Dataflow and from SaaS applications](figure:bigquery/load-paths "The ways to load data into BigQuery. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

BigQuery supports a ***<u>data transfer system</u>***. We saw above that it can load files in various formats. BigQuery can also load data through an ***<u>API</u>***. You can load data into BigQuery ***<u>from anywhere you can run code</u>***. For example, GCP has ***<u>Compute Engine, containers on Kubernetes Engine, App Engine and Cloud Functions</u>***. You can load data using the API from these services. But then ***<u>you have to write your own custom data preprocess function</u>***. So in practice, data is loaded into BigQuery using the API from GCP's ***<u>Dataproc and Dataflow</u>***. Dataproc and Dataflow are services that process data. As far as I know, the open source Hadoop and Spark correspond to Dataproc, and Apache Airflow corresponds to Dataflow. Since Dataproc and Dataflow provide process functions, we do not have to write them again. (This explanation may be inaccurate. If anything is wrong, please give me feedback.) ***<u>When loading through another SaaS (Software as a Service), a pre-built transformation function performs the transformation before loading</u>***. (I thought this was ETL, but the lecture classifies it under EL.)

#### From Cloud Storage

![Files of an on-premises system are copied to Cloud Storage with gsutil and loaded into BigQuery with bq load](figure:bigquery/through-cloud-storage "EL through Cloud Storage. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

***<u>You upload from another on-premise environment to Cloud Storage. Then you can load from Cloud Storage into BigQuery.</u>*** 

```sql
gsutil -m cp *.csv gs:://mybucket 
bq load ...
```


![image](https://user-images.githubusercontent.com/50165842/145670226-69d071ad-af5e-453a-83d1-f7068ec0e1df.png)

Loading into BigQuery can be ***<u>automated with a scheduled query</u>***. The query must be written in standard SQL. This SQL includes DDL (data definition language) and DML (data manipulation language). The query string and the destination table are parameterized, and the query runs regularly every day.


BigQuery addresses backup and disaster recovery at the service level (time travel).

Query a point-in-time snapshot (up to 7 days). Use it to create a backup.

```sql
CREATE OR REPLACE TABLE ch10eu.restored_cycle_stations AS
SELECT
  *
FROM bigquery-public-data.london_bicycles.cycle_stations
FOR SYSTEM_TIME AS OF
  TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 24 HOUR)
```

Restore a 2-minute-old copy. Deleted tables are flushed after 2 days or if recreated with the same name.

```bash
NOW=$(date +%s)
SNAPSHOT=$(echo "($NOW - 120)*1000" | bc)
bq --location=EU cp \
  ch10eu.restored_cycle_stations@$SNAPSHOT \
  ch10eu.restored_table
```


***<u>BigQuery keeps the query history in a cache for 7 days</u>***. So ***<u>you can query a snapshot of the data at a specific time</u>***. In other words, you can easily revert to earlier data. Data can be recovered only when there is no table with the same id in the dataset. In the case of a streaming pipeline, an empty table can be created, so recovery is not possible. 


#### From Saas

![A scheduled job takes data from SaaS applications and Teradata, shapes it with a transform template and writes it to a table of the dataset](figure:bigquery/dts-connectors "Connectors and scheduled jobs of the Data Transfer Service. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

DTS provides regular transformation and scheduling.

### Backfill in DTS


For example, let us assume a scenario where a bank clerk sends reception records to a data warehouse. The bank transfers data periodically, and the clerk may fail to send the records by that time. In that case, we must be able to detect that not all the records have arrived in the data. Requesting that such missing data be filled in is called data backfills.

### DTS in Bigquery 


The BigQuery Data Transfer Service (DTS) helps you build and manage your data warehouse. For EL it offers:

- Managed service
- Automatic transfers
- Scheduled
- Data staging
- Data processing
- Data backfills


***<u>Because DTS is a managed service, you do not need to worry about maintenance overhead, security and so on</u>***. Older data transfer services needed a lot of code, but DTS in BigQuery does not. ***<u>The key point of DTS is that automatic, scheduled transfers are possible</u>***. Using this, you can transfer data from another on-premise environment.


### How DTS work?

![image](https://user-images.githubusercontent.com/50165842/145670962-0a10ba8d-6f39-4587-92bc-acaa33f2b577.png)


BigQuery can perform data transfers from more than 100 different SaaS applications.


![At the scheduled time a job pulls SaaS reports, transforms them and creates tables and views in the dataset of the user](figure:bigquery/dts-transfers "How a DTS transfer works. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

| Setting | Options |
| --- | --- |
| Repeats | Daily (default), Weekly, Monthly, Custom, On-demand |
| Start time | Now (default), MM/DD/YY, HH:MM time zone |
| Notification | None (default), Email, Cloud Pub/Sub Topic |


You do not have to use Cloud Storage; you can transfer from a SaaS using DTS. 

## ELT in Bigquery


![One SQL statement finds the largest value, 60, and divides every row by it to scale the values to the range 0 to 1](figure:bigquery/elt-scaling "ELT: simple transformations such as scaling are done in SQL inside BigQuery. The values are made up.")

This time, let us look at ELT in BigQuery.

### Loading data and Transforming in Bigquery

![Files from Cloud Storage are loaded into BigQuery staging tables, transformed with SQL and written to warehouse tables](figure:bigquery/load-and-transform "ELT: the data is transformed inside BigQuery after loading. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

A transformation step has been added to the picture we saw in the EL section. Loading into Cloud Storage from on-premise environments or other cloud services has not changed. 


Table data is modified with standard DML statements: INSERT, UPDATE, DELETE and MERGE.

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


You can transform data with DML. However, as I said above, DML has a daily quota of 1500 per table.


In the raw table, `genres` is one string joined with `|`.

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

SQL DDL creates a new table and turns `genres` into an array.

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

Question: What's the difference between `CREATE OR REPLACE TABLE` and `CREATE TABLE IF NOT EXISTS`? When would you use each?


 

BigQuery can also perform a transformation by creating a new table with CREATE or REPLACE TABLE. 

![BigQuery reads data in Cloud SQL, Cloud Storage, Cloud Bigtable and Google Drive over connections without loading it](figure:bigquery/federated-query "A federated query reads data in place, without moving it. Redrawn after the [Coursera course](https://www.coursera.org/specializations/gcp-data-engineering).")

BigQuery can run federated queries, but loading into BigQuery and then querying is better in terms of performance. The drawback, however, is the additional storage cost.

You can also load from other GCP cloud services. Export, however, is possible only to Cloud Storage. (That is how it is by the standard of the GCP PDE exam, but I am not sure about now.)


### Custom Transformation

![image](https://user-images.githubusercontent.com/50165842/145671303-51f49872-c2ac-4a16-933f-7fd8e6ec9329.png)

What should we do if we need a transformation beyond what BigQuery provides? We can write a transformation function ourselves. BigQuery provides UDFs (user defined functions). BigQuery is optimized to run standard SQL fast, so writing them in standard SQL is recommended. Besides SQL, only JavaScript is possible. (I don't know JavaScript well, so I will pass on that.) 

## ETL in Bigquery

The lecture did not cover a separate example for this. My personal opinion is that, apart from the T (Transformation) step, ETL is similar to EL.
