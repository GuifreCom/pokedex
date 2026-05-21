import { Link } from 'react-router-dom';
import React, { useEffect, useState, useMemo } from 'react';
import './Pokedex.css';

const TYPE_COLORS = {
  normal: '#A8A77A', fire: '#EE8130', water: '#6390F0', electric: '#F7D02C',
  grass: '#7AC74C', ice: '#96D9D6', fighting: '#C22E28', poison: '#A33EA1',
  ground: '#E2BF65', flying: '#A98FF3', psychic: '#F95587', bug: '#A6B91A',
  rock: '#B6A136', ghost: '#735797', dragon: '#6F35FC', steel: '#B7B7CE',
  fairy: '#D685AD', dark: '#705746'
};

const REGION_IDS = {
  kanto: { min: 1, max: 151 },
  johto: { min: 152, max: 251 },
  hoenn: { min: 252, max: 386 },
  sinnoh: { min: 387, max: 493 },
  unova: { min: 494, max: 649 },
  kalos: { min: 650, max: 721 },
  alola: { min: 722, max: 809 },
  galar: { min: 810, max: 898 },
  hisui: { min: 899, max: 905 },
  paldea: { min: 906, max: 1025 }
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
  
  // 1. MANTENEMOS LA PERSISTENCIA DE FILTROS EN LOCALSTORAGE
  const [selectedFilters, setSelectedFilters] = useState(() => {
    const savedFilters = localStorage.getItem('pokedex_filters');
    return savedFilters ? JSON.parse(savedFilters) : {
      types: [],
      regions: [],
      sortOrder: 'asc', 
      minId: '',        
      maxId: ''         
    };
  });

  // 2. SOLUCIÓN PARA LA PÁGINA: Recupera de sessionStorage si regresas de ver un Pokémon.
  // Una vez recuperada, borramos el rastro para que si sale de la página o refresca, vuelva a ser 1.
  const [currentPage, setCurrentPage] = useState(() => {
    const savedPage = sessionStorage.getItem('pokedex_return_page');
    if (savedPage) {
      sessionStorage.removeItem('pokedex_return_page'); // Lo limpiamos inmediatamente
      return parseInt(savedPage, 10);
    }
    return 1; // Por defecto siempre va a la primera página
  });

  const [allPokemons, setAllPokemons] = useState([]);
  const [pokemonDetails, setPokemonDetails] = useState({}); 
  const [typeMaps, setTypeMaps] = useState({}); 
  const [loading, setLoading] = useState(true);

  const itemsPerPage = 12;

  // Guardar filtros en localStorage cuando cambien
  useEffect(() => {
    localStorage.setItem('pokedex_filters', JSON.stringify(selectedFilters));
  }, [selectedFilters]);

  // Función auxiliar para guardar la página actual JUSTO antes de navegar al detalle del Pokémon
  const handlePokemonClick = () => {
    sessionStorage.setItem('pokedex_return_page', currentPage);
  };

  const handleCheckboxChange = (category, value) => {
    setSelectedFilters(prev => {
      const currentList = prev[category];
      const updatedList = currentList.includes(value)
        ? currentList.filter(item => item !== value)
        : [...currentList, value];
      return { ...prev, [category]: updatedList };
    });
    setCurrentPage(1); 
  };

  const handleFilterChange = (key, value) => {
    setSelectedFilters(prev => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  };

  const resetAllFilters = () => {
    setSelectedFilters({
      types: [],
      regions: [],
      sortOrder: 'asc',
      minId: '',
      maxId: ''
    });
    setCurrentPage(1);
  };

  // Carga inicial (1025 Pokémon + Mapas de Tipos)
  useEffect(() => {
    const initPokedex = async () => {
      try {
        const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=1025');
        const data = await res.json();
        
        const placeholders = data.results.map((p, i) => ({
          name: p.name,
          id: i + 1,
          url: p.url,
          sprite: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${i + 1}.png`
        }));
        setAllPokemons(placeholders);

        const allOfficialTypes = [
          'normal', 'fire', 'water', 'grass', 'electric', 'ice', 
          'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 
          'rock', 'ghost', 'dragon', 'steel', 'fairy', 'dark'
        ];
        const maps = {};

        await Promise.all(
          allOfficialTypes.map(async (type) => {
            try {
              const typeRes = await fetch(`https://pokeapi.co/api/v2/type/${type}`);
              const typeData = await typeRes.json();
              
              maps[type] = typeData.pokemon.map(p => {
                const parts = p.pokemon.url.split('/');
                return parseInt(parts[parts.length - 2], 10);
              });
            } catch (err) {
              console.error(`Error cargando tipo ${type}:`, err);
            }
          })
        );

        setTypeMaps(maps);
        setLoading(false);
      } catch (error) {
        console.error("Error inicializando Pokédex:", error);
      }
    };
    initPokedex();
  }, []);

  // Filtrado y ordenamiento
  const filteredPokemons = useMemo(() => {
    let result = allPokemons.filter(pokemon => {
      if (selectedFilters.regions.length > 0) {
        const matchesRegion = selectedFilters.regions.some(regionKey => {
          const bounds = REGION_IDS[regionKey];
          return bounds ? (pokemon.id >= bounds.min && pokemon.id <= bounds.max) : false;
        });
        if (!matchesRegion) return false;
      }

      if (selectedFilters.types.length > 0) {
        const matchesType = selectedFilters.types.some(type => {
          const pokemonIdsInType = typeMaps[type] || [];
          return pokemonIdsInType.includes(pokemon.id);
        });
        if (!matchesType) return false;
      }

      if (selectedFilters.minId !== '') {
        if (pokemon.id < parseInt(selectedFilters.minId, 10)) return false;
      }

      if (selectedFilters.maxId !== '') {
        if (pokemon.id > parseInt(selectedFilters.maxId, 10)) return false;
      }

      return true;
    });

    return result.sort((a, b) => {
      if (selectedFilters.sortOrder === 'desc') {
        return b.id - a.id;
      }
      return a.id - b.id;
    });
  }, [allPokemons, selectedFilters, typeMaps]); 

  // Paginación
  const startIndex = (currentPage - 1) * itemsPerPage;
  const visiblePokemons = useMemo(() => {
    return filteredPokemons.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredPokemons, startIndex]);

  const totalPages = Math.ceil(filteredPokemons.length / itemsPerPage);

  // Lazy loading de estilos
  useEffect(() => {
    if (visiblePokemons.length === 0) return;

    const loadMissingDetails = async () => {
      const missingPokemons = visiblePokemons.filter(p => !pokemonDetails[p.id]);
      if (missingPokemons.length === 0) return; 

      try {
        const newDetails = {};
        await Promise.all(
          missingPokemons.map(async (p) => {
            const res = await fetch(p.url);
            const data = await res.json();
            newDetails[p.id] = data.types; 
          })
        );

        setPokemonDetails(prev => ({ ...prev, ...newDetails }));
      } catch (e) {
        console.error("Error cargando detalles del lote:", e);
      }
    };

    loadMissingDetails();
  }, [visiblePokemons, pokemonDetails]); 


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
      <div className="pokedex-top-red"></div>
      
      <div className="pokedex-center-area">
        <div className="blue-screen">
          <div className="pokedex-grid">
            {visiblePokemons.length > 0 ? (
              visiblePokemons.map((pokemon) => {
                const currentTypes = pokemonDetails[pokemon.id];

                return (
                  <div key={pokemon.id} className="pokemon-block">
                    {/* MODIFICACIÓN AQUÍ: Añadido onClick={handlePokemonClick} para memorizar la página al salir */}
                    <Link 
                      to={`/pokemon/${pokemon.id}`} 
                      className="pokemon-block"
                      onClick={handlePokemonClick}
                    >
                      <div 
                        className="sprite-wrap" 
                        style={currentTypes ? getBackgroundStyle(currentTypes) : { backgroundColor: '#eee' }}
                      >
                        <img 
                          src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${pokemon.id}.png`} 
                          alt={pokemon.name} 
                        />
                      </div>
                      <div className="name-bar">
                        <div className="p-id">#{pokemon.id}</div>
                        <div className="p-name">{pokemon.name}</div>
                      </div>
                    </Link>
                  </div>
                );
              })
            ) : (
              <div className="no-results" style={{color: 'white', padding: '20px'}}>
                No Pokémon matches criteria...
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="pokedex-bottom-red">
        <div className="nav-container">
          <div className="nav-slot">
            {currentPage > 1 && (
              <button className="nav-rect" onClick={() => setCurrentPage(p => p - 1)}>
                <div className="arrow-left"></div>
              </button>
            )}
          </div>
          
          <div className="pokedex-footer-center">
            <button 
              className={`pokeball-filter-btn ${isFilterMenuOpen ? 'active-open' : ''}`}
              onClick={() => setIsFilterMenuOpen(!isFilterMenuOpen)}
              title="Toggle Filter Matrix"
            >
              <svg viewBox="0 0 100 100" width="36" height="36">
                <circle cx="50" cy="50" r="45" fill="#ffffff" stroke="#222" strokeWidth="6"/>
                <path d="M 5,50 A 45,45 0 0,1 95,50 Z" fill="#ff1f1f" stroke="#222" strokeWidth="6"/>
                <line x1="5" y1="50" x2="95" y2="50" stroke="#222" strokeWidth="6"/>
                <circle cx="50" cy="50" r="14" fill="#ffffff" stroke="#222" strokeWidth="6"/>
                <circle cx="50" cy="50" r="6" fill="#ffffff" stroke="#222" strokeWidth="2"/>
              </svg>
            </button>
          </div>

          <div className="nav-slot">
            {currentPage < totalPages && (
              <button className="nav-rect" onClick={() => setCurrentPage(p => p + 1)}>
                <div className="arrow-right"></div>
              </button>
            )}
          </div>

          {/* FILTROS EN EL MODAL */}
          {isFilterMenuOpen && (
            <div className="filter-overlay-modal">
              <div className="filter-modal-header">
                <h2>FILTER & SORT MATRIX</h2>
                <button className="close-modal-btn" onClick={() => setIsFilterMenuOpen(false)}>×</button>
              </div>
              
              <div className="filter-modal-body">
                {/* ORDEN NUMÉRICO */}
                <div className="filter-group-section">
                  <h3>SORT ORDER</h3>
                  <div className="radio-group" style={{ display: 'flex', gap: '20px', marginTop: '5px' }}>
                    <label className="custom-check-label">
                      <input 
                        type="radio" 
                        name="sortOrder"
                        checked={selectedFilters.sortOrder === 'asc'} 
                        onChange={() => handleFilterChange('sortOrder', 'asc')}
                      />
                      <span className="check-text">Lowest to Highest (# Asc)</span>
                    </label>
                    <label className="custom-check-label">
                      <input 
                        type="radio" 
                        name="sortOrder"
                        checked={selectedFilters.sortOrder === 'desc'} 
                        onChange={() => handleFilterChange('sortOrder', 'desc')}
                      />
                      <span className="check-text">Highest to Lowest (# Desc)</span>
                    </label>
                  </div>
                </div>

                {/* FILTRO RANGO DE IDs */}
                <div className="filter-group-section">
                  <h3>POKÉMON ID RANGE</h3>
                  <div className="range-inputs" style={{ display: 'flex', gap: '10px', marginTop: '5px' }}>
                    <input 
                      type="number" 
                      placeholder="Min ID (eg. 1)" 
                      value={selectedFilters.minId}
                      onChange={(e) => handleFilterChange('minId', e.target.value)}
                      style={{ padding: '6px', width: '120px', background: '#333', color: '#fff', border: '1px solid #555' }}
                    />
                    <span style={{ alignSelf: 'center', color: '#fff' }}>to</span>
                    <input 
                      type="number" 
                      placeholder="Max ID (eg. 1025)" 
                      value={selectedFilters.maxId}
                      onChange={(e) => handleFilterChange('maxId', e.target.value)}
                      style={{ padding: '6px', width: '120px', background: '#333', color: '#fff', border: '1px solid #555' }}
                    />
                  </div>
                </div>

                {/* LOS 18 TIPOS ELEMENTALES */}
                <div className="filter-group-section">
                  <h3>ELEMENTAL TYPES</h3>
                  <div className="checkbox-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))', gap: '8px' }}>
                    {[
                      'normal', 'fire', 'water', 'grass', 'electric', 'ice', 
                      'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 
                      'rock', 'ghost', 'dragon', 'steel', 'fairy', 'dark'
                    ].map(type => (
                      <label key={type} className="custom-check-label" style={{ textTransform: 'capitalize' }}>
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

                {/* LAS 9 GENERACIONES */}
                <div className="filter-group-section">
                  <h3>REGIONS / GENERATIONS</h3>
                  <div className="checkbox-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '8px' }}>
                    {[
                      { id: 'kanto', label: 'Gen 1: Kanto' },
                      { id: 'johto', label: 'Gen 2: Johto' },
                      { id: 'hoenn', label: 'Gen 3: Hoenn' },
                      { id: 'sinnoh', label: 'Gen 4: Sinnoh' },
                      { id: 'unova', label: 'Gen 5: Unova' },
                      { id: 'kalos', label: 'Gen 6: Kalos' },
                      { id: 'alola', label: 'Gen 7: Alola' },
                      { id: 'galar', label: 'Gen 8: Galar' },
                      { id: 'hisui', label: 'Gen 8: Hisui' },
                      { id: 'paldea', label: 'Gen 9: Paldea' }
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
              </div>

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
  );
};

export default Pokedex;