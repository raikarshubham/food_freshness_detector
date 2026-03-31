import os
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
from PIL import Image
import json

app = Flask(__name__)
CORS(app)

# Load model
MODEL_PATH = os.path.join(os.path.dirname(__file__), 'model', 'freshness_model.h5')
model = load_model(MODEL_PATH)

# Class names must match training order
CLASS_NAMES = [
    'fresh_apple', 'fresh_banana', 'fresh_bitter_gourd',
    'fresh_capsicum', 'fresh_orange', 'fresh_tomato',
    'stale_apple', 'stale_banana', 'stale_bitter_gourd',
    'stale_capsicum', 'stale_orange', 'stale_tomato'
]

def preprocess_image(img):
    img = img.resize((224, 224))
    img_array = np.array(img) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    return img_array

@app.route('/')
def home():
    return jsonify({'status': 'Food Freshness API is running!'})

@app.route('/predict', methods=['POST'])
def predict():
    if 'image' not in request.files:
        return jsonify({'error': 'No image uploaded'}), 400

    file = request.files['image']

    if file.filename == '':
        return jsonify({'error': 'Empty filename'}), 400

    try:
        img = Image.open(file.stream).convert('RGB')
        processed = preprocess_image(img)

        predictions = model.predict(processed)
        predicted_index = np.argmax(predictions[0])
        confidence = float(predictions[0][predicted_index])
        label = CLASS_NAMES[predicted_index]

        return jsonify({
            'label': label,
            'confidence': confidence,
            'is_fresh': label.startswith('fresh'),
            'all_predictions': {
                CLASS_NAMES[i]: float(predictions[0][i])
                for i in range(len(CLASS_NAMES))
            }
        })

    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)