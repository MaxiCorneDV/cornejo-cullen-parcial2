import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  getGenres,
  createGenre,
  updateGenre,
  deleteGenre
} from '../services/genreService';
import { getVinyls } from '../services/vinylService';

const emptyGenre = {
  name: '',
  description: '',
  originDecade: '1990s'
};

function AdminGenres() {
  const [genres, setGenres] = useState([]);
  const [vinylCount, setVinylCount] = useState(0);
  const [genreForm, setGenreForm] = useState(emptyGenre);
  const [editingGenreId, setEditingGenreId] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadData = async () => {
    const [gData, vData] = await Promise.all([getGenres(), getVinyls()]);
    setGenres(gData);
    setVinylCount(vData.length);
  };

  useEffect(() => {
    loadData();
  }, []);

  const showMessage = (type, message) => {
    setFeedback({ type, message });
    setTimeout(() => setFeedback({ type: '', message: '' }), 4000);
  };

  const handleGenreSubmit = async (e) => {
    e.preventDefault();
    if (!genreForm.name || genreForm.name.trim().length < 2) {
      showMessage('error', 'El nombre del género es obligatorio (mín. 2 caracteres).');
      return;
    }
    if (!genreForm.description || genreForm.description.trim().length < 5) {
      showMessage('error', 'La descripción del género debe tener al menos 5 caracteres.');
      return;
    }

    try {
      if (editingGenreId) {
        await updateGenre(editingGenreId, genreForm);
        showMessage('success', 'Género musical actualizado correctamente.');
      } else {
        await createGenre(genreForm);
        showMessage('success', 'Nuevo género musical creado correctamente.');
      }
      setGenreForm(emptyGenre);
      setEditingGenreId(null);
      loadData();
    } catch (err) {
      showMessage('error', err.message);
    }
  };

  const handleEditGenre = (genre) => {
    setEditingGenreId(genre._id);
    setGenreForm({
      name: genre.name,
      description: genre.description,
      originDecade: genre.originDecade || '1990s'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteGenre = async (id) => {
    if (!window.confirm('¿Seguro que deseas eliminar este género musical?')) return;
    try {
      await deleteGenre(id);
      showMessage('success', 'Género musical eliminado correctamente.');
      loadData();
    } catch (err) {
      showMessage('error', err.message);
    }
  };

  return (
    <section className="admin-page">
      <div className="admin-header">
        <div>
          <span className="hero-tag">ADMINISTRACIÓN • SECCIÓN GÉNEROS</span>
          <h1>Gestión CRUD de Géneros Musicales</h1>
        </div>
        <div className="admin-tabs">
          <Link to="/admin/vinyls" className="tab-btn">
            💿 Ir a Admin Vinilos ({vinylCount})
          </Link>
          <Link to="/admin/genres" className="tab-btn active">
            🎵 Admin Géneros ({genres.length})
          </Link>
        </div>
      </div>

      {feedback.message && (
        <div className={feedback.type === 'error' ? 'alert-error' : 'alert-success'}>
          {feedback.message}
        </div>
      )}

      <div className="admin-grid">
        <div className="admin-form-card">
          <h2>{editingGenreId ? 'Editar Género Musical' : 'Nuevo Género Musical'}</h2>
          <form onSubmit={handleGenreSubmit} className="admin-form" noValidate>
            <div className="form-group">
              <label>Nombre del Género</label>
              <input
                type="text"
                value={genreForm.name}
                onChange={(e) => setGenreForm({ ...genreForm, name: e.target.value })}
                placeholder="Ej: City Pop / J-Rock"
              />
            </div>

            <div className="form-group">
              <label>Década de Origen</label>
              <input
                type="text"
                value={genreForm.originDecade}
                onChange={(e) => setGenreForm({ ...genreForm, originDecade: e.target.value })}
                placeholder="Ej: 1980s"
              />
            </div>

            <div className="form-group">
              <label>Descripción (mín. 5 caracteres)</label>
              <textarea
                rows="3"
                value={genreForm.description}
                onChange={(e) => setGenreForm({ ...genreForm, description: e.target.value })}
                placeholder="Características e historia del género musical..."
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn-primary-sm">
                {editingGenreId ? 'Actualizar Género' : 'Crear Género'}
              </button>
              {editingGenreId && (
                <button
                  type="button"
                  className="btn-outline-sm"
                  onClick={() => {
                    setEditingGenreId(null);
                    setGenreForm(emptyGenre);
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="admin-table-card">
          <h2>Listado de Géneros Musicales ({genres.length})</h2>
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Década</th>
                  <th>Descripción</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {genres.map((g) => (
                  <tr key={g._id}>
                    <td>
                      <strong>{g.name}</strong>
                    </td>
                    <td>{g.originDecade}</td>
                    <td>{g.description}</td>
                    <td className="table-actions">
                      <button onClick={() => handleEditGenre(g)} className="btn-secondary-sm">
                        Editar
                      </button>
                      <button onClick={() => handleDeleteGenre(g._id)} className="btn-danger-sm">
                        Borrar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

export default AdminGenres;
