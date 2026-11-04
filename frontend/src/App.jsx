import Weather from "./Weather";
import Login from "./Login";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Clock3,
  CloudUpload,
  FileImage,
  FlaskConical,
  HeartPulse,
  History,
  Home,
  ImagePlus,
  Leaf,
  Menu,
  Mic,
  RotateCcw,
  ScanSearch,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Upload,
  X,
  AlertTriangle,
  Info,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./App.css";
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const DISEASE_INFO = {
  healthy: {
    title: "Healthy Potato",
    short: "Healthy",
    description: "No disease was identified as the model's top prediction.",
    symptoms: "The tuber may appear firm, with no obvious signs of decay or lesions.",
    treatment: "Continue normal storage practices. Keep tubers dry, cool, and well ventilated.",
    prevention: "Inspect stored potatoes regularly and remove damaged or decaying tubers.",
    color: "healthy",
  },
  blackspot_bruising: {
    title: "Blackspot / Bruising",
    short: "Blackspot / Bruising",
    description: "The model detected a pattern associated with blackspot or bruising.",
    symptoms: "Dark areas beneath the skin may occur after pressure, impact, or rough handling.",
    treatment: "Separate visibly damaged tubers and handle remaining potatoes gently.",
    prevention: "Avoid dropping, squeezing, or stacking tubers under excessive pressure.",
    color: "warning",
  },
  soft_rot: {
    title: "Soft Rot",
    short: "Soft Rot",
    description: "The model detected a pattern associated with soft rot.",
    symptoms: "Affected tubers may become soft, wet, discolored, or develop an unpleasant smell.",
    treatment: "Isolate affected tubers and avoid using decayed potatoes. Clean tools and storage areas.",
    prevention: "Reduce tuber injuries, avoid excess moisture, and maintain good storage ventilation.",
    color: "danger",
  },
  brown_rot: {
    title: "Brown Rot",
    short: "Brown Rot",
    description: "The model detected a pattern associated with brown rot.",
    symptoms: "Brown discoloration or internal deterioration may be present.",
    treatment: "Separate suspect tubers and seek advice from an agricultural specialist before deciding on control measures.",
    prevention: "Use healthy planting material, clean equipment, and follow recommended farm hygiene practices.",
    color: "warning",
  },
  dry_rot: {
    title: "Dry Rot",
    short: "Dry Rot",
    description: "The model detected a pattern associated with dry rot.",
    symptoms: "Affected areas may look dry, sunken, shriveled, or decayed.",
    treatment: "Remove affected tubers from storage and inspect nearby potatoes for similar damage.",
    prevention: "Prevent wounds during harvesting and maintain suitable storage conditions.",
    color: "danger",
  },
};

