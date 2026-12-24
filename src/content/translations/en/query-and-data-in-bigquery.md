---
title: 'BigQuery Access Control'
description: 'GCP Bigquery'
---

This post is based on the Coursera GCP Professional Data Engineering course, the Google Cloud Blog, and the Google Cloud Docs.

## Query and Data in Bigquery

Personally, I think of Bigquery as a structure where you take ***<u>data</u>***, run a ***<u>Query</u>*** on it, and get a result. In this post, let us look at how ***<u>Access Control</u>*** works for Data and Queries.

### Data Access Control

#### Data Organization

![In the hierarchy of projects, datasets and tables, each part of a full name narrows the search down to one table](figure:bigquery/dataset-hierarchy "Finding a table by project.dataset.table.")

Data in Bigquery has a hierarchical structure (hierarchy). Inside the Project level is the Dataset Level, and the next level is the Table level. When you access a particular table in Bigquery, you access it as project.dataset.table.

```sql
SELECT
  MIN(start_station_name) AS start_station_name,
  MIN(end_station_name) AS end_station_name,
  APPROX_QUANTILES(tripduration, 10)[OFFSET (5)] AS typical_duration,
  COUNT(tripduration) AS num_trips
FROM
  `bigquery-public-data.new_york_citibike.citibike_trips`
WHERE
  start_station_id != end_station_id
GROUP BY
  start_station_id,
  end_station_id
ORDER BY
  num_trips DESC
LIMIT
  10
```

For example, the query above accesses the table citibike_trips in the dataset new_york_citibike in the project bigquery-public-data. These project, dataset and table levels help us manage information in a logical hierarchy.

You can separate them according to business constraints or by domain.

#### Cloud IAM

![Tree in which a role granted on a dataset, a project or a table applies to the resources below it](figure:bigquery/iam-hierarchy "A role applies where it is granted and to every resource below.")

Bigquery grants permissions to users through ***<u>Cloud IAM</u>*** (Identity Access Manager).

Access Control can be applied at each ***<u>Resource level (Organization , Project , Dataset , Table, View)</u>***. Because it is a hierarchy, if you have a permission at a higher level, you can access everything at the lower levels.

There are 3 types of Role that you can grant on a Resource with IAM in Bigquery.

- Predefined Role
- Basic Role
- Custom Role

Predefined Roles are granular access management maintained by Google. The Docs say that they cover various common cases. They include ***<u>Admin,user,data editor, data owner</u>*** and so on.

Basic Roles are the 3 roles ***<u>Owner,Writer , Reader</u>***.

Custom Roles are user-specified roles.

For details, I put links in the reference below.

#### Regional vs Multi-regional

![Datasets of two projects are placed in one region or in a multi-region such as EU or US, and a distant team that reads one causes egress](figure:bigquery/dataset-locations "Regional and multi-regional datasets. The placement is an example.")

Datasets in Bigquery can be ***<u>Multi-Regional</u>*** or ***<u>regional (a single region)</u>***. The difference between the two is whether the ***<u>replicas</u>*** are in a multi-region or in zones within a single region. As far as I know, multi-regional costs more.

Personally, I think the advantage of multi-regional is that no egress traffic occurs when a user in one region accesses a dataset in another region.

Let me give a scenario as an example.

A company has its headquarters in an Asian region, and it is a global company. Its Data Science team is spread across Europe, Africa, the Americas and Asia. The Data Science team has to access the traffic data generated at the headquarters, and this data is stored in bigquery datasets in the headquarters' Asian region. If this Bigquery Project is regional, egress traffic will occur every time the DS team accesses it.

#### Security

![Requests pass authentication and Cloud IAM before they reach the encrypted storage, and allowed and denied attempts are both logged](figure:bigquery/access-path "The way to the data in BigQuery. Users and requests are examples.")

Bigquery Storage is encrypted with a ***<u>Google Managed encryption key</u>*** or with ***<u>Customer-managed encryption keys</u>***. To access this Storage, you authenticate with ***<u>Service accounts or User accounts</u>*** and then access it. Every access generates a Bigquery log. These ***<u>Bigquery logs</u>*** are immutable and can be ***<u>exported to Stackdriver</u>***.

#### view access control

