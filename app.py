
import io
import html
from datetime import datetime

import requests
import streamlit as st
import pandas as pd
import plotly.express as px
import streamlit.components.v1 as components
from PIL import Image as PILImage
from gtts import gTTS

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Image, Table, TableStyle
)

API_URL = "http://127.0.0.1:5000"

st.set_page_config(
    page_title="PotatoCare | Farmer Assistant",
    page_icon="🥔",
    layout="wide"
)

st.markdown("""
<style>
.stApp { background-color: #f5f8f2; }
.main-title {
    text-align: center;
    color: #246b35;
    font-size: 42px;
    font-weight: 800;
}
.subtitle {
    text-align: center;
    color: #526455;
    font-size: 17px;
    margin-bottom: 24px;
}
div.stButton > button {
    border-radius: 10px;
    min-height: 42px;
}
.result-card {
    background: #ffffff;
    padding: 20px;
    border-radius: 14px;
    border-left: 6px solid #2e7d32;
    margin: 12px 0;
}
</style>
""", unsafe_allow_html=True)

st.markdown(
    '<div class="main-title">🥔 PotatoCare</div>',
    unsafe_allow_html=True
)
st.markdown(
    '<div class="subtitle">AI-Based Potato Tuber Disease Detection and Farmer Assistance</div>',
    unsafe_allow_html=True
)

st.markdown("""
<style>
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@400;500;600;700;800&display=swap');

:root {
    --green: #205b3b;
    --green-dark: #123b29;
    --green-light: #e7f2e8;
    --cream: #f6f8f2;
    --text: #20392c;
    --muted: #728176;
    --border: #e3eae1;
}

.stApp {
    background: var(--cream);
    color: var(--text);
    font-family: 'DM Sans', sans-serif;
}

[data-testid="stHeader"] {
    background: rgba(246, 248, 242, 0.92);
}

.block-container {
    max-width: 1450px;
    padding: 2rem 2.5rem 3rem;
}

/* Sidebar */
section[data-testid="stSidebar"] {
    background: var(--green-dark);
    border-right: 1px solid #28533b;
}

section[data-testid="stSidebar"] > div {
    padding-top: 2rem;
}

section[data-testid="stSidebar"] h1,
section[data-testid="stSidebar"] h2,
section[data-testid="stSidebar"] h3,
section[data-testid="stSidebar"] p,
section[data-testid="stSidebar"] label {
    color: #f4f8f2 !important;
}

section[data-testid="stSidebar"] [data-testid="stMarkdownContainer"] p {
    color: #d0e2d4 !important;
}

/* Headings */
h1, h2, h3 {
    font-family: 'Manrope', sans-serif !important;
    color: var(--green-dark) !important;
    letter-spacing: -0.6px;
}

h1 {
    font-size: 2.25rem !important;
    font-weight: 800 !important;
}

h2 {
    font-size: 1.55rem !important;
    font-weight: 750 !important;
}

h3 {
    font-size: 1.12rem !important;
    font-weight: 700 !important;
}

/* Metric cards */
div[data-testid="stMetric"] {
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 17px;
    padding: 21px 22px;
    box-shadow: 0 5px 18px rgba(26, 67, 42, 0.045);
}

div[data-testid="stMetricLabel"] {
    color: var(--muted) !important;
    font-weight: 600;
}

div[data-testid="stMetricValue"] {
    color: var(--green-dark) !important;
    font-family: 'Manrope', sans-serif;
    font-weight: 800;
}

/* Cards */
div[data-testid="stVerticalBlockBorderWrapper"] {
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 18px;
    box-shadow: 0 5px 20px rgba(26, 67, 42, 0.04);
}

/* Buttons */
.stButton > button,
.stDownloadButton > button {
    min-height: 45px;
    border-radius: 10px;
    border: 1px solid var(--green);
    background: var(--green);
    color: #ffffff;
    font-weight: 700;
    transition: all 0.2s ease;
}

.stButton > button:hover,
.stDownloadButton > button:hover {
    background: var(--green-dark);
    color: #ffffff;
    border-color: var(--green-dark);
}

/* Upload panel */
[data-testid="stFileUploader"] {
    background: #ffffff;
    border: 1.5px dashed #a7c5ad;
    border-radius: 15px;
    padding: 12px;
}

[data-testid="stFileUploaderDropzone"] {
    background: #f9fcf8;
    border-radius: 12px;
}

/* Radio and select controls */
.stRadio > label,
.stSelectbox > label {
    color: var(--text) !important;
    font-weight: 600;
}

[data-testid="stImage"] img {
    border-radius: 14px;
}

/* Alerts */
[data-testid="stAlert"] {
    border-radius: 12px;
}

/* Data charts */
[data-testid="stPlotlyChart"] {
    background: #ffffff;
    border: 1px solid var(--border);
    border-radius: 16px;
    padding: 10px;
}

/* Dividers and body text */
hr {
    border-color: var(--border);
}

p, li {
    line-height: 1.7;
}

/* Download button and other controls */
.stDownloadButton {
    margin-top: 8px;
}

/* Footer */
footer {
    visibility: hidden;
}

#MainMenu {
    visibility: hidden;
}

@media (max-width: 768px) {
    .block-container {
        padding: 1rem 1rem 2rem;
    }

    h1 {
        font-size: 1.7rem !important;
    }
}
</style>
""", unsafe_allow_html=True)

