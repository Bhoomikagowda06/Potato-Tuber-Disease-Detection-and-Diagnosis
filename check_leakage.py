
import os
import hashlib
from collections import defaultdict

TRAIN = "dataset/train"
TEST = "dataset/test"

def get_hash(path):
    h = hashlib.md5()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(4096), b""):
            h.update(chunk)
    return h.hexdigest()

train_hashes = defaultdict(list)
test_hashes = defaultdict(list)

extensions = (".jpg", ".jpeg", ".png")

for folder, result in [(TRAIN, train_hashes), (TEST, test_hashes)]:
    for root, _, files in os.walk(folder):
        for file in files:
            if file.lower().endswith(extensions):
                path = os.path.join(root, file)
                result[get_hash(path)].append(path)

common = set(train_hashes) & set(test_hashes)

print("Train unique images:", len(train_hashes))
print("Test unique images:", len(test_hashes))
print("Exact duplicate images in both:", len(common))

for h in list(common)[:10]:
    print("\nTRAIN:", train_hashes[h][0])
    print("TEST :", test_hashes[h][0])