function normalizeClass(value = "") {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

function getDiseaseInfo(value = "") {
  const normalized = normalizeClass(value);
  const key = Object.keys(DISEASE_INFO).find(
    (item) => normalized.includes(item) || item.includes(normalized)
  );
  return key ? DISEASE_INFO[key] : {
    title: value.replaceAll("_", " ") || "Prediction result",
    short: value.replaceAll("_", " ") || "Prediction result",
    description: "The model returned a prediction. Review the result with care.",
    symptoms: "Visual symptoms depend on the condition and the tuber's growing and storage environment.",
    treatment: "Inspect the tuber and consult an agricultural specialist if disease is suspected.",
    prevention: "Use clean equipment and appropriate storage practices.",
    color: "warning",
  };
}

const TRANSLATIONS = {
  "en-IN": {
    labels: {
      prediction: "Top prediction",
      confidence: "Model confidence",
      nextSteps: "Recommended next steps",
      symptoms: "Symptoms",
      prevention: "Prevention",
      readAloud: "Read aloud",
      waiting: "Waiting for your image",
      analyze: "Analyze potato",
      diagnosis: "Diagnosis result",
disclaimer: "This score reflects the model output, not guaranteed diagnostic accuracy.",
    },
    diseases: {
      healthy: {
        title: "Healthy Potato",
        description: "No disease was identified as the model's top prediction.",
        symptoms: "The tuber may appear firm, with no obvious signs of decay.",
        treatment: "Keep potatoes dry, cool, and well ventilated.",
        prevention: "Inspect stored potatoes regularly and remove damaged tubers.",
      },
      blackspot_bruising: {
        title: "Blackspot / Bruising",
        description: "Possible blackspot or bruising was detected.",
        symptoms: "Dark areas may occur after pressure or rough handling.",
        treatment: "Separate damaged potatoes and handle others gently.",
        prevention: "Avoid dropping or stacking potatoes under excessive pressure.",
      },
      soft_rot: {
        title: "Soft Rot",
        description: "Possible soft rot was detected.",
        symptoms: "Affected potatoes may become soft, wet, discolored, or smell unpleasant.",
        treatment: "Separate affected potatoes and clean storage areas.",
        prevention: "Avoid excess moisture and maintain good ventilation.",
      },
      brown_rot: {
        title: "Brown Rot",
        description: "Possible brown rot was detected.",
        symptoms: "Brown discoloration or internal deterioration may occur.",
        treatment: "Separate suspect potatoes and consult an agricultural specialist.",
        prevention: "Use healthy planting material and clean equipment.",
      },
      dry_rot: {
        title: "Dry Rot",
        description: "Possible dry rot was detected.",
        symptoms: "Affected areas may look dry, sunken, or shriveled.",
        treatment: "Remove affected potatoes and inspect nearby tubers.",
        prevention: "Prevent wounds and maintain suitable storage conditions.",
      },
    },
  },

  "kn-IN": {
    labels: {
      prediction: "ಮುಖ್ಯ ಫಲಿತಾಂಶ",
      confidence: "ಮಾದರಿಯ ವಿಶ್ವಾಸದ ಮಟ್ಟ",
      nextSteps: "ಶಿಫಾರಸು ಮಾಡಲಾದ ಕ್ರಮಗಳು",
      symptoms: "ಲಕ್ಷಣಗಳು",
      prevention: "ತಡೆಗಟ್ಟುವಿಕೆ",
      readAloud: "ಧ್ವನಿಯಲ್ಲಿ ಕೇಳಿ",
      waiting: "ಚಿತ್ರಕ್ಕಾಗಿ ಕಾಯಲಾಗುತ್ತಿದೆ",
      analyze: "ಆಲೂಗಡ್ಡೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ",
      diagnosis: "ರೋಗನಿರ್ಣಯದ ಫಲಿತಾಂಶ",
disclaimer: "ಈ ಅಂಕವು ಮಾದರಿಯ ಫಲಿತಾಂಶವನ್ನು ಸೂಚಿಸುತ್ತದೆ; ರೋಗನಿರ್ಣಯದ ನಿಖರತೆಯ ಖಾತರಿಯಲ್ಲ.",
    },
    diseases: {
      healthy: {
        title: "ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆ",
        description: "ಮುಖ್ಯ ಫಲಿತಾಂಶದಲ್ಲಿ ರೋಗದ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
        symptoms: "ಗೆಡ್ಡೆ ಗಟ್ಟಿಯಾಗಿದ್ದು, ಕೊಳೆಯುವ ಸ್ಪಷ್ಟ ಲಕ್ಷಣಗಳು ಇಲ್ಲದಿರಬಹುದು.",
        treatment: "ಆಲೂಗಡ್ಡೆಯನ್ನು ಒಣ, ತಂಪಾದ ಮತ್ತು ಗಾಳಿಯಾಡುವ ಸ್ಥಳದಲ್ಲಿ ಇರಿಸಿ.",
        prevention: "ಸಂಗ್ರಹಿಸಿದ ಆಲೂಗಡ್ಡೆಯನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಹಾನಿಗೊಂಡವುಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ.",
      },
      blackspot_bruising: {
        title: "ಕಪ್ಪು ಕಲೆಗಳು / ಪೆಟ್ಟು",
        description: "ಕಪ್ಪು ಕಲೆಗಳು ಅಥವಾ ಪೆಟ್ಟಿನ ಸಾಧ್ಯತೆಯ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ.",
        symptoms: "ಒತ್ತಡ ಅಥವಾ ಒರಟಾದ ನಿರ್ವಹಣೆಯಿಂದ ಒಳಭಾಗದಲ್ಲಿ ಕಪ್ಪು ಕಲೆಗಳು ಉಂಟಾಗಬಹುದು.",
        treatment: "ಹಾನಿಗೊಂಡ ಆಲೂಗಡ್ಡೆಯನ್ನು ಬೇರ್ಪಡಿಸಿ ಮತ್ತು ಉಳಿದವುಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ನಿರ್ವಹಿಸಿ.",
        prevention: "ಆಲೂಗಡ್ಡೆಯನ್ನು ಬೀಳಿಸುವುದು ಅಥವಾ ಅತಿಯಾದ ಒತ್ತಡದಲ್ಲಿ ಪೇರಿಸುವುದನ್ನು ತಪ್ಪಿಸಿ.",
      },
      soft_rot: {
        title: "ಮೃದು ಕೊಳೆತ",
        description: "ಮೃದು ಕೊಳೆತದ ಸಾಧ್ಯತೆಯ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ.",
        symptoms: "ಗೆಡ್ಡೆ ಮೃದುವಾಗಬಹುದು, ಒದ್ದೆಯಾಗಬಹುದು ಅಥವಾ ಬಣ್ಣ ಬದಲಾಗಬಹುದು.",
        treatment: "ಬಾಧಿತ ಆಲೂಗಡ್ಡೆಯನ್ನು ಬೇರ್ಪಡಿಸಿ ಮತ್ತು ಸಂಗ್ರಹಣಾ ಸ್ಥಳವನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.",
        prevention: "ಹೆಚ್ಚಿನ ತೇವಾಂಶವನ್ನು ತಪ್ಪಿಸಿ ಮತ್ತು ಗಾಳಿಯಾಡುವ ವ್ಯವಸ್ಥೆ ಕಾಪಾಡಿ.",
      },
      brown_rot: {
        title: "ಕಂದು ಕೊಳೆತ",
        description: "ಕಂದು ಕೊಳೆತದ ಸಾಧ್ಯತೆಯ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ.",
        symptoms: "ಕಂದು ಬಣ್ಣದ ಬದಲಾವಣೆ ಅಥವಾ ಒಳಭಾಗದಲ್ಲಿ ಹಾನಿ ಕಂಡುಬರಬಹುದು.",
        treatment: "ಸಂದೇಹಾಸ್ಪದ ಆಲೂಗಡ್ಡೆಯನ್ನು ಬೇರ್ಪಡಿಸಿ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ.",
        prevention: "ಆರೋಗ್ಯಕರ ಬಿತ್ತನೆ ಸಾಮಗ್ರಿ ಬಳಸಿ ಮತ್ತು ಉಪಕರಣಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ.",
      },
      dry_rot: {
        title: "ಒಣ ಕೊಳೆತ",
        description: "ಒಣ ಕೊಳೆತದ ಸಾಧ್ಯತೆಯ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿವೆ.",
        symptoms: "ಹಾನಿಗೊಂಡ ಭಾಗಗಳು ಒಣಗಿದಂತೆ ಅಥವಾ ಸುಕ್ಕುಗಟ್ಟಿದಂತೆ ಕಾಣಬಹುದು.",
        treatment: "ಬಾಧಿತ ಆಲೂಗಡ್ಡೆಯನ್ನು ತೆಗೆದುಹಾಕಿ ಮತ್ತು ಹತ್ತಿರದ ಗೆಡ್ಡೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
        prevention: "ಗೆಡ್ಡೆಗಳಿಗೆ ಗಾಯವಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ ಮತ್ತು ಸೂಕ್ತವಾಗಿ ಸಂಗ್ರಹಿಸಿ.",
      },
    },
  },

  "hi-IN": {
    labels: {
      prediction: "मुख्य परिणाम",
      confidence: "मॉडल का विश्वास स्तर",
      nextSteps: "सुझाए गए अगले कदम",
      symptoms: "लक्षण",
      prevention: "रोकथाम",
      readAloud: "आवाज़ में सुनें",
      waiting: "आपकी तस्वीर की प्रतीक्षा है",
      analyze: "आलू की जाँच करें",
      diagnosis: "निदान का परिणाम",
disclaimer: "यह स्कोर मॉडल के परिणाम को दर्शाता है, लेकिन निदान की सटीकता की गारंटी नहीं देता।",
    },
    diseases: {
      healthy: {
        title: "स्वस्थ आलू",
        description: "मॉडल के मुख्य परिणाम में बीमारी के लक्षण नहीं मिले।",
        symptoms: "आलू सख्त दिखाई दे सकता है और उसमें सड़न के स्पष्ट लक्षण नहीं हो सकते।",
        treatment: "आलू को सूखी, ठंडी और हवादार जगह पर रखें।",
        prevention: "आलू की नियमित जाँच करें और खराब आलू अलग रखें।",
      },
      blackspot_bruising: {
        title: "काले धब्बे / चोट",
        description: "काले धब्बों या चोट के संभावित लक्षण मिले हैं।",
        symptoms: "दबाव या गलत तरीके से संभालने पर अंदर काले धब्बे हो सकते हैं।",
        treatment: "क्षतिग्रस्त आलू अलग रखें और बाकी आलू सावधानी से संभालें।",
        prevention: "आलू को गिराने या अधिक दबाव में रखने से बचें।",
      },
      soft_rot: {
        title: "नरम सड़न",
        description: "नरम सड़न के संभावित लक्षण मिले हैं।",
        symptoms: "आलू नरम, गीला या बदरंग हो सकता है और उसमें दुर्गंध आ सकती है।",
        treatment: "प्रभावित आलू अलग रखें और भंडारण की जगह साफ करें।",
        prevention: "अधिक नमी से बचें और हवा का उचित आवागमन रखें।",
      },
      brown_rot: {
        title: "भूरी सड़न",
        description: "भूरी सड़न के संभावित लक्षण मिले हैं।",
        symptoms: "भूरे रंग का बदलाव या अंदरूनी खराबी हो सकती है।",
        treatment: "संदिग्ध आलू अलग रखें और कृषि विशेषज्ञ से सलाह लें।",
        prevention: "स्वस्थ रोपण सामग्री और साफ उपकरणों का उपयोग करें।",
      },
      dry_rot: {
        title: "सूखी सड़न",
        description: "सूखी सड़न के संभावित लक्षण मिले हैं।",
        symptoms: "प्रभावित भाग सूखे, धँसे हुए या सिकुड़े दिखाई दे सकते हैं।",
        treatment: "प्रभावित आलू हटाएँ और आसपास के आलू की जाँच करें।",
        prevention: "आलू को चोट से बचाएँ और उचित जगह पर रखें।",
      },
    },
  },
};

function getTranslationKey(value = "") {
  const name = normalizeClass(value);

  if (name.includes("healthy")) return "healthy";
  if (name.includes("blackspot") || name.includes("bruis")) {
    return "blackspot_bruising";
  }
  if (name.includes("soft_rot")) return "soft_rot";
  if (name.includes("brown_rot")) return "brown_rot";
  if (name.includes("dry_rot")) return "dry_rot";

  return name;
}


function getTranslatedDisease(diseaseClass, language) {
  const dictionary = TRANSLATIONS[language] || TRANSLATIONS["en-IN"];
  const key = getTranslationKey(diseaseClass);
  const info = dictionary.diseases[key];

  const isHealthy = String(diseaseClass || "")
    .toLowerCase()
    .replace(/[_-]/g, " ")
    .trim() === "healthy" ||
    String(diseaseClass || "").toLowerCase().includes("healthy potato");

  if (isHealthy) {
    const healthyText = {
      "en-IN": {
        title: "Healthy Potato",
        description:
          "No disease was identified as the model's top prediction. Continue monitoring the potatoes.",
        symptoms: "No disease was identified by the model.",
        treatment:
          "No disease-specific treatment is needed based on this prediction.",
        prevention:
          "Store potatoes in a cool, dry, well-ventilated place. Avoid excess moisture and direct sunlight. Inspect regularly and remove damaged or rotten potatoes."
      },
      "kn-IN": {
        title: "ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆ",
        description:
          "ಮಾದರಿಯ ಪ್ರಕಾರ ಯಾವುದೇ ರೋಗವು ಪ್ರಮುಖ ಊಹೆಯಾಗಿ ಕಂಡುಬಂದಿಲ್ಲ. ಗೆಡ್ಡೆಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ.",
        symptoms: "ಮಾದರಿಯು ಯಾವುದೇ ರೋಗವನ್ನು ಗುರುತಿಸಿಲ್ಲ.",
        treatment:
          "ಈ ಊಹೆಯ ಆಧಾರದ ಮೇಲೆ ರೋಗಕ್ಕೆ ಸಂಬಂಧಿಸಿದ ವಿಶೇಷ ಚಿಕಿತ್ಸೆಯ ಅಗತ್ಯವಿಲ್ಲ.",
        prevention:
          "ಆಲೂಗಡ್ಡೆಯನ್ನು ತಂಪಾದ, ಒಣ ಮತ್ತು ಗಾಳಿಯಾಡುವ ಸ್ಥಳದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ. ಹೆಚ್ಚಿನ ತೇವಾಂಶ ಮತ್ತು ನೇರ ಸೂರ್ಯನ ಬೆಳಕನ್ನು ತಪ್ಪಿಸಿ. ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ, ಹಾನಿಯಾದ ಅಥವಾ ಕೊಳೆತ ಗೆಡ್ಡೆಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ."
      },
      "hi-IN": {
        title: "स्वस्थ आलू",
        description:
          "मॉडल की मुख्य भविष्यवाणी में कोई बीमारी नहीं पहचानी गई। आलू की नियमित जाँच करते रहें।",
        symptoms: "मॉडल ने किसी बीमारी की पहचान नहीं की।",
        treatment:
          "इस भविष्यवाणी के आधार पर किसी विशेष रोग-उपचार की आवश्यकता नहीं है।",
        prevention:
          "आलू को ठंडी, सूखी और हवादार जगह पर रखें। अधिक नमी और सीधी धूप से बचाएँ। नियमित जाँच करें और खराब या सड़े आलू अलग कर दें।"
      }
    };

    const translatedHealthy =
      healthyText[language] || healthyText["en-IN"];

    return {
      labels: dictionary.labels,
      ...(info || {}),
      ...translatedHealthy
    };
  }

  return {
    labels: dictionary.labels,
    ...(info || {
      title: diseaseClass?.replaceAll("_", " ") || "Prediction result",
      description: "Please review this prediction carefully.",
      symptoms: "Inspect the potato for unusual changes.",
      treatment: "Consult an agricultural specialist if needed.",
      prevention: "Keep storage areas clean and dry."
    })
  };
}

function formatDate(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const UI_TRANSLATIONS = {
  "en-IN": {
    "WORKSPACE": "WORKSPACE",
    "Dashboard": "Dashboard",
    "Disease Detection": "Disease Detection",
    "Detection History": "Detection History",
    "History": "History",
    "Help & Support": "Help & Support",
    "Weather": "Weather",
    "Connected": "Connected",
    "Offline": "Offline",
    "Growing healthier crops": "Growing healthier crops",
    "AI-assisted insights for smarter potato care.": "AI-assisted insights for smarter potato care.",
    "Learn about the project": "Learn about the project",
    "Good day,": "Good day,",
    "Farmer.": "Farmer.",
    "New diagnosis": "New diagnosis",
    "Disease": "Disease",
    "Detection": "Detection",
    "Upload tuber image": "Upload tuber image",
    "Browse files": "Browse files",
    "Use camera": "Use camera",
    "Analyze potato": "Analyze potato",
    "Waiting for your image": "Waiting for your image",
    "Previous scans": "Previous scans",
    "No scans yet": "No scans yet",
    "Start your first scan": "Start your first scan",
    "Clear history": "Clear history",
    "Technology for": "Technology for",
    "better crops.": "better crops.",
    "Live Camera": "Live Camera",
    "Cancel": "Cancel",
    "Capture photo": "Capture photo",
    "English": "English",
    "Kannada": "Kannada",
    "Hindi": "Hindi",
    
"AI-POWERED POTATO HEALTH": "AI-POWERED POTATO HEALTH",
"Understand potato tuber health with intelligent image-based screening.": "Understand potato tuber health with intelligent image-based screening.",
"YOUR POTATO HEALTH ASSISTANT": "YOUR POTATO HEALTH ASSISTANT",
"Early detection.": "Early detection.",
"Better": "Better",
"harvests.": "harvests.",
"Upload a potato tuber image and let your trained AI model identify possible disease patterns and suggest practical next steps.": "Upload a potato tuber image and let your trained AI model identify possible disease patterns and suggest practical next steps.",
"Analyze a potato": "Analyze a potato",
"AI-assisted screening · Farmer-friendly guidance": "AI-assisted screening · Farmer-friendly guidance",
"Image analysis": "Image analysis",
"AI-powered screening": "AI-powered screening",
"Crop care insights": "Crop care insights",
"Practical recommendations": "Practical recommendations",
"AI MODEL STATUS": "AI MODEL STATUS",
"Ready": "Ready",
"Backend responding": "Backend responding",
"Start the Flask backend": "Start the Flask backend",
"SUPPORTED CLASSES": "SUPPORTED CLASSES",
"classes": "classes",
"Based on your trained model": "Based on your trained model",
"YOUR SCAN HISTORY": "YOUR SCAN HISTORY",
"scans": "scans",
"Saved in this browser": "Saved in this browser",
"Start a diagnosis": "Start a diagnosis",
"Three simple steps to check a potato tuber.": "Three simple steps to check a potato tuber.",
"Capture a clear image": "Capture a clear image",
"Use a well-lit photo of the potato tuber.": "Use a well-lit photo of the potato tuber.",
"Run AI analysis": "Run AI analysis",
"Your trained model evaluates the image.": "Your trained model evaluates the image.",
"Review recommendations": "Review recommendations",
"Read the prediction and suggested next steps.": "Read the prediction and suggested next steps.",
"Begin diagnosis": "Begin diagnosis",
"What can the AI detect?": "What can the AI detect?",
"Classes available in this project.": "Classes available in this project.",
"Predictions are image-based estimates, not a laboratory diagnosis. Check unusual symptoms with an agricultural specialist.": "Predictions are image-based estimates, not a laboratory diagnosis. Check unusual symptoms with an agricultural specialist.","POTATO TUBER ANALYSIS": "POTATO TUBER ANALYSIS",
"Upload or capture an image to screen your potato tuber for possible disease patterns.": "Upload or capture an image to screen your potato tuber for possible disease patterns.",
"AI backend is not connected": "AI backend is not connected",
"Run your Flask backend in a separate terminal before analyzing an image.": "Run your Flask backend in a separate terminal before analyzing an image.",
"Choose a clear, well-lit photo for analysis.": "Choose a clear, well-lit photo for analysis.",
"Drop your image here": "Drop your image here",
"or click below to browse your device": "or click below to browse your device",
"Image ready for analysis": "Image ready for analysis",
"Analyzing image...": "Analyzing image...",
"Image sent to your local Flask model for prediction.": "Image sent to your local Flask model for prediction.",
"Diagnosis result": "Diagnosis result",
"Your AI analysis will appear here.": "Your AI analysis will appear here.",
"Upload a potato tuber image, then select Analyze potato to view the model's prediction.": "Upload a potato tuber image, then select Analyze potato to view the model's prediction.",
"Class prediction": "Class prediction",
"Confidence score": "Confidence score",
"Care guidance": "Care guidance",
"YOUR RECENT ACTIVITY": "YOUR RECENT ACTIVITY",
"Review predictions saved in this browser.": "Review predictions saved in this browser.",

"New scan": "New scan",
"Your completed image analyses will appear here.": "Your completed image analyses will appear here.",
  "Prediction": "Prediction",
"Image file": "Image file",
"Confidence": "Confidence",
"Date and time": "Date and time","Clear all saved scan history?": "Clear all saved scan history?",
"Clear history": "Clear history","History is stored on this device only.": "History is stored on this device only.",
"scans saved locally": "scans saved locally","Built for smarter potato care": "Built for smarter potato care","ABOUT POTATOCARE AI": "ABOUT POTATOCARE AI",
"Technology for": "Technology for",
"better crops.": "better crops.","An AI-based project exploring image-assisted detection of potato tuber conditions.": "An AI-based project exploring image-assisted detection of potato tuber conditions.","HELP CENTER": "HELP CENTER",
"Help & Support": "Help & Support",
"Find answers and get help using PotatoCare AI.": "Find answers and get help using PotatoCare AI.",
"How to Upload an Image": "How to Upload an Image",
"Open Disease Detection, upload a clear potato tuber photo, and click Analyze to view the result.": "Open Disease Detection, upload a clear potato tuber photo, and click Analyze to view the result.",
"Understanding Results": "Understanding Results",
"View the predicted condition, confidence score, and care recommendations.": "View the predicted condition, confidence score, and care recommendations.",
"Review your previous scans in Detection History.": "Review your previous scans in Detection History.",
"Care Guidance": "Care Guidance",
"Follow the suggested guidance and consult an agricultural specialist if symptoms are serious.": "Follow the suggested guidance and consult an agricultural specialist if symptoms are serious.",
"Tips for Better Results": "Tips for Better Results",
"Use a clear, well-lit image of the potato tuber. Avoid blurry images. AI predictions may not always be accurate.": "Use a clear, well-lit image of the potato tuber. Avoid blurry images. AI predictions may not always be accurate.",
"Important Information": "Important Information",
"PotatoCare AI provides initial screening guidance and does not replace professional agricultural advice.": "PotatoCare AI provides initial screening guidance and does not replace professional agricultural advice.","Weather Forecast": "Weather Forecast",
"Check current weather in cities around the world.": "Check current weather in cities around the world.",
"Search Weather": "Search Weather",
"Weather data provided by Open-Meteo.": "Weather data provided by Open-Meteo.",
"Model Prediction Breakdown": "Model Prediction Breakdown",
"Scores returned by the trained model for this image.": "Scores returned by the trained model for this image.","Model Prediction Breakdown": "Model Prediction Breakdown",
"Scores returned by the trained model for this image.": "Scores returned by the trained model for this image.",
"Dry Rot": "Dry Rot",
"Soft Rot": "Soft Rot",
"Brown Rot": "Brown Rot",
"Blackspot Bruising": "Blackspot Bruising",
"Healthy": "Healthy",
"Remember: A high model score does not prove a disease is present. Lighting, image quality, and similar-looking symptoms can affect results.": "Remember: A high model score does not prove a disease is present. Lighting, image quality, and similar-looking symptoms can affect results.",},

  "kn-IN": {
    "WORKSPACE": "ಮುಖ್ಯ ವಿಭಾಗಗಳು",
    "Dashboard": "ಮುಖ್ಯಪುಟ",
    "Disease Detection": "ರೋಗ ಪತ್ತೆ",
    "Detection History": "ಪತ್ತೆ ಇತಿಹಾಸ",
    "History": "ಇತಿಹಾಸ",
    "About Project": "ಯೋಜನೆಯ ಬಗ್ಗೆ",
    "Weather": "ಹವಾಮಾನ",
    "Connected": "ಸಂಪರ್ಕಗೊಂಡಿದೆ",
    "Offline": "ಸಂಪರ್ಕ ಕಡಿತಗೊಂಡಿದೆ",
    "Growing healthier crops": "ಆರೋಗ್ಯಕರ ಬೆಳೆಗಳನ್ನು ಬೆಳೆಸೋಣ",
    "AI-assisted insights for smarter potato care.": "ಆಲೂಗಡ್ಡೆಯ ಉತ್ತಮ ಆರೈಕೆಗೆ AI ಆಧಾರಿತ ಸಲಹೆಗಳು.",
    "Learn about the project": "ಯೋಜನೆಯ ಬಗ್ಗೆ ತಿಳಿಯಿರಿ",
    "Good day,": "ನಮಸ್ಕಾರ,",
    "Farmer.": "ರೈತರೇ.",
    "New diagnosis": "ಹೊಸ ರೋಗ ಪರೀಕ್ಷೆ",
    "Disease": "ರೋಗ",
    "Detection": "ಪತ್ತೆ",
    "Upload tuber image": "ಆಲೂಗಡ್ಡೆಯ ಚಿತ್ರ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ",
    "Browse files": "ಚಿತ್ರ ಆಯ್ಕೆಮಾಡಿ",
    "Use camera": "ಕ್ಯಾಮೆರಾ ಬಳಸಿ",
    "Analyze potato": "ಆಲೂಗಡ್ಡೆಯನ್ನು ಪರೀಕ್ಷಿಸಿ",
    "Waiting for your image": "ನಿಮ್ಮ ಚಿತ್ರದ ನಿರೀಕ್ಷೆಯಲ್ಲಿದೆ",
    "Previous scans": "ಹಿಂದಿನ ಪರೀಕ್ಷೆಗಳು",
    "No scans yet": "ಇನ್ನೂ ಯಾವುದೇ ಪರೀಕ್ಷೆಗಳಿಲ್ಲ",
    "Start your first scan": "ಮೊದಲ ಪರೀಕ್ಷೆ ಪ್ರಾರಂಭಿಸಿ",
    "Clear history": "ಇತಿಹಾಸ ಅಳಿಸಿ",
    "Technology for": "ತಂತ್ರಜ್ಞಾನದಿಂದ",
    "better crops.": "ಉತ್ತಮ ಬೆಳೆಗಳು.",
    "Live Camera": "ಲೈವ್ ಕ್ಯಾಮೆರಾ",
    "Cancel": "ರದ್ದುಮಾಡಿ",
    "Capture photo": "ಫೋಟೋ ತೆಗೆಯಿರಿ",
    "English": "ಇಂಗ್ಲಿಷ್",
    "Kannada": "ಕನ್ನಡ",
    "Hindi": "ಹಿಂದಿ",
    
"AI-POWERED POTATO HEALTH": "AI ಆಧಾರಿತ ಆಲೂಗಡ್ಡೆ ಆರೋಗ್ಯ",
"Understand potato tuber health with intelligent image-based screening.": "ಚಿತ್ರದ ಮೂಲಕ ಆಲೂಗಡ್ಡೆಯ ಆರೋಗ್ಯವನ್ನು ಪರಿಶೀಲಿಸಿ.",
"YOUR POTATO HEALTH ASSISTANT": "ನಿಮ್ಮ ಆಲೂಗಡ್ಡೆ ಆರೋಗ್ಯ ಸಹಾಯಕ",
"Early detection.": "ಆರಂಭಿಕ ಪತ್ತೆ.",
"Better": "ಉತ್ತಮ",
"harvests.": "ಇಳುವರಿ.",
"Upload a potato tuber image and let your trained AI model identify possible disease patterns and suggest practical next steps.": "ಆಲೂಗಡ್ಡೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ. AI ಮಾದರಿಯು ಸಂಭವನೀಯ ರೋಗವನ್ನು ಗುರುತಿಸಿ ಸಲಹೆಗಳನ್ನು ನೀಡುತ್ತದೆ.",
"Analyze a potato": "ಆಲೂಗಡ್ಡೆ ಪರಿಶೀಲಿಸಿ",
"AI-assisted screening · Farmer-friendly guidance": "AI ಪರಿಶೀಲನೆ · ರೈತರಿಗೆ ಸರಳ ಮಾರ್ಗದರ್ಶನ",
"Image analysis": "ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆ",
"AI-powered screening": "AI ಆಧಾರಿತ ಪರಿಶೀಲನೆ",
"Crop care insights": "ಬೆಳೆ ಆರೈಕೆ ಮಾಹಿತಿ",
"Practical recommendations": "ಪ್ರಾಯೋಗಿಕ ಸಲಹೆಗಳು",
"AI MODEL STATUS": "AI ಮಾದರಿಯ ಸ್ಥಿತಿ",
"Ready": "ಸಿದ್ಧವಾಗಿದೆ",
"Backend responding": "ಬ್ಯಾಕೆಂಡ್ ಕಾರ್ಯನಿರ್ವಹಿಸುತ್ತಿದೆ",
"Start the Flask backend": "Flask ಬ್ಯಾಕೆಂಡ್ ಪ್ರಾರಂಭಿಸಿ",
"SUPPORTED CLASSES": "ಬೆಂಬಲಿತ ವರ್ಗಗಳು",
"classes": "ವರ್ಗಗಳು",
"Based on your trained model": "ತರಬೇತಿ ಪಡೆದ ಮಾದರಿಯ ಆಧಾರದಲ್ಲಿ",
"YOUR SCAN HISTORY": "ನಿಮ್ಮ ಪರಿಶೀಲನೆ ಇತಿಹಾಸ",
"scans": "ಪರಿಶೀಲನೆಗಳು",
"Saved in this browser": "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾಗಿದೆ",
"Start a diagnosis": "ರೋಗ ಪತ್ತೆ ಪ್ರಾರಂಭಿಸಿ",
"Three simple steps to check a potato tuber.": "ಆಲೂಗಡ್ಡೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಮೂರು ಸರಳ ಹಂತಗಳು.",
"Capture a clear image": "ಸ್ಪಷ್ಟ ಚಿತ್ರ ತೆಗೆಯಿರಿ",
"Use a well-lit photo of the potato tuber.": "ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿ ಆಲೂಗಡ್ಡೆಯ ಚಿತ್ರ ತೆಗೆಯಿರಿ.",
"Run AI analysis": "AI ವಿಶ್ಲೇಷಣೆ ನಡೆಸಿ",
"Your trained model evaluates the image.": "ತರಬೇತಿ ಪಡೆದ ಮಾದರಿಯು ಚಿತ್ರವನ್ನು ಪರಿಶೀಲಿಸುತ್ತದೆ.",
"Review recommendations": "ಸಲಹೆಗಳನ್ನು ಪರಿಶೀಲಿಸಿ",
"Read the prediction and suggested next steps.": "ಫಲಿತಾಂಶ ಮತ್ತು ಮುಂದಿನ ಸಲಹೆಗಳನ್ನು ಓದಿ.",
"Begin diagnosis": "ಪರಿಶೀಲನೆ ಪ್ರಾರಂಭಿಸಿ",
"What can the AI detect?": "AI ಏನನ್ನು ಪತ್ತೆ ಮಾಡಬಹುದು?",
"Classes available in this project.": "ಈ ಯೋಜನೆಯಲ್ಲಿ ಲಭ್ಯವಿರುವ ವರ್ಗಗಳು.",
"Predictions are image-based estimates, not a laboratory diagnosis. Check unusual symptoms with an agricultural specialist.": "ಇವು ಚಿತ್ರ ಆಧಾರಿತ ಅಂದಾಜುಗಳು ಮಾತ್ರ; ಪ್ರಯೋಗಾಲಯದ ರೋಗನಿರ್ಣಯವಲ್ಲ. ಅಸಾಮಾನ್ಯ ಲಕ್ಷಣಗಳಿದ್ದರೆ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.","Blackspot / Bruising": "ಕಪ್ಪು ಕಲೆಗಳು / ಮೂಗೇಟು",
"Brown Rot": "ಕಂದು ಕೊಳೆ",
"Dry Rot": "ಒಣ ಕೊಳೆ",
"Healthy": "ಆರೋಗ್ಯಕರ",
"Soft Rot": "ಮೃದು ಕೊಳೆ",
"POTATO TUBER ANALYSIS": "ಆಲೂಗಡ್ಡೆ ಗೆಡ್ಡೆಯ ವಿಶ್ಲೇಷಣೆ",
"Upload or capture an image to screen your potato tuber for possible disease patterns.": "ಆಲೂಗಡ್ಡೆ ಗೆಡ್ಡೆಯ ಸಂಭವನೀಯ ರೋಗಗಳನ್ನು ಪರಿಶೀಲಿಸಲು ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಅಥವಾ ಸೆರೆಹಿಡಿಯಿರಿ.",
"AI backend is not connected": "AI ಬ್ಯಾಕೆಂಡ್ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ",
"Run your Flask backend in a separate terminal before analyzing an image.": "ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸುವ ಮೊದಲು ಪ್ರತ್ಯೇಕ ಟರ್ಮಿನಲ್‌ನಲ್ಲಿ Flask ಬ್ಯಾಕೆಂಡ್ ಅನ್ನು ಚಾಲನೆ ಮಾಡಿ.",
"Choose a clear, well-lit photo for analysis.": "ವಿಶ್ಲೇಷಣೆಗಾಗಿ ಸ್ಪಷ್ಟವಾದ, ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿರುವ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
"Drop your image here": "ನಿಮ್ಮ ಚಿತ್ರವನ್ನು ಇಲ್ಲಿ ಬಿಡಿ",
"or click below to browse your device": "ಅಥವಾ ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿನ ಚಿತ್ರವನ್ನು ಆಯ್ಕೆ ಮಾಡಲು ಕೆಳಗೆ ಕ್ಲಿಕ್ ಮಾಡಿ",
"Image ready for analysis": "ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆಗೆ ಸಿದ್ಧವಾಗಿದೆ",
"Analyzing image...": "ಚಿತ್ರವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...",
"Image sent to your local Flask model for prediction.": "ಭವಿಷ್ಯವಾಣಿಗಾಗಿ ಚಿತ್ರವನ್ನು ನಿಮ್ಮ ಸ್ಥಳೀಯ Flask ಮಾದರಿಗೆ ಕಳುಹಿಸಲಾಗಿದೆ.",
"Diagnosis result": "ರೋಗನಿರ್ಣಯದ ಫಲಿತಾಂಶ",
"Your AI analysis will appear here.": "ನಿಮ್ಮ AI ವಿಶ್ಲೇಷಣೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ.",
"Upload a potato tuber image, then select Analyze potato to view the model's prediction.": "ಆಲೂಗಡ್ಡೆ ಗೆಡ್ಡೆಯ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ, ನಂತರ ಮಾದರಿಯ ಫಲಿತಾಂಶವನ್ನು ನೋಡಲು ಆಲೂಗಡ್ಡೆ ವಿಶ್ಲೇಷಿಸಿ ಆಯ್ಕೆಮಾಡಿ.",
"Class prediction": "ವರ್ಗದ ಮುನ್ಸೂಚನೆ",
"Confidence score": "ವಿಶ್ವಾಸಾರ್ಹತೆಯ ಅಂಕ",
"Care guidance": "ಆರೈಕೆ ಮಾರ್ಗದರ್ಶನ",

"STEP 02": "ಹಂತ 02",
"YOUR RECENT ACTIVITY": "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ಚಟುವಟಿಕೆ",
"Review predictions saved in this browser.": "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಉಳಿಸಲಾದ ಫಲಿತಾಂಶಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.",
 "New scan": "ಹೊಸ ಸ್ಕ್ಯಾನ್", "Your completed image analyses will appear here.": "ನೀವು ಪೂರ್ಣಗೊಳಿಸಿದ ಚಿತ್ರ ವಿಶ್ಲೇಷಣೆಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ.",
"Prediction": "ಮುನ್ಸೂಚನೆ",
"Image file": "ಚಿತ್ರದ ಫೈಲ್",
"Confidence": "ವಿಶ್ವಾಸಾರ್ಹತೆ",
"Date and time": "ದಿನಾಂಕ ಮತ್ತು ಸಮಯ","Clear all saved scan history?": "ಉಳಿಸಿದ ಎಲ್ಲಾ ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸವನ್ನು ಅಳಿಸಬೇಕೇ?",
"Clear history": "ಇತಿಹಾಸ ಅಳಿಸಿ","History is stored on this device only.": "ಇತಿಹಾಸವನ್ನು ಈ ಸಾಧನದಲ್ಲಿ ಮಾತ್ರ ಉಳಿಸಲಾಗುತ್ತದೆ.",
"scans saved locally": "ಸ್ಕ್ಯಾನ್‌ಗಳನ್ನು ಸ್ಥಳೀಯವಾಗಿ ಉಳಿಸಲಾಗಿದೆ","Built for smarter potato care": "ಉತ್ತಮ ಆಲೂಗಡ್ಡೆ ಆರೈಕೆಗಾಗಿ ನಿರ್ಮಿಸಲಾಗಿದೆ","Healthy Potato": "ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆ","ABOUT POTATOCARE AI": "ಪೊಟೇಟೋಕೇರ್ AI ಬಗ್ಗೆ","Technology for": "ತಂತ್ರಜ್ಞಾನದಿಂದ",
"better crops.": "ಉತ್ತಮ ಬೆಳೆಗಳು.","An AI-based project exploring image-assisted detection of potato tuber conditions.": "ಆಲೂಗಡ್ಡೆ ಗೆಡ್ಡೆಯ ಸ್ಥಿತಿಯನ್ನು ಚಿತ್ರಗಳ ಮೂಲಕ ಗುರುತಿಸಲು ಸಹಾಯ ಮಾಡುವ AI ಆಧಾರಿತ ಯೋಜನೆ.","HELP CENTER": "ಸಹಾಯ ಕೇಂದ್ರ",
"Find answers and get help using PotatoCare AI.": "PotatoCare AI ಬಳಸುವ ಕುರಿತು ಉತ್ತರಗಳನ್ನು ಮತ್ತು ಸಹಾಯವನ್ನು ಪಡೆಯಿರಿ.",
"How to Upload an Image": "ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡುವುದು ಹೇಗೆ",
"Open Disease Detection, upload a clear potato tuber photo, and click Analyze to view the result.": "ರೋಗ ಪತ್ತೆ ವಿಭಾಗವನ್ನು ತೆರೆಯಿರಿ, ಆಲೂಗಡ್ಡೆಯ ಸ್ಪಷ್ಟ ಚಿತ್ರವನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಮತ್ತು ಫಲಿತಾಂಶ ನೋಡಲು ವಿಶ್ಲೇಷಿಸಿ ಆಯ್ಕೆಮಾಡಿ.",
"Understanding Results": "ಫಲಿತಾಂಶಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳುವುದು",
"View the predicted condition, confidence score, and care recommendations.": "ಊಹಿಸಲಾದ ಸ್ಥಿತಿ, ವಿಶ್ವಾಸದ ಅಂಕ ಮತ್ತು ಆರೈಕೆಯ ಸಲಹೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ.",
"Review your previous scans in Detection History.": "ಪತ್ತೆಹಚ್ಚುವಿಕೆಯ ಇತಿಹಾಸದಲ್ಲಿ ಹಿಂದಿನ ಸ್ಕ್ಯಾನ್‌ಗಳನ್ನು ವೀಕ್ಷಿಸಿ.",
"Care Guidance": "ಆರೈಕೆಯ ಮಾರ್ಗದರ್ಶನ",
"Follow the suggested guidance and consult an agricultural specialist if symptoms are serious.": "ನೀಡಿರುವ ಸಲಹೆಗಳನ್ನು ಅನುಸರಿಸಿ. ಲಕ್ಷಣಗಳು ಗಂಭೀರವಾಗಿದ್ದರೆ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.","Help & Support": "ಸಹಾಯ ಮತ್ತು ಬೆಂಬಲ",
"Tips for Better Results": "ಉತ್ತಮ ಫಲಿತಾಂಶಗಳಿಗಾಗಿ ಸಲಹೆಗಳು",
"Use a clear, well-lit image of the potato tuber. Avoid blurry images. AI predictions may not always be accurate.": "ಆಲೂಗಡ್ಡೆಯ ಸ್ಪಷ್ಟವಾದ, ಉತ್ತಮ ಬೆಳಕಿನಲ್ಲಿರುವ ಚಿತ್ರವನ್ನು ಬಳಸಿ. ಮಸುಕಾದ ಚಿತ್ರಗಳನ್ನು ತಪ್ಪಿಸಿ. AI ಭವಿಷ್ಯವಾಣಿಗಳು ಯಾವಾಗಲೂ ನಿಖರವಾಗಿರದೇ ಇರಬಹುದು.",
"Important Information": "ಪ್ರಮುಖ ಮಾಹಿತಿ","Weather Forecast": "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",
"Check current weather in cities around the world.": "ಪ್ರಪಂಚದ ವಿವಿಧ ನಗರಗಳ ಪ್ರಸ್ತುತ ಹವಾಮಾನವನ್ನು ಪರಿಶೀಲಿಸಿ.",
"Search Weather": "ಹವಾಮಾನ ಹುಡುಕಿ",
"Weather data provided by Open-Meteo.": "ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು Open-Meteo ಒದಗಿಸುತ್ತದೆ.","Weather Forecast": "ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",
"Check current weather in cities around the world.": "ಪ್ರಪಂಚದ ವಿವಿಧ ನಗರಗಳ ಪ್ರಸ್ತುತ ಹವಾಮಾನವನ್ನು ಪರಿಶೀಲಿಸಿ.",
"Search Weather": "ಹವಾಮಾನ ಹುಡುಕಿ",
"Weather data provided by Open-Meteo.": "ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು Open-Meteo ಒದಗಿಸುತ್ತದೆ.",
"Model Prediction Breakdown": "ಮಾದರಿಯ ಮುನ್ಸೂಚನೆಯ ವಿವರಗಳು",
"Scores returned by the trained model for this image.": "ಈ ಚಿತ್ರಕ್ಕಾಗಿ ತರಬೇತಿ ಪಡೆದ ಮಾದರಿಯು ನೀಡಿದ ಅಂಕಗಳು.",
"Dry Rot": "ಒಣ ಕೊಳೆತ",
"Soft Rot": "ಮೃದು ಕೊಳೆತ",
"Brown Rot": "ಕಂದು ಕೊಳೆತ",
"Blackspot Bruising": "ಕಪ್ಪು ಚುಕ್ಕೆಗಳಿಂದ ಉಂಟಾದ ಗಾಯಗಳು",
"Healthy": "ಆರೋಗ್ಯಕರ",
"Remember: A high model score does not prove a disease is present. Lighting, image quality, and similar-looking symptoms can affect results.": "ಗಮನಿಸಿ: ಮಾದರಿಯು ಹೆಚ್ಚಿನ ಅಂಕಗಳನ್ನು ನೀಡಿದೆ ಎಂದ ಮಾತ್ರಕ್ಕೆ ರೋಗವಿದೆ ಎಂದು ಖಚಿತಪಡಿಸಲಾಗುವುದಿಲ್ಲ. ಬೆಳಕಿನ ಪ್ರಮಾಣ, ಚಿತ್ರದ ಗುಣಮಟ್ಟ ಮತ್ತು ಹೋಲುವ ಲಕ್ಷಣಗಳು ಫಲಿತಾಂಶದ ಮೇಲೆ ಪರಿಣಾಮ ಬೀರಬಹುದು.",
"PotatoCare AI provides initial screening guidance and does not replace professional agricultural advice.": "PotatoCare AI ಪ್ರಾಥಮಿಕ ತಪಾಸನೆಗೆ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ. ಇದು ವೃತ್ತಿಪರ ಕೃಷಿ ಸಲಹೆಗೆ ಪರ್ಯಾಯವಲ್ಲ."},

  "hi-IN": {
    "WORKSPACE": "मुख्य अनुभाग",
    "Dashboard": "डैशबोर्ड",
    "Disease Detection": "रोग पहचान",
    "Detection History": "पहचान इतिहास",
    "History": "इतिहास",
    "About Project": "परियोजना के बारे में",
    "Weather": "मौसम",
    "Connected": "कनेक्ट है",
    "Offline": "ऑफलाइन",
    "Growing healthier crops": "स्वस्थ फसलें उगाएँ",
    "AI-assisted insights for smarter potato care.": "आलू की बेहतर देखभाल के लिए AI आधारित सुझाव।",
    "Learn about the project": "परियोजना के बारे में जानें",
    "Good day,": "नमस्कार,",
    "Farmer.": "किसान।",
    "New diagnosis": "नई जाँच",
    "Disease": "रोग",
    "Detection": "पहचान",
    "Upload tuber image": "आलू की तस्वीर अपलोड करें",
    "Browse files": "फ़ाइल चुनें",
    "Use camera": "कैमरा इस्तेमाल करें",
    "Analyze potato": "आलू की जाँच करें",
    "Waiting for your image": "आपकी तस्वीर की प्रतीक्षा है",
    "Previous scans": "पिछली जाँच",
    "No scans yet": "अभी तक कोई जाँच नहीं",
    "Start your first scan": "पहली जाँच शुरू करें",
    "Clear history": "इतिहास मिटाएँ",
    "Technology for": "तकनीक से",
    "better crops.": "बेहतर फसलें।",
    "Live Camera": "लाइव कैमरा",
    "Cancel": "रद्द करें",
    "Capture photo": "फोटो लें",
    "English": "अंग्रेज़ी",
    "Kannada": "कन्नड़",
    "Hindi": "हिंदी",
    
"AI-POWERED POTATO HEALTH": "AI आधारित आलू स्वास्थ्य",
"Understand potato tuber health with intelligent image-based screening.": "तस्वीर के माध्यम से आलू के स्वास्थ्य की जाँच करें।",
"YOUR POTATO HEALTH ASSISTANT": "आपका आलू स्वास्थ्य सहायक",
"Early detection.": "समय पर पहचान।",
"Better": "बेहतर",
"harvests.": "फसल।",
"Upload a potato tuber image and let your trained AI model identify possible disease patterns and suggest practical next steps.": "आलू की तस्वीर अपलोड करें। प्रशिक्षित AI मॉडल संभावित रोग पहचानकर उपयोगी सुझाव देगा।",
"Analyze a potato": "आलू की जाँच करें",
"AI-assisted screening · Farmer-friendly guidance": "AI जाँच · किसानों के लिए सरल मार्गदर्शन",
"Image analysis": "चित्र विश्लेषण",
"AI-powered screening": "AI आधारित जाँच",
"Crop care insights": "फसल देखभाल जानकारी",
"Practical recommendations": "उपयोगी सुझाव",
"AI MODEL STATUS": "AI मॉडल की स्थिति",
"Ready": "तैयार",
"Backend responding": "बैकएंड काम कर रहा है",
"Start the Flask backend": "Flask बैकएंड शुरू करें",
"SUPPORTED CLASSES": "समर्थित श्रेणियाँ",
"classes": "श्रेणियाँ",
"Based on your trained model": "आपके प्रशिक्षित मॉडल के आधार पर",
"YOUR SCAN HISTORY": "आपकी जाँच का इतिहास",
"scans": "जाँच",
"Saved in this browser": "इस ब्राउज़र में सेव है",
"Start a diagnosis": "जाँच शुरू करें",
"Three simple steps to check a potato tuber.": "आलू की जाँच के तीन आसान चरण।",
"Capture a clear image": "स्पष्ट तस्वीर लें",
"Use a well-lit photo of the potato tuber.": "अच्छी रोशनी में आलू की तस्वीर लें।",
"Run AI analysis": "AI विश्लेषण चलाएँ",
"Your trained model evaluates the image.": "आपका प्रशिक्षित मॉडल तस्वीर की जाँच करता है।",
"Review recommendations": "सुझाव देखें",
"Read the prediction and suggested next steps.": "परिणाम और अगले चरणों के सुझाव पढ़ें।",
"Begin diagnosis": "जाँच शुरू करें",
"What can the AI detect?": "AI क्या पहचान सकता है?",
"Classes available in this project.": "इस परियोजना में उपलब्ध श्रेणियाँ।",
"Predictions are image-based estimates, not a laboratory diagnosis. Check unusual symptoms with an agricultural specialist.": "ये तस्वीर पर आधारित अनुमान हैं, प्रयोगशाला की जाँच नहीं। असामान्य लक्षणों पर कृषि विशेषज्ञ से सलाह लें।",
"Blackspot / Bruising": "काले धब्बे / चोट",
"Brown Rot": "भूरी सड़न",
"Dry Rot": "सूखी सड़न",
"Healthy": "स्वस्थ",
"Soft Rot": "नरम सड़न",
"POTATO TUBER ANALYSIS": "आलू के कंद का विश्लेषण",
"Upload or capture an image to screen your potato tuber for possible disease patterns.": "आलू के कंद में संभावित रोगों की जाँच के लिए तस्वीर अपलोड करें या खींचें।",
"AI backend is not connected": "AI बैकएंड कनेक्ट नहीं है",
"Run your Flask backend in a separate terminal before analyzing an image.": "तस्वीर का विश्लेषण करने से पहले अलग टर्मिनल में Flask बैकएंड चलाएँ।",
"Choose a clear, well-lit photo for analysis.": "विश्लेषण के लिए साफ़ और अच्छी रोशनी वाली तस्वीर चुनें।",
"Drop your image here": "अपनी तस्वीर यहाँ छोड़ें",
"or click below to browse your device": "या अपने डिवाइस से तस्वीर चुनने के लिए नीचे क्लिक करें",
"Image ready for analysis": "तस्वीर विश्लेषण के लिए तैयार है",
"Analyzing image...": "तस्वीर का विश्लेषण हो रहा है...",
"Image sent to your local Flask model for prediction.": "अनुमान के लिए तस्वीर आपके स्थानीय Flask मॉडल को भेज दी गई है।",
"Diagnosis result": "जाँच का परिणाम",
"Your AI analysis will appear here.": "आपका AI विश्लेषण यहाँ दिखाई देगा।",
"Upload a potato tuber image, then select Analyze potato to view the model's prediction.": "आलू के कंद की तस्वीर अपलोड करें, फिर मॉडल का अनुमान देखने के लिए आलू का विश्लेषण करें चुनें।",
"Class prediction": "रोग वर्ग का अनुमान",
"Confidence score": "विश्वास का स्तर",
"Care guidance": "देखभाल संबंधी सलाह",
"STEP 02": "चरण 02",
"YOUR RECENT ACTIVITY": "आपकी हाल की गतिविधियाँ",
"Review predictions saved in this browser.": "इस ब्राउज़र में सहेजे गए परिणाम देखें।",
"New scan": "नया स्कैन","Your completed image analyses will appear here.": "आपके पूरे किए गए चित्र विश्लेषण यहाँ दिखाई देंगे।",
 "Prediction": "अनुमान",
"Image file": "चित्र फ़ाइल",
"Confidence": "विश्वास का स्तर",
"Date and time": "दिनांक और समय", "Clear all saved scan history?": "क्या आप सभी सहेजे गए स्कैन इतिहास को मिटाना चाहते हैं?",
"Clear history": "इतिहास मिटाएँ","History is stored on this device only.": "इतिहास केवल इसी डिवाइस पर सहेजा जाता है।","Built for smarter potato care": "आलू की बेहतर देखभाल के लिए बनाया गया","Healthy Potato": "स्वस्थ आलू","ABOUT POTATOCARE AI": "पोटेटोकेयर AI के बारे में","Technology for": "तकनीक से",
"better crops.": "बेहतर फसलें।","An AI-based project exploring image-assisted detection of potato tuber conditions.": "आलू के कंद की स्थिति को तस्वीरों के माध्यम से पहचानने में मदद करने वाली AI आधारित परियोजना।","HELP CENTER": "सहायता केंद्र",
"Help & Support": "सहायता और समर्थन",
"Find answers and get help using PotatoCare AI.": "PotatoCare AI का उपयोग करने के लिए उत्तर और सहायता प्राप्त करें।",
"How to Upload an Image": "तस्वीर कैसे अपलोड करें",
"Open Disease Detection, upload a clear potato tuber photo, and click Analyze to view the result.": "रोग पहचान अनुभाग खोलें, आलू के कंद की साफ़ तस्वीर अपलोड करें और परिणाम देखने के लिए Analyze पर क्लिक करें।",
"Understanding Results": "परिणामों को समझना",
"View the predicted condition, confidence score, and care recommendations.": "अनुमानित स्थिति, विश्वास स्कोर और देखभाल संबंधी सुझाव देखें।",
"Review your previous scans in Detection History.": "Detection History में अपने पिछले स्कैन देखें।",
"Care Guidance": "देखभाल संबंधी मार्गदर्शन",
"Follow the suggested guidance and consult an agricultural specialist if symptoms are serious.": "दिए गए सुझावों का पालन करें। यदि लक्षण गंभीर हों, तो कृषि विशेषज्ञ से संपर्क करें।",
"Tips for Better Results": "बेहतर परिणामों के लिए सुझाव",
"Use a clear, well-lit image of the potato tuber. Avoid blurry images. AI predictions may not always be accurate.": "आलू के कंद की साफ़ और अच्छी रोशनी वाली तस्वीर इस्तेमाल करें। धुंधली तस्वीरों से बचें। AI के अनुमान हमेशा सटीक नहीं हो सकते।",
"Important Information": "महत्वपूर्ण जानकारी","Weather Forecast": "मौसम का पूर्वानुमान",
"Check current weather in cities around the world.": "दुनिया भर के शहरों का वर्तमान मौसम देखें।",
"Search Weather": "मौसम खोजें",
"Weather data provided by Open-Meteo.": "मौसम का डेटा Open-Meteo द्वारा प्रदान किया जाता है।",
"PotatoCare AI provides initial screening guidance and does not replace professional agricultural advice.": "PotatoCare AI शुरुआती जाँच के लिए मार्गदर्शन देता है। यह पेशेवर कृषि सलाह का विकल्प नहीं है।","Model Prediction Breakdown": "मॉडल के अनुमान का विवरण",
"Scores returned by the trained model for this image.": "इस तस्वीर के लिए प्रशिक्षित मॉडल द्वारा दिए गए स्कोर।",
"Dry Rot": "सूखी सड़न",
"Soft Rot": "नरम सड़न",
"Brown Rot": "भूरी सड़न",
"Blackspot Bruising": "काले धब्बों के कारण होने वाली क्षति",
"Healthy": "स्वस्थ",
"Remember: A high model score does not prove a disease is present. Lighting, image quality, and similar-looking symptoms can affect results.": "ध्यान दें: मॉडल का अधिक स्कोर यह साबित नहीं करता कि बीमारी मौजूद है। रोशनी, तस्वीर की गुणवत्ता और मिलते-जुलते लक्षण परिणामों को प्रभावित कर सकते हैं।",}
};

export default function App() {
  const [page, setPage] = useState("Dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [backendOnline, setBackendOnline] = useState(false);
  const [classes, setClasses] = useState([]);
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
const [farmerName, setFarmerName] = useState("");
  const [loading, setLoading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
const [cameraError, setCameraError] = useState("");
const videoRef = useRef(null);
const cameraStreamRef = useRef(null);const t = (text) =>
  UI_TRANSLATIONS[voiceLanguage]?.[text] ??
  UI_TRANSLATIONS["en-IN"][text] ??
  text;
  const [error, setError] = useState("");
  const [voiceLanguage, setVoiceLanguage] = useState("en-IN");
  const [historyItems, setHistoryItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("potatocare-history") || "[]");
    } catch {
      return [];
    }
  });
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let active = true;

    const checkBackend = async () => {
      try {
        const response = await fetch(`${API_URL}/health`);
        const data = await response.json();
        if (active) {
          setBackendOnline(response.ok && data.status === "healthy");
          setClasses(data.classes || []);
        }
      } catch {
        if (active) setBackendOnline(false);
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 10000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem("potatocare-history", JSON.stringify(historyItems));
  }, [historyItems]);

  useEffect(() => {
    return () => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const diseaseInfo = result ? getDiseaseInfo(result.predicted_class) : null;
  const translatedResult = result
  ? getTranslatedDisease(result.predicted_class, voiceLanguage)
  : null;

  const chartData = useMemo(() => {
  if (!result?.probabilities) return [];

  return Object.entries(result.probabilities)
    .map(([name, score]) => {
      const label = name.replaceAll("_", " ");
      return {
        name: t(label),
        confidence: Number(score),
      };
    })
    .sort((a, b) => b.confidence - a.confidence);
}, [result, voiceLanguage]);

  function chooseFile(file) {
    if (!file) return;
    setError("");
    setResult(null);

    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file, such as JPG, PNG, or WEBP.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("Please choose an image smaller than 10 MB.");
      return;
    }

    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  }

  async function analyzeImage() {
    if (!selectedFile) {
      setError("Please upload or capture a potato image first.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API_URL}/predict`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Prediction failed. Please try again.");
      }

      setResult(data);

      const record = {
        id: `${Date.now()}`,
        filename: selectedFile.name,
        predicted_class: data.predicted_class,
        confidence: data.confidence,
        date: new Date().toISOString(),
      };

      setHistoryItems((previous) => [record, ...previous].slice(0, 50));
    } catch (err) {
      setError(
        err.message?.includes("Failed to fetch")
          ? "Cannot connect to the AI backend. Start your Flask backend on http://127.0.0.1:5000 and try again."
          : err.message || "Something went wrong during analysis."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetDetection() {
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setSelectedFile(null);
    setPreview("");
    setResult(null);
    setError("");
  }

async function openCamera() {
  setCameraError("");

  if (!navigator.mediaDevices?.getUserMedia) {
    setCameraError(
      "Camera is unavailable. Open the website using localhost in a supported browser."
    );
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "environment" },
      audio: false,
    });

    cameraStreamRef.current = stream;
    setCameraOpen(true);
  } catch (err) {
    setCameraError(
      err.name === "NotAllowedError"
        ? "Camera permission was denied. Allow camera access in your browser settings."
        : "Could not open the camera. Check that it is connected and not being used by another app."
    );
  }
}

useEffect(() => {
  if (cameraOpen && videoRef.current && cameraStreamRef.current) {
    videoRef.current.srcObject = cameraStreamRef.current;
    videoRef.current.play().catch(() => {
      setCameraError("Could not start the camera preview.");
    });
  }
}, [cameraOpen]);

function closeCamera() {
  cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
  cameraStreamRef.current = null;
  setCameraOpen(false);
}

function capturePhoto() {
  const video = videoRef.current;

  if (!video || !video.videoWidth) {
    setCameraError("Camera is not ready yet. Please wait a moment.");
    return;
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  const context = canvas.getContext("2d");
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  canvas.toBlob((blob) => {
    if (!blob) {
      setCameraError("Could not capture the photo. Please try again.");
      return;
    }

    const file = new File([blob], `potato-${Date.now()}.jpg`, {
      type: "image/jpeg",
    });

    chooseFile(file);
    closeCamera();
  }, "image/jpeg", 0.92);
}




async function speakRecommendation() {
  if (!result) return;

  const lang = voiceLanguage;
  const confidence = Number(result.confidence).toFixed(2);

  const confidenceText =
    lang === "kn-IN"
      ? `ವಿಶ್ವಾಸದ ಮಟ್ಟ ${confidence} ಪ್ರತಿಶತ.`
      : lang === "hi-IN"
      ? `विश्वास स्तर ${confidence} प्रतिशत।`
      : `Confidence ${confidence} percent.`;

  const speechText = [
    translatedResult.title,
    confidenceText,
    translatedResult.description,
    translatedResult.treatment,
    translatedResult.prevention,
  ]
    .filter(Boolean)
    .join(". ");

  try {
    setError("");

    // Stop previous audio
    if (window.currentSpeechAudio) {
      window.currentSpeechAudio.pause();
      window.currentSpeechAudio.currentTime = 0;
    }

    // Generate audio
    const response = await fetch(`${API_URL}/speech`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: speechText,
        language: lang,
      }),
    });

    if (!response.ok) {
      throw new Error("Voice generation failed. Please try again.");
    }

    const audioBlob = await response.blob();
    const audioUrl = URL.createObjectURL(audioBlob);

    const audio = new Audio(audioUrl);
    window.currentSpeechAudio = audio;

    audio.onended = () => {
      URL.revokeObjectURL(audioUrl);
      window.currentSpeechAudio = null;
    };

    audio.onerror = () => {
      URL.revokeObjectURL(audioUrl);
      setError("Could not play the generated voice.");
    };

    await audio.play();

  } catch (error) {
    setError(error.message || "Voice is not available.");
  }
}


