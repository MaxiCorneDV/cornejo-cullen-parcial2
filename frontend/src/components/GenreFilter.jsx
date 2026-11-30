function GenreFilter({
  genres,
  selectedGenre,
  onSelectGenre,
  search,
  onSearchChange,
  sortBy,
  onSortChange,
  totalResults,
  onReset
}) {
  const hasActiveFilters = selectedGenre !== 'Todos' || search.trim() !== '' || sortBy !== 'recent';

  return (
    <div className="filter-panel">
      <div className="filter-controls-grid">
        <div className="filter-control-group">
          <label htmlFor="genre-select">Género Musical</label>
          <select
            id="genre-select"
            className="filter-select"
            value={selectedGenre}
            onChange={(e) => onSelectGenre(e.target.value)}
          >
            <option value="Todos">Todos los géneros ({genres.length})</option>
            {genres.map((g) => (
              <option key={g._id || g.name} value={g.name}>
                {g.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-control-group">
          <label htmlFor="sort-select">Ordenar por</label>
          <select
            id="sort-select"
            className="filter-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
          >
            <option value="recent">Destacados / Más recientes</option>
            <option value="price-asc">Precio: Menor a Mayor</option>
            <option value="price-desc">Precio: Mayor a Menor</option>
            <option value="title-asc">Título: A - Z</option>
            <option value="year-desc">Año: Más nuevos primero</option>
            <option value="year-asc">Año: Clásicos primero</option>
          </select>
        </div>

        <div className="filter-control-group filter-search-group">
          <label htmlFor="search-input">Buscar Vinilo o Artista</label>
          <input
            id="search-input"
            type="text"
            className="filter-search-input"
            placeholder="Ej: Berserk, The Weeknd, NieR..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="filter-status-bar">
        <span className="filter-results-count">
          Mostrando <strong>{totalResults}</strong>{' '}
          {totalResults === 1 ? 'disco de vinilo' : 'discos de vinilo'}
          {selectedGenre !== 'Todos' && (
            <>
              {' '}
              en <strong>{selectedGenre}</strong>
            </>
          )}
        </span>

        {hasActiveFilters && (
          <button type="button" className="btn-outline-sm" onClick={onReset}>
            ✕ Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}

export default GenreFilter;
