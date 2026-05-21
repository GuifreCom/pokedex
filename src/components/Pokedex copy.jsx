import { Link } from 'react-router-dom';
import React, { useEffect, useState } from 'react';
import './Pokedex.css';


const TYPE_COLORS = {
  normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C',
  grass: '#7AC74C', ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1',
  ground: '#E2BF65', flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
  rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC', steel: '#B7B7CE',
  fairy: '#D685AD', dark: '#705746'
};

const getBackgroundStyle = (types) => {
  if (!types || types.length === 0) return { backgroundColor: '#777' };
  
  if (types.length === 2) {
    const color1 = TYPE_COLORS[types[0].type.name];
    const color2 = TYPE_COLORS[types[1].type.name];

    return { 
      background: `linear-gradient(135deg, 
        ${color1} 0%, 
        ${color1} 40%, 
        ${color2} 60%, 
        ${color2} 100%)` 
    };
  }
  
  const color = TYPE_COLORS[types[0].type.name];
  return { backgroundColor: color };
};

const Pokedex = () => {
  const [isFilterMenuOpen, setIsFilterMenuOpen] = useState(false);
  const [selectedFilters, setSelectedFilters] = useState({
    types: [],
    regions: [],
    evolutions: []
  });

  // Toggle multiple items in and out of active arrays
  const handleCheckboxChange = (category, value) => {
    setSelectedFilters(prev => {
      const currentList = prev[category];
      const updatedList = currentList.includes(value)
        ? currentList.filter(item => item !== value) // Remove if checked
        : [...currentList, value];                   // Add if unchecked
      return { ...prev, [category]: updatedList };
    });
  };

  const resetAllFilters = () => {
    setSelectedFilters({ types: [], regions: [], evolutions: [] });
  };
  const [allPokemons, setAllPokemons] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 12;

useEffect(() => {
  const initPokedex = async () => {
    // 1. Get the master list of 1025 names/URLs first (Fast)
    const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1025');
    const data = await res.json();
    
    // Create placeholders so the grid doesn't break
    const placeholders = data.results.map((p, i) => ({
      name: p.name,
      id: i + 1,
      url: p.url,
      types: null, // We'll fill this in later
      sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${i + 1}.png`
    }));
    
    setAllPokemons(placeholders);
    setLoading(false);
  };
  initPokedex();
}, []);

// 2. THIS IS THE MAGIC: Fetch details for current + next page
useEffect(() => {
  if (allPokemons.length === 0) return;

  const loadBatch = async () => {
    const startIndex = (currentPage - 1) * 12;
    // We fetch 24 at a time (Current page + Next page)
    const batch = allPokemons.slice(startIndex, startIndex + 24);

    const updatedBatch = await Promise.all(
      batch.map(async (p) => {
        // Only fetch if we haven't loaded the types yet
        if (p.types) return p;
        const res = await fetch(p.url);
        return await res.json();
      })
    );

    // Update the master list with the newly loaded details
    setAllPokemons(prev => {
      const newList = [...prev];
      updatedBatch.forEach((updatedPokemon, index) => {
        newList[startIndex + index] = updatedPokemon;
      });
      return newList;
    });
  };

  loadBatch();
}, [currentPage, allPokemons.length]);
  // Pagination Logic: Calculate the 12 for the current page
  const startIndex = (currentPage - 1) * itemsPerPage;
  const visiblePokemons = allPokemons.slice(startIndex, startIndex + itemsPerPage);
  const totalPages = Math.ceil(allPokemons.length / itemsPerPage);

  if (loading) return (
    <div className="pokedex-case">
      <div className="loading-screen">
        <div className="spinner"></div>
        <p>LOADING ALL GENERATIONS...</p>
      </div>
    </div>
  );
  
  return (
    <div className="pokedex-case">
      {/* Top Section */}
      <div className="pokedex-top-red">
      </div>
      
      {/* Middle Section (Blue Screen) */}
      <div className="pokedex-center-area">
        <div className="blue-screen">
          <div className="pokedex-grid">
            {visiblePokemons.map((pokemon) => (
              <div key={pokemon.id} className="pokemon-block">
                <Link to={`/pokemon/${pokemon.id}`} key={pokemon.id} className="pokemon-block">
                  <div 
                    className="sprite-wrap" 
                    /* If types aren't loaded yet, show a default grey */
                    style={pokemon.types ? getBackgroundStyle(pokemon.types) : { backgroundColor: '#eee' }}
                  >
                    <img 
                      /* Use the high-quality sprite if loaded, otherwise the basic one */
                      src={pokemon.sprites?.front_default || pokemon.sprite} 
                      alt={pokemon.name} 
                    />
                  </div>
                  <div className="name-bar">
                    <div className="p-id">#{pokemon.id}</div>
                    <div className="p-name">{pokemon.name}</div>
                  </div>
                </Link>
                </div>
              ))}
          </div>
        </div>
      </div>

      {/* Bottom Section (Navigation) */}
      <div className="pokedex-bottom-red">
        <div className="nav-container">
          <div className="nav-slot">
            {currentPage > 1 && (
              <button className="nav-rect" onClick={() => setCurrentPage(p => p - 1)}>
                <div className="arrow-left"></div>
              </button>
            )}
          </div>
            {/* Middle Interactive Pokéball Casing Input */}
        <div className="pokedex-footer-center">
          <button 
            className={`pokeball-filter-btn ${isFilterMenuOpen ? 'active-open' : ''}`}
            onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
            title="Toggle Filter Matrix"
          >
            {/* Custom Embedded Vector SVG Pokéball */}
            <svg viewBox="0 0 100 100" width="36" height="36">
              <circle cx="50" cy="50" r="45" fill="#ffffff" stroke="#222" strokeWidth="6"/>
              <path d="M 5,50 A 45,45 0 0,1 95,50 Z" fill="#ff1f1f" stroke="#222" strokeWidth="6"/>
              <line x1="5" y1="50" x2="95" y2="50" stroke="#222" strokeWidth="6"/>
              <circle cx="50" cy="50" r="14" fill="#ffffff" stroke="#222" strokeWidth="6"/>
              <circle cx="50" cy="50" r="6" fill="#ffffff" stroke="#222" strokeWidth="2"/>
            </svg>
          </button>
        </div>
          {/* Filter slot for later */}
          <div className="nav-slot filter-gap"></div>

          <div className="nav-slot">
            {currentPage < totalPages && (
              <button className="nav-rect" onClick={() => setCurrentPage(p => p + 1)}>
                <div className="arrow-right"></div>
              </button>
            )}
          {/* 4. MODAL DRAWER OVERLAY PANEL */}
        {isFilterMenuOpen && (
          <div className="filter-overlay-modal">
            <div className="filter-modal-header">
              <h2>FILTER MATRIX</h2>
              <button className="close-modal-btn" onClick={() => setIsFilterMenuOpen(false)}>×</button>
            </div>
            
            <div className="filter-modal-body">
              
              {/* SECTION: ELEMENTAL TYPES */}
              <div className="filter-group-section">
                <h3>ELEMENTAL TYPES</h3>
                <div className="checkbox-grid">
                  {['fire', 'water', 'grass', 'electric', 'ice', 'poison', 'ground', 'flying'].map(type => (
                    <label key={type} className="custom-check-label">
                      <input 
                        type="checkbox" 
                        checked={selectedFilters.types.includes(type)}
                        onChange={() => handleCheckboxChange('types', type)} 
                      />
                      <span className="check-text">{type}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* SECTION: CORE REGIONS */}
              <div className="filter-group-section">
                <h3>REGIONS / GENERATIONS</h3>
                <div className="checkbox-grid">
                  {[
                    { id: 'kanto', label: 'Gen 1: Kanto' },
                    { id: 'johto', label: 'Gen 2: Johto' },
                    { id: 'hoenn', label: 'Gen 3: Hoenn' },
                    { id: 'sinnoh', label: 'Gen 4: Sinnoh' }
                  ].map(region => (
                    <label key={region.id} className="custom-check-label">
                      <input 
                        type="checkbox" 
                        checked={selectedFilters.regions.includes(region.id)}
                        onChange={() => handleCheckboxChange('regions', region.id)} 
                      />
                      <span className="check-text">{region.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* SECTION: EVOLUTIONARY STATUS */}
              <div className="filter-group-section">
                <h3>EVOLUTION STATUS</h3>
                <div className="checkbox-grid">
                  {[
                    { id: 'base', label: 'First Stage (Base)' },
                    { id: 'middle', label: 'Middle Evolution' },
                    { id: 'final', label: 'Final Stage' },
                    { id: 'no-evo', label: 'No Evolution' }
                  ].map(evo => (
                    <label key={evo.id} className="custom-check-label">
                      <input 
                        type="checkbox" 
                        checked={selectedFilters.evolutions.includes(evo.id)}
                        onChange={() => handleCheckboxChange('evolutions', evo.id)} 
                      />
                      <span className="check-text">{evo.label}</span>
                    </label>
                  ))}
                </div>
              </div>

            </div>

            {/* MODAL BOTTOM SUB-ACTION ROW */}
            <div className="filter-modal-footer">
              <button className="reset-filters-btn" onClick={resetAllFilters}>
                CLEAR ALL
              </button>
              <button className="apply-filters-btn" onClick={() => setIsFilterMenuOpen(false)}>
                APPLY FILTERS
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  </div>
</div>
  );
};

export default Pokedex;