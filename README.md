<div align="center">

# ⚡ Lumen — Agentic RAG Document Assistant

**An intelligent, multi-document RAG assistant powered by LangGraph, Groq, ChromaDB, and Next.js.**  
*Ask your documents anything — receive real-time streamed, grounded answers with exact page-level citations.*

---

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688.svg?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-16.2+-black.svg?logo=next.js&logoColor=white)](https://nextjs.org/)
[![LangGraph](https://img.shields.io/badge/LangGraph-Agentic_RAG-blue.svg)](https://langchain-ai.github.io/langgraph/)
[![ChromaDB](https://img.shields.io/badge/ChromaDB-Vector_Store-orange.svg)](https://www.trychroma.com/)
[![Groq](https://img.shields.io/badge/Groq-Fast_Inference-f55036.svg)](https://groq.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4.0-38bdf8.svg?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0+-3178c6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

---

## 📖 Overview

**Lumen** is a production-ready, full-stack Retrieval-Augmented Generation (RAG) platform. It allows users to upload PDF documents, inspect them side-by-side with an embedded PDF viewer, and ask questions through a real-time conversational interface. 

Unlike traditional static RAG pipelines, Lumen employs an **Agentic LangGraph Workflow** that dynamically routes queries, retrieves embeddings, validates and grades chunk relevance, and streams accurate, hallucination-free answers cited directly to the document source pages.

---

## ✨ Key Features

- 📑 **Interactive PDF Workspace**: Side-by-side split screen view with synchronized PDF viewer (`react-pdf`) and chat assistant.
- 🤖 **Agentic RAG Pipeline**: LangGraph-driven routing and autonomous chunk relevance grading before answer generation.
- ⚡ **Real-Time Token Streaming**: Low-latency Server-Sent Events (SSE) stream answers token-by-token.
- 📍 **Page-Level Grounding & Citations**: Every answer provides clickable source tags (`p. X`) mapping back to exact PDF pages.
- 🎨 **Modern Dark Aesthetic**: Sleek glassmorphism UI styled with Tailwind CSS v4, GSAP micro-animations, and animated 3-dot thinking loaders.
- 🔒 **Secure User Authentication**: Robust JWT token authentication with user-isolated document storage and chat histories.
- 📝 **Clean Markdown Formatting**: Formatted responses supporting code snippets, tables, blockquotes, and lists without text distortion.

---

## 🏗️ Architecture & Workflow

```mermaid
flowchart TD
    A[User Prompt] --> B{Router Node}
    B -->|General Greeting| C[Direct Response]
    B -->|Document Question| D[Vectorstore Retrieval]
    D --> E[ChromaDB / Embeddings]
    E --> F[Chunk Evaluation & Grading]
    F -->|Relevant Chunks| G[Context Synthesizer]
    F -->|No Relevant Chunks| H["Fallback: Insufficient Context"]
    G --> I[LLM Streaming via Groq]
    I --> J[Frontend SSE Stream + Citations]
```

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 16 (App Router) & React 19
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand
- **Animations**: GSAP & `@gsap/react`
- **Document Viewing**: `react-pdf` & `pdfjs-dist`
- **Markdown**: `react-markdown` & `remark-gfm`
- **Icons**: Lucide React

### Backend
- **Framework**: FastAPI (Async) & Uvicorn
- **Language**: Python 3.11+
- **RAG & Agent Orchestration**: LangGraph & LangChain
- **Vector Database**: ChromaDB
- **Embeddings**: `nomic-embed-text` (Ollama)
- **LLM Engine**: Groq API (`compound-mini`)
- **PDF Extraction**: PyMuPDF (`fitz`)
- **Database & ORM**: PostgreSQL / SQLite via SQLAlchemy (AsyncSession)
- **Authentication**: OAuth2 Password Flow + PyJWT & Passlib (Bcrypt)

---

## 📁 Project Structure

```text
rag-assistant/
├── backend/
│   ├── app/
│   │   ├── rag/
│   │   │   ├── chunker.py       # PDF text splitting & token chunking
│   │   │   ├── embeddings.py    # Vector embeddings generation
│   │   │   ├── graph.py         # LangGraph state machine & streaming
│   │   │   ├── ingestion.py     # Document indexing pipeline
│   │   │   ├── llm.py           # Groq client & streaming logic
│   │   │   ├── prompts.py       # RAG system & user prompt templates
│   │   │   └── vectorstore.py   # ChromaDB collection management
│   │   ├── routes/
│   │   │   ├── auth.py          # User registration & login endpoints
│   │   │   ├── chat.py          # Chat generation & SSE streaming routes
│   │   │   └── documents.py     # PDF upload, listing & history routes
│   │   ├── auth.py              # JWT token decoding & dependency
│   │   ├── config.py            # Environment configuration
│   │   ├── database.py          # SQLAlchemy async session engine
│   │   ├── models.py            # Database schema models
│   │   └── schemas.py           # Pydantic validation schemas
│   ├── requirements.txt         # Python dependencies
│   └── .env.example             # Backend environment template
│
├── frontend/
│   ├── app/
│   │   ├── dashboard/           # Main split-view workspace
│   │   ├── login/               # Authentication sign-in page
│   │   ├── signup/              # User registration page
│   │   ├── layout.tsx           # Root application layout
│   │   └── page.tsx             # Landing hero & marketing page
│   ├── components/
│   │   ├── chat/                # Modular chat components
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ChatMessage.tsx
│   │   │   ├── MarkdownRenderer.tsx
│   │   │   ├── MobileTabs.tsx
│   │   │   └── ThinkingDots.tsx
│   │   ├── HeroSection.tsx      # Landing hero with GSAP entrance
│   │   ├── Navbar.tsx           # Dynamic authenticated navigation
│   │   ├── PDFViewer.tsx        # PDF document renderer
│   │   └── TechMarquee.tsx      # Animated tech stack marquee
│   ├── package.json
│   └── tsconfig.json
│
└── README.md
```

---

## 🚀 Quick Start Guide

### Prerequisites
- **Node.js**: `v18.0.0` or higher
- **Python**: `3.10` or higher
- **Ollama** (for local embedding model `nomic-embed-text`) or external embeddings API
- **Groq API Key**: [Get one free on Groq Console](https://console.groq.com)

---

### 1. Clone Repository

```bash
git clone https://github.com/princeeeeeej/Lumen.git
cd rag-assistant
```

---

### 2. Backend Setup

1. **Navigate to the backend directory and create a virtual environment**:
   ```bash
   cd backend
   python -m venv .venv
   ```

2. **Activate the virtual environment**:
   - **Windows**:
     ```powershell
     .venv\Scripts\activate
     ```
   - **macOS/Linux**:
     ```bash
     source .venv/bin/activate
     ```

3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**:
   Create a `.env` file in the `backend/` directory:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   DATABASE_URL=postgresql+asyncpg://postgres:postgres@localhost:5432/lumen_db
   # Or for SQLite: sqlite+aiosqlite:///./lumen.db
   SECRET_KEY=your_super_secret_jwt_key
   ALGORITHM=HS256
   ACCESS_TOKEN_EXPIRE_MINUTES=1440
   ```

5. **Start the FastAPI development server**:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *API will be running at `http://127.0.0.1:8000` (Swagger UI at `/docs`)*

---

### 3. Frontend Setup

1. **Open a new terminal and navigate to the frontend folder**:
   ```bash
   cd frontend
   ```

2. **Install Node modules**:
   ```bash
   npm install
   ```

3. **Run the Next.js development server**:
   ```bash
   npm run dev
   ```
   *Open [http://localhost:3000](http://localhost:3000) in your browser.*

---

## 📡 API Reference Summary

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register a new user | ❌ |
| `POST` | `/api/auth/login` | Login and obtain JWT bearer token | ❌ |
| `GET` | `/api/auth/me` | Fetch authenticated user details | ✅ |
| `POST` | `/api/documents/upload` | Upload & index PDF document into vector store | ✅ |
| `GET` | `/api/documents` | List all documents owned by user | ✅ |
| `GET` | `/api/documents/{id}/view` | Stream raw PDF for document viewer | ✅ |
| `GET` | `/api/documents/{id}/history`| Fetch conversation history for document | ✅ |
| `DELETE`| `/api/documents/{id}` | Delete document & vector embeddings | ✅ |
| `POST` | `/api/chat/stream` | Stream LLM answer with token chunks & sources | ✅ |

---

## 🛡️ License

This project is licensed under the **MIT License**.

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/princeeeeeej">Prince</a></sub>
</div>