st.markdown("""
<div style="
    display:flex;
    align-items:center;
    gap:18px;
    padding:22px 26px;
    margin-bottom:12px;
    background:linear-gradient(120deg,#123b29,#246543);
    border-radius:20px;
    box-shadow:0 10px 28px rgba(18,59,41,.14);
">
    <div style="
        font-size:43px;
        background:rgba(255,255,255,.12);
        border-radius:15px;
        padding:10px 13px;
    ">🥔</div>
    <div>
        <div style="
            font-family:Manrope,sans-serif;
            font-size:30px;
            font-weight:800;
            color:#ffffff;
            letter-spacing:-.7px;
        ">PotatoCare <span style="color:#bce6a8;">AI</span></div>
        <div style="
            color:#dcebe0;
            font-size:14px;
            margin-top:5px;
        ">Intelligent Potato Tuber Disease Screening & Farmer Assistance</div>
    </div>
</div>
""", unsafe_allow_html=True)

DISEASE_INFO = {
    "Healthy": {
        "description": "No obvious disease signs were identified by the model.",
        "symptoms": "The tuber may have firm skin without obvious rot or unusual spots.",
        "recommendation": "Keep potatoes clean, dry and well ventilated. Inspect stored tubers regularly.",
        "prevention": "Use careful handling and suitable storage conditions."
    },
    "Blackspot_Bruising": {
        "description": "The prediction may indicate bruising or dark internal damage.",
        "symptoms": "Dark spots or discoloured areas beneath the skin.",
        "recommendation": "Separate damaged tubers and inspect them. Avoid eating tubers that are rotten or otherwise unsafe.",
        "prevention": "Avoid dropping, throwing or roughly handling potatoes during harvesting and transport."
    },
    "Soft_Rot": {
        "description": "The prediction may indicate soft rot, which can cause rapid tuber decay.",
        "symptoms": "Soft, wet or mushy tissue and sometimes an unpleasant smell.",
        "recommendation": "Separate suspected rotten tubers from healthy stock. Do not eat rotten potatoes. Seek local agricultural advice if the problem spreads.",
        "prevention": "Avoid injuries to tubers and keep storage areas clean, dry and ventilated."
    },
    "Brown_Rot": {
        "description": "The prediction may indicate a potentially serious potato disease.",
        "symptoms": "Brown discoloration or decay may occur, but visual appearance alone cannot confirm the disease.",
        "recommendation": "Keep suspect tubers separate. Do not distribute them as seed. Contact an agricultural officer or plant-health expert for confirmation.",
        "prevention": "Use certified seed potatoes, clean equipment and recommended disease-management practices."
    },
    "Dry_Rot": {
        "description": "The prediction may indicate dry rot, which can damage stored tubers.",
        "symptoms": "Dry, shrunken or sunken areas and possible internal decay.",
        "recommendation": "Separate affected tubers and inspect nearby stored potatoes. Do not eat rotten tubers.",
        "prevention": "Reduce harvesting injuries and maintain suitable storage conditions."
    }
}


def clean_name(name):
    return str(name).replace("_", " ")


def request_prediction(image_bytes, filename):
    try:
        response = requests.post(
            f"{API_URL}/predict",
            files={
                "file": (
                    filename,
                    image_bytes,
                    "image/jpeg"
                )
            },
            timeout=120
        )
        response.raise_for_status()
        data = response.json()

        if "predicted_class" not in data:
            raise ValueError(data.get("error", "Invalid API response"))

        return data, None

    except requests.RequestException:
        return None, (
            "Could not connect to the AI backend. "
            "Make sure `python backend.py` is still running."
        )
    except (ValueError, KeyError):
        return None, "The backend returned an invalid prediction response."


