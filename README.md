# RAG System - AI-Powered Policy Assistant

A full-stack Retrieval-Augmented Generation (RAG) system for querying company policies and documents using AI.

## 🚀 Features

### Frontend
- **Modern React + TypeScript** application with Vite
- **Beautiful UI** with Tailwind CSS and Framer Motion animations
- **Global Search** with keyboard shortcuts (⌘K)
- **Draggable Chat Widget** with smart positioning and auto-hide
- **Power BI-style Analytics** with interactive charts
- **Real-time Chat Interface** with message history
- **Document Management** with upload and categorization
- **Responsive Design** for mobile and desktop

### Backend
- **FastAPI** REST API with async support
- **Azure OpenAI** integration for embeddings and completions
- **FAISS Vector Store** for efficient similarity search
- **JWT Authentication** with role-based access control
- **Document Processing** with PDF support
- **Query History** and analytics tracking
- **Caching** for improved performance

## 📋 Prerequisites

- **Python 3.8+**
- **Node.js 18+** and npm
- **Azure OpenAI** account with API access
- **Git** for version control

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd <repo-name>
```

### 2. Backend Setup

```bash
cd rag_system

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env
# Edit .env with your Azure OpenAI credentials
```

### 3. Frontend Setup

```bash
cd Frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your API URL
```

## 🔑 Environment Variables

### Backend (.env in rag_system/)

```env
AZURE_OPENAI_API_KEY=your_api_key
AZURE_OPENAI_ENDPOINT=your_endpoint
AZURE_OPENAI_DEPLOYMENT_NAME=your_deployment
AZURE_OPENAI_EMBEDDING_DEPLOYMENT=your_embedding_deployment
AZURE_OPENAI_API_VERSION=2024-02-15-preview
JWT_SECRET_KEY=your_secret_key
```

### Frontend (.env in Frontend/)

```env
VITE_API_BASE_URL=http://localhost:8000
```

## 🚀 Running the Application

### Start Backend

```bash
cd rag_system
python api_v2.py
```

Backend will run on `http://localhost:8000`

### Start Frontend

```bash
cd Frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📚 API Documentation

Once the backend is running, visit:
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## 🎯 Key Features Explained

### 1. Global Search (⌘K)
- Search across documents, queries, and actions
- Category filtering
- Keyboard navigation
- Modal or inline dropdown options

### 2. Draggable Chat Widget
- Drag anywhere on screen
- Auto-returns to home after 5 seconds
- Magnetic edge snapping
- Auto-hides on scroll
- Smooth animations

### 3. Analytics Dashboard
- Power BI-style visualizations
- Document distribution charts
- Query statistics
- System health monitoring

### 4. Document Management
- Upload PDFs and documents
- Automatic categorization
- Chunk-based processing
- Vector embeddings

## 🏗️ Project Structure

```
.
├── Frontend/                 # React frontend
│   ├── src/
│   │   ├── components/      # Reusable components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API services
│   │   ├── store/           # Zustand state management
│   │   ├── hooks/           # Custom React hooks
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Utility functions
│   └── package.json
│
├── rag_system/              # Python backend
│   ├── app/
│   │   ├── auth.py          # Authentication
│   │   ├── azure_llm.py     # Azure OpenAI integration
│   │   ├── document_loader.py
│   │   ├── embeddings.py
│   │   ├── rag_pipeline.py
│   │   └── vector_store.py
│   ├── data/                # Document storage
│   ├── cache/               # Embedding cache
│   ├── api_v2.py            # FastAPI application
│   └── requirements.txt
│
└── README.md
```

## 🔐 Authentication

Default credentials:
- **Admin**: Token-based authentication
- **User**: Token-based authentication

Generate tokens using the `/api/v1/auth/token` endpoint.

## 📊 Technologies Used

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Recharts
- Zustand
- React Query
- Axios

### Backend
- FastAPI
- Azure OpenAI
- FAISS
- LangChain
- PyPDF2
- Python-Jose (JWT)
- Uvicorn

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 🐛 Known Issues

- Position memory for draggable widget not implemented (by design)
- Large PDF files may take time to process

## 🚀 Future Enhancements

- [ ] Multi-language support
- [ ] Voice input for chat
- [ ] Advanced document filters
- [ ] Export chat history
- [ ] Mobile app
- [ ] Real-time collaboration

## 📧 Support

For issues and questions, please open an issue on GitHub.

## 🙏 Acknowledgments

- Azure OpenAI for AI capabilities
- FastAPI for the excellent web framework
- React community for amazing tools

---

