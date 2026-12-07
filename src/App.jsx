import { useEffect, useMemo, useState } from 'react'
import './App.css'

const initialPlants = [
  { id: 1, name: 'Espada-de-São-Jorge', light: 'Luz indireta ou pouca luz', water: 'Pouca água', category: 'Resistente', emoji: '🌿' },
  { id: 2, name: 'Jiboia', light: 'Luz indireta', water: 'Quando a terra secar', category: 'Interior', emoji: '🍃' },
  { id: 3, name: 'Lírio-da-paz', light: 'Luz indireta', water: 'Terra húmida', category: 'Interior', emoji: '🌱' },
  { id: 4, name: 'Monstera', light: 'Luz indireta intensa', water: 'Regas moderadas', category: 'Tropical', emoji: '🌴' },
  { id: 5, name: 'Aloe vera', light: 'Luz intensa', water: 'Pouca água', category: 'Suculenta', emoji: '🪴' },
  { id: 6, name: 'Clorofito', light: 'Luz indireta', water: 'Moderada', category: 'Resistente', emoji: '🌾' },
]

const weatherNames = { 0: 'Céu limpo', 1: 'Maioritariamente limpo', 2: 'Parcialmente nublado', 3: 'Nublado', 45: 'Nevoeiro', 51: 'Chuvisco', 61: 'Chuva ligeira', 63: 'Chuva', 65: 'Chuva forte', 80: 'Aguaceiros', 95: 'Trovoada' }

function readStorage(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}

