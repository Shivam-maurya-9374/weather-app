// App.js
import React, { useState, useEffect } from 'react';
import './App.css';

const API_BASE_URL = 'http://localhost:5000/api';

const WeatherApp = () => {
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  // Auto-refresh every 10 minutes
  useEffect(() => {
    if (weather) {
      const interval = setInterval(() => {
        if (city) fetchWeather(city);
      }, 10 * 60 * 1000); // 10 minutes

      return () => clearInterval(interval);
    }
  }, [weather, city]);

  // Get user location
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            setLoading(true);
            const response = await fetch(
              `${API_BASE_URL}/weather/coordinates/${latitude}/${longitude}`
            );
            const data = await response.json();
            if (response.ok) {
              setWeather(data);
              setCity(data.city);
              fetchForecast(data.city);
              setError('');
              setLastUpdated(new Date());
            } else {
              setError(data.error);
            }
          } catch (err) {
            setError('Failed to fetch location weather');
          } finally {
            setLoading(false);
          }
        },
        (error) => {
          setError('Location access denied. Please search for a city.');
        }
      );
    }
  };

  const fetchWeather = async (cityName) => {
    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/weather/${cityName}`);
      const data = await response.json();
      
      if (response.ok) {
        setWeather(data);
        fetchForecast(cityName);
        setError('');
        setLastUpdated(new Date());
      } else {
        setError(data.error);
        setWeather(null);
      }
    } catch (err) {
      setError('Failed to fetch weather data');
      setWeather(null);
    } finally {
      setLoading(false);
    }
  };

  const fetchForecast = async (cityName) => {
    try {
      const response = await fetch(`${API_BASE_URL}/forecast/${cityName}`);
      const data = await response.json();
      if (response.ok) {
        setForecast(data);
      }
    } catch (err) {
      console.error('Failed to fetch forecast');
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (city.trim()) {
      fetchWeather(city.trim());
    }
  };

  const getWeatherIcon = (iconCode) => {
    return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="weather-app">
      <div className="container">
        <header className="header">
          <h1 className="title animate-fade-in">Live Weather</h1>
          <form onSubmit={handleSearch} className="search-form">
            <div className="search-container">
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="Enter city name..."
                className="search-input"
              />
              <button type="submit" className="search-btn" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </button>
              <button 
                type="button" 
                className="location-btn"
                onClick={getUserLocation}
                title="Use my location"
              >
                📍
              </button>
            </div>
          </form>
        </header>

        <main className="main-content">
          {loading && (
            <div className="loading animate-pulse">
              <div className="spinner"></div>
              <p>Fetching live weather data...</p>
            </div>
          )}

          {error && (
            <div className="error-message animate-shake">
              <p>{error}</p>
            </div>
          )}

          {weather && !loading && (
            <div className="weather-container">
              <div className="current-weather animate-slide-up">
                <div className="weather-header">
                  <div>
                    <h2 className="city-name">
                      {weather.city}, {weather.country}
                    </h2>
                    {lastUpdated && (
                      <p className="last-updated">
                        Last updated: {lastUpdated.toLocaleTimeString()}
                      </p>
                    )}
                  </div>
                  <img 
                    src={getWeatherIcon(weather.icon)} 
                    alt={weather.description}
                    className="weather-icon-large"
                  />
                </div>

                <div className="temperature-section">
                  <div className="current-temp">{weather.temp}°C</div>
                  <div className="weather-description">
                    {weather.description}
                  </div>
                  <div className="feels-like">
                    Feels like {weather.feels_like}°C
                  </div>
                </div>

                <div className="weather-details-grid">
                  <div className="detail-card">
                    <span className="detail-label">Humidity</span>
                    <span className="detail-value">{weather.humidity}%</span>
                  </div>
                  <div className="detail-card">
                    <span className="detail-label">Wind Speed</span>
                    <span className="detail-value">{weather.wind_speed} m/s</span>
                  </div>
                  <div className="detail-card">
                    <span className="detail-label">Pressure</span>
                    <span className="detail-value">{weather.pressure} hPa</span>
                  </div>
                  <div className="detail-card">
                    <span className="detail-label">Visibility</span>
                    <span className="detail-value">
                      {(weather.visibility / 1000).toFixed(1)} km
                    </span>
                  </div>
                  <div className="detail-card">
                    <span className="detail-label">Sunrise</span>
                    <span className="detail-value">
                      {formatTime(weather.sunrise)}
                    </span>
                  </div>
                  <div className="detail-card">
                    <span className="detail-label">Sunset</span>
                    <span className="detail-value">
                      {formatTime(weather.sunset)}
                    </span>
                  </div>
                </div>
              </div>

              {forecast.length > 0 && (
                <div className="forecast-section animate-slide-up-delayed">
                  <h3>5-Day Forecast</h3>
                  <div className="forecast-grid">
                    {forecast.map((day, index) => (
                      <div key={index} className="forecast-card">
                        <div className="forecast-date">
                          {new Date(day.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </div>
                        <img 
                          src={getWeatherIcon(day.icon)} 
                          alt={day.description}
                          className="forecast-icon"
                        />
                        <div className="forecast-temp">{day.temp}°C</div>
                        <div className="forecast-desc">{day.description}</div>
                        <div className="forecast-details">
                          <span>💧 {day.humidity}%</span>
                          <span>💨 {day.wind_speed} m/s</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="footer">
          <p>Live weather updates • Auto-refresh every 10 minutes</p>
        </footer>
      </div>
    </div>
  );
};

export default WeatherApp;