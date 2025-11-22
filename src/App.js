import React, { useState, useEffect } from "react";
import "./App.css";

const API_BASE_URL = "http://localhost:5000/api";

const WeatherApp = () => {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastUpdated, setLastUpdated] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  // 🔁 Auto-refresh every 10 minutes
  useEffect(() => {
    if (autoRefresh && city) {
      const interval = setInterval(() => fetchWeather(city), 10 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [autoRefresh, city]);

  // 📍 Get weather by user location
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          await fetchWeatherByCoordinates(latitude, longitude);
        },
        () => setError("❌ Location access denied. Please search a city.")
      );
    } else {
      setError("Your browser doesn't support location services.");
    }
  };

  const fetchWeatherByCoordinates = async (lat, lon) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/weather/coordinates/${lat}/${lon}`);
      const data = await response.json();

      if (response.ok) {
        setWeather(data);
        setCity(data.city);
        fetchForecast(data.city);
        setError("");
        setLastUpdated(new Date());
      } else setError(data.error || "Failed to fetch location weather");
    } catch {
      setError("Failed to fetch location weather");
    } finally {
      setLoading(false);
    }
  };

  // 🌍 Fetch weather by city
  const fetchWeather = async (cityName) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/weather/${cityName}`);
      const data = await response.json();

      if (response.ok) {
        setWeather(data);
        fetchForecast(cityName);
        setError("");
        setLastUpdated(new Date());
      } else {
        setError(data.error || "City not found");
        setWeather(null);
      }
    } catch {
      setError("Network error while fetching weather");
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  // 📅 Fetch 5-day forecast
  const fetchForecast = async (cityName) => {
    try {
      const response = await fetch(`${API_BASE_URL}/forecast/${cityName}`);
      const data = await response.json();
      if (response.ok) setForecast(data);
    } catch {
      console.warn("Failed to fetch forecast");
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (city.trim()) fetchWeather(city.trim());
  };

  const getWeatherIcon = (iconCode) =>
    `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  const formatTime = (timestamp) =>
    new Date(timestamp * 1000).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div className="weather-app">
      <div className="weather-wrapper">
        <header className="header glass">
          <h1 className="title">🌤 Live Weather Dashboard</h1>

          <form onSubmit={handleSearch} className="search-form">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Search city..."
              className="search-input"
            />
            <button className="btn" type="submit" disabled={loading}>
              🔍 {loading ? "Loading..." : "Search"}
            </button>
            <button
              type="button"
              className="btn location-btn"
              onClick={getUserLocation}
              title="Use my location"
            >
              📍
            </button>
          </form>
        </header>

        {error && <div className="error-box animate-shake">{error}</div>}

        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Fetching real-time weather...</p>
          </div>
        )}

        {!loading && weather && (
          <main className="main-content animate-fade-up">
            <div className="current-weather glass">
              <div className="weather-header">
                <h2>
                  {weather.city}, {weather.country}
                </h2>
                <img
                  src={getWeatherIcon(weather.icon)}
                  alt={weather.description}
                  className="icon-large"
                />
              </div>

              <div className="temp-section">
                <h1 className="temperature">{weather.temp}°C</h1>
                <p className="desc">{weather.description}</p>
                <p className="feels">Feels like {weather.feels_like}°C</p>
              </div>

              <div className="details-grid">
                <div>💧 {weather.humidity}% Humidity</div>
                <div>🌬 {weather.wind_speed} m/s Wind</div>
                <div>📈 {weather.pressure} hPa Pressure</div>
                <div>👁 {(weather.visibility / 1000).toFixed(1)} km Visibility</div>
                <div>🌅 {formatTime(weather.sunrise)} Sunrise</div>
                <div>🌇 {formatTime(weather.sunset)} Sunset</div>
              </div>

              {lastUpdated && (
                <p className="updated">
                  ⏱ Last updated: {lastUpdated.toLocaleTimeString()}
                </p>
              )}
            </div>

            {forecast.length > 0 && (
              <div className="forecast-section glass">
                <h3>📅 5-Day Forecast</h3>
                <div className="forecast-grid">
                  {forecast.map((day, index) => (
                    <div key={index} className="forecast-card">
                      <p>
                        {new Date(day.date).toLocaleDateString("en-US", {
                          weekday: "short",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                      <img
                        src={getWeatherIcon(day.icon)}
                        alt={day.description}
                      />
                      <h4>{day.temp}°C</h4>
                      <p>{day.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </main>
        )}

        <footer className="footer">
          <label>
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />{" "}
            🔁 Auto-refresh every 10 min
          </label>
          <p>Powered by OpenWeather • Made with ❤️</p>
        </footer>
      </div>
    </div>
  );
};

export default WeatherApp;
