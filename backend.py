

import os
import pickle
import requests
import numpy as np


from functools import lru_cache
from flask import Flask, request, jsonify
from flask_cors import CORS
from PIL import Image
from io import BytesIO 
from flask import send_file
from gtts import gTTS


from tensorflow.keras.models import load_model
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.join(
    BASE_DIR, "models", "potato_disease_model.h5"
)
BINARY_MODEL_PATH = os.path.join(
    BASE_DIR, "models", "potato_binary_model.keras"
)
CLASS_PATH = os.path.join(
    BASE_DIR, "models", "class_names.pkl"
)

# Load the existing trained model
model = load_model(MODEL_PATH, compile=False)
binary_model = load_model(
    BINARY_MODEL_PATH, compile=False
)
print("Binary model loaded successfully!")
# Load class names saved during training
with open(CLASS_PATH, "rb") as file:
    saved_classes = pickle.load(file)

if isinstance(saved_classes, dict):
    CLASS_NAMES = [
        name for name, index in
        sorted(saved_classes.items(), key=lambda item: item[1])
    ]
else:
    CLASS_NAMES = list(saved_classes)

print("Model loaded successfully!")
print("Disease classes:", CLASS_NAMES)


def is_potato_image(image):

    validation_image = image.resize((224, 224))

    image_array = np.asarray(
        validation_image, dtype=np.float32
    )

    image_array = np.expand_dims(image_array, axis=0)
    image_array = preprocess_input(image_array)

    prediction = binary_model.predict(
        image_array, verbose=0
    )[0][0]

    print(f"Potato confidence: {prediction * 100:.2f}%")

    return float(prediction) >= 0.5
@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "PotatoCare AI Backend is running"
    })


@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "healthy",
        "model_loaded": True,
        "classes": CLASS_NAMES
    })
@lru_cache(maxsize=50)
def generate_speech(text, tts_language):
    audio_buffer = BytesIO()
    gTTS(text=text, lang=tts_language).write_to_fp(audio_buffer)
    return audio_buffer.getvalue()
@app.route("/speech", methods=["POST"])
def speech():
    try:
        data = request.get_json(silent=True) or {}

        text = data.get("text", "").strip()
        language = data.get("language", "kn-IN")

        language_map = {
            "kn-IN": "kn",
            "en-IN": "en",
            "hi-IN": "hi"
        }

        if not text:
            return jsonify({"error": "Speech text is required"}), 400

        tts_language = language_map.get(language, "kn")

        audio_data = generate_speech(text, tts_language)

        return send_file(
            BytesIO(audio_data),
            mimetype="audio/mpeg",
            download_name="potatocare-speech.mp3"
        )

    except Exception:
        app.logger.exception("Speech generation failed")
        return jsonify({
            "error": "Could not generate voice. Check your internet connection."
        }), 500

       

@app.route("/predict", methods=["POST"])
def predict():
    if "file" not in request.files:
        return jsonify({
            "error": "Please upload a potato image"
        }), 400

    uploaded_file = request.files["file"]

    if not uploaded_file.filename:
        return jsonify({
            "error": "No image selected"
        }), 400

    try:
        image = Image.open(
            BytesIO(uploaded_file.read())
        ).convert("RGB")

        
        # Step 2: Check whether image looks like a potato
        if not is_potato_image(image):
            return jsonify({
                "error": "This does not look like a potato image. Please upload a valid potato tuber image.",
                "error_type": "non_potato_image"
            }), 400
        print("STEP 2: Potato validation passed")
        # Step 3: Existing potato disease prediction
        image = image.resize((224, 224))

        image_array = np.asarray(
            image, dtype=np.float32
        )
        image_array = np.expand_dims(
            image_array, axis=0
        )
        image_array = preprocess_input(image_array)

        predictions = model.predict(
            image_array, verbose=0
        )[0]

        if len(predictions) != len(CLASS_NAMES):
            return jsonify({
                "error": "Model classes do not match saved class names"
            }), 500

        predicted_index = int(np.argmax(predictions))
        confidence = float(predictions[predicted_index])

        return jsonify({
            "predicted_class": CLASS_NAMES[predicted_index],
            "confidence": round(confidence * 100, 2),
            "probabilities": {
                name: round(float(score) * 100, 2)
                for name, score in zip(
                    CLASS_NAMES, predictions
                )
            }
        })

    except Exception:
        app.logger.exception("Prediction failed")
        return jsonify({
            "error": "Could not process this image. Please try another image."
        }), 500


@app.route("/api/weather", methods=["GET"])
def get_weather():
    city = request.args.get("city", "").strip()

    if not city:
        return jsonify({"error": "Please enter a city name"}), 400

    try:
        # 1. Find the city coordinates
        geo_response = requests.get(
            "https://geocoding-api.open-meteo.com/v1/search",
            params={
                "name": city,
                "count": 1,
                "language": "en",
                "format": "json"
            },
            timeout=10
        )
        geo_response.raise_for_status()
        geo_data = geo_response.json()

        places = geo_data.get("results", [])
        if not places:
            return jsonify({"error": "City not found. Try another name."}), 404

        place = places[0]
        latitude = place["latitude"]
        longitude = place["longitude"]

        # 2. Get current weather and 7-day forecast
        weather_response = requests.get(
            "https://api.open-meteo.com/v1/forecast",
            params={
                "latitude": latitude,
                "longitude": longitude,
                "current": (
                    "temperature_2m,relative_humidity_2m,"
                    "apparent_temperature,is_day,precipitation,"
                    "weather_code,wind_speed_10m"
                ),
                "daily": (
                    "weather_code,temperature_2m_max,"
                    "temperature_2m_min,precipitation_probability_max"
                ),
                "forecast_days": 7,
                "timezone": "auto"
            },
            timeout=15
        )
        weather_response.raise_for_status()
        weather_data = weather_response.json()

        return jsonify({
            "city": place["name"],
            "country": place.get("country", ""),
            "current": weather_data.get("current", {}),
            "daily": weather_data.get("daily", {}),
            "timezone": weather_data.get("timezone", "")
        })

    except requests.RequestException:
        return jsonify({
            "error": "Weather service unavailable. Please try again."
        }), 502


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