function stopVoice() {
  if (window.currentSpeechAudio) {
    window.currentSpeechAudio.pause();
    window.currentSpeechAudio.currentTime = 0;
    window.currentSpeechAudio = null;
  }
}
  
function downloadReport() {
  if (!result) return;
  const confidence = Number(result.confidence).toFixed(2);

  const lang = voiceLanguage;

  const reports = {
    "en-IN": {
      title: "PotatoCare AI",
      subtitle: "Potato Tuber Disease Detection and Farming Recommendations",
      detection: "Detection Result",
      disease: "Predicted Disease",
      confidence: "Model Confidence",
      description: "Description",
      treatment: "Treatment",
      prevention: "Prevention",
      recommendations: "Farming Recommendations",
      sections: [
        ["Best Planting Season", "Potatoes generally grow best during cool-season conditions. In Karnataka, the suitable planting period depends on the district, variety, rainfall and irrigation. Consult your local agriculture department for the correct planting dates."],
        ["Soil Requirements", "Use loose, fertile, well-drained sandy loam soil. A soil pH around 5.0–6.5 is generally suitable. Avoid waterlogged fields and test soil before applying fertilizers."],
        ["Climate and Temperature", "Cool weather supports potato growth and tuber development. Temperatures around 15–20°C are generally favourable for tuber formation, although requirements vary by growth stage and variety."],
        ["Watering Schedule", "Maintain uniform soil moisture, especially during tuber formation. Irrigate according to rainfall, soil type and crop stage. Avoid excess water and waterlogging."],
        ["Fertilizer Recommendations", "Use well-decomposed organic manure and apply fertilizers according to soil-test results and local agricultural advice. Excess nitrogen can delay crop maturity."],
        ["Disease Prevention", "Plant healthy seed tubers, rotate crops, maintain drainage, clean tools and avoid damaging tubers during harvesting and transport."],
        ["Harvesting Time", "Harvest when the crop is mature and the tuber skin has set. The exact time depends on variety and growing conditions. Handle tubers gently to prevent wounds."],
        ["Storage Guidelines", "Store healthy, dry tubers in a clean, dark and well-ventilated area under conditions appropriate for their intended use. Remove rotten tubers promptly."],
        ["Blackspot Bruising", "Avoid dropping, throwing or roughly handling potatoes. Prevent impact injuries during harvesting, transport and storage."],
        ["Dry Rot", "Use healthy seed tubers, minimise wounds, remove infected tubers and keep storage areas clean."],
        ["Soft Rot", "Prevent waterlogging and injuries. Keep tubers dry during handling, remove affected tubers and clean storage containers."],
        ["Important Advisory", "AI predictions are preliminary and do not replace laboratory diagnosis. Consult a local agricultural expert if symptoms spread or the diagnosis is uncertain."]
      ],
      footer: "General educational guidance. Planting dates and crop management depend on local conditions. Consult an agricultural expert for location-specific recommendations."
    },
    "kn-IN": {
      title: "ಪೊಟೇಟೋಕೇರ್ AI",
      subtitle: "ಆಲೂಗಡ್ಡೆ ಗೆಡ್ಡೆ ರೋಗ ಪತ್ತೆ ಮತ್ತು ಕೃಷಿ ಸಲಹಾ ವರದಿ",
      detection: "ರೋಗ ಪತ್ತೆ ಫಲಿತಾಂಶ",
      disease: "ಪತ್ತೆಯಾದ ರೋಗ",
      confidence: "ಮಾದರಿಯ ವಿಶ್ವಾಸದ ಮಟ್ಟ",
      description: "ವಿವರಣೆ",
      treatment: "ಚಿಕಿತ್ಸೆ ಸಲಹೆ",
      prevention: "ತಡೆಗಟ್ಟುವ ವಿಧಾನ",
      recommendations: "ಕೃಷಿ ಸಲಹೆಗಳು",
      sections: [
        ["ಬೆಳೆಯುವ ಸೂಕ್ತ ಕಾಲ", "ಆಲೂಗಡ್ಡೆ ಸಾಮಾನ್ಯವಾಗಿ ತಂಪಾದ ಹವಾಮಾನದಲ್ಲಿ ಚೆನ್ನಾಗಿ ಬೆಳೆಯುತ್ತದೆ. ಕರ್ನಾಟಕದಲ್ಲಿ ಸೂಕ್ತ ಬಿತ್ತನೆ ಕಾಲವು ಜಿಲ್ಲೆ, ತಳಿ, ಮಳೆ ಮತ್ತು ನೀರಾವರಿಯ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ. ಸ್ಥಳೀಯ ಕೃಷಿ ಇಲಾಖೆಯಿಂದ ಸೂಕ್ತ ಬಿತ್ತನೆ ದಿನಾಂಕಗಳನ್ನು ತಿಳಿದುಕೊಳ್ಳಿ."],
        ["ಮಣ್ಣಿನ ಅವಶ್ಯಕತೆ", "ಸಡಿಲವಾದ, ಫಲವತ್ತಾದ ಮತ್ತು ನೀರು ಸರಿಯಾಗಿ ಹರಿದುಹೋಗುವ ಮರಳು ಮಿಶ್ರಿತ ಗೋಡು ಮಣ್ಣು ಸೂಕ್ತವಾಗಿದೆ. ಸಾಮಾನ್ಯವಾಗಿ 5.0–6.5 pH ಅನುಕೂಲಕರವಾಗಿರುತ್ತದೆ. ನೀರು ನಿಲ್ಲುವ ಹೊಲಗಳನ್ನು ತಪ್ಪಿಸಿ."],
        ["ಹವಾಮಾನ ಮತ್ತು ತಾಪಮಾನ", "ತಂಪಾದ ಹವಾಮಾನವು ಆಲೂಗಡ್ಡೆಯ ಬೆಳವಣಿಗೆಗೆ ಸಹಾಯಕವಾಗಿದೆ. ಗೆಡ್ಡೆ ಬೆಳವಣಿಗೆಗೆ ಸುಮಾರು 15–20°C ತಾಪಮಾನ ಅನುಕೂಲಕರವಾಗಿರಬಹುದು. ತಳಿ ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಹಂತಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಅಗತ್ಯಗಳು ಬದಲಾಗುತ್ತವೆ."],
        ["ನೀರಾವರಿ ವೇಳಾಪಟ್ಟಿ", "ವಿಶೇಷವಾಗಿ ಗೆಡ್ಡೆ ರೂಪುಗೊಳ್ಳುವ ಸಮಯದಲ್ಲಿ ಮಣ್ಣಿನಲ್ಲಿ ಸಮತೋಲಿತ ತೇವಾಂಶ ಇರಲಿ. ಮಳೆ, ಮಣ್ಣಿನ ಪ್ರಕಾರ ಮತ್ತು ಬೆಳೆಯ ಹಂತಕ್ಕೆ ಅನುಗುಣವಾಗಿ ನೀರು ಕೊಡಿ. ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ."],
        ["ಗೊಬ್ಬರ ಸಲಹೆ", "ಚೆನ್ನಾಗಿ ಕೊಳೆತ ಸಾವಯವ ಗೊಬ್ಬರ ಬಳಸಿ. ಮಣ್ಣಿನ ಪರೀಕ್ಷೆ ಮತ್ತು ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆಯಂತೆ ರಾಸಾಯನಿಕ ಗೊಬ್ಬರ ಬಳಸಿ. ಅತಿಯಾದ ಸಾರಜನಕ ಗೊಬ್ಬರವು ಬೆಳೆ ಪಕ್ವವಾಗುವುದನ್ನು ತಡಮಾಡಬಹುದು."],
        ["ರೋಗ ತಡೆಗಟ್ಟುವಿಕೆ", "ಆರೋಗ್ಯಕರ ಬೀಜ ಗೆಡ್ಡೆಗಳನ್ನು ಬಳಸಿ, ಬೆಳೆ ಪರಿವರ್ತನೆ ಮಾಡಿ, ಹೊಲದಲ್ಲಿ ನೀರು ಹರಿದುಹೋಗುವ ವ್ಯವಸ್ಥೆ ಕಾಪಾಡಿ. ಉಪಕರಣಗಳನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ ಮತ್ತು ಗೆಡ್ಡೆಗಳಿಗೆ ಗಾಯವಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ."],
        ["ಕೊಯ್ಲು ಸಮಯ", "ಬೆಳೆ ಪಕ್ವವಾದಾಗ ಮತ್ತು ಗೆಡ್ಡೆಯ ಸಿಪ್ಪೆ ಗಟ್ಟಿಯಾದಾಗ ಕೊಯ್ಲು ಮಾಡಿ. ನಿಖರವಾದ ಸಮಯವು ತಳಿ ಮತ್ತು ಹವಾಮಾನದ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತದೆ. ಗೆಡ್ಡೆಗಳಿಗೆ ಗಾಯವಾಗದಂತೆ ಎಚ್ಚರಿಕೆಯಿಂದ ನಿರ್ವಹಿಸಿ."],
        ["ಸಂಗ್ರಹಣೆ ವಿಧಾನ", "ಆರೋಗ್ಯಕರ ಮತ್ತು ಒಣಗಿದ ಗೆಡ್ಡೆಗಳನ್ನು ಸ್ವಚ್ಛವಾದ, ಕತ್ತಲೆಯಾದ ಹಾಗೂ ಗಾಳಿಯಾಡುವ ಸ್ಥಳದಲ್ಲಿ ಸೂಕ್ತ ಪರಿಸ್ಥಿತಿಯಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ. ಕೊಳೆತ ಗೆಡ್ಡೆಗಳನ್ನು ತಕ್ಷಣ ಬೇರ್ಪಡಿಸಿ."],
        ["ಬ್ಲ್ಯಾಕ್‌ಸ್ಪಾಟ್ ಮತ್ತು ಪೆಟ್ಟು", "ಆಲೂಗಡ್ಡೆಯನ್ನು ಎಸೆಯುವುದು ಅಥವಾ ಬಲವಾಗಿ ಬೀಳಿಸುವುದನ್ನು ತಪ್ಪಿಸಿ. ಕೊಯ್ಲು, ಸಾಗಣೆ ಮತ್ತು ಸಂಗ್ರಹಣೆಯ ಸಮಯದಲ್ಲಿ ಪೆಟ್ಟು ಬೀಳದಂತೆ ನೋಡಿಕೊಳ್ಳಿ."],
        ["ಒಣ ಕೊಳೆ ರೋಗ", "ಆರೋಗ್ಯಕರ ಬೀಜ ಗೆಡ್ಡೆ ಬಳಸಿ, ಗಾಯಗಳನ್ನು ಕಡಿಮೆ ಮಾಡಿ, ಸೋಂಕಿತ ಗೆಡ್ಡೆಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ ಮತ್ತು ಸಂಗ್ರಹಣಾ ಸ್ಥಳವನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ."],
        ["ಮೃದು ಕೊಳೆ ರೋಗ", "ಹೊಲದಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ. ಗೆಡ್ಡೆಗಳಿಗೆ ಗಾಯವಾಗದಂತೆ ನಿರ್ವಹಿಸಿ. ಸೋಂಕಿತ ಗೆಡ್ಡೆಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ ಮತ್ತು ಸಂಗ್ರಹಣಾ ಪಾತ್ರೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ."],
        ["ಮುಖ್ಯ ಸೂಚನೆ", "AI ಫಲಿತಾಂಶವು ಪ್ರಾಥಮಿಕ ಅಂದಾಜು ಮಾತ್ರ; ಇದು ಪ್ರಯೋಗಾಲಯದ ದೃಢೀಕರಣಕ್ಕೆ ಪರ್ಯಾಯವಲ್ಲ. ರೋಗ ಹರಡುತ್ತಿದ್ದರೆ ಅಥವಾ ಅನುಮಾನವಿದ್ದರೆ ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ."]
      ],
      footer: "ಇದು ಸಾಮಾನ್ಯ ಮಾಹಿತಿ ಮಾತ್ರ. ಬಿತ್ತನೆ ಕಾಲ ಮತ್ತು ಕೃಷಿ ವಿಧಾನಗಳು ಸ್ಥಳೀಯ ಪರಿಸ್ಥಿತಿಯ ಮೇಲೆ ಅವಲಂಬಿತವಾಗಿರುತ್ತವೆ. ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರ ಸಲಹೆ ಪಡೆಯಿರಿ."
    },
    "hi-IN": {
      title: "पोटैटोकेयर AI",
      subtitle: "आलू के कंद रोग पहचान और खेती संबंधी सुझाव रिपोर्ट",
      detection: "रोग पहचान परिणाम",
      disease: "पहचाना गया रोग",
      confidence: "मॉडल का विश्वास स्तर",
      description: "विवरण",
      treatment: "उपचार",
      prevention: "रोकथाम",
      recommendations: "खेती संबंधी सुझाव",
      sections: [
        ["बुवाई का सही समय", "आलू की खेती सामान्यतः ठंडे मौसम में अच्छी होती है। कर्नाटक में बुवाई का उचित समय जिले, किस्म, वर्षा और सिंचाई पर निर्भर करता है। स्थानीय कृषि विभाग से सही बुवाई अवधि की जानकारी लें।"],
        ["मिट्टी की आवश्यकता", "भुरभुरी, उपजाऊ और अच्छी जल निकासी वाली बलुई दोमट मिट्टी उपयुक्त है। लगभग 5.0–6.5 pH सामान्यतः अनुकूल रहता है। खेत में पानी जमा न होने दें।"],
        ["जलवायु और तापमान", "ठंडा मौसम आलू की वृद्धि और कंद बनने में सहायक होता है। कंद विकास के लिए लगभग 15–20°C अनुकूल हो सकता है, लेकिन जरूरत किस्म और विकास अवस्था के अनुसार बदलती है।"],
        ["सिंचाई", "विशेषकर कंद बनने के समय मिट्टी में उचित नमी बनाए रखें। वर्षा, मिट्टी और फसल की अवस्था के अनुसार सिंचाई करें। अधिक पानी और जलभराव से बचें।"],
        ["उर्वरक सुझाव", "अच्छी तरह सड़ी जैविक खाद का उपयोग करें। मिट्टी की जाँच और स्थानीय कृषि सलाह के अनुसार उर्वरक डालें। अधिक नाइट्रोजन फसल पकने में देरी कर सकती है।"],
        ["रोग की रोकथाम", "स्वस्थ बीज कंद लगाएँ, फसल चक्र अपनाएँ, जल निकासी बनाए रखें और औजार साफ रखें। कटाई और परिवहन के दौरान कंदों को चोट से बचाएँ।"],
        ["कटाई का समय", "फसल पकने और कंद का छिलका मजबूत होने पर कटाई करें। सही समय किस्म और मौसम पर निर्भर करता है। कंदों को सावधानी से संभालें।"],
        ["भंडारण", "स्वस्थ और सूखे कंदों को साफ, अंधेरे तथा हवादार स्थान पर उपयुक्त परिस्थितियों में रखें। सड़े हुए कंदों को तुरंत अलग करें।"],
        ["ब्लैकस्पॉट और चोट", "आलू को गिराने या जोर से फेंकने से बचें। कटाई, परिवहन और भंडारण के दौरान चोट न लगने दें।"],
        ["सूखा सड़न रोग", "स्वस्थ बीज कंदों का उपयोग करें, घावों से बचाएँ, संक्रमित कंद अलग करें और भंडारण स्थान साफ रखें।"],
        ["नरम सड़न रोग", "खेत में जलभराव न होने दें और कंदों को चोट से बचाएँ। संक्रमित कंद अलग करें तथा भंडारण के बर्तनों को साफ रखें।"],
        ["महत्वपूर्ण सलाह", "AI का परिणाम प्रारंभिक अनुमान है, प्रयोगशाला जाँच का विकल्प नहीं। लक्षण फैलने या संदेह होने पर स्थानीय कृषि विशेषज्ञ से संपर्क करें।"]
      ],
      footer: "यह सामान्य जानकारी है। बुवाई और खेती की विधियाँ स्थानीय परिस्थितियों पर निर्भर करती हैं। स्थानीय कृषि विशेषज्ञ से सलाह लें।"
    }
  };

  const report = reports[lang] || reports["en-IN"];

  const escapeHTML = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[character]);


