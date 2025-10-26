import os
import json
import re
from typing import Tuple
from sentence_transformers import SentenceTransformer
import chromadb
import google.generativeai as genai
from dotenv import load_dotenv
import torch

device="cuda" if torch.cuda.is_available() else "cpu"
print("Using device:", device)

# Load environment variables from .env file
load_dotenv()

# Config
DB_PATH = os.environ.get("RAG_DB_PATH", "rag_db")
COLLECTION_NAME = os.environ.get("RAG_COLLECTION", "medical_knowledge")

os.makedirs(DB_PATH, exist_ok=True)

# Initialize ChromaDB
client = chromadb.PersistentClient(path=DB_PATH)
collection = client.get_or_create_collection(COLLECTION_NAME)

# Embedding model
embedder = SentenceTransformer(os.environ.get("EMBED_MODEL", "all-MiniLM-L6-v2"),device=device)

# Gemini model setup
API_KEY = os.environ.get("GENAI_API_KEY")
MODEL_NAME = os.environ.get("GENAI_MODEL", "gemini-2.5-flash")
if API_KEY:
    genai.configure(api_key=API_KEY)
gemini_model = genai.GenerativeModel(MODEL_NAME)


def ingest_dataset_stream(file_path: str):
    """Generator that yields ingestion progress dicts."""
    with open(file_path, "r", encoding="utf-8") as f:
        data = [json.loads(line) for line in f if line.strip()]

    existing_docs = set(collection.get()["documents"]) if collection.count() > 0 else set()
    total = len(data)
    new_count = 0

    for i, item in enumerate(data, start=1):
        query = item.get("query")
        response = item.get("response")

        if query not in existing_docs:
            embedding = embedder.encode(query).tolist()
            collection.add(
                ids=[f"doc_{collection.count() + i}"],
                documents=[query],
                embeddings=[embedding],
                metadatas=[{"response": response}],
            )
            new_count += 1

        yield f"data: {{\"processed\": {i}, \"new_added\": {new_count}, \"total\": {total}}}\n\n"

    yield f"data: {{\"status\": \"completed\", \"total_in_db\": {collection.count()}}}\n\n"


def query_disease(symptom_text: str):
    """Retrieve relevant diseases and ask generative model for prediction."""
    # Basic validation of symptom_text before expensive operations
    def validate_symptom_text(text: str) -> Tuple[bool, str]:
        if not isinstance(text, str):
            return False, "Symptoms must be a text string."
        s = text.strip()
        if len(s) < 10:
            return False, "Please provide more details about your symptoms (at least 10 characters)."
        # must contain alphabetic characters
        if not re.search(r"[A-Za-z]", s):
            return False, "Symptoms should include readable words, not only numbers or symbols."
        # at least two words
        if len(s.split()) < 2:
            return False, "Please list more than one word so symptoms are clear (e.g., 'fever and cough')."
        # avoid too many digits
        digits = len(re.findall(r"\d", s))
        if digits / max(1, len(s)) > 0.5:
            return False, "Input looks like mostly numbers; please describe your symptoms in words."
        return True, ""

    valid, reason = validate_symptom_text(symptom_text)
    if not valid:
        # Return a consistent structure explaining the validation failure
        return {
            "retrieved_matches": [],
            "gemini_prediction": f"Invalid symptom description: {reason}"
        }

    symptom_embedding = embedder.encode(symptom_text).tolist()

    results = collection.query(
        query_embeddings=[symptom_embedding],
        n_results=5
    )

    retrieved_docs = [
        {"symptoms": doc, "predicted_disease": meta.get("response")}
        for doc, meta in zip(results["documents"][0], results["metadatas"][0])
    ]

    print("tree",retrieved_docs)
    
    context = "\n".join([
        f"- Symptoms: {r['symptoms']} → Disease: {r['predicted_disease']}"
        for r in retrieved_docs
    ])

    # Improved system prompt: ask the model to (1) validate the symptom description, (2) explain if it's insufficient,
    # and (3) if valid provide a concise probable disease. If the symptoms are insufficient, the model should return
    # a short user-facing instruction on what to add.
    prompt = f"""
You are a medical assistant AI. First, check whether the user's symptom description is sufficient and valid for a
diagnosis. If the symptoms are NOT sufficient, reply with a short, clear instruction for the user on what extra
details to provide (for example: duration, onset, severity, associated symptoms). If the symptoms ARE sufficient,
use the retrieved records and the user's symptoms to propose the most probable disease concisely.

Symptoms: {symptom_text}
Retrieved medical knowledge:
{context}

Instructions for response:
1) If input is insufficient, reply with a single sentence starting with "INSUFFICIENT_INPUT:" followed by guidance.
2) Otherwise, reply with a concise diagnosis in one or two sentences and include a short reasoning line.
"""

    try:
        gemini_reply = gemini_model.generate_content(prompt)
        gemini_text = getattr(gemini_reply, "text", None)
        if gemini_text is None:
            gemini_text = str(gemini_reply)
        gemini_text = gemini_text.strip()
    except Exception as e:
        gemini_text = f"Error calling generative model ({MODEL_NAME}): {e}"

    return {
        "retrieved_matches": retrieved_docs,
        "gemini_prediction": gemini_text,
    }