def make_pdf(image_bytes, disease, confidence, info):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=45,
        leftMargin=45,
        topMargin=40,
        bottomMargin=40
    )

    styles = getSampleStyleSheet()
    story = []

    story.append(Paragraph("PotatoCare Diagnosis Report", styles["Title"]))
    story.append(Spacer(1, 10))
    story.append(Paragraph(
        f"Date and time: {datetime.now().strftime('%d-%m-%Y %H:%M')}",
        styles["Normal"]
    ))
    story.append(Spacer(1, 12))

    story.append(Paragraph("Uploaded Potato Image", styles["Heading2"]))
    picture = PILImage.open(io.BytesIO(image_bytes)).convert("RGB")
    picture.thumbnail((500, 350))
    picture_buffer = io.BytesIO()
    picture.save(picture_buffer, format="JPEG")
    picture_buffer.seek(0)

    story.append(Image(
        picture_buffer,
        width=3.5 * inch,
        height=2.5 * inch,
        kind="proportional"
    ))
    story.append(Spacer(1, 14))

    story.append(Paragraph("AI Prediction", styles["Heading2"]))
    story.append(Paragraph(
        f"Predicted class: {html.escape(clean_name(disease))}",
        styles["Normal"]
    ))
    story.append(Paragraph(
        f"Model confidence: {confidence:.2f}%",
        styles["Normal"]
    ))
    story.append(Spacer(1, 12))

    rows = [
        ["Details", "Information"],
        ["Description", info["description"]],
        ["Observed signs", info["symptoms"]],
        ["Recommendation", info["recommendation"]],
        ["Prevention", info["prevention"]]
    ]

    table = Table(rows, colWidths=[1.25 * inch, 4.8 * inch])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#246b35")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("PADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(table)
    story.append(Spacer(1, 12))
    story.append(Paragraph(
        "Important: This is an AI screening result, not a confirmed "
        "laboratory diagnosis. Seek agricultural expert advice for "
        "serious, spreading or uncertain disease symptoms.",
        styles["Italic"]
    ))

    doc.build(story)
    buffer.seek(0)
    return buffer.getvalue()


# Sidebar navigation
st.sidebar.title("🌱 PotatoCare Menu")
page = st.sidebar.radio(
    "Navigate",
    ["Dashboard", "Disease Detection", "About"]
)

try:
    health_response = requests.get(f"{API_URL}/health", timeout=3)
    backend_ok = health_response.ok
except requests.RequestException:
    backend_ok = False

st.sidebar.markdown("---")
if backend_ok:
    st.sidebar.success("AI backend connected")
else:
    st.sidebar.error("AI backend disconnected")

if page == "Dashboard":
    st.subheader("Farmer Dashboard")
    st.write(
        "Upload or capture a clear potato tuber image to screen for "
        "possible disease symptoms and receive practical guidance."
    )

    col1, col2, col3 = st.columns(3)
    col1.metric("AI Model", "Ready" if backend_ok else "Offline")
    col2.metric("Detection", "Image based")
    col3.metric("Support", "Recommendations")

    st.markdown("### How to use PotatoCare")
    st.markdown("""
    1. Open **Disease Detection**.
    2. Capture a potato image or upload a photo.
    3. Select **Analyze Potato**.
    4. Review the prediction and recommendations.
    5. Download the diagnosis report or listen to the result.
    """)