const languageKey =
  lang === "kn-IN" ? "kn" :
  lang === "hi-IN" ? "hi" : "en";


   
const generalSections = report.sections
  .slice(0, 8)
  .map((section) => `
    <section class="recommendation">
      <h3>${escapeHTML(section.title)}</h3>
      <p>${escapeHTML(section.text)}</p>
    </section>
  `)
  .join("");

const diseaseKey = normalizeClass(result.predicted_class || "");

const diseaseAdvice = {
  blackspot_bruising: {
    en: "Remove damaged tubers. Handle potatoes carefully and store them in a cool, dry, ventilated place.",
    kn: "ಹಾನಿಗೊಳಗಾದ ಆಲೂಗಡ್ಡೆಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ. ಎಚ್ಚರಿಕೆಯಿಂದ ನಿರ್ವಹಿಸಿ ಮತ್ತು ತಂಪಾದ, ಒಣ, ಗಾಳಿಯಾಡುವ ಸ್ಥಳದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.",
    hi: "क्षतिग्रस्त आलू अलग करें। सावधानी से संभालें और ठंडी, सूखी, हवादार जगह पर रखें।"
  },
  dry_rot: {
    en: "Remove infected tubers. Prevent wounds and store healthy potatoes in a cool, dry place.",
    kn: "ಸೋಂಕಿತ ಆಲೂಗಡ್ಡೆಗಳನ್ನು ಬೇರ್ಪಡಿಸಿ. ಗಾಯವಾಗದಂತೆ ನೋಡಿಕೊಳ್ಳಿ ಮತ್ತು ಆರೋಗ್ಯಕರ ಆಲೂಗಡ್ಡೆಗಳನ್ನು ತಂಪಾದ, ಒಣ ಸ್ಥಳದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.",
    hi: "संक्रमित आलू अलग करें। चोट से बचाएँ और स्वस्थ आलू को ठंडी, सूखी जगह पर रखें।"
  },
  soft_rot: {
    en: "Separate rotting tubers immediately. Avoid excess moisture and keep storage areas clean.",
    kn: "ಕೊಳೆಯುತ್ತಿರುವ ಆಲೂಗಡ್ಡೆಗಳನ್ನು ತಕ್ಷಣ ಬೇರ್ಪಡಿಸಿ. ಹೆಚ್ಚಿನ ತೇವಾಂಶ ತಪ್ಪಿಸಿ ಮತ್ತು ಸಂಗ್ರಹಣಾ ಸ್ಥಳವನ್ನು ಸ್ವಚ್ಛವಾಗಿಡಿ.",
    hi: "सड़े हुए आलू तुरंत अलग करें। अधिक नमी से बचें और भंडारण स्थान साफ रखें।"
  },
  brown_rot: {
    en: "Keep suspected infected tubers separate and consult an agricultural expert before planting or moving them.",
    kn: "ಸೋಂಕಿನ ಅನುಮಾನವಿರುವ ಆಲೂಗಡ್ಡೆಗಳನ್ನು ಪ್ರತ್ಯೇಕಿಸಿ. ನೆಡುವ ಅಥವಾ ಸಾಗಿಸುವ ಮೊದಲು ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    hi: "संक्रमित होने की आशंका वाले आलू अलग रखें। बोने या ले जाने से पहले कृषि विशेषज्ञ से सलाह लें।"
  },
  healthy: {
    en: "Continue proper watering, inspect tubers regularly and store them in a cool, dry, ventilated place.",
    kn: "ಸರಿಯಾದ ನೀರಾವರಿ ಮುಂದುವರಿಸಿ, ಆಲೂಗಡ್ಡೆಗಳನ್ನು ನಿಯಮಿತವಾಗಿ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ತಂಪಾದ, ಒಣ, ಗಾಳಿಯಾಡುವ ಸ್ಥಳದಲ್ಲಿ ಸಂಗ್ರಹಿಸಿ.",
    hi: "उचित सिंचाई जारी रखें, आलू की नियमित जाँच करें और उन्हें ठंडी, सूखी, हवादार जगह पर रखें।"
  }
};

