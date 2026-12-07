
 ///new code

// =====================================
// 1. API CONFIGURATION
// =====================================

const API_KEY = "2404aa812b84556d17a91ff8e9ebeda7";

const GEO_URL = "https://api.openweathermap.org/geo/1.0/direct";
const WEATHER_URL = "https://api.openweathermap.org/data/2.5/weather";

let currentUnit = "metric";
let currentWeatherData = null;

// =====================================
// 2. HTML ELEMENTS
// =====================================

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locationBtn = document.getElementById("locationBtn");
const unitBtn = document.getElementById("unitBtn");

const weatherDisplay = document.getElementById("weatherDisplay");
const message = document.getElementById("message");

// Safely update HTML elements
function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// =====================================
// 3. SEARCH BUTTON
// =====================================

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name!";
        return;
    }

    getWeatherByCity(city);
});

// Search using Enter key
cityInput.addEventListener("keydown", (event) => {

    if (event.key === "Enter") {
        searchBtn.click();
    }

});

// =====================================
// 4. SEARCH CITY
// =====================================

async function getWeatherByCity(city) {

    try {

        message.textContent = "Searching city...";
        weatherDisplay.classList.add("hidden");

        const response = await fetch(
            `${GEO_URL}?q=${encodeURIComponent(city)}&limit=1&appid=${API_KEY}`
        );

        if (!response.ok) {
            throw new Error("Unable to find city.");
        }

        const locations = await response.json();

        if (locations.length === 0) {
            throw new Error("City not found!");
        }

        const { lat, lon } = locations[0];

        await getWeatherByCoordinates(lat, lon);

    } catch (error) {

        message.textContent = error.message;

    }

}

// =====================================
// 5. GET WEATHER DATA
// =====================================

async function getWeatherByCoordinates(lat, lon) {

    try {

        message.textContent = "Loading weather...";
        weatherDisplay.classList.add("hidden");

        const response = await fetch(
            `${WEATHER_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${currentUnit}`
        );

        if (!response.ok) {
            throw new Error("Weather data unavailable.");
        }

        const data = await response.json();

        currentWeatherData = data;

        displayWeather(data);

        message.textContent = "";
        weatherDisplay.classList.remove("hidden");

    } catch (error) {

        message.textContent = error.message;

    }

}

// =====================================
// 6. DISPLAY WEATHER
// =====================================

function displayWeather(data) {

    const {
        name,
        main,
        weather,
        wind,
        clouds,
        visibility,
        sys,
        timezone,
        rain,
        snow
    } = data;

    const unit = currentUnit === "metric" ? "°C" : "°F";

    // City
    setText("cityName", `${name}, ${sys.country}`);

    // Date and time
    const cityTime = new Date(Date.now() + timezone * 1000);

    setText(
        "date",
        cityTime.toUTCString().slice(0, 25)
    );

    // Temperature
    setText("temperature", `${Math.round(main.temp)}${unit}`);

    setText(
        "feelsLike",
        `Feels like: ${Math.round(main.feels_like)}${unit}`
    );

    // Description
    setText("description", weather[0].description);

    // Weather icon
    const icon = document.getElementById("weatherIcon");

    if (icon) {
        icon.src =
            `https://openweathermap.org/img/wn/${weather[0].icon}@2x.png`;

        icon.alt = weather[0].description;
    }

    // Humidity
    setText("humidity", `${main.humidity}%`);

    // Wind
    setText(
        "wind",
        `${wind.speed} ${currentUnit === "metric" ? "m/s" : "mph"}`
    );

    // Pressure
    setText("pressure", `${main.pressure} hPa`);

    // Visibility
    setText("visibility", `${(visibility / 1000).toFixed(1)} km`);

    // Clouds
    setText("clouds", `${clouds.all}%`);

    // Minimum temperature
    setText("minTemp", `${Math.round(main.temp_min)}${unit}`);

    // Maximum temperature
    setText("maxTemp", `${Math.round(main.temp_max)}${unit}`);

    // Wind direction
    setText("windDirection", getWindDirection(wind.deg));

    // Sunrise and sunset
    setText("sunrise", formatCityTime(sys.sunrise, timezone));
    setText("sunset", formatCityTime(sys.sunset, timezone));

    // Rain information
    setText(
        "rain",
        rain && rain["1h"] !== undefined
            ? `${rain["1h"]} mm`
            : "No rain reported"
    );

    // Snow information
    setText(
        "snow",
        snow && snow["1h"] !== undefined
            ? `${snow["1h"]} mm`
            : "No snowfall reported"
    );

    // Snow condition
    setText(
        "snowCondition",
        weather[0].main.toLowerCase().includes("snow")
            ? "Snowing"
            : "No snow reported"
    );

    setText("rainChance", "Available through forecast API");

}

// =====================================
// 7. WIND DIRECTION
// =====================================

function getWindDirection(degree = 0) {

    const directions = [
        "North",
        "North-East",
        "East",
        "South-East",
        "South",
        "South-West",
        "West",
        "North-West"
    ];

    return directions[Math.round(degree / 45) % 8];

}

// =====================================
// 8. SUNRISE AND SUNSET
// =====================================

function formatCityTime(timestamp, timezone) {

    const date = new Date((timestamp + timezone) * 1000);

    return date.toUTCString().slice(17, 25);

}

// =====================================
// 9. CELSIUS / FAHRENHEIT
// =====================================

unitBtn.addEventListener("click", async () => {

    if (!currentWeatherData) {
        message.textContent = "Search a city first!";
        return;
    }

    currentUnit = currentUnit === "metric"
        ? "imperial"
        : "metric";

    unitBtn.textContent =
        currentUnit === "metric"
            ? "Switch to °F"
            : "Switch to °C";

    const { lat, lon } = currentWeatherData.coord;

    await getWeatherByCoordinates(lat, lon);

});

// =====================================
// 10. CURRENT LOCATION
// =====================================

locationBtn.addEventListener("click", () => {

    if (!navigator.geolocation) {

        message.textContent = "Geolocation is not supported.";

        return;
    }

    message.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(

        (position) => {

            const { latitude, longitude } = position.coords;

            getWeatherByCoordinates(latitude, longitude);

        },

        () => {

            message.textContent =
                "Location access denied. Please allow location permission.";

        }

    );

});
