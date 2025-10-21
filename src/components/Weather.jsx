import React, { useState, useEffect } from 'react';
import './Weather.css';
import search_icon from '../assets/search.png';
import clear_icon from '../assets/clear.png';
import cloud_icon from '../assets/cloud.png';
import drizzle_icon from '../assets/drizzle.png';
import humidity_icon from '../assets/humidity.png';
import rain_icon from '../assets/rain.png';
import snow_icon from '../assets/snow.png';
import wind_icon from '../assets/wind.png';

import sunnyBg from '../assets/sunny.jpg';
import cloudyBg from '../assets/cloudy.jpg';
import rainyBg from '../assets/rainy.jpg';
import snowyBg from '../assets/snowy.jpg';
import stormyBg from '../assets/stormy.jpg';

const getBackgroundImage = (conditionText) => {
  if (!conditionText) return cloudyBg;

  const text = conditionText.toLowerCase();
  if (text.includes('clear') || text.includes('sunny')) return sunnyBg;
  if (text.includes('cloud') || text.includes('overcast')) return cloudyBg;
  if (text.includes('rain')) return rainyBg;
  if (text.includes('snow')) return snowyBg;
  if (text.includes('storm')) return stormyBg;
  return cloudyBg;
};

const Weather = () => {
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchInput, setSearchInput] = useState('');

  const getWeatherIcon = (conditionText) => {
    if (!conditionText) return clear_icon;

    const text = conditionText.toLowerCase();
    if (text.includes('clear')) return clear_icon;
    if (text.includes('cloud') || text.includes('overcast')) return cloud_icon;
    if (text.includes('rain')) return rain_icon;
    if (text.includes('drizzle')) return drizzle_icon;
    if (text.includes('snow')) return snow_icon;
    return clear_icon; 
  };

  const search = async (city) => {
  if (!city.trim()) {
    setError('Please enter a city name');
    setWeatherData(null);
    return;
  }

  setLoading(true);
  setError('');
  try {
    const response = await fetch(`/api/weather?city=${encodeURIComponent(city)}`);

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || 'City not found');
    }

    const data = await response.json();

    const icon = getWeatherIcon(data.current.condition.text);

    setWeatherData({
      humidity: data.current.humidity,
      windSpeed: data.current.wind_kph,
      temperature: Math.floor(data.current.temp_c),
      location: `${data.location.name}, ${data.location.country}`,
      icon: icon,
      condition: data.current.condition.text
    });
  } catch (err) {
    setError(err.message || 'Failed to fetch weather data');
    setWeatherData(null);
  } finally {
    setLoading(false);
  }
};

  const handleSearch = (e) => {
    e?.preventDefault();
  };

  useEffect(() => {
    search('London');
  }, []);

  return (
    <div 
      className='weather' 
      style={{ backgroundImage: `url(${getBackgroundImage(weatherData?.condition)})` }}
    >
      {}
      <form onSubmit={handleSearch} className="search-bar">
        <input
          type="text"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          placeholder='Enter city name'
        />
        <img 
          src={search_icon} 
          alt="Search" 
          onClick={handleSearch}
          style={{ cursor: 'pointer' }}
        />
      </form>

      {/* Error Message */}
      {error && <p className="error-message">{error}</p>}

      {/* Loading State */}
      {loading && <p className="loading">Loading...</p>}

      {/* Weather Display */}
      {weatherData && (
        <>
          <img 
            src={weatherData.icon} 
            alt={weatherData.condition} 
            className='weather-icon' 
          />
          <p className='temperature'>{weatherData.temperature}°C</p>
          <p className='location'>{weatherData.location}</p>
          <div className="weather-data">
            <div className="col">
              <img src={humidity_icon} alt="Humidity" />
              <div>
                <p>{weatherData.humidity} %</p>
                <span>Humidity</span>
              </div>
            </div>
            <div className="col">
              <img src={wind_icon} alt="Wind" />
              <div>
                <p>{weatherData.windSpeed} Kmph</p>
                <span>Wind</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Weather;