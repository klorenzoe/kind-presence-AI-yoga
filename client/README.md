<p align="center">
  <img src="public/assets/logo-green-leaf.png" alt="Kind Presence Logo" width="120" />
</p>

<h1 align="center">🧘 Kind Presence Yoga</h1>

<p align="center">
  <strong>A modern yoga routine platform powered by AI</strong>
</p>

<p align="center">
  <a href="https://yoga.kind-presence.com">
    <img src="https://img.shields.io/badge/🌐_Live_Demo-yoga.kind--presence.com-4CAF50?style=for-the-badge" alt="Live Demo" />
  </a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15.4.5-black?style=flat-square&logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-19.1.0-61DAFB?style=flat-square&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MUI-7.3-007FFF?style=flat-square&logo=mui" alt="Material UI" />
  <img src="https://img.shields.io/badge/GraphQL-Apollo_4-E10098?style=flat-square&logo=graphql" alt="GraphQL" />
  <img src="https://img.shields.io/badge/AWS-CloudFront_+_S3-FF9900?style=flat-square&logo=amazon-aws" alt="AWS" />
</p>

---

## ✨ Features

| Feature                    | Description                                                                |
| -------------------------- | -------------------------------------------------------------------------- |
| 🎯 **Browse Yoga Poses**   | Explore a comprehensive library of yoga poses with images and descriptions |
| 📋 **Custom Routines**     | Create, edit, and manage personalized yoga routines                        |
| 🤖 **AI-Powered Search**   | Find routines using natural language with AI suggestions                   |
| 🎨 **Beautiful UI**        | Modern, responsive design with customizable themes                         |
| 📱 **Mobile Friendly**     | Fully responsive for all devices                                           |
| 🔐 **User Authentication** | Secure login via AWS Cognito                                               |
| 📄 **PDF Export**          | Generate PDF documents of your routines                                    |
| 🖼️ **Image Carousel**      | Swipe through pose images with smooth animations                           |

---

## 🏗️ Architecture

```mermaid
flowchart TB
    subgraph Client["🌐 Frontend (Next.js)"]
        UI[React Components]
        Apollo[Apollo Client]
        Auth[AWS Amplify Auth]
    end

    subgraph AWS["☁️ AWS Cloud"]
        CF[CloudFront CDN]
        S3[S3 Static Hosting]
        Cognito[Cognito User Pool]
    end

    subgraph Backend["⚙️ Backend API"]
        GQL[GraphQL API]
        AI[AI Search Engine]
    end

    UI --> Apollo
    Apollo --> GQL
    Auth --> Cognito
    CF --> S3
    GQL --> AI

    style Client fill:#e3f2fd
    style AWS fill:#fff3e0
    style Backend fill:#e8f5e9
```

---

## 🛠️ Tech Stack

### Frontend

