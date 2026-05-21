import axios from "axios";

const api = axios.create({
  baseURL: "https://pokeapi.co/api/v2",
});


export const getPokemons = async () => {
  // 1. Get the list of 150+ pokemon
  const response = await fetch('https://pokeapi.co/api/v2/pokemon?limit=151');
  const data = await response.json();

  // 2. For each pokemon in that list, fetch its specific details (where the sprites live)
  const detailedPokemons = await Promise.all(
    data.results.map(async (pokemon) => {
      const res = await fetch(pokemon.url);
      return await res.json();
    })
  );

  return detailedPokemons;
};
export const getPokemonsWithDetails = async (limit = 12, offset = 0) => {
  try {
    // 1. Llista base
    const basicList = await getPokemons(limit, offset);

    // 2. Crides en paral·lel
    const requests = basicList.map((pokemon) =>
      axios.get(pokemon.url)
    );

    const responses = await Promise.all(requests);

    // 3. Retornar només les dades
    return responses.map((res) => res.data);
  } catch (error) {
    console.error("Error obtenint detalls dels Pokémon:", error);
    throw error;
  }
};