elif page == "Disease Detection":
    st.subheader("🔍 Potato Tuber Disease Detection")

    input_method = st.radio(
        "Choose image source",
        ["Upload Image", "Use Camera"],
        horizontal=True
    )

    uploaded = None

    if input_method == "Upload Image":
        uploaded = st.file_uploader(
            "Upload a clear potato tuber photo",
            type=["jpg", "jpeg", "png", "bmp"]
        )
    else:
        uploaded = st.camera_input("Take a potato tuber photo")

    if uploaded is not None:
        image_bytes = uploaded.getvalue()

        try:
            preview = PILImage.open(
                io.BytesIO(image_bytes)
            ).convert("RGB")
        except Exception:
            st.error("This image could not be opened. Please try another.")
            st.stop()

        st.image(
            preview,
            caption="Image selected for analysis",
            width=350
        )

        if st.button("🔬 Analyze Potato", type="primary"):
            if not backend_ok:
                st.error(
                    "Backend is offline. Start it using `python backend.py` "
                    "in your project terminal."
                )
                st.stop()

            with st.spinner("Analyzing potato image..."):
                result, error = request_prediction(
                    image_bytes,
                    getattr(uploaded, "name", "potato.jpg")
                )

            if error:
                st.error(error)
                st.stop()

            disease = result["predicted_class"]
            confidence = float(result["confidence"])
            info = DISEASE_INFO.get(disease, {
                "description": "No disease-specific description is available.",
                "symptoms": "Please inspect the tuber carefully.",
                "recommendation": "Consult a local agricultural expert if symptoms are present.",
                "prevention": "Use clean handling and appropriate storage practices."
            })

            st.session_state["diagnosis"] = {
                "image_bytes": image_bytes,
                "disease": disease,
                "confidence": confidence,
                "info": info,
                "probabilities": result.get("probabilities", {})
            }

        diagnosis = st.session_state.get("diagnosis")

        if diagnosis and diagnosis["image_bytes"] == image_bytes:
            disease = diagnosis["disease"]
            confidence = diagnosis["confidence"]
            info = diagnosis["info"]

            st.markdown("---")
            st.subheader("Diagnosis Result")

            st.markdown(
                f"## {'✅' if disease == 'Healthy' else '⚠️'} "
                f"{clean_name(disease)}"
            )
            st.metric("Model confidence", f"{confidence:.2f}%")

            if confidence < 60:
                st.warning(
                    "The model is not very confident in this result. "
                    "Try a clearer image and seek expert confirmation."
                )

            st.caption(
                "Confidence is the model's score, not a guarantee "
                "that the prediction is correct."
            )

            probabilities = diagnosis["probabilities"]
            if probabilities:
                chart_data = pd.DataFrame([
                    {
                        "Disease": clean_name(name),
                        "Confidence (%)": float(score)
                    }
                    for name, score in probabilities.items()
                ]).sort_values("Confidence (%)", ascending=True)

                fig = px.bar(
                    chart_data,
                    x="Confidence (%)",
                    y="Disease",
                    orientation="h",
                    title="Model prediction scores",
                    text=chart_data["Confidence (%)"].map(
                        lambda value: f"{value:.1f}%"
                    )
                )
                fig.update_layout(height=330)
                st.plotly_chart(fig, use_container_width=True)

            st.subheader("🌿 Recommendations")
            st.write("**Description:**", info["description"])
            st.write("**Possible symptoms:**", info["symptoms"])
            st.write("**Recommended action:**", info["recommendation"])
            st.write("**Prevention:**", info["prevention"])

         
            st.subheader("🔊 ಫಲಿತಾಂಶವನ್ನು ಕೇಳಿ / Listen to Result")

            KANNADA_INFO = {
                "Healthy": {
                    "name": "ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆ",
                    "description": "ಆಲೂಗಡ್ಡೆ ಆರೋಗ್ಯಕರವಾಗಿದೆ.",
                    "recommendation": "ಆಲೂಗಡ್ಡೆಯನ್ನು ಸ್ವಚ್ಛ ಮತ್ತು ಒಣ ಸ್ಥಳದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.",
                    "prevention": "ಆಲೂಗಡ್ಡೆಯನ್ನು ತೇವಾಂಶದಿಂದ ದೂರವಿಡಿ."
                },
                "Blackspot_Bruising": {
                    "name": "ಕಪ್ಪು ಕಲೆ ಅಥವಾ ಪೆಟ್ಟು",
                    "description": "ಆಲೂಗಡ್ಡೆಯಲ್ಲಿ ಕಪ್ಪು ಕಲೆ ಅಥವಾ ಪೆಟ್ಟಿನ ಲಕ್ಷಣಗಳಿವೆ.",
                    "recommendation": "ಹಾನಿಗೊಳಗಾದ ಆಲೂಗಡ್ಡೆಯನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ.",
                    "prevention": "ಆಲೂಗಡ್ಡೆಯನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ನಿರ್ವಹಿಸಿ."
                },
                "Dry_Rot": {
                    "name": "ಒಣ ಕೊಳೆ ರೋಗ",
                    "description": "ಆಲೂಗಡ್ಡೆಯಲ್ಲಿ ಒಣ ಕೊಳೆ ರೋಗದ ಲಕ್ಷಣಗಳಿವೆ.",
                    "recommendation": "ಹಾನಿಗೊಳಗಾದ ಆಲೂಗಡ್ಡೆಯನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ.",
                    "prevention": "ಆಲೂಗಡ್ಡೆಯನ್ನು ಸರಿಯಾದ ತಾಪಮಾನದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ."
                },
                "Soft_Rot": {
                    "name": "ಮೃದು ಕೊಳೆ ರೋಗ",
                    "description": "ಆಲೂಗಡ್ಡೆಯಲ್ಲಿ ಮೃದು ಕೊಳೆ ರೋಗದ ಲಕ್ಷಣಗಳಿವೆ.",
                    "recommendation": "ಕೊಳೆತ ಆಲೂಗಡ್ಡೆಯನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ.",
                    "prevention": "ಆಲೂಗಡ್ಡೆಯನ್ನು ಒಣ ಮತ್ತು ಸ್ವಚ್ಛ ಸ್ಥಳದಲ್ಲಿ ಇಡಿ."
                },
                "Brown_Rot": {
                    "name": "ಕಂದು ಕೊಳೆ ರೋಗ",
                    "description": "ಆಲೂಗಡ್ಡೆಯಲ್ಲಿ ಕಂದು ಕೊಳೆ ರೋಗದ ಲಕ್ಷಣಗಳಿವೆ.",
                    "recommendation": "ಸೋಂಕಿತ ಆಲೂಗಡ್ಡೆಯನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ.",
                    "prevention": "ಸ್ವಚ್ಛ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಉತ್ತಮ ಕೃಷಿ ಪದ್ಧತಿಗಳನ್ನು ಅನುಸರಿಸಿ."
                }
            }

            language = st.radio(
                "ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ / Choose language",
                ["ಕನ್ನಡ", "English"],
                horizontal=True,
                key="voice_language"
            )

            if language == "ಕನ್ನಡ":
                info_kn = KANNADA_INFO.get(
                    disease,
                    {
                        "name": clean_name(disease),
                        "description": "ರೋಗದ ವಿವರ ಲಭ್ಯವಿಲ್ಲ.",
                        "recommendation": "ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.",
                        "prevention": "ಆಲೂಗಡ್ಡೆಯನ್ನು ಸರಿಯಾಗಿ ಸಂಗ್ರಹಿಸಿ."
                    }
                )
                speech_text = (
                    f"ಗುರುತಿಸಿದ ಫಲಿತಾಂಶ: {info_kn['name']}. "
                    f"ಮಾದರಿಯ ವಿಶ್ವಾಸ ಮಟ್ಟ {confidence:.1f} ಶೇಕಡಾ. "
                    f"{info_kn['description']} "
                    f"ಶಿಫಾರಸು: {info_kn['recommendation']} "
                    f"ತಡೆಗಟ್ಟುವಿಕೆ: {info_kn['prevention']}"
                )
                tts_language = "kn"
            else:
                speech_text = (
                    f"The predicted class is {clean_name(disease)}. "
                    f"Model confidence is {confidence:.1f} percent. "
                    f"{info['description']} "
                    f"Recommended action: {info['recommendation']} "
                    f"Prevention: {info['prevention']}"
                )
                tts_language = "en"

            if st.button("🔊 ಧ್ವನಿ ರಚಿಸಿ / Generate Voice"):
                try:
                    with st.spinner("ಧ್ವನಿ ಸಿದ್ಧಪಡಿಸಲಾಗುತ್ತಿದೆ..."):
                        audio_buffer = io.BytesIO()
                        gTTS(text=speech_text, lang=tts_language).write_to_fp(
                            audio_buffer
                        )
                        audio_buffer.seek(0)

                    st.audio(audio_buffer.getvalue(), format="audio/mpeg")

                except Exception as exc:
                    st.error(
                        "ಧ್ವನಿ ರಚಿಸಲಾಗಲಿಲ್ಲ. Internet connection ಪರಿಶೀಲಿಸಿ."
                    )
                    st.caption(str(exc))

            st.subheader("📄 Download Diagnosis Report")
            try:
                pdf_bytes = make_pdf(
                    diagnosis["image_bytes"],
                    disease,
                    confidence,
                    info
                )
                st.download_button(
                    "Download PDF Report",
                    data=pdf_bytes,
                    file_name="PotatoCare_Diagnosis_Report.pdf",
                    mime="application/pdf"
                )
            except Exception as exc:
                st.error("Could not generate the PDF report.")
                st.caption(str(exc))


elif page == "About":
    st.subheader("About PotatoCare")
    st.write(
        "PotatoCare is an AI-assisted project for screening potato tuber "
        "images for possible disease classes and presenting guidance "
        "in a farmer-friendly format."
    )
    st.info(
        "Image predictions can be wrong. The application does not replace "
        "laboratory testing or advice from agricultural experts."
    )
