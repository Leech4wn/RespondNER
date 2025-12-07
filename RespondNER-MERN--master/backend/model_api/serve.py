from flask import Flask, request, jsonify
import torch
import torch.nn as nn
from transformers import AutoModel, AutoTokenizer
from torchcrf import CRF
import json
from huggingface_hub import hf_hub_download

# --- 1. Define the Model Architecture (Copied from your training script) ---
# This class MUST be identical to the one you used for training.

class mBertBiLSTMCRF(nn.Module):
    def __init__(self, bert_model, hidden_dim, num_labels):
        super().__init__()
        self.bert = bert_model
        self.lstm = nn.LSTM(
            input_size=bert_model.config.hidden_size,
            hidden_size=hidden_dim,
            num_layers=1,
            bidirectional=True,
            batch_first=True
        )
        self.fc = nn.Linear(hidden_dim * 2, num_labels)
        self.crf = CRF(num_labels, batch_first=True)

    def forward(self, input_ids, attention_mask, labels=None):
        outputs = self.bert(input_ids=input_ids, attention_mask=attention_mask)
        sequence_output = outputs.last_hidden_state
        lstm_out, _ = self.lstm(sequence_output)
        emissions = self.fc(lstm_out)
        mask = attention_mask.bool()

        # For prediction, we only need the decoding part (no labels)
        return self.crf.decode(emissions, mask=mask)

# --- 2. Load All Necessary Assets ONCE on Startup ---

print("--- Initializing Model API ---")

# --- NEW: Download model files from your Hugging Face Hub repository ---
# IMPORTANT: Replace with your Hugging Face username and model name
REPO_ID = "reluwi/respondner-mbert-bilstm-crf" 

print(f"Downloading model files from HF Hub repo: {REPO_ID}...")
# --- CAPTURE THE RETURNED PATHS ---
MODEL_PATH = hf_hub_download(repo_id=REPO_ID, filename="mbert_bilstm_crf_ner_full.pth")
MAPPINGS_PATH = hf_hub_download(repo_id=REPO_ID, filename="mappings.json")
print("Model files downloaded successfully.")

# Load Tokenizer
tokenizer = AutoTokenizer.from_pretrained("bert-base-multilingual-cased")

# Load Mappings
with open(MAPPINGS_PATH, 'r') as f:
    mappings = json.load(f)
id2label = {int(k): v for k, v in mappings['id2label'].items()} # Convert string keys back to int
num_labels = len(id2label)

# Step 1: Initialize an empty instance of your model architecture
print("Initializing model architecture...")
bert_model = AutoModel.from_pretrained("bert-base-multilingual-cased")
hidden_dim = 128 
model = mBertBiLSTMCRF(bert_model, hidden_dim, num_labels)

# Step 2: Load the saved weights (the state_dict) into the model instance
print("Loading trained weights into the model...")
# We use torch.load to get the dictionary, then model.load_state_dict to apply it.
state_dict = torch.load(MODEL_PATH, map_location=torch.device('cpu'))
model.load_state_dict(state_dict)

model.eval() # Set the model to evaluation mode (disables dropout, etc.)

print("--- Model API Ready ---")

# --- 3. Create the Flask App ---
app = Flask(__name__)

# --- NEW, MORE ROBUST FORMATTING FUNCTION ---
def format_entities(tokens_with_tags):
    """
    Groups tokens and tags into a formatted string like [Label: Text]
    This version is more robust for B-I-E-S schemes.
    """
    entities = []
    current_entity = []

    for token, tag in tokens_with_tags:
        if tag.startswith("B-"):
            if current_entity: # Save the previous entity
                label = current_entity[0][1].split('-')[1]
                words = [t[0] for t in current_entity]
                entities.append(f"[{label}: {' '.join(words)}]")
            current_entity = [(token, tag)]
        elif tag.startswith("I-") and current_entity:
            current_entity.append((token, tag))
        elif tag.startswith("S-"):
            if current_entity: # Save the previous entity
                label = current_entity[0][1].split('-')[1]
                words = [t[0] for t in current_entity]
                entities.append(f"[{label}: {' '.join(words)}]")
            # Save the single-token entity
            label = tag.split('-')[1]
            entities.append(f"[{label}: {token}]")
            current_entity = []
        else: # Tag is "O" or an entity ends
            if current_entity:
                label = current_entity[0][1].split('-')[1]
                words = [t[0] for t in current_entity]
                entities.append(f"[{label}: {' '.join(words)}]")
            current_entity = []
    
    # Save any lingering entity at the end of the sentence
    if current_entity:
        label = current_entity[0][1].split('-')[1]
        words = [t[0] for t in current_entity]
        entities.append(f"[{label}: {' '.join(words)}]")

    return ", ".join(entities) if entities else "No entities found"


# --- NEW, MORE ROBUST PREDICTION FUNCTION ---
@app.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.get_json()
        text = data.get('text')
        if not text:
            return jsonify({"error": "Text is required"}), 400

        # --- Prediction Logic ---
        # Tokenize the input text, splitting it into words first
        words = text.split()
        inputs = tokenizer(words, is_split_into_words=True, return_tensors="pt", truncation=True, padding=True, max_length=128)
        
        input_ids = inputs["input_ids"]
        attention_mask = inputs["attention_mask"]

        # Get model predictions
        with torch.no_grad():
            predicted_tag_ids_list = model(input_ids, attention_mask)
            predicted_tag_ids = predicted_tag_ids_list[0]

        # Align predictions with original words
        word_ids = inputs.word_ids()
        
        aligned_tags = []
        previous_word_idx = None
        for i, word_idx in enumerate(word_ids):
            # Ignore special tokens and sub-word tokens
            if word_idx is not None and word_idx != previous_word_idx:
                aligned_tags.append(id2label[predicted_tag_ids[i]])
            previous_word_idx = word_idx
        
        # Combine original words with their predicted tags
        tokens_with_tags = list(zip(words, aligned_tags))

        # Format the final string
        formatted_entities = format_entities(tokens_with_tags)
        
        return jsonify({"entities": formatted_entities})

    except Exception as e:
        # Add a traceback for detailed error logging on Render
        import traceback
        print(f"Prediction error: {e}")
        traceback.print_exc()
        return jsonify({"error": "Failed to process request"}), 500

if __name__ == '__main__':
    # Run on a different port than the Node.js server
    # Render will map this to an internal service URL
    app.run(host='0.0.0.0', port=5001)