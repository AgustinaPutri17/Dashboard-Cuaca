const API_KEY = "7851fd04267d5f834e5ed4bf760632fe";
let currentCity = "Jakarta";
let isCelsius = true;

async function searchCity() {
  const city = document.getElementById("cityInput").value;
  if (!city) return alert("Masukkan nama kota!");
  currentCity = city;
  getWeather(city);
}

async function autoCompleteSearch() {
  const q = document.getElementById("cityInput").value;
  if (q.length < 2) return (document.getElementById("suggestions").innerHTML = "");

  const res = await fetch(`https://api.openweathermap.org/geo/1.0/direct?q=${q}&limit=5&appid=${API_KEY}`);
  const data = await res.json();

  document.getElementById("suggestions").innerHTML =
    data.map(c => `<li onclick="selectCity('${c.name}')">${c.name}</li>`).join("");
}

function selectCity(city) {
  document.getElementById("cityInput").value = city;
  document.getElementById("suggestions").innerHTML = "";
}

async function getWeather(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=id`
  );
  const data = await res.json();
  displayCurrent(data);
  getForecast(city);
}

function displayCurrent(data) {
  const temp = isCelsius ? data.main.temp : (data.main.temp * 9/5 + 32);

  document.getElementById("currentWeather").innerHTML = `
    <div class="card">
      <h2>${data.name}</h2>
      <h1>${temp.toFixed(1)}°${isCelsius ? "C" : "F"}</h1>
      <p>${data.weather[0].description}</p>
      <p>Humidity: ${data.main.humidity}%</p>
      <p>Wind: ${data.wind.speed} m/s</p>
      <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
    </div>
  `;
}

async function getForecast(city) {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=metric&lang=id`
  );
  const data = await res.json();

  const daily = data.list.filter(i => i.dt_txt.includes("12:00:00"));
  const container = document.getElementById("forecast");
  container.innerHTML = "";

  daily.forEach(item => {
    container.innerHTML += `
      <div class="card">
        <h3>${new Date(item.dt_txt).toLocaleDateString()}</h3>
        <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}.png">
        <p>${item.weather[0].description}</p>
        <p>${item.main.temp_min}°C / ${item.main.temp_max}°C</p>
      </div>
    `;
  });
}
document.getElementById("saveFavBtn").onclick = () => saveFavorite(currentCity);

function saveFavorite(city) {
  let favs = JSON.parse(localStorage.getItem("favorites")) || [];
  if (!favs.includes(city)) favs.push(city);
  localStorage.setItem("favorites", JSON.stringify(favs));
  renderFavorites();
}

function renderFavorites() {
  let favs = JSON.parse(localStorage.getItem("favorites")) || [];
  document.getElementById("favorites").innerHTML =
    favs.map(c => `<button onclick="getWeather('${c}')">${c}</button>`).join("");
}
document.getElementById("refreshBtn").onclick = () => getWeather(currentCity);
document.getElementById("toggleTemp").onclick = () => { isCelsius = !isCelsius; getWeather(currentCity); };
document.getElementById("themeBtn").onclick = () => document.body.classList.toggle("dark");

setInterval(() => getWeather(currentCity), 300000); // refresh setiap 5 menit

renderFavorites();
getWeather(currentCity);
