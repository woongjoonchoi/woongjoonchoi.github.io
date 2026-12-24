---
title: 'An Overview of Data Engineering'
description: 'What are Data Engineering, DataLake and Data Warehouse?'
---

## What is DataEngineering?

I think Data Engineering is similar to ***<u>serving food at a high-end restaurant</u>***.

- Every morning at 4 a.m., ingredients are brought in through the back door of the restaurant.
- The youngest cooks prepare the ingredients. (ex, purging clams, washing vegetables)
- They do the prep work. The prepared ingredients are put into containers.
- They have their senior check the work. And they get scolded.
- When it is time to open, the head chef starts giving orders.
- The prepared ingredients are used to make the dishes that go out to the tables.
- The food is plated and goes out to the tables.

Coursera said that this is similar to the process of civil engineering works, but I came up with a different example for the sake of studying.

The Data Engineering Process can be divided into 4 steps.

> 1. **Collect Data and gather it in one place.**
> 2. **Process the Data.**
> 3. **Send the Data to the various places that use it, such as ML and Analytics.**
> 4. **Supervise.**


## What is a DataLake?

A DataLake is a concept that refers to the space where Data gathers. A DataLake has to be able to capture ***<u>every feature of the Data</u>***. For this, Data is stored in raw format, usually as object blobs (binary object blob) or files. To do this, a Datalake supports **<u>files of every format</u>**. So that all the collected data can be stored, it is specialized for **<u>Update</u>**.


## What is a Data Warehouse?

A DataWarehouse is a place where ***<u>refined data</u>*** gathers. That is, only **<u>usable data</u>** can be loaded into the Data Warehouse. The refined (processed,transformed,organized) data gathered here is used in various places such as Analytics, ML, etc. The schema of a Data Warehouse is **<u>consistent</u>**, and these schemas are **<u>the same</u>** for the different downstream users, data analysts and data scientists. The data in a Data Warehouse is **<u>structured data</u>** or **<u>semi-structured data</u>**. It is also **<u>organized</u>**. The reason for these characteristics is to make **<u>queries and analytics immediate and easy</u>**.


## DataLake vs DataWarehouse

A comparison of DataLake and Data Warehouse looks like this.

|        DataLake         |                        Data Warehouse                        |
| :---------------------: | :----------------------------------------------------------: |
|   Data of every format    |                 structured, semi-structured                  |
|     Specialized for Update      |                  Specialized for query and analytics                  |
| Captures every feature of the Data | Usable data that is processed, transformed, organized; consistent schema |

## Data Engineering on Google Cloud Platform

![Google Cloud services for the stages ingest, store, process and analyze, and explore and visualize, with the paths of three example pipelines](figure:bigquery/data-lifecycle "Google Cloud services by stage of the data lifecycle. The paths are examples. Redrawn after [Google Cloud](https://cloud.google.com/architecture).")

GCP (Google Cloud Platform) handles each step of Data Engineering using the services above.

The most distinctive one in Storage is ***<u>Cloud Storage</u>***. Cloud Storage can store **<u>*data of every format*</u>**. By contrast, **<u>*Cloud SQL*</u>**, for example, can store only **<u>*relational data*</u>**.

## Closing

I know these things in theory, but I have never used them while actually building a pipeline.

I think that to have a real strength in cloud skills, you need not only the theory but also **<u>*the ability to use these services in the right place*</u>** when you actually work with them.
