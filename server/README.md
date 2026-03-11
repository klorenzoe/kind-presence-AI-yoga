<p align="center">
  <img src="https://img.shields.io/badge/🧘-Kind%20Presence-blueviolet?style=for-the-badge" alt="Kind Presence"/>
</p>

<h1 align="center">Kind Presence Yoga API</h1>

<p align="center">
  <strong>A modern, AI-powered GraphQL API for yoga routines and pose management</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=node.js&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/GraphQL-E10098?style=flat-square&logo=graphql&logoColor=white" alt="GraphQL"/>
  <img src="https://img.shields.io/badge/Apollo%20Server-311C87?style=flat-square&logo=apollographql&logoColor=white" alt="Apollo"/>
  <img src="https://img.shields.io/badge/Prisma-2D3748?style=flat-square&logo=prisma&logoColor=white" alt="Prisma"/>
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/AWS%20Lambda-FF9900?style=flat-square&logo=awslambda&logoColor=white" alt="AWS Lambda"/>
  <img src="https://img.shields.io/badge/AWS%20Bedrock-232F3E?style=flat-square&logo=amazonaws&logoColor=white" alt="AWS Bedrock"/>
</p>

---

## ✨ Features

| Feature                      | Description                                                                          |
| ---------------------------- | ------------------------------------------------------------------------------------ |
| 🧘 **Pose Library**          | Rich yoga pose catalog with Sanskrit names, benefits, chakras, and contraindications |
| 📋 **Routine Management**    | Create, edit, and organize yoga routines with sequenced poses                        |
| 🤖 **AI Routine Generator**  | Generate personalized routines using natural language prompts                        |
| 🔍 **Semantic Search**       | Find routines using AI-powered embeddings and pgvector                               |
| 🎯 **Smart Recommendations** | Get routine suggestions based on user preferences                                    |
| 🔐 **Authentication**        | Secure JWT auth via AWS Cognito                                                      |
| ☁️ **Serverless**            | Deploy on AWS Lambda with sub-second cold starts                                     |

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Client["📱 Client Apps"]
        Web["Web App"]
    end

    subgraph AWS["☁️ AWS Cloud"]
        APIGW["API Gateway v2\n(HTTP API)"]
        Lambda["Lambda Function\n(Node.js 20)"]
        Cognito["Cognito\n(User Pool)"]
        Bedrock["Bedrock\n(AI/ML)"]
        S3["S3\n(Storage)"]
        Secrets["Secrets Manager"]
    end

    subgraph External["🗄️ External"]
        Neon["Neon PostgreSQL + pgvector"]
    end

    Client --> APIGW
    APIGW --> Lambda
    Lambda --> Cognito
    Lambda --> Bedrock
    Lambda --> S3
    Lambda --> Secrets
    Secrets --> Neon
    Lambda -.-> Neon

    style Client fill:#e1f5fe
    style AWS fill:#fff3e0
    style External fill:#f3e5f5
```

---

## 🔄 Request Flow

```mermaid
sequenceDiagram
    participant C as Client
    participant GW as API Gateway
    participant L as Lambda
    participant A as Apollo Server
    participant P as Prisma
    participant DB as PostgreSQL
    participant B as Bedrock

    C->>GW: GraphQL Request
    GW->>L: Invoke Handler
    L->>A: Process Query

    alt Requires Auth
        A->>A: Validate JWT (Cognito)
    end

    alt AI Feature
        A->>B: Generate Embedding / Inference
        B-->>A: AI Response
    end

    A->>P: Database Query
    P->>DB: SQL
    DB-->>P: Results
    P-->>A: Data
    A-->>L: Response
    L-->>GW: JSON
    GW-->>C: GraphQL Response
