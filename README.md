[![TypeDB](https://github.com/typedb/.github/raw/master/profile/banner.png)](https://typedb.com/)

# TypeDB Examples

A collection of TypeDB example projects and tutorials, designed for users with a range of familiarity with TypeDB,
TypeQL, and other products in the TypeDB ecosystem.

## App Examples

### [Fullstack App Example: Social Network](fullstack)

A multi-language, fullstack social network demo featuring interchangeable backends (Java/Spring Boot, Rust/Axum, Python/Flask), a modern
React + Vite frontend, and a rich TypeDB schema.

- **Frontend:** TypeScript (React, Vite)
- **Backends:** Java (Spring Boot), Rust (Axum), Python (Flask)

### [Web App Example: Social Network](webapp)

A variant on the fullstack app example, 
demonstrating a pure-frontend web app connecting directly to a TypeDB backend using our HTTP driver.

- **Frontend:** TypeScript (React, Vite)

### [Next.js on Vercel](vercel)

A minimal, deployable Next.js (App Router) app with a "Deploy to Vercel" button, querying TypeDB Cloud from server
components, a server action and a route handler using the HTTP driver.

- **Stack:** TypeScript (Next.js, Tailwind), `@typedb/driver-http`

### [Netlify Functions](netlify)

A minimal, deployable Netlify site with a "Deploy to Netlify" button: static pages that call Netlify Functions, which
query TypeDB Cloud using the HTTP driver. No framework and no build step.

- **Stack:** TypeScript (Netlify Functions), plain HTML and JavaScript, `@typedb/driver-http`

## Small Examples

There are some smaller, though still complex, examples that are fully contained in this repository:

* Bookstore: a simple ecommerce-like model of a bookstore, including sample data
* Social network: a moderately complex model of a social network, including sample data
* Fraud detection: a credit-card transaction model that surfaces suspect transactions, including sample data
* Supply chain: a conceptual model of real palm oil trade flows with a seven-role relation, including sample data

These folders contain their own descriptions, instructions, and sample queries.

## Demonstration schemas

This repository also serves as an index to TypeDB's projects demonstrating usage in specific industries or use cases:

* Identity management: resource access contro
* Cyber Thread Intelligence: an implementation of the STIX 2.1 model in TypeDB, including data loading and sample queries
* Drug Discovery: a bio-medical repository 

As well as two simpler dataset used for documentation and learning:
* Bookstore (an ecommerce-style example)
* Social network

### [Identity and access management](/use-cases/identity-and-access-management)

Learn how to use TypeDB as the database for an identity and access management (IAM) system. Uses a flexible data model
to automate permission inheritance and policy enforcement at the schema level using function composition.

### [Cyber threat intelligence](/use-cases/cyber-threat-intelligence)

Learn how to use TypeDB in a cyber threat intelligence (CTI) context in order to identify threats using powerful queries.

### [Drug discovery](/use-cases/drug-discovery)

Learn how to use TypeDB to accelerate the drug discovery process. Explore the relations between biomolecules using
polymorphism and function composition, and leverage them to identify potential cancer treatments.

### [Bookstore](/use-cases/bookstore)

Learn how to use TypeDB as the database for a simple ecommerce-style bookstore. Includes a complete schema, sample data,
and example queries demonstrating basic TypeDB concepts.

### [Social network](/use-cases/social-network)

This example demonstrates how to model a social network using TypeDB 3.0. The schema captures the complex relationships and interactions between users, their content, and various social entities in a modern social networking platform.

### [Fraud detection](/use-cases/fraud-detection)

Learn how to use TypeDB to model credit-card transactions and detect suspect ones. The schema captures cardholders, cards,
banks, merchants, and geographic location, and uses function composition to flag transactions where the cardholder and
merchant are not at the same place. Includes a complete schema, sample data, and example queries.

### [Supply chain](/use-cases/supply-chain)

A conceptual model of real palm oil trade flows from East Kalimantan, Indonesia, to the EU in 2022, based on open data
from Trase. Uses abstract supertypes, a seven-role relation with an optional role, and enforced cardinality, key and
value constraints. It is the dataset of the [Conceptual modeling](https://typedb.com/docs/learn-typedb/conceptual-modeling/)
crash course. Includes a complete schema, sample data, and example queries.

## Released datasets

This repository releases demonstration datasets under the [releases page](https://github.com/typedb/typedb-examples/releases).

TypeDB Console (as of version 3.5.0) can use these to load databases from schema and data file pairs:
```
typedb console --command="database create-init <schema file url> <data file url> [schema file md5] [data file md5]"
```

You can link to the latest file uploaded under the releases with this URL:
```
http://github.com/typedb/typedb-examples/releases/latest/download/<file>
```

So for example, to load the latest Bookstore example dataset, you could use this Console command:
```
typedb console --username=<username> --address=<address> --command="database create-init bookstore http://github.com/typedb/typedb-examples/releases/latest/download/bookstore-schema.tql http://github.com/typedb/typedb-examples/releases/latest/download/bookstore-data.tql"
```

If you wanted to use a specific version, you'd use this structure of URL instead:
```
https://github.com/typedb/typedb-examples/releases/download/<version>/<file>
```

## [Cloud API Scripts](/cloud-api-scripts)

This repository also includes a set of scripts for interacting with the TypeDB Cloud API,
specifically for deploying a new TypeDB cluster.
These are located in the `cloud-api-scripts` directory.

We have examples written in bash, python, and node.js 
\- which should be adaptable to your language of choice, 
as well as other API operations. 
