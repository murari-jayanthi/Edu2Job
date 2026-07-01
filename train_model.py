import pandas as pd
import pickle
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder, MultiLabelBinarizer
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import accuracy_score
import numpy as np

df = pd.read_csv(r"C:\Users\Murari\OneDrive\Desktop\Downloads\Edu2job\Edu2job\Dataset.csv")
df = df.drop_duplicates()

df['skills'] = df['skills'].apply(lambda x: [s.strip() for s in x.split(',')] if pd.notna(x) else [])
df['certifications'] = df['certifications'].apply(lambda x: [c.strip() for c in x.split(',')] if pd.notna(x) else [])


label_encoders = {}
for col in ["degree", "major", "industryPreference"]:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col])
    label_encoders[col] = le

skills_encoder = MultiLabelBinarizer()
skills_encoded = skills_encoder.fit_transform(df['skills'])

certs_encoder = MultiLabelBinarizer()
certs_encoded = certs_encoder.fit_transform(df['certifications'])


X_numeric = df[["degree", "major", "cgpa", "experience", "industryPreference"]].values
X = np.hstack([X_numeric, skills_encoded, certs_encoded])


target_encoder = LabelEncoder()
y = target_encoder.fit_transform(df["Job Role"])


X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42
)

model = RandomForestClassifier(n_estimators=1000, random_state=42)
model.fit(X_train, y_train)


y_pred = model.predict(X_test)
print("Test Accuracy:", accuracy_score(y_test, y_pred))


with open("jobrole_model.pkl", "wb") as f:
    pickle.dump(model, f)

with open("label_encoder.pkl", "wb") as f:
    pickle.dump(target_encoder, f)

with open("feature_encoders.pkl", "wb") as f:
    pickle.dump({
        "label_encoders": label_encoders,
        "skills_encoder": skills_encoder,
        "certs_encoder": certs_encoder
    }, f)

print("Model trained & saved successfully!")
