const APIKEY = "8c60d7a9962a31ade464f38407bf7825"
const url = "https://api.openweathermap.org/data/2.5"
const cityInput = document.querySelector("#cityInput")
const searchBtn = document.querySelector(".searchBtn")
const locationBtn = document.querySelector(".locationBtn")
const locationElement = document.querySelector("#location")
const dateElement = document.querySelector("#date")
const tempElement = document.querySelector("#temperature")
const conditionsElement = document.querySelector("#condition")
const weatherIcon = document.querySelector("#weatherIcon")
const feelsLikeElement = document.querySelector("#feelsLike")
const humidityElement = document.querySelector("#humidity")
const windElement = document.querySelector("#wind")
const forecastElement = document.querySelector("#forecast")
const loadingElement = document.querySelector("#loading")

document.addEventListener("DOMContentLoaded", () =>{
    getLocationWeather();
})

searchBtn.addEventListener("click", ()=>{
    const city = cityInput.value.trim();
    if (city) {
        getWeatheByCity(city)
    }
})

locationBtn.addEventListener("click", getLocationWeather)

cityInput.addEventListener("keypress", (e)=>{
    if (e.key === "Enter"){
        const city = cityInput.value.trim()
        if (city) {
        getWeatheByCity(city)
    }
    }
})

function showLoading(){
    loadingElement.style.display = "flex"
}

function hideLoading() {
    loadingElement.style.display = "none"
}

function updateTime() {
    const now = new Date();
    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    };
    dateElement.textContent = now.toLocaleDateString("en-US", options);
}


async function getWeatheByCity(city) {
    showLoading();
    try {
        const currentResponse = await fetch(`${url}/weather?q=${city}&units=metric&appid=${APIKEY}`);
const currentData = await currentResponse.json();
if (currentData.cod !== 200){
    throw new Error(currentData.message);
}
    
const forecastResponse = await fetch(`${url}/forecast?q=${city}&units=metric&appid=${APIKEY}`)

const forecastData = await forecastResponse.json()

updateWeatherUI(currentData, forecastData);
    } catch(error) {  
    alert(`Error: ${error.message}`);
    hideLoading();
    }
}

async function getLocationWeather() {
    showLoading();
    if(navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(async (position) =>{
            const {latitude, longitude} = position.coords;
            try{
                const currentResponse = await fetch (`${url}/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${APIKEY}`);
                const currentData = await currentResponse.json()

            const forecastResponse = await fetch (`${url}/forecast?lat=${latitude}&lon=${longitude}&units=metric&appid=${APIKEY}`);
            const forecastData = forecastResponse.json()
            updateWeatherUI(currentData, forecastData)
            } catch (error){alert(`Error: ${error.message}`);
    hideLoading();
        }
        },
        (error) =>{
            alert (`Geolocation error: ${error.message}`)
            getWeatheByCity("Tunisia")
        }
    )
    } else ("Geolocation is not supported by your browser ")
    getWeatheByCity("Tunisia")
}


function updateWeatherUI(currentData, forecastData){
    locationElement.textContent = `${currentData.name}, ${currentData.sys.country}`;
    updateTime()
    tempElement.textContent = `${Math.round(currentData.main.temp)}°C`;
    conditionsElement.textContent = currentData.weather[0].description;
    weatherIcon.src = `https://openweathermap.org/img/wn/${currentData.weather[0].icon}@2x.png`;
    weatherIcon.alt = currentData.weather[0].main


feelsLikeElement.textContent = `feels like ${Math.round(currentData.main.feels_like)}°C`
humidityElement.textContent = `Humidity: ${currentData.main.humidity}%`
windElement.textContent = `Wind: ${Math.round(currentData.wind.speed * 3.6)}km/h`

updateForecast(forecastData)
hideLoading()
}

function updateForecast(forecastData){
    const dailyForecast = {};
    forecastData.list.forEach((item) => {
        const date = new Date(item.dt * 1000).toLocaleDateString()
        if(!dailyForecast[date]){
            dailyForecast[date] = [];
        }
            dailyForecast[date].push(item)
    });

}


const forecastDays = Object.keys(dailyForecast).slice(1, 6)

forecastElement.innerHTML = ""

forecastDays.forEach((day) =>{
    const dayData = dailyForecast[day]
    const dayName = new DataTransfer(day).toLocaleDateString("en-US" , {
        weekday: "short"
    })
    const dayTemp = dayData.reduce((acc, curr)=> acc+ curr.main.temp, 0) / dayData.lenght
    const dayHigh = Math.max(...dayData.map((item) => item.main.temp_max));
    const dayLow = Math.min(...dayData.map((item) => item.main.temp_min));
    const dayIcon = dayData[Math.floor(dayData.lenght / 2)].weather[0].icon;
    const forecastItem = document.createElement("div");
    forecastItem.className = "forecastItem"
    forecastItem.innerHTML = `<div class="forecastDay">${dayName}</div>
    <div class="forecastTemp">
    <span class="forecastHigh">${Math.round(dayHigh)}°</span>
    <span class="forecastLow">${Math.round(dayLow)}°</span>
    </div>
    `;

    forecastElement.appendChild(forecastItem);
})