const adviceKey = diseaseKey.includes("blackspot")
  ? "blackspot_bruising"
  : diseaseKey.includes("dry_rot")
  ? "dry_rot"
  : diseaseKey.includes("soft_rot")
  ? "soft_rot"
  : diseaseKey.includes("brown_rot")
  ? "brown_rot"
  : diseaseKey.includes("healthy")
  ? "healthy"
  : "";


const selectedAdvice = diseaseAdvice[adviceKey]?.[languageKey] || "";

const diseaseSection = selectedAdvice
  ? `
    <section class="recommendation">
      <h3>${escapeHTML(translatedResult.title)}</h3>
      <p>${escapeHTML(selectedAdvice)}</p>
    </section>
  `
  : "";

const advisory = report.sections[11];

const advisoryHTML = advisory
  ? `
    <section class="recommendation">
      <h3>${escapeHTML(advisory.title)}</h3>
      <p>${escapeHTML(advisory.text)}</p>
    </section>
  `
  : "";

const recommendationHTML =
  generalSections + diseaseSection + advisoryHTML;


  const reportWindow = window.open("", "_blank");

  if (!reportWindow) {
    alert("Please allow pop-ups to save the PDF report.");
    return;
  }

  reportWindow.document.write(`
    <!DOCTYPE html>
    <html lang="${lang === "kn-IN" ? "kn" : lang === "hi-IN" ? "hi" : "en"}">
    <head>
      <meta charset="UTF-8" />
      <title>${escapeHTML(report.title)} - Report</title>
      <style>
        body {
          font-family: Arial, "Noto Sans Kannada", "Noto Sans Devanagari", sans-serif;
          color: #26362c;
          line-height: 1.7;
          margin: 30px;
        }
        h1 { color: #246b45; margin-bottom: 4px; }
        h2 {
          color: #246b45;
          border-bottom: 1px solid #cbd8ce;
          padding-bottom: 6px;
        }
        h3 { color: #315c43; margin-bottom: 3px; }
        p { margin-top: 3px; }
        .summary {
          background: #f1f7f2;
          border: 1px solid #d5e5d8;
          padding: 14px;
          border-radius: 8px;
          page-break-inside: avoid;
        }
        .recommendation {
          margin-bottom: 13px;
          page-break-inside: avoid;
        }
        .footer {
          margin-top: 25px;
          padding-top: 10px;
          border-top: 1px solid #ddd;
          font-size: 12px;
        }
        @media print {
          body { margin: 15mm; }
        }
      </style>
    </head>
    <body>
      <h1>${escapeHTML(report.title)}</h1>
      <p>${escapeHTML(report.subtitle)}</p>

      <div class="summary">
        <h2>${escapeHTML(report.detection)}</h2>
        <p><strong>${escapeHTML(report.disease)}:</strong> ${escapeHTML(translatedResult.title)}</p>
        <p><strong>${escapeHTML(report.confidence)}:</strong> ${escapeHTML(confidence)}%</p>
        <p><strong>${escapeHTML(report.description)}:</strong> ${escapeHTML(translatedResult.description)}</p>
        <p><strong>${escapeHTML(report.treatment)}:</strong> ${escapeHTML(translatedResult.treatment)}</p>
        <p><strong>${escapeHTML(report.prevention)}:</strong> ${escapeHTML(translatedResult.prevention)}</p>
      </div>

      <h2>${escapeHTML(report.recommendations)}</h2>
      ${recommendationHTML}

      <p class="footer">${escapeHTML(report.footer)}</p>

      
    </body>
    </html>
  `);

  reportWindow.document.close();
  
};


