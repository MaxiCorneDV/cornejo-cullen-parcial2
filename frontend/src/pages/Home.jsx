import { useState, useEffect, useMemo } from 'react';
import { getVinyls } from '../services/vinylService';
import { getGenres } from '../services/genreService';
import VinylCard from '../components/VinylCard';
import GenreFilter from '../components/GenreFilter';

function Home() {
  const [vinyls, setVinyls] = useState([]);
  const [genres, setGenres] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadGenres = async () => {
      const data = await getGenres();
      setGenres(data);
    };
    loadGenres();
  }, []);

  useEffect(() => {
    const loadVinyls = async () => {
      setLoading(true);
      const data = await getVinyls(selectedGenre, search);
      setVinyls(data);
      setLoading(false);
    };
    loadVinyls();
  }, [selectedGenre, search]);

  const sortedVinyls = useMemo(() => {
    const list = [...vinyls];
    switch (sortBy) {
      case 'price-asc':
        return list.sort((a, b) => Number(a.price) - Number(b.price));
      case 'price-desc':
        return list.sort((a, b) => Number(b.price) - Number(a.price));
      case 'title-asc':
        return list.sort((a, b) => a.title.localeCompare(b.title));
      case 'year-desc':
        return list.sort((a, b) => Number(b.year) - Number(a.year));
      case 'year-asc':
        return list.sort((a, b) => Number(a.year) - Number(b.year));
      default:
        return list;
    }
  }, [vinyls, sortBy]);

  const handleResetFilters = () => {
    setSelectedGenre('Todos');
    setSearch('');
    setSortBy('recent');
  };

  return (
    <div className="home-page">
      <section className="hero-banner">
        <div className="hero-content">
          <span className="hero-tag">EDICIONES ESPECIALES • SOUNDTRACKS & THE WEEKND COLLECTION</span>
          <h1>Colección Exclusiva de Discos de Vinilo</h1>
          <p>
            Explorá nuestros 12 vinilos de colección: bandas sonoras de Anime y Videojuegos (Berserk, NieR:Automata, Cyberpunk: Edgerunners, Persona 3 Reload, Stellar Blade, Evangelion) y la discografía esencial de The Weeknd.
          </p>
        </div>
      </section>

      <GenreFilter
        genres={genres}
        selectedGenre={selectedGenre}
        onSelectGenre={setSelectedGenre}
        search={search}
        onSearchChange={setSearch}
        sortBy={sortBy}
        onSortChange={setSortBy}
        totalResults={sortedVinyls.length}
        onReset={handleResetFilters}
      />

      {loading ? (
        <div className="loading-state">Cargando catálogo de vinilos...</div>
      ) : sortedVinyls.length === 0 ? (
        <div className="empty-state">
          <p>No se encontraron discos con esos filtros.</p>
          <button className="btn-primary-sm" onClick={handleResetFilters}>
            Restablecer filtros
          </button>
        </div>
      ) : (
        <section className="vinyl-grid">
          {sortedVinyls.map((vinyl) => (
            <VinylCard key={vinyl._id} vinyl={vinyl} />
          ))}
        </section>
      )}
    </div>
  );
}

export default Home;
