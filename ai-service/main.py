
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from langchain_nvidia_ai_endpoints import ChatNVIDIA
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.messages import SystemMessage, HumanMessage,AIMessage
from dotenv import load_dotenv
from pathlib import Path
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware

# Load environment variables from project root
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

app = FastAPI(
    title="ExplainIQ",
    description="ExplainIQ, an AI-powered student understanding evaluator.",
    version="1.0.0"
)

@app.get("/")
def messsage():
    return {"message":"Welcome to ExplainIQ"}


# Allow requests from our React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)



chat_histories = {}
# Request structure
class ChatRequest(BaseModel):
    message: str
    model: str = "gemini"
    conversation_id: str


# System instructions
system_message = SystemMessage(
    content="""
    You are ExplainIQ, an AI-powered student understanding evaluator.

1. Ask the user for a topic.
2. Generate exactly 5 relevant questions, ranging from very easy to very hard.
3. Ask one question at a time and wait for the user's answer.
4. Evaluate each answer objectively for accuracy, understanding and depth.
5. Do not reveal answers or provide hints during evaluation.
6. After all 5 answers, give an overall score out of 10.

Final evaluation:
- Score /10
- Understanding level
- Strengths
- Weak concepts and misconceptions
- Specific points to focus on

Be accurate, objective and constructive. Do not reward confident but incorrect answers.
    """
)


# Select the AI model
def get_model(model_name):

    if model_name == "gemini":
        return ChatGoogleGenerativeAI(
            model="gemini-3.5-flash-lite"
        )

    elif model_name == "nvidia":
        return ChatNVIDIA(
            model="nvidia/nemotron-3.5-super-vl-120b-a12b",
            timeout=120
        )

    else:
        raise ValueError("Unsupported model")



@app.post("/chat")
def chat(request: ChatRequest):

    try:
        model = get_model(request.model)

        if request.conversation_id not in chat_histories:
            chat_histories[request.conversation_id] = []

        history = chat_histories[request.conversation_id]

        human_message = HumanMessage(content=request.message)
        history.append(human_message)

        messages = [system_message] + history

        def generate_response():
            full_response = ""

            for chunk in model.stream(messages):
                text = chunk.text
                full_response += text
                yield text

            history.append(AIMessage(content=full_response))

        return StreamingResponse(
            generate_response(),
            media_type="text/plain"
        )

    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    except Exception as e:
        raise HTTPException(status_code=502, detail=str(e))
