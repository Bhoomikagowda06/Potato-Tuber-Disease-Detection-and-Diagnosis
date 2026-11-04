
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator

model = tf.keras.models.load_model(
    "models/potato_binary_model.keras"
)

datagen = ImageDataGenerator(
    preprocessing_function=tf.keras.applications.mobilenet_v2.preprocess_input
)

validation_data = datagen.flow_from_directory(
    "binary_dataset/validation",
    target_size=(224, 224),
    batch_size=32,
    class_mode="binary",
    shuffle=False
)

loss, accuracy = model.evaluate(validation_data)

print("\nValidation Results")
print("Loss:", round(loss, 4))
print("Accuracy:", round(accuracy * 100, 2), "%")