![Only name and number of the rows with year above 1950 appear in the view, and the user can read the view but not the table](figure:bigquery/view-access "Sharing part of a table with a view. The rows are made up. To let users read the view without access to the table, the view has to be registered with the dataset as an authorized view.")

If you grant a role that allows access to tables, all the data in the tables becomes visible. But by creating a view, you can control access so that only certain data in a table can be seen. When a query result comes out through this view, it does not last forever but ***<u>expires in 24 hours</u>***.

There are 2 kinds of view, the standardized view and the materialized view.

A Standardized view is used not only for the reason above but also to let users get results without having to remember the complex logic of a query.

![Counts per mascot are stored in a materialized view and refreshed after a new row, and a query for the counts is answered from the view](figure:bigquery/materialized-view "A materialized view stores the result of a query and is refreshed automatically.")

With a Materialized View the query result persists, so you do not have to run the query every time you need its result.

It also has the feature of being refreshed automatically.


### Query Access Control

#### Query text Access

#### query history

![image](https://user-images.githubusercontent.com/50165842/143589884-731e3fce-6563-427a-92b2-2a379675556a.png)

In Bigquery you can check Queries through the Query history.

#### saved queries

![image](https://user-images.githubusercontent.com/50165842/143590074-c1f39ff6-7153-429d-8b12-95fe87733338.png)

![image](https://user-images.githubusercontent.com/50165842/143590255-c9f2e8a8-cac6-4ea9-899d-d749b154c96a.png)

If you save a Query, you can find it under saved queries.

#### share query

![image](https://user-images.githubusercontent.com/50165842/143590511-34b98828-a3a7-4e8d-bbdc-d90a8be19e5b.png)


For the two above, you can change the edit permission so that your teammates can edit them.

#### Query result Access

#### temporary table

![image](https://user-images.githubusercontent.com/50165842/143590663-fa75ddaa-fd29-4019-921b-9a75d076b86b.png)

Once you run a Query, Bigquery automatically saves it as a permanent table. Its lifetime is 24 hours, and the next time you run the query it only loads the result. However, only the person who ran the query can see it.

#### permanent table

If you need to share the Query result, you have to save it as a permanent table.

![image](https://user-images.githubusercontent.com/50165842/143591097-a5fe281b-6157-4180-9441-2fd31fc1dc23.png)

![image](https://user-images.githubusercontent.com/50165842/143591139-21ae1f36-3263-453a-bd45-2393083c5527.png)

You can control access to the destination table with Cloud IAM. Note that, unlike a temporary table, this incurs an additional cost because it is stored in a table.

#### storage access

![SQL from the client starts a job that reads BigQuery storage or external storage and writes a result table](figure:bigquery/life-of-query "The life of a query in BigQuery.")

With a query, Bigquery can query from cloud storage, External storage and Bigquery storage. When querying from certain kinds of storage such as Cloud Storage, you can query directly without loading the data. This is called a ***<u>federated query</u>***. If you want better performance, it is better to load the Data directly into Bigquery storage and query it there. In addition, Bigquery is designed to work efficiently when querying huge datasets of terabytes or petabytes.

### cost of storage and cost of queries

![When Project A queries a dataset in Project B, Project B pays for the storage and Project A for the query](figure:bigquery/storage-and-query-cost "The project that holds the data pays for storage, the project that runs a query pays for the query. The lengths of the bars are illustrative.")

Through Access Control you can ***<u>separate the Query cost and the Storage Cost</u>***.

In Bigquery, User2 gave User1 a Dataset access role. User1 runs Queries on Dataset D, but the query cost is paid by User1.

Bigquery's Public Datasets can be accessed and queried by all authenticated users. The cost of the queries, however, is paid by the user, even though the dataset is inside the Bigquery public project.

### Reference

[Access control with IAM  | BigQuery  | Google Cloud](https://cloud.google.com/bigquery/docs/access-control#role_types)

[Creating a table definition file for an external data source (google.com)](https://cloud.google.com/bigquery/external-table-definition#permanent_versus_temporary_external_tables)

[How to query your data in BigQuery | Google Cloud Blog](https://cloud.google.com/blog/topics/developers-practitioners/bigquery-explained-querying-your-data)
