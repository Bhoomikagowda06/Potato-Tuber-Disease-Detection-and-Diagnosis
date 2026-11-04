
import os
import shutil
import numpy as np
from PIL import Image
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.applications.mobilenet_v2 import (
    preprocess_input,
    decode_predictions
)

# Input: original COCO images
SOURCE_FOLDER = "validation_dataset/Non_Potato/val2017"

# Output: filtered images
OUTPUT_FOLDER = "validation_dataset/Non_Potato_Filtered"

os.makedirs(OUTPUT_FOLDER, exist_ok=True)

print("Loading MobileNetV2 ImageNet model...")

model = MobileNetV2(weights="imagenet", include_top=True)

# Food-related labels to exclude
food_words = [
    "potato", "french fries", "mashed potato",
    "pizza", "hamburger", "hotdog", "broccoli",
    "cauliflower", "cucumber", "zucchini",
    "mushroom", "orange", "lemon", "banana",
    "apple", "strawberry", "pineapple", "corn",
    "carrot", "bell pepper", "cabbage",
    "spaghetti", "meat", "bread", "cheese",
    "egg", "sandwich", "ice cream", "cake",
    "chocolate", "coffee", "soup", "guacamole"
]

image_files = [
    f for f in os.listdir(SOURCE_FOLDER)
    if f.lower().endswith((".jpg", ".jpeg", ".png"))
]

print("Total images:", len(image_files))

kept = 0
skipped = 0

for index, filename in enumerate(image_files):

    image_path = os.path.join(SOURCE_FOLDER, filename)

    try:
        img = Image.open(image_path).convert("RGB")
        img = img.resize((224, 224))

        img_array = np.array(img, dtype=np.float32)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = preprocess_input(img_array)

        predictions = model.predict(img_array, verbose=0)
        results = decode_predictions(predictions, top=5)[0]

        top_label = results[0][1].lower()
        confidence = float(results[0][2])

        is_food = any(
            word in label.lower()
            for _, label, score in results
            for word in food_words
        )

        if not is_food and confidence >= 0.25:
            shutil.copy2(
                image_path,
                os.path.join(OUTPUT_FOLDER, filename)
            )
            kept += 1
        else:
            skipped += 1

    except Exception as error:
        print("Error:", filename, error)
        skipped += 1

    if (index + 1) % 100 == 0:
        print(f"Processed {index + 1}/{len(image_files)}")

print("\nFiltering completed!")
print("Kept images:", kept)
print("Skipped images:", skipped)
print("Filtered folder:", OUTPUT_FOLDER)
