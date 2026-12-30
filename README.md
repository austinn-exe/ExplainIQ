# ExplainIQ

**Don't just learn it. Prove you understand it.**

ExplainIQ is an AI-powered learning and self-assessment platform designed to help students go beyond memorising concepts. It allows students to explore topics, interact with AI, answer questions, and evaluate how well they actually understand what they've learned.

## Overview

Traditional learning often focuses on remembering information rather than understanding it. ExplainIQ aims to change that by making learning more interactive and evaluation more meaningful.

Students can enter a topic, explore concepts through AI-powered conversations, and challenge their understanding through questions of varying difficulty.

## Features

- **AI-Powered Conversations:** Explore topics and ask questions interactively.
- **Multiple AI Models:** Choose between Gemini and NVIDIA.
- **Interactive Learning:** Engage with concepts through conversational learning.
- **Knowledge Assessment:** Evaluate understanding through questions and explanations.
- **Streaming Responses:** Receive AI responses in real time.
- **New Chat Sessions:** Start fresh conversations whenever needed.

## Tech Stack

**Frontend**
- React.js
- Vite
- CSS

**Backend**
- Python
- FastAPI

**AI Integration**
- Google Gemini
- NVIDIA AI

## Project Structure

```text
ExplainIQ/
│
├── AI-Chatbot/
│   ├── public/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
├── ai-service/
│   ├── main.py
│   ├── requirements.txt
│   └── .env
│
└── .gitignore
```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/austinn-exe/ExplainIQ.git
cd ExplainIQ
```

### 2. Set up the frontend

```bash
cd AI-Chatbot
npm install
npm run dev
```

### 3. Set up the backend

Open another terminal:

```bash
cd ai-service
```

Create and activate a virtual environment.

**Windows:**

```bash
python -m venv .venv
.venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 4. Configure environment variables

Create a `.env` file inside the `ai-service` directory and add the API credentials required by your configured AI providers.

```env
GOOGLE_API_KEY=your_gemini_api_key
NVIDIA_API_KEY=your_nvidia_api_key
```

Configure your NVIDIA API credentials according to the backend implementation.

### 5. Start the backend

```bash
uvicorn main:app --reload
```

The FastAPI server should now be available at:

```text
http://127.0.0.1:8000
```

Open the frontend using the local URL provided by Vite.

## Security

- API credentials should be stored in environment variables.
- Never commit `.env` files or API keys to version control.
- Keep virtual environments and dependency folders out of the repository.

## Project Goal

ExplainIQ aims to make learning more meaningful by shifting the focus from simply consuming information to demonstrating genuine understanding.

---

**ExplainIQ — Understand more. Memorise less.**