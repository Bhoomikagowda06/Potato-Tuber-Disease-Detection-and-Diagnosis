
import random
import shutil
from pathlib import Path

random.seed(42)

BASE = Path("validation_dataset")

SOURCES = {
    "Potato": BASE / "Potato",
    "Non_Potato": BASE / "Non_Potato_Filtered"
}

OUTPUT = Path("binary_dataset")
EXTENSIONS = {".jpg", ".jpeg", ".png"}

for category, source in SOURCES.items():

    if not source.exists():
        raise FileNotFoundError(f"Missing folder: {source}")

    images = [
        p for p in source.rglob("*")
        if p.is_file() and p.suffix.lower() in EXTENSIONS
    ]

    random.shuffle(images)

    split_index = int(len(images) * 0.8)

    splits = {
        "train": images[:split_index],
        "validation": images[split_index:]
    }

    for split_name, split_images in splits.items():

        destination = OUTPUT / split_name / category
        destination.mkdir(parents=True, exist_ok=True)

        for index, image in enumerate(split_images):

            new_name = f"{category}_{index}_{image.name}"
            target = destination / new_name

            if not target.exists():
                shutil.copy2(image, target)

    print(f"\n{category}")
    print("Total:", len(images))
    print("Training:", len(splits["train"]))
    print("Validation:", len(splits["validation"]))

print("\nDataset preparation completed!")
