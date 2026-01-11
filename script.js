const bg = document.getElementById('weatherBg');
const cards = document.getElementById('weatherCards');
const langSelect = document.getElementById('languageSelect');
const daysSelect = document.getElementById('daysSelect');
const daysUA = [
  'Неділя','Понеділок','Вівторок',
  'Середа','Четвер','Пʼятниця','Субота'
];
let prevWeatherType = null;
function weatherInfo(code){
  if(code === 0) return { icon:'☀', text:'Сонячно', type:'sun' };
  if([1,2,3].includes(code)) return { icon:'☁', text:'Хмарно', type:'cloud' };
  if([71,73,75].includes(code)) return { icon:'❄', text:'Сніг', type:'snow' };
  if([51,53,61,63,65,80].includes(code)) return { icon:'🌧', text:'Дощ', type:'rain' };
  if([95,96,99].includes(code)) return { icon:'⛈', text:'Гроза', type:'storm' };
  return { icon:'🌤', text:'Мінливо', type:'cloud' };
}
function renderBackground(type, prevType){
  if(prevType === 'sun' && type !== 'sun'){
    const oldSun = document.querySelector('.sun');
    if(oldSun){
      oldSun.classList.remove('rise');
      oldSun.classList.add('set');
      setTimeout(()=>oldSun.remove(),2000);
    }
  }
  bg.innerHTML = '';
  if(type === 'sun'){
    const sun = document.createElement('div');
    sun.className = 'sun rise';
    bg.appendChild(sun);
  }
  if(['cloud','rain','storm'].includes(type)){
    const cloud = document.createElement('div');
    cloud.className = 'cloud';
    bg.appendChild(cloud);
  }
  if(type === 'rain' || type === 'storm'){
    for(let i=0;i<120;i++){
      const drop = document.createElement('div');
      drop.className = 'drop';
      drop.style.left = Math.random()*100+'%';
      drop.style.animationDelay = Math.random()+'s';
      bg.appendChild(drop);
    }
  }
  if(type === 'snow'){
    for(let i=0;i<80;i++){
      const snow = document.createElement('div');
      snow.className = 'snowflake';
      snow.style.left = Math.random()*100+'%';
      snow.style.animationDelay = Math.random()*4+'s';
      bg.appendChild(snow);
    }
  }
}
async function getCityCoords(city, lang){
  const r = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=${lang}&format=json`
  );
  const d = await r.json();
  if(!d.results) throw new Error('Місто не знайдено');
  return d.results[0];
}
async function getWeather(lat, lon, days){
  const r = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weathercode&forecast_days=${days}&timezone=auto`
  );
  return r.json();
}
function render(weather, city){
  cards.innerHTML = '';
  const todayType = weatherInfo(weather.daily.weathercode[0]).type;
  renderBackground(todayType, prevWeatherType);
  prevWeatherType = todayType;
  weather.daily.time.forEach((date,i)=>{
    const info = weatherInfo(weather.daily.weathercode[i]);
    const d = new Date(date);
    const text = `${daysUA[d.getDay()]}, ${String(d.getDate()).padStart(2,'0')}.${String(d.getMonth()+1).padStart(2,'0')}`;
    cards.innerHTML += `
      <div class="card">
        <h3>${text}</h3>
        <p>${city}</p>
        <div class="icon">${info.icon}</div>
        <p><strong>${info.text}</strong></p>
        <p>${weather.daily.temperature_2m_min[i]}°C – ${weather.daily.temperature_2m_max[i]}°C</p>
      </div>
    `;
  });
}
document.getElementById('cityForm').addEventListener('submit', async e=>{
  e.preventDefault();
  const city = cityInput.value;
  const lang = langSelect.value;
  const days = daysSelect.value;
  try{
    const c = await getCityCoords(city, lang);
    const w = await getWeather(c.latitude, c.longitude, days);
    render(w, c.name);
  }catch(err){
    alert(err.message);
  }
});