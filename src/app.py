# src/app.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import torch
from transformers import BertTokenizer, BertModel
import torch.nn as nn
import pickle
import json
import random

# -------------------------------
# FastAPI setup
# -------------------------------
app = FastAPI()

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------------------------------
# Paths
# -------------------------------
MODEL_DIR = "./src/bert_intent_model"
INTENTS_PATH = f"{MODEL_DIR}/intents.json"
LABEL_ENCODER_PATH = f"{MODEL_DIR}/label_encoder.pkl"
MODEL_STATE_DICT_PATH = f"{MODEL_DIR}/model_state_dict.pth"

# -------------------------------
# Load tokenizer
# -------------------------------
tokenizer = BertTokenizer.from_pretrained(MODEL_DIR)

# -------------------------------
# Load intents dataset
# -------------------------------
with open(INTENTS_PATH, "r", encoding="utf-8") as f:
    intents = json.load(f)["intents"]

# -------------------------------
# Load label encoder
# -------------------------------
with open(LABEL_ENCODER_PATH, "rb") as f:
    label_encoder = pickle.load(f)

NUM_CLASSES = len(label_encoder.classes_)

# -------------------------------
# Define model
# -------------------------------
class BERTIntentClassifier(nn.Module):
    def __init__(self, num_classes=NUM_CLASSES):
        super(BERTIntentClassifier, self).__init__()
        self.bert = BertModel.from_pretrained("bert-base-multilingual-cased")
        self.dropout = nn.Dropout(0.3)
        self.fc = nn.Linear(self.bert.config.hidden_size, num_classes)

    def forward(self, input_ids, attention_mask):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        cls_embedding = outputs.last_hidden_state[:, 0, :]  # [CLS] token
        x = self.dropout(cls_embedding)
        logits = self.fc(x)
        return logits

# -------------------------------
# Load model state dict
# -------------------------------
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
model = BERTIntentClassifier(NUM_CLASSES)
model.load_state_dict(torch.load(MODEL_STATE_DICT_PATH, map_location=device))
model.to(device)
model.eval()

# -------------------------------
# Request model
# -------------------------------
class ChatRequest(BaseModel):
    message: str

@app.post("/chat")
def chat(req: ChatRequest):
    # Tokenize
    inputs = tokenizer(
        req.message,
        padding="max_length",
        truncation=True,
        max_length=64,
        return_tensors="pt"
    ).to(device)

    # Predict intent
    with torch.no_grad():
        logits = model(inputs["input_ids"], inputs["attention_mask"])
        pred_idx = torch.argmax(logits, dim=1).item()

    # Map index to intent tag
    intent_tag = label_encoder.inverse_transform([pred_idx])[0]

    # Find a random response from intents.json
    for intent in intents:
        if intent["tag"] == intent_tag:
            response = random.choice(intent["responses"])
            break
    else:
        response = "Je n'ai pas compris votre question."

    return {
        "predicted_index": pred_idx,
        "intent": intent_tag,
        "answer": response
    }