| Technology                                                                                           | Purpose                                     |
| ---------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| ![Next.js](https://img.shields.io/badge/-Next.js_15-000000?style=flat-square&logo=next.js)           | React framework with App Router & Turbopack |
| ![React](https://img.shields.io/badge/-React_19-61DAFB?style=flat-square&logo=react)                 | UI library with latest features             |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat-square&logo=typescript)     | Type-safe development                       |
| ![MUI](https://img.shields.io/badge/-Material_UI_7-007FFF?style=flat-square&logo=mui)                | Component library & theming                 |
| ![Apollo](https://img.shields.io/badge/-Apollo_Client_4-311C87?style=flat-square&logo=apollographql) | GraphQL state management                    |

### Infrastructure

| Technology                                                                                       | Purpose                 |
| ------------------------------------------------------------------------------------------------ | ----------------------- |
| ![AWS](https://img.shields.io/badge/-AWS_S3-569A31?style=flat-square&logo=amazon-s3)             | Static file hosting     |
| ![CloudFront](https://img.shields.io/badge/-CloudFront-FF9900?style=flat-square&logo=amazon-aws) | Global CDN distribution |
| ![Cognito](https://img.shields.io/badge/-Cognito-DD344C?style=flat-square&logo=amazon-aws)       | User authentication     |
| ![SAM](https://img.shields.io/badge/-AWS_SAM-FF9900?style=flat-square&logo=amazon-aws)           | Infrastructure as Code  |

### Additional Libraries

| Library                                                                              | Purpose                       |
| ------------------------------------------------------------------------------------ | ----------------------------- |
| ![Swiper](https://img.shields.io/badge/-Swiper-6332F6?style=flat-square&logo=swiper) | Touch-enabled image carousels |
| ![jsPDF](https://img.shields.io/badge/-jsPDF-FF0000?style=flat-square)               | PDF generation                |
| ![Emoji Picker](https://img.shields.io/badge/-Emoji_Picker-FFD93D?style=flat-square) | Emoji selection for routines  |
| ![hello-pangea/dnd](https://img.shields.io/badge/-DnD-6E48AA?style=flat-square)      | Drag and drop functionality   |

---

## 📁 Project Structure

```
src/
├── 📂 app/                    # Next.js App Router pages
│   ├── 📂 yoga/
│   │   ├── 📂 poses/          # Browse yoga poses
│   │   ├── 📂 routines/       # Browse & create routines
│   │   └── 📂 my-routines/    # User's personal routines
│   └── 📂 account/            # User account settings
├── 📂 components/             # Reusable React components
│   ├── 📂 auth/               # Authentication components
│   ├── 📂 yoga/               # Yoga-specific components
│   └── 📂 spinners/           # Loading indicators
├── 📂 graphql/                # GraphQL queries & mutations
│   ├── 📂 __generated__/      # Generated TypeScript types
│   └── 📂 requests/           # API request definitions
├── 📂 contexts/               # React Context providers
├── 📂 hooks/                  # Custom React hooks
├── 📂 models/                 # Data models & types
└── 📂 utils/                  # Utility functions
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- AWS CLI (for deployment)

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/kind-presence-yoga.git

# Navigate to the client directory
cd kind-presence-yoga/client

# Install dependencies
npm install

# Set up environment variables
cp environment/.env.example environment/.env.dev
```

### Development

```bash
# Start the development server with Turbopack
npm run dev

# Open http://localhost:3000
```

### Build & Deploy

```bash
# Build for production
npm run build

# Deploy to AWS (requires AWS CLI configured)
npm run deploy
```

---

## 📊 Application Flow

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant A as Apollo Client
    participant G as GraphQL API
    participant AI as AI Engine

    U->>F: Browse Routines
    F->>A: Query Routines
    A->>G: GraphQL Request
    G-->>A: Routine Data
    A-->>F: Cached Response
    F-->>U: Display Routines

    U->>F: AI Search "relaxing yoga"
    F->>A: Suggest Routines
    A->>G: AI Query
    G->>AI: Process NLP
    AI-->>G: Matched Routines
    G-->>A: AI Suggestions
    A-->>F: Results + Message
    F-->>U: Display AI Results
```

---

## 🎨 Screenshots

<p align="center">
  <i>Coming soon...</i>
</p>

---

## 📄 Environment Variables

| Variable                           | Description              |
| ---------------------------------- | ------------------------ |
| `NEXT_PUBLIC_API_URL`              | GraphQL API endpoint     |
| `NEXT_PUBLIC_COGNITO_USER_POOL_ID` | AWS Cognito User Pool ID |
| `NEXT_PUBLIC_COGNITO_CLIENT_ID`    | AWS Cognito Client ID    |
| `NEXT_PUBLIC_AWS_REGION`           | AWS Region               |

---

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Credits & Acknowledgments

### Icons

Special thanks to [Icons8](https://iconos8.es/icons) for providing beautiful icons used throughout this application.

- [Pulsar Color Style Icons](https://iconos8.es/icons/set/save--style-pulsar-color) - Save, UI elements
- Various yoga and wellness icons

<p align="center">
  <a href="https://iconos8.es">
    <img src="https://img.shields.io/badge/Icons_by-Icons8-1FB141?style=for-the-badge&logo=icons8" alt="Icons8" />
  </a>
</p>

### Open Source Libraries

This project is built with amazing open-source tools:

- [Next.js](https://nextjs.org/) - The React Framework
- [Material UI](https://mui.com/) - React UI Components
- [Apollo GraphQL](https://www.apollographql.com/) - GraphQL Client
- [Swiper](https://swiperjs.com/) - Touch Slider
- [jsPDF](https://github.com/parallax/jsPDF) - PDF Generation

---

<p align="center">
  Made with 💚 for yoga enthusiasts everywhere
</p>

<p align="center">
  <a href="https://yoga.kind-presence.com">
    <img src="https://img.shields.io/badge/Visit-Kind_Presence_Yoga-4CAF50?style=for-the-badge" alt="Visit Site" />
  </a>
</p>