```

---

## 📁 Project Structure

```
server/
├── 📄 template.yml          # AWS SAM template
├── 📄 samconfig.toml        # SAM deployment config
├── 📄 Makefile              # Build automation
├── 📄 package.json          # Dependencies
│
├── 📁 src/
│   ├── 📄 index.ts          # Local dev entry point
│   ├── 📄 lambda.ts         # Lambda handler
│   │
│   ├── 📁 graphql/
│   │   ├── 📄 schema.ts     # GraphQL type definitions
│   │   ├── 📄 server.ts     # Apollo Server setup
│   │   ├── 📄 context.ts    # Request context
│   │   ├── 📁 resolvers/    # Query & Mutation resolvers
│   │   ├── 📁 datasources/  # Data access layer
│   │   └── 📁 mappers/      # DB → GraphQL mappers
│   │
│   ├── 📁 prisma/
│   │   └── 📄 schema.prisma # Database schema
│   │
│   ├── 📁 recommenders/     # AI-powered recommendations
│   │   ├── 📄 pose.recommender.ts
│   │   └── 📄 routine.recommender.ts
│   │
│   ├── 📁 services/         # External service integrations
│   │   ├── 📄 bedrock.services.ts
│   │   ├── 📄 cognito.services.ts
│   │   ├── 📄 s3.services.ts
│   │   └── 📄 routine-generator.services.ts
│   │
│   └── 📁 utils/            # Utilities & guards
│
├── 📁 scripts/              # Migration & seed scripts
└── 📁 local-database/       # Docker compose for local dev
```

---

## 🛠️ Tech Stack

### Core

| Technology          | Purpose                     |
| ------------------- | --------------------------- |
| **TypeScript**      | Type-safe development       |
| **Node.js 20**      | Runtime environment         |
| **GraphQL**         | API query language          |
| **Apollo Server 5** | GraphQL server with caching |

### Database

| Technology     | Purpose                     |
| -------------- | --------------------------- |
| **PostgreSQL** | Primary database            |
| **Neon**       | Serverless Postgres hosting |
| **Prisma**     | Type-safe ORM               |
| **pgvector**   | Vector similarity search    |

### AWS Services

| Service             | Purpose                   |
| ------------------- | ------------------------- |
| **Lambda**          | Serverless compute        |
| **API Gateway v2**  | HTTP API routing          |
| **Cognito**         | User authentication       |
| **Bedrock**         | AI embeddings & inference |
| **S3**              | File storage              |
| **Secrets Manager** | Secure credentials        |
| **SAM**             | Infrastructure as Code    |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- npm 10+
- Docker (for local database)
- AWS CLI & SAM CLI (for deployment)

### Local Development

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/kind-presence-v2.git
   cd kind-presence-v2/server
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Start local PostgreSQL**

   ```bash
   cd local-database
   docker-compose up -d
   ```

4. **Configure environment**

   ```bash
   cp environment/.env.example environment/.env.dev
   # Edit .env.dev with your settings
   ```

5. **Generate Prisma client**

   ```bash
   npm run prisma:generate
   ```

6. **Start development server**

   ```bash
   npm run dev
   ```

7. **Open GraphQL Playground**
   ```
   http://localhost:4000/graphql
   ```

---

## 📡 API Overview

### Queries

```graphql
# Get all poses with filters
query {
  poses(filter: { difficultyId: "beginner" }) {
    items {
      id
      englishName
      sanskritName
      benefits
    }
  }
}

# Search routines semantically
query {
  suggestRoutines(
    input: { query: "relaxing evening routine for stress relief" }
  ) {
    items {
      routine {
        name
        description
      }
      similarity
    }
  }
}
```

### Mutations

```graphql
# Generate an AI routine
mutation {
  generateRoutine(
    input: {
      description: "Morning energy boost"
      poseCount: 8
      level: "intermediate"
    }
  ) {
    routine {
      name
      poses {
        pose {
          englishName
        }
      }
    }
  }
}
```

---

## 🚢 Deployment

Deploy to AWS using SAM:

```bash
# Build the project
npm run build

# Deploy to staging
sam deploy --config-env staging

# Deploy to production
sam deploy --config-env prod
```

---

## 📊 Database Schema

```mermaid
erDiagram
    ROUTINE ||--o{ ROUTINE_POSE : contains
    ROUTINE_POSE }o--|| POSE : references
    POSE }o--|| DIFFICULTY : has
    POSE }o--o{ CATEGORY : belongs_to
    POSE }o--o{ CHAKRA : activates
    POSE }o--o{ PROP : uses
    POSE }o--o{ CONTRAINDICATION : has

    ROUTINE {
        uuid id PK
        string name
        string description
        string level
        string[] tags
        vector embedding
        bool isPublic
        string status
    }

    POSE {
        uuid id PK
        string englishName
        string sanskritName
        string description
        string benefits
        vector embedding
    }
```

---

## 📝 Scripts

| Command                      | Description                   |
| ---------------------------- | ----------------------------- |
| `npm run dev`                | Start development server      |
| `npm run build`              | Compile TypeScript            |
| `npm run lint`               | Run ESLint                    |
| `npm run format`             | Format with Prettier          |
| `npm run graphql:generate`   | Generate GraphQL types        |
| `npm run prisma:generate`    | Generate Prisma client        |
| `npm run migrate:embeddings` | Regenerate routine embeddings |
| `npm run seed:routines`      | Seed sample routines          |

---

## 📄 License

This project is private and proprietary.

---

<p align="center">
  Made with 💜 for the yoga community
</p>
