const GEO_API_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_API_URL = "https://api.open-meteo.com/v1/forecast";

const form = document.querySelector("#search-form");
const cityInput = document.querySelector("#city-input");
const statusMessage = document.querySelector("#status-message");
const loader = document.querySelector("#loader");
const weatherResult = document.querySelector("#weather-result");

const cityName = document.querySelector("#city-name");
const temperature = document.querySelector("#temperature");
const condition = document.querySelector("#condition");
const humidity = document.querySelector("#humidity");
const windSpeed = document.querySelector("#wind-speed");
const weatherIcon = document.querySelector("#weather-icon");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const city = cityInput.value.trim();

  if (!city) {
    showMessage("Please enter a city name.", true);
    return;
  }

  await fetchWeather(city);
});

async function fetchWeather(city) {
  setLoading(true);
  showMessage("");

  try {
    const location = await getLocation(city);
    const weather = await getCurrentWeather(location);

    renderWeather(location, weather);
  } catch (error) {
    weatherResult.classList.add("hidden");
    showMessage(error.message, true);
  } finally {
    setLoading(false);
  }
}

async function getLocation(city) {
  const query = new URLSearchParams({
    name: city,
    count: "1",
    language: "en",
    format: "json"
  });

  const response = await fetch(`${GEO_API_URL}?${query}`);

  if (!response.ok) {
    throw new Error("City search failed. Please try again.");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("City nahi mila. Spelling check karke phir search karo.");
  }

  return data.results[0];
}

async function getCurrentWeather(location) {
  const query = new URLSearchParams({
    latitude: location.latitude,
    longitude: location.longitude,
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m",
    timezone: "auto"
  });

  const response = await fetch(`${WEATHER_API_URL}?${query}`);

  if (!response.ok) {
    throw new Error("Weather data fetch nahi ho paya. Please try again.");
  }

  const data = await response.json();

  if (!data.current) {
    throw new Error("Is city ke liye weather data available nahi hai.");
  }

  return data.current;
}

function renderWeather(location, weather) {
  const weatherInfo = getWeatherInfo(weather.weather_code);
  const place = location.admin3 || location.name;
  const placeParts = [place, location.admin1, location.country].filter(Boolean);

  cityName.textContent = placeParts.join(", ");
  temperature.innerHTML = `${Math.round(weather.temperature_2m)}&deg;C`;
  condition.textContent = weatherInfo.condition;
  humidity.textContent = `${weather.relative_humidity_2m}%`;
  windSpeed.textContent = `${weather.wind_speed_10m.toFixed(1)} km/h`;
  weatherIcon.className = `weather-icon ${weatherInfo.icon}`;
  weatherIcon.setAttribute("aria-label", `${weatherInfo.condition} weather icon`);

  weatherResult.classList.remove("hidden");
}

function setLoading(isLoading) {
  loader.classList.toggle("is-visible", isLoading);
  form.querySelector("button").disabled = isLoading;
  cityInput.disabled = isLoading;
}

function showMessage(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

// Open-Meteo returns weather codes, so this map turns them into readable labels.
function getWeatherInfo(code) {
  const weatherMap = {
    0: { condition: "Clear sky", icon: "icon-clear" },
    1: { condition: "Mainly clear", icon: "icon-sun" },
    2: { condition: "Partly cloudy", icon: "icon-cloud" },
    3: { condition: "Overcast", icon: "icon-cloud" },
    45: { condition: "Fog", icon: "icon-fog" },
    48: { condition: "Freezing fog", icon: "icon-fog" },
    51: { condition: "Light drizzle", icon: "icon-rain" },
    53: { condition: "Drizzle", icon: "icon-rain" },
    55: { condition: "Heavy drizzle", icon: "icon-rain" },
    56: { condition: "Freezing drizzle", icon: "icon-rain" },
    57: { condition: "Freezing drizzle", icon: "icon-rain" },
    61: { condition: "Light rain", icon: "icon-rain" },
    63: { condition: "Rain", icon: "icon-rain" },
    65: { condition: "Heavy rain", icon: "icon-rain" },
    66: { condition: "Freezing rain", icon: "icon-rain" },
    67: { condition: "Freezing rain", icon: "icon-rain" },
    71: { condition: "Light snow", icon: "icon-snow" },
    73: { condition: "Snow", icon: "icon-snow" },
    75: { condition: "Heavy snow", icon: "icon-snow" },
    77: { condition: "Snow grains", icon: "icon-snow" },
    80: { condition: "Light showers", icon: "icon-rain" },
    81: { condition: "Showers", icon: "icon-rain" },
    82: { condition: "Heavy showers", icon: "icon-storm" },
    85: { condition: "Snow showers", icon: "icon-snow" },
    86: { condition: "Heavy snow showers", icon: "icon-snow" },
    95: { condition: "Thunderstorm", icon: "icon-storm" },
    96: { condition: "Thunderstorm with hail", icon: "icon-storm" },
    99: { condition: "Thunderstorm with hail", icon: "icon-storm" }
  };

  return weatherMap[code] || { condition: "Weather update", icon: "icon-default" };
}
