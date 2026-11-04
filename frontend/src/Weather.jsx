
import { useState } from "react";
import "./Weather.css";
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const translations = {
  "en-IN": {
    title: "🌦️ Weather Forecast",
    subtitle: "Check current weather in cities around the world.",
    placeholder: "Enter a city, e.g. Hassan",
    search: "Search Weather",
    searching: "Searching...",
    cityRequired: "Please enter a city name.",
    unavailable: "Weather conditions unavailable",
    feelsLike: "Feels like",
    humidity: "Humidity",
    wind: "Wind",
    precipitation: "Precipitation",
    forecast: "7-Day Forecast",
    high: "High",
    low: "Low",
    rainChance: "Rain chance",
    credit: "Weather data provided by Open-Meteo.",
    clear: "Clear sky",
    mainlyClear: "Mainly clear",
    partlyCloudy: "Partly cloudy",
    overcast: "Overcast",
    fog: "Fog",
    rimeFog: "Rime fog",
    lightDrizzle: "Light drizzle",
    drizzle: "Drizzle",
    heavyDrizzle: "Heavy drizzle",
    lightRain: "Light rain",
    rain: "Rain",
    heavyRain: "Heavy rain",
    lightSnow: "Light snow",
    snow: "Snow",
    heavySnow: "Heavy snow",
    showers: "Rain showers",
    heavyShowers: "Heavy rain showers",
    thunderstorm: "Thunderstorm",
    hail: "Thunderstorm with hail",
    severeStorm: "Severe thunderstorm",
    searchingError: "Could not get weather.",
  },
  "kn-IN": {
    title: "🌦️ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",
    subtitle: "ಪ್ರಪಂಚದ ವಿವಿಧ ನಗರಗಳ ಪ್ರಸ್ತುತ ಹವಾಮಾನವನ್ನು ಪರಿಶೀಲಿಸಿ.",
    placeholder: "ನಗರದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ, ಉದಾ: ಹಾಸನ",
    search: "ಹವಾಮಾನ ಹುಡುಕಿ",
    searching: "ಹುಡುಕಲಾಗುತ್ತಿದೆ...",
    cityRequired: "ದಯವಿಟ್ಟು ನಗರದ ಹೆಸರನ್ನು ನಮೂದಿಸಿ.",
    unavailable: "ಹವಾಮಾನ ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ",
    feelsLike: "ಅನುಭವದ ತಾಪಮಾನ",
    humidity: "ಆರ್ದ್ರತೆ",
    wind: "ಗಾಳಿಯ ವೇಗ",
    precipitation: "ಮಳೆ ಪ್ರಮಾಣ",
    forecast: "7 ದಿನಗಳ ಹವಾಮಾನ ಮುನ್ಸೂಚನೆ",
    high: "ಗರಿಷ್ಠ",
    low: "ಕನಿಷ್ಠ",
    rainChance: "ಮಳೆಯ ಸಾಧ್ಯತೆ",
    credit: "ಹವಾಮಾನ ಮಾಹಿತಿಯನ್ನು Open-Meteo ಒದಗಿಸುತ್ತದೆ.",
    clear: "ಸ್ವಚ್ಛ ಆಕಾಶ",
    mainlyClear: "ಬಹುತೇಕ ಸ್ವಚ್ಛ ಆಕಾಶ",
    partlyCloudy: "ಭಾಗಶಃ ಮೋಡ ಕವಿದಿದೆ",
    overcast: "ಪೂರ್ಣ ಮೋಡ ಕವಿದಿದೆ",
    fog: "ಮಂಜು",
    rimeFog: "ಹಿಮದ ಮಂಜು",
    lightDrizzle: "ಲಘು ತುಂತುರು ಮಳೆ",
    drizzle: "ತುಂತುರು ಮಳೆ",
    heavyDrizzle: "ಭಾರೀ ತುಂತುರು ಮಳೆ",
    lightRain: "ಲಘು ಮಳೆ",
    rain: "ಮಳೆ",
    heavyRain: "ಭಾರೀ ಮಳೆ",
    lightSnow: "ಲಘು ಹಿಮಪಾತ",
    snow: "ಹಿಮಪಾತ",
    heavySnow: "ಭಾರೀ ಹಿಮಪಾತ",
    showers: "ಮಳೆ ಸುರಿಯುವಿಕೆ",
    heavyShowers: "ಭಾರೀ ಮಳೆ ಸುರಿಯುವಿಕೆ",
    thunderstorm: "ಗುಡುಗು ಸಹಿತ ಮಳೆ",
    hail: "ಆಲಿಕಲ್ಲು ಸಹಿತ ಗುಡುಗು ಮಳೆ",
    severeStorm: "ತೀವ್ರ ಗುಡುಗು ಸಹಿತ ಮಳೆ",
    searchingError: "ಹವಾಮಾನ ಮಾಹಿತಿ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.",
  },
  "hi-IN": {
    title: "🌦️ मौसम का पूर्वानुमान",
    subtitle: "दुनिया भर के शहरों का वर्तमान मौसम देखें।",
    placeholder: "शहर का नाम दर्ज करें, जैसे Hassan",
    search: "मौसम खोजें",
    searching: "खोज रहे हैं...",
    cityRequired: "कृपया शहर का नाम दर्ज करें।",
    unavailable: "मौसम की जानकारी उपलब्ध नहीं है",
    feelsLike: "महसूस होने वाला तापमान",
    humidity: "नमी",
    wind: "हवा की गति",
    precipitation: "वर्षा",
    forecast: "7 दिनों का मौसम पूर्वानुमान",
    high: "अधिकतम",
    low: "न्यूनतम",
    rainChance: "बारिश की संभावना",
    credit: "मौसम का डेटा Open-Meteo द्वारा प्रदान किया जाता है।",
    clear: "साफ़ आसमान",
    mainlyClear: "अधिकतर साफ़ आसमान",
    partlyCloudy: "आंशिक रूप से बादल",
    overcast: "पूरी तरह बादल",
    fog: "कोहरा",
    rimeFog: "पाले वाला कोहरा",
    lightDrizzle: "हल्की बूंदाबांदी",
    drizzle: "बूंदाबांदी",
    heavyDrizzle: "तेज़ बूंदाबांदी",
    lightRain: "हल्की बारिश",
    rain: "बारिश",
    heavyRain: "तेज़ बारिश",
    lightSnow: "हल्की बर्फबारी",
    snow: "बर्फबारी",
    heavySnow: "भारी बर्फबारी",
    showers: "बारिश की बौछारें",
    heavyShowers: "तेज़ बारिश की बौछारें",
    thunderstorm: "आंधी-तूफ़ान",
    hail: "ओलावृष्टि के साथ तूफ़ान",
    severeStorm: "तेज़ आंधी-तूफ़ान",
    searchingError: "मौसम की जानकारी प्राप्त नहीं हो सकी।",
  },
};

