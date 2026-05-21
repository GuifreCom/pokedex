import {Router, Routes, Route} from 'react-router-dom'
import Pokedex from './components/Pokedex'
import PokeDetail from './components/PokeDetail'
function App() {
  return (
    <Routes>
      {/* The main 3x4 grid page */}
      <Route path="/" element={<Pokedex />} />
      {/* The dynamic detail page */}
      <Route path="/pokemon/:id" element={<PokeDetail />} />
    </Routes>
  );
}

export default App