function App() {
  const [plants, setPlants] = useState(() => readStorage('jec-plants', initialPlants))
  const [garden, setGarden] = useState(() => readStorage('jec-garden', []))
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('Todas')
  const [city, setCity] = useState('Aveiro')
  const [weather, setWeather] = useState(null)
  const [weatherError, setWeatherError] = useState('')
  const [loading, setLoading] = useState(false)
  const [newName, setNewName] = useState('')
  const [newLight, setNewLight] = useState('Luz indireta')
  const [newWater, setNewWater] = useState('Moderada')
  const [tab, setTab] = useState('catalogo')

  useEffect(() => { localStorage.setItem('jec-plants', JSON.stringify(plants)) }, [plants])
  useEffect(() => { localStorage.setItem('jec-garden', JSON.stringify(garden)) }, [garden])

  async function getWeather(e) {
    e?.preventDefault()
    if (!city.trim()) return
    setLoading(true); setWeatherError(''); setWeather(null)
    try {
      const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=pt&format=json`)
      if (!geo.ok) throw new Error('Não foi possível contactar o serviço meteorológico.')
      const place = (await geo.json()).results?.[0]
      if (!place) throw new Error('Localidade não encontrada. Experimenta outra cidade.')
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`)
      if (!response.ok) throw new Error('Não foi possível obter a meteorologia.')
      const data = await response.json()
      setWeather({ ...data.current, place: `${place.name}, ${place.country}` })
    } catch (err) { setWeatherError(err.message || 'Ocorreu um erro. Tenta novamente.') }
    finally { setLoading(false) }
  }
  useEffect(() => { getWeather() }, [])

  const categories = ['Todas', ...new Set(plants.map(p => p.category))]
  const filtered = useMemo(() => plants.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) &&
    (category === 'Todas' || p.category === category)
  ), [plants, search, category])

  function addToGarden(plant) {
    setGarden(old => [...old, { id: Date.now() + Math.random(), plantId: plant.id, name: plant.name, place: 'Sala', notes: '' }])
    setTab('jardim')
  }
  function addPlant(e) {
    e.preventDefault()
    if (!newName.trim()) return
    setPlants(old => [...old, { id: Date.now(), name: newName.trim(), light: newLight, water: newWater, category: 'Personalizada', emoji: '🪴' }])
    setNewName('')
  }
  function updateGarden(id, field, value) {
    setGarden(old => old.map(item => item.id === id ? { ...item, [field]: value } : item))
  }

  return <div className="app">
    <header className="header">
      <a className="brand" href="#inicio">✿ <span>Jardim <i>em Casa</i></span></a>
      <nav><a href="#inicio">Início</a><button onClick={() => setTab('catalogo')}>Plantas</button><button onClick={() => setTab('jardim')}>O meu jardim ({garden.length})</button><a href="#tempo">Meteorologia</a></nav>
    </header>

    <main>
      <section className="hero" id="inicio">
        <div className="hero-copy"><small>CULTIVA O TEU BEM-ESTAR</small><h1>Um pouco mais<br />de <em>verde</em>, todos<br />os dias.</h1><p>Descobre plantas, aprende a cuidar delas e cria um cantinho verde à tua medida.</p><button className="primary" onClick={() => { setTab('catalogo'); document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' }) }}>Explorar plantas ↗</button></div>
        <div className="hero-art"><div className="sun"></div><div className="leaf l1">❧</div><div className="leaf l2">❧</div><div className="leaf l3">❧</div><div className="pot">✿</div><span>DEIXA A NATUREZA ENTRAR</span></div>
        <div className="hero-foot"><span>01 — DESCOBRIR</span><span>PLANTAS PARA TODOS OS ESPAÇOS</span><span>↓</span></div>
      </section>

      <section className="weather section" id="tempo">
        <div className="heading"><div><small>O TEMPO LÁ FORA</small><h2>Cuida das tuas plantas<br /><em>com informação.</em></h2></div><p>Acompanha as condições meteorológicas da tua região e tem em conta a sua influência nos cuidados a ter com o teu jardim.</p></div>
        <div className="weather-box">
          <form onSubmit={getWeather}><label htmlFor="city">Localidade</label><div className="city-row"><input id="city" value={city} onChange={e => setCity(e.target.value)} placeholder="Ex.: Aveiro" /><button disabled={loading}>{loading ? 'A consultar…' : 'Consultar ↗'}</button></div></form>
          {weatherError && <p className="error">{weatherError}</p>}
          {weather && <div className="weather-data"><div><small>AGORA EM</small><h3>{weather.place}</h3><span>{weatherNames[weather.weather_code] || 'Condição variável'}</span></div><div><b>{Math.round(weather.temperature_2m)}°C</b><span>Temperatura</span></div><div><b>{weather.relative_humidity_2m}%</b><span>Humidade</span></div><div><b>{weather.wind_speed_10m} km/h</b><span>Vento</span></div></div>}
          <small className="credit">Fonte: Open-Meteo API · Dados atuais</small>
        </div>
      </section>

      <section className="catalog section" id="catalogo">
        <div className="heading"><div><small>A TUA PRÓXIMA COMPANHEIRA</small><h2>{tab === 'catalogo' ? 'Encontra a tua planta.' : 'O meu jardim.'}</h2></div><p>Escolhe as plantas que combinam contigo e organiza os seus cuidados num só lugar.</p></div>
        <div className="tabs"><button className={tab === 'catalogo' ? 'selected' : ''} onClick={() => setTab('catalogo')}>Catálogo ({plants.length})</button><button className={tab === 'jardim' ? 'selected' : ''} onClick={() => setTab('jardim')}>O meu jardim ({garden.length})</button></div>
        {tab === 'catalogo' ? <>
          <form className="add-form" onSubmit={addPlant}><input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nome de uma nova planta…" aria-label="Nome da nova planta" required /><select value={newLight} onChange={e => setNewLight(e.target.value)}><option>Luz indireta</option><option>Luz intensa</option><option>Sol direto</option><option>Pouca luz</option></select><select value={newWater} onChange={e => setNewWater(e.target.value)}><option>Moderada</option><option>Pouca água</option><option>Regas frequentes</option></select><button className="primary">+ Adicionar planta</button></form>
          <div className="tools"><input value={search} onChange={e => setSearch(e.target.value)} placeholder="⌕  Procurar planta…" aria-label="Pesquisar plantas" /><select value={category} onChange={e => setCategory(e.target.value)}>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
          <div className="plant-grid">{filtered.map(p => <article className="plant-card" key={p.id}><div className="plant-picture"><span>{p.emoji || '🪴'}</span><small>{p.category}</small></div><div className="plant-content"><small className="care">LUZ: {p.light}</small><h3>{p.name}</h3><p>Uma escolha verde para trazer mais vida ao teu espaço.</p><small className="care">REGA: {p.water}</small><div className="card-buttons"><button onClick={() => addToGarden(p)}>+ Adicionar ao jardim</button><button className="delete" title="Eliminar do catálogo" aria-label={`Eliminar ${p.name}`} onClick={() => { setPlants(old => old.filter(x => x.id !== p.id)); setGarden(old => old.filter(x => x.plantId !== p.id)) }}>×</button></div></div></article>)}{filtered.length === 0 && <p>Não foram encontradas plantas.</p>}</div>
        </> : <div className="garden-list">{garden.length === 0 ? <div className="empty"><span>🌱</span><h3>O teu jardim começa com uma planta.</h3><p>Adiciona plantas a partir do catálogo.</p><button className="primary" onClick={() => setTab('catalogo')}>Ver catálogo</button></div> : garden.map(item => <article className="garden-item" key={item.id}><span>🪴</span><div><h3>{item.name}</h3><label>Localização <select value={item.place} onChange={e => updateGarden(item.id, 'place', e.target.value)}><option>Sala</option><option>Quarto</option><option>Cozinha</option><option>Varanda</option><option>Escritório</option></select></label><label>Notas <input value={item.notes} onChange={e => updateGarden(item.id, 'notes', e.target.value)} placeholder="Ex.: regar ao sábado…" /></label></div><button className="remove" onClick={() => setGarden(old => old.filter(x => x.id !== item.id))}>Remover</button></article>)}</div>}
      </section>
      <section className="closing"><small>UM DIA DE CADA VEZ</small><h2>Pequenos cuidados.<br /><em>Grandes crescimentos.</em></h2><p>O teu jardim não precisa de ser perfeito. Só precisa de começar.</p><button onClick={() => { setTab('catalogo'); document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' }) }}>Começar agora ↗</button></section>
    </main>
    <footer><a className="brand" href="#inicio">✿ <span>Jardim <i>em Casa</i></span></a><span>Mini Projeto 2 · Tecnologias e Desenvolvimento We</span><span>Feito para crescer ✳</span></footer>
  </div>
}
export default App
