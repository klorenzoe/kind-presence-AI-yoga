<p align="center">
  <img src="client/public/assets/logo-green-leaf.png" alt="Kind Presence Logo" width="140" />
</p>

<h1 align="center">🧘 Kind Presence</h1>

<p align="center">
  <strong>A space created to bring you closer to the here and now</strong>
</p>

<p align="center">
  <em>Build and explore yoga flows crafted by people who may share more with you than you imagine.<br/>
  Allow yourself to create and feel. Use this app freely and without pressure.</em>
</p>

<p align="center">
  <a href="https://yoga.kind-presence.com">
    <img src="https://img.shields.io/badge/🌐_Live_Demo-yoga.kind--presence.com-4CAF50?style=for-the-badge" alt="Live Demo" />
  </a>
</p>

---

## 💫 About the Project

Kind Presence is a full-stack yoga platform that combines modern web technologies with artificial intelligence to create a mindful space for yoga practice. Born from a sincere desire to offer something to the community, this project enables users to discover, create, and share yoga routines while leveraging AI for personalized recommendations.

The platform features a rich library of yoga poses with detailed information, an intuitive routine builder, and an AI-powered assistant that helps create customized flows based on natural language descriptions.

---

## ✨ Key Features

### 🎯 Browse Yoga Poses

Explore a comprehensive library of yoga poses with detailed information including Sanskrit names, benefits, associated chakras, contraindications, and beautiful imagery.

<p align="center">
  <img src="documentation/screens/Poses.gif" alt="Poses View" width="700" />
</p>

### 📋 Discover Routines

Browse through a curated collection of yoga routines created by the community. Search and filter routines by difficulty, duration, focus areas, and more.

<p align="center">
  <img src="documentation/screens/Routines.gif" alt="Routines View" width="700" />
</p>

### 💼 My Routines

Manage your personal collection of yoga routines. Create, edit, organize, and track your practice. Export routines as PDF documents to practice offline.

<p align="center">
  <img src="documentation/screens/My Routines.gif" alt="My Routines View" width="700" />
</p>

### 🤖 AI-Powered Routine Creation

Describe what you need in natural language, and let AI help you build a personalized yoga routine. The system uses semantic search and machine learning to recommend poses and create balanced flows.

<p align="center">
  <img src="documentation/screens/Create routine with IA.gif" alt="Create Routine with AI" width="700" />
</p>

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Client["🌐 Frontend"]
        NextJS[Next.js 15<br/>React 19<br/>TypeScript]
        MUI[Material UI 7<br/>Emotion]
        Apollo[Apollo Client 4<br/>GraphQL]
    end

    subgraph Server["⚙️ Backend"]
        Lambda[AWS Lambda<br/>Node.js 20]
        ApolloServer[Apollo Server 5<br/>GraphQL API]
        Prisma[Prisma ORM]
    end

    subgraph AWS["☁️ AWS Services"]
        Cognito[AWS Cognito<br/>Authentication]
        Bedrock[AWS Bedrock<br/>AI/ML Models]
        S3[S3 + CloudFront<br/>Static Hosting]
        APIGW[API Gateway v2<br/>HTTP API]
    end

    subgraph Data["💾 Database"]
        Neon[Neon PostgreSQL<br/>Serverless]
        PGVector[pgvector<br/>Embeddings]
    end

    NextJS --> Apollo
    Apollo --> APIGW
    APIGW --> Lambda
    Lambda --> ApolloServer
    ApolloServer --> Prisma
    Prisma --> Neon
    Prisma --> PGVector
    Lambda --> Bedrock
    Lambda --> Cognito
    NextJS --> S3
    NextJS --> Cognito

    style Client fill:#4CAF50,color:#fff
    style Server fill:#2196F3,color:#fff
    style AWS fill:#FF9800,color:#fff
    style Data fill:#9C27B0,color:#fff
