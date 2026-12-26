

import tensorflow as tf
import numpy as np
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from sklearn.metrics import (
    confusion_matrix,
    classification_report,
    precision_score,
    recall_score,
    f1_score
)

# Load binary classification model
model = tf.keras.models.load_model(
    "models/potato_binary_model.keras"
)

# Image preprocessing
datagen = ImageDataGenerator(
    preprocessing_function=tf.keras.applications.mobilenet_v2.preprocess_input
)

# Load validation dataset
validation_data = datagen.flow_from_directory(
    "binary_dataset/validation",
    target_size=(224, 224),
    batch_size=32,
    class_mode="binary",
    shuffle=False
)

# Evaluate model
loss, accuracy = model.evaluate(validation_data, verbose=1)

# Get actual and predicted labels
y_true = validation_data.classes
predictions = model.predict(validation_data, verbose=1)
y_pred = (predictions.reshape(-1) >= 0.5).astype(int)

# Class names
class_names = [
    name for name, index in sorted(
        validation_data.class_indices.items(),
        key=lambda item: item[1]
    )
]

# Calculate metrics
precision = precision_score(y_true, y_pred, zero_division=0)
recall = recall_score(y_true, y_pred, zero_division=0)
f1 = f1_score(y_true, y_pred, zero_division=0)

cm = confusion_matrix(y_true, y_pred, labels=[0, 1])

print("\nBINARY MODEL VALIDATION RESULTS")
print("--------------------------------")
print("Class mapping:", validation_data.class_indices)
print("Validation Loss:", round(loss, 4))
print("Validation Accuracy:", round(accuracy * 100, 2), "%")
print("Precision:", round(precision, 4))
print("Recall:", round(recall, 4))
print("F1-score:", round(f1, 4))

print("\nConfusion Matrix:")
print(cm)

print("\nClassification Report:")
print(classification_report(
    y_true,
    y_pred,
    labels=[0, 1],
    target_names=class_names,
    zero_division=0
))
