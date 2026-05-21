import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './PokeDetail.css';

const TYPE_COLORS = {
  normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C',
  grass: '#7AC74C', ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1',
  ground: '#E2BF65', flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
  rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC', steel: '#B7B7CE',
  fairy: '#D685AD', dark: '#705746'
};

const TYPE_CHART = {
  normal:   { weaknesses: ['fighting'], resistances: [], immunities: ['ghost'] },
  fire:     { weaknesses: ['water', 'ground', 'rock'], resistances: ['fire', 'grass', 'ice', 'bug', 'steel', 'fairy'], immunities: [] },
  water:    { weaknesses: ['electric', 'grass'], resistances: ['fire', 'water', 'ice', 'steel'], immunities: [] },
  electric: { weaknesses: ['ground'], resistances: ['electric', 'flying', 'steel'], immunities: [] },
  grass:    { weaknesses: ['fire', 'ice', 'poison', 'flying', 'bug'], resistances: ['water', 'electric', 'grass', 'ground'], immunities: [] },
  ice:      { weaknesses: ['fire', 'fighting', 'rock', 'steel'], resistances: ['ice'], immunities: [] },
  fighting: { weaknesses: ['flying', 'psychic', 'fairy'], resistances: ['bug', 'rock', 'dark'], immunities: [] },
  poison:   { weaknesses: ['ground', 'psychic'], resistances: ['grass', 'fighting', 'poison', 'bug', 'fairy'], immunities: [] },
  ground:   { weaknesses: ['water', 'grass', 'ice'], resistances: ['poison', 'rock'], immunities: ['electric'] },
  flying:   { weaknesses: ['electric', 'ice', 'rock'], resistances: ['grass', 'fighting', 'bug'], immunities: ['ground'] },
  psychic:  { weaknesses: ['bug', 'ghost', 'dark'], resistances: ['fighting', 'psychic'], immunities: [] },
  bug:      { weaknesses: ['fire', 'flying', 'rock'], resistances: ['grass', 'fighting', 'ground'], immunities: [] },
  rock:     { weaknesses: ['water', 'grass', 'fighting', 'ground', 'steel'], resistances: ['normal', 'fire', 'poison', 'flying'], immunities: [] },
  ghost:    { weaknesses: ['ghost', 'dark'], resistances: ['poison', 'bug'], immunities: ['normal', 'fighting'] },
  dragon:   { weaknesses: ['ice', 'dragon', 'fairy'], resistances: ['fire', 'water', 'grass', 'electric'], immunities: [] },
  dark:     { weaknesses: ['fighting', 'bug', 'fairy'], resistances: ['ghost', 'dark'], immunities: ['psychic'] },
  steel:    { weaknesses: ['fire', 'fighting', 'ground'], resistances: ['normal', 'grass', 'ice', 'flying', 'psychic', 'bug', 'rock', 'dragon', 'steel', 'fairy'], immunities: ['poison'] },
  fairy:    { weaknesses: ['poison', 'steel'], resistances: ['fighting', 'bug', 'dark'], immunities: ['dragon'] }
};

const PokemonDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pokemon, setPokemon] = useState(null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  
  const [activeTab, setActiveTab] = useState('stats'); 
  // NEW STATE: Tracks normal vs shiny view
  const [isShiny, setIsShiny] = useState(false); 

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        const data = await res.json();

        const speciesRes = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}`);
        const speciesData = await speciesRes.json();
        
        const englishGenus = speciesData.genera.find(g => g.language.name === 'en');
        const category = englishGenus ? englishGenus.genus.replace(' Pokémon', '') : 'Unknown';

        const englishEntry = speciesData.flavor_text_entries.find(entry => entry.language.name === 'en');
        const cleanDescription = englishEntry ? englishEntry.flavor_text.replace(/[\n\f]/g, ' ') : 'No data available.';
        
        setPokemon({ ...data, categoryName: category });
        setDescription(cleanDescription);
        setLoading(false);
      } catch (err) {
        console.error("Failed fetching entry details", err);
      }
    };
    fetchAllData();
  }, [id]);

  const getBackgroundStyle = (types) => {
    if (!types || types.length === 0) return { backgroundColor: '#777' };
    const color1 = TYPE_COLORS[types[0].type.name];
    if (types.length === 2) {
      const color2 = TYPE_COLORS[types[1].type.name];
      return { background: `linear-gradient(135deg, ${color1} 0%, ${color1} 40%, ${color2} 60%, ${color2} 100%)` };
    }
    return { backgroundColor: color1 };
  };

  const getWeaknesses = (types) => {
    if (!types || types.length === 0) return [];
    const multipliers = {};
    Object.keys(TYPE_CHART).forEach(type => multipliers[type] = 1);

    types.forEach(t => {
      const chart = TYPE_CHART[t.type.name];
      if (chart) {
        chart.weaknesses.forEach(w => multipliers[w] *= 2);
        chart.resistances.forEach(r => multipliers[r] *= 0.5);
        chart.immunities.forEach(i => multipliers[i] *= 0);
      }
    });
    return Object.keys(multipliers).filter(type => multipliers[type] > 1);
  };

  if (loading) return <div className="loading-state">DECRYPTING DATA...</div>;

  const mainAbility = pokemon.abilities.length > 0 ? pokemon.abilities[0].ability.name : 'None';

  // DYNAMIC IMAGE LOGIC: Swaps official artwork depending on state
  const spriteUrl = isShiny 
    ? pokemon.sprites.other['official-artwork'].front_shiny 
    : pokemon.sprites.other['official-artwork'].front_default;
  const currentId = parseInt(id, 10);

  return (
    <div className="pokedex-case">
      <div className="pokedex-top">
        <div className="detail-title">{pokemon.name}</div>
      </div>

      <div className="pokedex-screen-area">
        <div className="blue-screen">
          <div className="detail-layout">
            
            {/* Action Bar (Back, Shiny, More) */}
            <div className="action-bar">
              <button className="nav-btn-style" onClick={() => navigate('/')}>◀ BACK</button>
              <button 
                className={`nav-btn-style shiny-toggle-btn ${isShiny ? 'shiny-active' : ''}`}
                onClick={() => setIsShiny(!isShiny)}
              >
                {isShiny ? '✨ SHINY' : '✨ NORMAL'}
              </button>
              <button 
                className={`nav-btn-style ${activeTab === 'more' ? 'active-toggle' : ''}`}
                onClick={() => setActiveTab(activeTab === 'stats' ? 'more' : 'stats')}
              >
                {activeTab === 'stats' ? 'MORE ▶' : 'STATS ▶'}
              </button>
            </div>

            {/* Visual Header Block */}
            <div className="detail-visuals" style={getBackgroundStyle(pokemon.types)}>
              <img src={spriteUrl} alt={pokemon.name} />
            </div>

            {/* Dynamic Content Panel Split (Stats vs More) */}
            <div className="detail-content-area">
              {activeTab === 'stats' ? (
                <div className="detail-stats-container">
                  {pokemon.stats.map(s => (
                    <div key={s.stat.name} className="detail-stat-row">
                      <span className="detail-stat-label">{s.stat.name}</span>
                      <div className="detail-stat-bar-bg">
                        <div 
                          className="detail-stat-bar-fill" 
                          style={{ 
                            width: `${Math.min(100, (s.base_stat / 255) * 100)}%`,
                            backgroundColor: TYPE_COLORS[pokemon.types[0].type.name]
                          }}
                        ></div>
                      </div>
                      <span className="detail-stat-value">{s.base_stat}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="more-info-container">
                  <p className="entry-description">"{description}"</p>
                  <div className="pokemon-data-box">
                    <div className="data-column">
                      <div className="data-group">
                        <span className="data-label">Height</span>
                        <span className="data-value">{(pokemon.height / 10).toFixed(1)} m</span>
                      </div>
                      <div className="data-group">
                        <span className="data-label">Weight</span>
                        <span className="data-value">{(pokemon.weight / 10).toFixed(1)} kg</span>
                      </div>
                      <div className="data-group">
                        <span className="data-label">Gender</span>
                        <span className="data-value gender-symbols">♂ ♀</span>
                      </div>
                    </div>
                    <div className="data-column">
                      <div className="data-group">
                        <span className="data-label">Category</span>
                        <span className="data-value">{pokemon.categoryName || "Unknown"}</span>
                      </div>
                      <div className="data-group">
                        <span className="data-label">Abilities</span>
                        <span className="data-value ability-value">
                          {mainAbility} <span className="help-icon">?</span>
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="weakness-box">
                    <h3>WEAKNESSES</h3>
                    <div className="weakness-grid">
                      {getWeaknesses(pokemon.types).map(w => (
                        <span key={w} className="weakness-badge" style={{ backgroundColor: TYPE_COLORS[w] }}>
                          {w}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>

      {/* NEW NAVIGATION BUTTONS INSIDE THE BOTTOM FRAME */}
      <div className="pokedex-bottom-nav">
        <button 
          className="arrow-nav-btn" 
          disabled={currentId <= 1}
          onClick={() => {
            setIsShiny(false); // Reset shiny toggle for next entry
            navigate(`/pokemon/${currentId - 1}`);
          }}
        >
          ◀
        </button>
        
        <button 
          className="arrow-nav-btn" 
          disabled={currentId >= 1025}
          onClick={() => {
            setIsShiny(false); // Reset shiny toggle for next entry
            navigate(`/pokemon/${currentId + 1}`);
          }}
        >
          ▶
        </button>
      </div>
    </div>
  );
};

export default PokemonDetail;