```

---

## 🛠️ Technology Stack

### Frontend (`/client`)

| Technology        | Version | Purpose                          |
| ----------------- | ------- | -------------------------------- |
| **Next.js**       | 15.4.5  | React framework with SSR/SSG     |
| **React**         | 19.1.0  | UI library                       |
| **TypeScript**    | 5.9     | Type-safe JavaScript             |
| **Material UI**   | 7.3     | Component library                |
| **Apollo Client** | 4.0.7   | GraphQL client                   |
| **AWS Amplify**   | 6.16    | Authentication & AWS integration |
| **Swiper**        | 11.2    | Touch slider for images          |
| **jsPDF**         | 4.0     | PDF generation                   |

### Backend (`/server`)

| Technology        | Version | Purpose                  |
| ----------------- | ------- | ------------------------ |
| **Node.js**       | 20.x    | JavaScript runtime       |
| **TypeScript**    | 5.9     | Type-safe JavaScript     |
| **Apollo Server** | 5.0     | GraphQL server           |
| **Prisma**        | 6.16    | Database ORM             |
| **PostgreSQL**    | -       | Database (via Neon)      |
| **pgvector**      | -       | Vector similarity search |
| **AWS Lambda**    | -       | Serverless compute       |
| **AWS Bedrock**   | -       | AI/ML models             |
| **AWS Cognito**   | -       | User authentication      |

### Infrastructure

| Service                 | Purpose                              |
| ----------------------- | ------------------------------------ |
| **Neon Database**       | Serverless PostgreSQL with branching |
| **AWS Lambda**          | Serverless API hosting               |
| **AWS API Gateway**     | HTTP API endpoint                    |
| **AWS CloudFront + S3** | Frontend hosting & CDN               |
| **AWS Cognito**         | User authentication & authorization  |
| **AWS Bedrock**         | AI embeddings & routine generation   |
| **Terragrunt**          | Infrastructure as Code               |

---

## 📂 Project Structure

```
kind-presence-v2/
├── client/                      # Frontend application
│   ├── src/
│   │   ├── app/                # Next.js app router pages
│   │   ├── components/         # React components
│   │   ├── graphql/            # GraphQL queries & codegen
│   │   ├── contexts/           # React contexts
│   │   └── utils/              # Helper functions
│   └── public/                 # Static assets
│
├── server/                      # Backend API
│   ├── src/
│   │   ├── graphql/            # GraphQL schema & resolvers
│   │   ├── prisma/             # Database schema & ORM
│   │   ├── services/           # Business logic
│   │   ├── recommenders/       # AI recommendation engine
│   │   └── utils/              # Helper functions
│   └── scripts/                # Migration & seed scripts
│
├── resources/                   # AWS infrastructure
│   ├── template.yml            # CloudFormation/SAM template
│   └── neon/                   # Database infrastructure
│       └── modules/
│           └── neon-database/  # Terragrunt modules
│
└── documentation/               # Project documentation
    └── screens/                # Feature screenshots & gifs
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20.x or higher
- npm 10.x or higher
- PostgreSQL database (or Neon account)
- AWS account (for deployment)

### Local Development

#### 1. Clone the repository

```bash
git clone https://github.com/yourusername/kind-presence-v2.git
cd kind-presence-v2
```

#### 2. Set up the Backend

```bash
cd server
npm install

# Set up environment variables
cp environment/.env.example environment/.env.dev
# Edit .env.dev with your configuration

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npx prisma migrate dev

# Seed the database (optional)
npm run seed:routines

# Start development server
npm run dev
```

The GraphQL API will be available at `http://localhost:4000/graphql`

#### 3. Set up the Frontend

```bash
cd client
npm install

# Set up environment variables
cp environment/.env.example environment/.env.dev
# Edit .env.dev with your API endpoint

# Generate GraphQL types
npm run graphql:generate

# Start development server
npm run dev
```

The web app will be available at `http://localhost:3000`

### Local Database

Both client and server include Docker Compose configurations for local PostgreSQL:

```bash
cd server/local-database  # or client/local-database
docker-compose up -d
```

---

## 📖 Documentation

- **[Client README](client/README.md)** - Frontend setup, features, and architecture
- **[Server README](server/README.md)** - Backend API documentation and GraphQL schema
- **[Resources](resources/README.md)** - Infrastructure and deployment information

---

## 🌱 Key Features in Detail

### AI-Powered Search & Recommendations

The platform uses AWS Bedrock and pgvector to power semantic search:

- **Embeddings**: Routine descriptions are converted to vector embeddings
- **Similarity Search**: Find routines similar to natural language queries
- **Smart Recommendations**: Get personalized routine suggestions based on preferences

### Yoga Pose Library

- 100+ yoga poses with detailed information
- Sanskrit names and translations
- Benefits and contraindications
- Associated chakras and body parts
- High-quality images
- Difficulty levels and pose categories

### Routine Management

- Drag-and-drop pose sequencing
- Duration and difficulty settings
- Tag and category organization
- Public/private visibility
- PDF export functionality
- Clone and customize existing routines

---

## 🎨 Design Philosophy

Kind Presence embraces a calm, mindful aesthetic with:

- Clean, uncluttered interfaces
- Soft color palette inspired by nature
- Smooth animations and transitions
- Responsive design for all devices
- Accessibility-first approach

---

## 🤝 Contributing

This project was born from a sincere desire to offer something to the community. Contributions, issues, and feature requests are welcome!

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 💚 Acknowledgments

_"Sometimes we want to have the right answers for everything in life, without realizing that life isn't about having the right answer. It's about walking different paths. No path is better than another. Every path has something to teach you. What truly matters is that you listen to yourself, to your body. Your body knows things."_

This project was born during a time of deep change, learning, and personal growth. It represents an intersection of technology and mindfulness, created with the hope that it becomes something meaningful or helpful for someone out there.

---

## 📬 Contact

<p align="center">
  <strong>Katherine Lorenzo</strong>
</p>

<p align="center">
  📧 <a href="mailto:katherinelorenzo123@gmail.com">katherinelorenzo123@gmail.com</a><br/>
  💼 <a href="https://www.linkedin.com/in/katherine-lorenzo-escobar-484130191/">LinkedIn</a><br/>
  🌐 <a href="https://yoga.kind-presence.com">yoga.kind-presence.com</a>
</p>

---

<p align="center">
  Made with 💚 by <a href="https://yoga.kind-presence.com">Katherine Lorenzo</a>
</p>

<p align="center">
  <em>Embrace your authenticity, and seek spaces that support the person you want to become.</em>
</p>
