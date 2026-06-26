# Multilingual Q&A Assistant

A deep-learning question-answering assistant for university course materials. Students
ask questions about their courses in multiple languages and get answers back. Intent
recognition is powered by a fine-tuned **BERT** model (`bert-base-multilingual-cased`),
served by a **FastAPI** backend and a **React + Vite** chat frontend.

## Stack

- **Frontend:** React 19, Vite, Tailwind CSS, lucide-react
- **Backend:** FastAPI, PyTorch, Hugging Face Transformers
- **Model:** BERT intent classifier (`bert-base-multilingual-cased`) + intent/response dataset

## Project layout

```
src/
  Multilingual_chatbot.tsx   # chat UI
  App.jsx, main.jsx          # React entry
  app.py                     # FastAPI inference server
  bert_intent_model/         # tokenizer, intents.json, label encoder, model weights
```

## Model weights

The fine-tuned weights (`src/bert_intent_model/model_state_dict.pth`, ~680 MB) are **not
committed** because they exceed GitHub's 100 MB per-file limit. Place your own
`model_state_dict.pth` in `src/bert_intent_model/` before starting the backend, or
re-train the classifier from `intents.json`.

## Running

```bash
# Frontend
npm install
npm run dev          # http://localhost:5173

# Backend
pip install fastapi uvicorn torch transformers
uvicorn src.app:app --reload --port 8000
```