const navigation = [
  { label: "Dashboard", icon: Home },
  { label: "Disease Detection", icon: ScanSearch },
  { label: "Detection History", icon: History },
  { label: "Help & Support", icon: CircleHelp },
  { label: "Weather", icon: CloudUpload },
];

  function navigate(label) {
    setPage(label);
    setSidebarOpen(false);
  }
if (!isLoggedIn) {
  return (
    <Login
      onLogin={(name) => {
        setFarmerName(name);
        setIsLoggedIn(true);
      }}
    />
  );
}
  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Sprout size={25} /></div>
          <div>
            <div className="brand-name">PotatoCare<span> AI</span></div>
            <div className="brand-caption">SMART CROP DIAGNOSTICS</div>
          </div>
          <button className="icon-button sidebar-close" onClick={() => setSidebarOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">{t("WORKSPACE")}</div>
        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-link ${page === label ? "active" : ""}`}
              onClick={() => navigate(label)}
            >
              <Icon size={19} strokeWidth={1.8} />
              <span>{t(label)}</span>
              {page === label && <ChevronRight className="nav-chevron" size={16} />}
            </button>
          ))}
        </nav>

        <div className="sidebar-spacer" />

        <div className="sidebar-help">
          <div className="help-icon"><Leaf size={19} /></div>
          <div className="help-title">{t("Growing healthier crops")}</div>
<p>{t("AI-assisted insights for smarter potato care.")}</p>
          <button onClick={() => navigate("Help & Support")}>
  Help & Support <ArrowRight size={14} />
</button>
        </div>

        <div className="sidebar-footer">
          <div className={`status-dot ${backendOnline ? "online" : "offline"}`} />
          <span>AI backend</span>
          <span className={`status-text ${backendOnline ? "online-text" : "offline-text"}`}>
            {backendOnline ? "Connected" : "Offline"}
          </span>
        </div>
      </aside>

      {sidebarOpen && <button className="mobile-overlay" onClick={() => setSidebarOpen(false)} aria-label="Close navigation" />}

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu" onClick={() => setSidebarOpen(true)} aria-label="Open menu">
              <Menu size={21} />
            </button>
            <div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{page}</strong></div>
          </div>
          <div className="topbar-right">
            <select
  className="voice-language"
  value={voiceLanguage}
  onChange={(event) => setVoiceLanguage(event.target.value)}
  aria-label="Choose website language"
>
  <option value="en-IN">English</option>
  <option value="kn-IN">ಕನ್ನಡ</option>
  <option value="hi-IN">हिन्दी</option>
</select>
            <div className={`connection-pill ${backendOnline ? "connected" : "disconnected"}`}>
              <span className="status-dot" />
              {backendOnline ? "Model connected" : "Backend offline"}
            </div>
            <div className="avatar">PC</div>
          </div>
        </header>
        

        <div className="page-content">
          {page === "Dashboard" && (
            <>
              <section className="welcome-row">
                <div>
                  
<div className="eyebrow">
  <span className="eyebrow-line" />
  {t("AI-POWERED POTATO HEALTH")}
</div>
<h1>
  {t("Good day,")} <span>{farmerName || t("Farmer.")}</span>
</h1>
<p className="page-subtitle">
  {t("Understand potato tuber health with intelligent image-based screening.")}
</p>

                </div>
                <button className="primary-button" onClick={() => navigate("Disease Detection")}>
                 <ScanSearch size={18} /> {t("New diagnosis")} <ArrowRight size={16} />
                </button>
              </section>

              <section className="hero-card">
                <div className="hero-content">
                  
<div className="hero-tag">
  <span className="hero-tag-dot" />
  {t("YOUR POTATO HEALTH ASSISTANT")}
</div>
<h2>{t("Early detection.")}<br />{t("Better")} <span>{t("harvests.")}</span></h2>
<p>
  {t("Upload a potato tuber image and let your trained AI model identify possible disease patterns and suggest practical next steps.")}
</p>

                  <button className="hero-button" onClick={() => navigate("Disease Detection")}>
                   {t("Analyze a potato")}<ArrowRight size={17} />
                  </button>

<div className="hero-trust">
  <ShieldCheck size={16} />
  {t("AI-assisted screening · Farmer-friendly guidance")}
</div>

                </div>
                <div className="hero-visual" aria-hidden="true">
                  <div className="hero-orbit orbit-one" />
                  <div className="hero-orbit orbit-two" />
                  <div className="hero-plant">🥔</div>
                 
<div className="floating-chip chip-top">
  <span className="mini-check"><CheckCircle2 size={15} /></span>
  <span>
    <b>{t("Image analysis")}</b>
    <small>{t("AI-powered screening")}</small>
  </span>
</div>

<div className="floating-chip chip-bottom">
  <span className="mini-leaf"><Leaf size={16} /></span>
  <span>
    <b>{t("Crop care insights")}</b>
    <small>{t("Practical recommendations")}</small>
  </span>
</div>

                  <div className="visual-spark spark-one">✳</div>
                  <div className="visual-spark spark-two">✦</div>
                </div>
              </section>

              
<section className="stats-grid">
  <div className="stat-card">
    <div className="stat-top">
      <span className="stat-icon green-icon"><FlaskConical size={19} /></span>
      <span className="stat-label">{t("AI MODEL STATUS")}</span>
    </div>
    <div className="stat-value">{backendOnline ? t("Ready") : t("Offline")}</div>
    <div className={`stat-foot ${backendOnline ? "positive" : "muted"}`}>
      <span className="tiny-dot" />
      {backendOnline ? t("Backend responding") : t("Start the Flask backend")}
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-top">
      <span className="stat-icon blue-icon"><ScanSearch size={19} /></span>
      <span className="stat-label">{t("SUPPORTED CLASSES")}</span>
    </div>
    <div className="stat-value">
      {classes.length || 5}<span className="stat-unit"> {t("classes")}</span>
    </div>
    <div className="stat-foot muted">
      <Activity size={14} /> {t("Based on your trained model")}
    </div>
  </div>

  <div className="stat-card">
    <div className="stat-top">
      <span className="stat-icon gold-icon"><History size={19} /></span>
      <span className="stat-label">{t("YOUR SCAN HISTORY")}</span>
    </div>
    <div className="stat-value">
      {historyItems.length}<span className="stat-unit"> {t("scans")}</span>
    </div>
    <div className="stat-foot muted">
      <Clock3 size={14} /> {t("Saved in this browser")}
    </div>
  </div>
</section>


              
<section className="dashboard-grid">
  <div className="panel quick-panel">
    <div className="panel-heading">
      <div>
        <h3>{t("Start a diagnosis")}</h3>
        <p>{t("Three simple steps to check a potato tuber.")}</p>
      </div>
      <span className="heading-icon"><Stethoscope size={19} /></span>
    </div>

    <div className="steps-list">
      <div className="step-row">
        <span className="step-number">01</span>
        <div>
          <b>{t("Capture a clear image")}</b>
          <p>{t("Use a well-lit photo of the potato tuber.")}</p>
        </div>
        <FileImage size={19} />
      </div>

      <div className="step-row">
        <span className="step-number">02</span>
        <div>
          <b>{t("Run AI analysis")}</b>
          <p>{t("Your trained model evaluates the image.")}</p>
        </div>
        <ScanSearch size={19} />
      </div>

      <div className="step-row">
        <span className="step-number">03</span>
        <div>
          <b>{t("Review recommendations")}</b>
          <p>{t("Read the prediction and suggested next steps.")}</p>
        </div>
        <HeartPulse size={19} />
      </div>
    </div>

    <button className="text-button" onClick={() => navigate("Disease Detection")}>
      {t("Begin diagnosis")} <ArrowRight size={16} />
    </button>
  </div>

  <div className="panel classes-panel">
    <div className="panel-heading">
      <div>
        <h3>{t("What can the AI detect?")}</h3>
        <p>{t("Classes available in this project.")}</p>
      </div>
      <span className="heading-icon"><Sprout size={19} /></span>
    </div>

    <div className="class-list">
     {(classes.length ? classes : ["Healthy", "Blackspot_Bruising", "Soft_Rot", "Brown_Rot", "Dry_Rot"])
  .slice()
  .sort((a, b) => {
    const normalize = (name) => name.toLowerCase().replace(/[_\s/-]/g, "");
    if (normalize(a) === "healthy") return -1;
    if (normalize(b) === "healthy") return 1;
    return 0;
  })
  .map((name, index) => {
    const info = getDiseaseInfo(name);
    return (
      <div className="class-row" key={name}>
        <span className={`class-mark mark-${index % 5}`}>
          <Leaf size={15} />
        </span>
        <span>{t(info.short)}</span>
        <CheckCircle2 size={16} className="class-check" />
      </div>
    );
  })}
    </div>

    <div className="note-box">
      <Info size={16} />
      <p>{t("Predictions are image-based estimates, not a laboratory diagnosis. Check unusual symptoms with an agricultural specialist.")}</p>
    </div>
  </div>
</section>


            </>
          )}
        {page === "Weather" && <Weather voiceLanguage={voiceLanguage} />}

          {page === "Disease Detection" && (
            <>
              <section className="page-heading">
        <div className="eyebrow">
  <span className="eyebrow-line" /> {t("POTATO TUBER ANALYSIS")}
</div>
<h1>{t("Disease")} <span>{t("Detection")}</span></h1>
<p className="page-subtitle">
  {t("Upload or capture an image to screen your potato tuber for possible disease patterns.")}
</p>
              </section>

              {!backendOnline && (
                <div className="alert-box alert-warning"><AlertTriangle size={20} /><div><b>{t("AI backend is not connected")}</b>
<p>{t("Run your Flask backend in a separate terminal before analyzing an image.")}</p><code>python backend.py</code></div></div>
              )}

              <section className="detection-layout">
                <div className="panel upload-panel">
                  <div className="panel-heading">
                    <div><h3>{t("Upload tuber image")}</h3><p>{t("Choose a clear, well-lit photo for analysis.")}</p></div>
                    <span className="step-badge">STEP 01</span>
                  </div>

                  <label
                    className={`dropzone ${dragging ? "dragging" : ""} ${preview ? "has-preview" : ""}`}
                    onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(event) => { event.preventDefault(); setDragging(false); chooseFile(event.dataTransfer.files?.[0]); }}
                  >
                    {preview ? (
                      <div className="preview-wrap">
                        <img src={preview} alt="Selected potato tuber" className="potato-preview" />
                        <span className="preview-overlay">
  <CheckCircle2 size={17} /> {t("Image ready for analysis")}
</span>
                      </div>
                    ) : (
                      <div className="drop-content">
                        <div className="upload-symbol"><CloudUpload size={29} /></div>
                        <h4>{t("Drop your image here")}</h4>
                        <p>{t("or click below to browse your device")}</p>
                        <span className="file-types">JPG · PNG · WEBP · MAX 10 MB</span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) => chooseFile(event.target.files?.[0])}
                      aria-label="Choose potato image"
                    />
                  </label>

                  
<div className="upload-actions">
  <label className="secondary-button file-picker">
   <Upload size={17} /> {t("Browse files")}
    <input
      type="file"
      accept="image/*"
      onChange={(event) => chooseFile(event.target.files?.[0])}
    />
  </label>

  <button
    type="button"
    className="secondary-button"
    onClick={openCamera}
  >
    <ImagePlus size={17} /> {t("Use camera")}
  </button>
</div>

{cameraError && (
  <div className="inline-error">
    <AlertTriangle size={17} />
    <span>{cameraError}</span>
  </div>
)}


                  {selectedFile && <div className="selected-file"><FileImage size={18} /><div><b>{selectedFile.name}</b><small>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB · Image selected</small></div><button className="icon-button" onClick={resetDetection} aria-label="Remove image"><X size={17} /></button></div>}

                  {error && <div className="inline-error"><AlertTriangle size={17} /><span>{error}</span></div>}

                  <button className="primary-button analyze-button" onClick={analyzeImage} disabled={loading || !selectedFile || !backendOnline}>
                   {loading
  ? <><span className="spinner" /> {t("Analyzing image...")}</>
  : <><ScanSearch size={18} /> {t("Analyze potato")} <ArrowRight size={17} /></>}
                  </button>
                  <p className="privacy-note">
  <ShieldCheck size={14} /> {t("Image sent to your local Flask model for prediction.")}
</p>
                </div>

                <div className="panel result-panel">
                  <div className="panel-heading">
                    <div>
  <h3>{translatedResult?.labels.diagnosis || t("Diagnosis result")}</h3>
  <p>
    {voiceLanguage === "kn-IN"
      ? "ನಿಮ್ಮ AI ವಿಶ್ಲೇಷಣೆ ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತದೆ."
      : voiceLanguage === "hi-IN"
      ? "आपका AI विश्लेषण यहाँ दिखाई देगा।"
      : "Your AI analysis will appear here."}
  </p>
</div><span className="step-badge">{t("STEP 02")}</span>
                  </div>

                  {!result ? (
                    <div className="empty-result">
                      <div className="empty-illustration"><div className="empty-ring"><ScanSearch size={37} /></div><span className="empty-leaf leaf-a">✳</span><span className="empty-leaf leaf-b">✦</span></div>
                    <h4>{t("Waiting for your image")}</h4>
<p>{t("Upload a potato tuber image, then select Analyze potato to view the model's prediction.")}</p>
                      <div className="empty-features"><span><CheckCircle2 size={15} /> {t("Class prediction")}</span>
<span><CheckCircle2 size={15} /> {t("Confidence score")}</span>
<span><CheckCircle2 size={15} /> {t("Care guidance")}</span></div>
                    </div>
                  ) : (
                    <div className="result-content">
                      
<div className={`result-status ${diseaseInfo.color}`}>
  <div className="result-status-icon">
    {diseaseInfo.color === "healthy"
      ? <CheckCircle2 size={22} />
      : <AlertTriangle size={22} />}
  </div>
  <div>
    <span>{translatedResult.labels.prediction}</span>
    <h2>{translatedResult.title}</h2>
  </div>
</div>

<p className="result-description">
  {translatedResult.description}
</p>

                      
<div className="confidence-card">
  <div className="confidence-top">
    <span>{translatedResult.labels.confidence}</span>
    <strong>{Number(result.confidence).toFixed(2)}%</strong>
  </div>

  <div className="confidence-track">
    <div
      className={`confidence-fill ${diseaseInfo.color}`}
      style={{
        width: `${Math.max(
          0,
          Math.min(100, Number(result.confidence))
        )}%`,
      }}
    />
  </div>

  <small>{translatedResult.labels.disclaimer}</small>
</div>


                      {Number(result.confidence) < 60 && <div className="alert-box alert-warning compact-alert"><Info size={17} /><p>Confidence is relatively low. Try a clearer image and seek expert advice before taking action.</p></div>}

                      <div className="recommendation-title">
  <span><Sprout size={17} /></span>
  <b>{translatedResult.labels.nextSteps}</b>
</div>
<p>{translatedResult.treatment}</p>
                    

                    <div className="result-actions">
                      <select
                        className="voice-language"
                        value={voiceLanguage}
                        onChange={(event) => setVoiceLanguage(event.target.value)}
                        aria-label="Choose voice language"
                      >
                        <option value="en-IN">English</option>
                        <option value="kn-IN">ಕನ್ನಡ (Kannada)</option>
                        <option value="hi-IN">हिन्दी (Hindi)</option>
                      </select>

                      <button
                        className="secondary-button"
                        onClick={speakRecommendation}
                      >
                        <Mic size={16} /> {translatedResult.labels.readAloud}
                      </button>
                     

<button
  className="secondary-button"
  onClick={stopVoice}
>
  {voiceLanguage === "kn-IN"
    ? "ಧ್ವನಿ ನಿಲ್ಲಿಸಿ"
    : voiceLanguage === "hi-IN"
    ? "आवाज़ रोकें"
    : "Stop Voice"}
</button>

                      <button
                        className="secondary-button"
                        onClick={downloadReport}
                      >
                        <ArrowDownToLine size={16} />
{voiceLanguage === "kn-IN"
  ? "PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ"
  : voiceLanguage === "hi-IN"
  ? "PDF डाउनलोड करें"
  : "Download PDF"}
                      </button>

                      <button
                        className="icon-button reset-button"
                        onClick={resetDetection}
                        aria-label="Start new diagnosis"
                      >
                        <RotateCcw size={17} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </section>



{result && (
  <section className="panel chart-panel">
                  <div className="panel-heading"><div><h3>{t("Model Prediction Breakdown")}</h3>

<p>
  {t("Scores returned by the trained model for this image.")}
</p>

<p>
  {t("Remember: A high model score does not prove a disease is present. Lighting, image quality, and similar-looking symptoms can affect results.")}
</p></div><span className="heading-icon"><Activity size={19} /></span></div>
                  <div className="chart-wrap">
                    <ResponsiveContainer width="100%" height={260}>
                      <AreaChart data={chartData} margin={{ top: 10, right: 18, left: 0, bottom: 48 }}>
                        <defs><linearGradient id="confidenceGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#24845a" stopOpacity={0.25} /><stop offset="95%" stopColor="#24845a" stopOpacity={0.02} /></linearGradient></defs>
                        <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e9eee8" />
                        <XAxis dataKey="name" tick={{ fill: "#778379", fontSize: 11 }} angle={-18} textAnchor="end" interval={0} />
                        <YAxis domain={[0, 100]} tick={{ fill: "#778379", fontSize: 11 }} tickFormatter={(value) => `${value}%`} />
                        <Tooltip formatter={(value) => [`${Number(value).toFixed(2)}%`, "Model score"]} contentStyle={{ borderRadius: 12, border: "1px solid #e5ebe4" }} />
                        <Area type="monotone" dataKey="confidence" stroke="#24845a" strokeWidth={2.5} fill="url(#confidenceGradient)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="guidance-note"><Info size={16} /><p><b>Remember:</b> A high model score does not prove a disease is present. Lighting, image quality, and similar-looking symptoms can affect results.</p></div>
                </section>
              )}
            </>
          )}

          {page === "Detection History" && (
            <>
              <section className="page-heading">
                <div className="eyebrow"><span className="eyebrow-line" /> {t("YOUR RECENT ACTIVITY")}</div>
                <h1>{t("Detection")} <span>{t("History")}</span></h1>
                <p className="page-subtitle">{t("Review predictions saved in this browser.")}</p>
              </section>
              <section className="panel history-panel">
                <div className="panel-heading"><div><h3>{t("Previous scans")}</h3><p>{historyItems.length} {t("scans saved locally")}</p></div><button className="secondary-button" onClick={() => navigate("Disease Detection")}><ScanSearch size={16} /> {t("New scan")}</button></div>
                {historyItems.length === 0 ? (
                  <div className="history-empty"><div className="empty-ring"><History size={29} /></div><h4>{t("No scans yet")}</h4><p>{t("Your completed image analyses will appear here.")}</p><button className="primary-button" onClick={() => navigate("Disease Detection")}>{t("Start your first scan")} <ArrowRight size={16} /></button></div>
                ) : (
                  <div className="table-scroll"><table className="history-table"><thead><tr><th>{t("Prediction")}</th>
<th>{t("Image file")}</th>
<th>{t("Confidence")}</th>
<th>{t("Date and time")}</th></tr></thead><tbody>{historyItems.map((item) => <tr key={item.id}><td><span className="table-disease"><span className="table-dot" />{t(getDiseaseInfo(item.predicted_class).title)}</span></td><td>{item.filename}</td><td><strong>{Number(item.confidence).toFixed(2)}%</strong></td><td>{formatDate(item.date)}</td></tr>)}</tbody></table></div>
                )}
                {historyItems.length > 0 && <div className="history-footer"><span>{t("History is stored on this device only.")}</span><button className="text-button danger-text" onClick={() => { if (window.confirm(t("Clear all saved scan history?"))) setHistoryItems([]); }}>{t("Clear history")}</button></div>}
              </section>
            </>
          )}

         
         
         

{page === "Help & Support" && (
  <>
    <section className="page-heading">
      <div className="eyebrow">
        <span className="eyebrow-line" />
        {t("HELP CENTER")}
      </div>

      <h1>{t("Help & Support")}</h1>

      <p className="page-subtitle">
        {t("Find answers and get help using PotatoCare AI.")}
      </p>
    </section>

    <section className="about-grid">
      <div className="panel about-card">
        <span className="about-card-icon">
          <ScanSearch size={21} />
        </span>
        <h3>{t("How to Upload an Image")}</h3>
        <p>
          {t("Open Disease Detection, upload a clear potato tuber photo, and click Analyze to view the result.")}
        </p>
      </div>

      <div className="panel about-card">
        <span className="about-card-icon">
          <Activity size={21} />
        </span>
        <h3>{t("Understanding Results")}</h3>
        <p>
          {t("View the predicted condition, confidence score, and care recommendations.")}
        </p>
      </div>

      <div className="panel about-card">
        <span className="about-card-icon">
          <History size={21} />
        </span>
        <h3>{t("Detection History")}</h3>
        <p>
          {t("Review your previous scans in Detection History.")}
        </p>
      </div>

      <div className="panel about-card">
        <span className="about-card-icon">
          <Leaf size={21} />
        </span>
        <h3>{t("Care Guidance")}</h3>
        <p>
          {t("Follow the suggested guidance and consult an agricultural specialist if symptoms are serious.")}
        </p>
      </div>

      <div className="panel about-card">
        <span className="about-card-icon">
          <Info size={21} />
        </span>
        <h3>{t("Tips for Better Results")}</h3>
        <p>
          {t("Use a clear, well-lit image of the potato tuber. Avoid blurry images. AI predictions may not always be accurate.")}
        </p>
      </div>

      <div className="panel about-card">
        <span className="about-card-icon">
          <ShieldCheck size={21} />
        </span>
        <h3>{t("Important Information")}</h3>
        <p>
          {t("PotatoCare AI provides initial screening guidance and does not replace professional agricultural advice.")}
        </p>
      </div>
    </section>
  </>
)}



          <footer className="page-footer"><span>© {new Date().getFullYear()} PotatoCare AI</span><span><span className={`status-dot ${backendOnline ? "online" : "offline"}`} /> {t("Built for smarter potato care")}</span></footer>
       
</div>

{cameraOpen && (
  <div className="camera-modal">
    <div className="camera-dialog">
      <div className="panel-heading">
        <div>
          <h3>Live Camera</h3>
          <p>Position the potato in front of the camera.</p>
        </div>
        <button
          className="icon-button"
          onClick={closeCamera}
          aria-label="Close camera"
        >
          <X size={20} />
        </button>
      </div>

      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="camera-preview"
      />

      {cameraError && (
        <div className="inline-error">{cameraError}</div>
      )}

      <div className="upload-actions">
        <button
          className="secondary-button"
          onClick={closeCamera}
        >
          Cancel
        </button>
        <button
          className="primary-button"
          onClick={capturePhoto}
        >
          <ImagePlus size={17} /> Capture photo
        </button>
      </div>
    </div>
  </div>
)}

</main>
</div>
);
}


     