const weatherKeys = {
  0: "clear",
  1: "mainlyClear",
  2: "partlyCloudy",
  3: "overcast",
  45: "fog",
  48: "rimeFog",
  51: "lightDrizzle",
  53: "drizzle",
  55: "heavyDrizzle",
  61: "lightRain",
  63: "rain",
  65: "heavyRain",
  71: "lightSnow",
  73: "snow",
  75: "heavySnow",
  80: "showers",
  81: "showers",
  82: "heavyShowers",
  95: "thunderstorm",
  96: "hail",
  99: "severeStorm",
};

export default function Weather({ voiceLanguage = "en-IN" }) {
  const [city, setCity] = useState("Hassan");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const lang = translations[voiceLanguage] || translations["en-IN"];

  function describeWeather(code) {
    const key = weatherKeys[code];
    return key ? lang[key] : lang.unavailable;
  }

  async function searchWeather(event) {
    event.preventDefault();

    if (!city.trim()) {
      setError(lang.cityRequired);
      return;
    }

    setLoading(true);
    setError("");
    setWeather(null);

        try {
      const response = await fetch(
        `${API_URL}/api/weather?city=${encodeURIComponent(city.trim())}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || lang.searchingError);
      }

      setWeather(data);
    } catch (err) {
      setError(err.message || lang.searchingError);
    } finally {
      setLoading(false);
    }
  }

  const current = weather?.current;
  const daily = weather?.daily;

  return (
    <section className="weather-section">
      <h2>{lang.title}</h2>
      <p>{lang.subtitle}</p>

      <form className="weather-search" onSubmit={searchWeather}>
        <input
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
          placeholder={lang.placeholder}
          aria-label={lang.placeholder}
        />
        <button type="submit" disabled={loading}>
          {loading ? lang.searching : lang.search}
        </button>
      </form>

      {error && <p className="weather-error">{error}</p>}

      {weather && current && (
        <div className="weather-results">
          <h3>
            {weather.city}, {weather.country}
          </h3>

          <div className="weather-current">
            <div className="weather-temperature">
              {Math.round(current.temperature_2m)}°C
            </div>
            <p>{describeWeather(current.weather_code)}</p>
            <p>{lang.feelsLike}: {current.apparent_temperature}°C</p>
            <p>{lang.humidity}: {current.relative_humidity_2m}%</p>
            <p>{lang.wind}: {current.wind_speed_10m} km/h</p>
            <p>{lang.precipitation}: {current.precipitation} mm</p>
          </div>

          <h3>{lang.forecast}</h3>
          <div className="forecast-grid">
            {daily?.time?.map((date, index) => (
              <article className="forecast-card" key={date}>
                <strong>{date}</strong>
                <p>{describeWeather(daily.weather_code[index])}</p>
                <p>{lang.high}: {daily.temperature_2m_max[index]}°C</p>
                <p>{lang.low}: {daily.temperature_2m_min[index]}°C</p>
                <p>
                  {lang.rainChance}:{" "}
                  {daily.precipitation_probability_max?.[index] ?? "N/A"}%
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      <small className="weather-credit">{lang.credit}</small>
    </section>
  );
}
