# 🥔 PotatoCare AI – Potato Tuber Disease Detection and Diagnosis System

## 📌 Project Overview

PotatoCare AI is an AI-powered web application designed to detect and classify potato tuber diseases using deep learning and computer vision.

The system uses a two-stage classification approach:
1. **Potato Identification:** Identifies whether the uploaded image contains a potato.
2. **Disease Classification:** Classifies the potato into one of five categories.

The five disease categories are:
- Healthy Potato
- Blackspot Bruising
- Soft Rot
- Brown Rot
- Dry Rot

## 🚀 Key Features

- AI-based potato image detection and classification.
- Two-stage classification using deep learning models.
- MobileNetV2 transfer learning.
- Image upload and camera capture.
- Prediction confidence score.
- Top-3 prediction results.
- Disease symptoms, treatment and prevention information.
- Multilingual voice assistance.
- Weather information and forecast.
- Prediction history.
- PDF report generation.

## 🧠 Deep Learning Model

The system uses TensorFlow and Keras with MobileNetV2 transfer learning for potato disease classification.

A separate binary classification model is used to identify potato and non-potato images before disease classification.

## 🛠️ Technologies Used

**Backend:**
- Python
- Flask
- TensorFlow / Keras
- NumPy
- Pillow
- gTTS
- Open-Meteo API

**Frontend:**
- React
- Vite
- JavaScript
- Recharts
- Lucide React

**Other Libraries:**
- OpenCV
- Pandas
- Matplotlib
- Scikit-learn

## 🖥️ How to Run the Project

### Step 1 – Clone the Repository

```bash
git clone https://github.com/Bhoomikagowda06/Potato-Tuber-Disease-Detection-and-Diagnosis.git
cd Potato-Tuber-Disease-Detection-and-Diagnosis
```

### Step 2 – Create a Python Virtual Environment

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

### Step 3 – Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### Step 4 – Start the Flask Backend

```bash
python backend.py
```

### Step 5 – Start the React Frontend

Open another terminal and run:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite in your browser.

## 📊 Application Output

The application provides:
- Potato and non-potato image identification.
- Potato disease prediction.
- Prediction confidence and top-3 results.
- Disease information and recommendations.
- Multilingual voice assistance.
- Weather updates.
- Prediction history and PDF reports.

## 🎯 Project Objective

The main objective of PotatoCare AI is to help users identify potato tuber diseases and understand suitable preventive and treatment measures through an easy-to-use web application.
