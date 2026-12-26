
import os
from PIL import Image
import imagehash

TRAIN = "dataset/train"
TEST = "dataset/test"
EXTENSIONS = (".jpg", ".jpeg", ".png")

def load_hashes(folder):
    results = []
    for root, _, files in os.walk(folder):
        for name in files:
            if name.lower().endswith(EXTENSIONS):
                path = os.path.join(root, name)
                try:
                    with Image.open(path) as img:
                        results.append((path, imagehash.phash(img.convert("RGB"))))
                except Exception:
                    pass
    return results

train = load_hashes(TRAIN)
test = load_hashes(TEST)

matches = []

for train_path, train_hash in train:
    for test_path, test_hash in test:
        distance = train_hash - test_hash
        if distance <= 5:
            matches.append((distance, train_path, test_path))

print("Train images:", len(train))
print("Test images:", len(test))
print("Similar image pairs (pHash distance <= 5):", len(matches))

for distance, a, b in matches[:20]:
    print("\nDistance:", distance)
    print("TRAIN:", a)
    print("TEST :", b)
