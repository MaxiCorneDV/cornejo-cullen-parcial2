import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function Profile() {
  const { user, isAdmin, updateProfile, logout } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    confirmPassword: ''
  });
  const [feedback, setFeedback] = useState({ type: '', message: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || '',
        email: user.email || ''
      }));
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const validateProfileForm = () => {
    if (!formData.name || formData.name.trim().length < 3) {
      setFeedback({ type: 'error', message: 'El nombre debe tener al menos 3 caracteres.' });
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setFeedback({ type: 'error', message: 'Ingresá un correo electrónico válido.' });
      return false;
    }
    if (formData.password && formData.password.length < 6) {
      setFeedback({
        type: 'error',
        message: 'La nueva contraseña debe tener al menos 6 caracteres.'
      });
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setFeedback({ type: 'error', message: 'Las contraseñas no coinciden.' });
      return false;
    }
    return true;
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    if (!validateProfileForm()) return;

    try {
      setSaving(true);
      const payload = {
        name: formData.name.trim(),
        email: formData.email.trim()
      };
      if (formData.password) {
        payload.password = formData.password;
      }
      await updateProfile(payload);
      setFeedback({ type: 'success', message: 'Tu perfil fue actualizado correctamente.' });
      setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
      setIsEditing(false);
    } catch (err) {
      setFeedback({ type: 'error', message: err.message || 'No se pudo actualizar el perfil.' });
    } finally {
      setSaving(false);
    }
  };

  const formattedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('es-AR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : 'Miembro activo';

  return (
    <section className="profile-container">
      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar">
            {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </div>
          <div className="profile-title-box">
            <span className={`role-badge ${isAdmin ? 'role-admin' : 'role-user'}`}>
              {isAdmin ? 'Administrador' : 'Usuario Registrado'}
            </span>
            <h1>{user?.name}</h1>
            <p className="profile-email">{user?.email}</p>
          </div>
          <div style={{ marginLeft: 'auto' }}>
            <button
              type="button"
              className={isEditing ? 'btn-outline-sm' : 'btn-primary-sm'}
              onClick={() => {
                setIsEditing((prev) => !prev);
                setFeedback({ type: '', message: '' });
                setFormData({
                  name: user?.name || '',
                  email: user?.email || '',
                  password: '',
                  confirmPassword: ''
                });
              }}
            >
              {isEditing ? 'Cancelar Edición' : '✏️ Editar Perfil'}
            </button>
          </div>
        </div>

        {feedback.message && (
          <div className={feedback.type === 'error' ? 'alert-error' : 'alert-success'}>
            {feedback.message}
          </div>
        )}

        {isEditing ? (
          <form onSubmit={handleSaveProfile} className="profile-edit-form" noValidate>
            <h2>Editar Datos de Mi Cuenta</h2>
            <div className="profile-edit-grid">
              <div className="form-group">
                <label htmlFor="profile-name">Nombre completo</label>
                <input
                  id="profile-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Tu nombre completo"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-email">Correo electrónico</label>
                <input
                  id="profile-email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="tu@email.com"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-password">
                  Nueva contraseña <small>(opcional, dejar vacío para mantener la actual)</small>
                </label>
                <input
                  id="profile-password"
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Mínimo 6 caracteres"
                />
              </div>

              <div className="form-group">
                <label htmlFor="profile-confirm">Confirmar nueva contraseña</label>
                <input
                  id="profile-confirm"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Repetir nueva contraseña"
                />
              </div>
            </div>

            <div className="form-actions" style={{ marginTop: '1rem' }}>
              <button type="submit" className="btn-primary-sm" disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
              <button
                type="button"
                className="btn-outline-sm"
                onClick={() => setIsEditing(false)}
              >
                Cancelar
              </button>
            </div>
          </form>
        ) : (
          <div className="profile-details-grid">
            <div className="profile-detail-item">
              <span className="detail-label">Nombre completo</span>
              <span className="detail-value">{user?.name}</span>
            </div>

            <div className="profile-detail-item">
              <span className="detail-label">Correo electrónico</span>
              <span className="detail-value">{user?.email}</span>
            </div>

            <div className="profile-detail-item">
              <span className="detail-label">Rol de cuenta</span>
              <span className="detail-value">{isAdmin ? 'Admin (Acceso CRUD)' : 'Cliente'}</span>
            </div>

            <div className="profile-detail-item">
              <span className="detail-label">Miembro desde</span>
              <span className="detail-value">{formattedDate}</span>
            </div>
          </div>
        )}

        <div className="profile-actions">
          <Link to="/" className="btn-primary-sm">
            Explorar Catálogo
          </Link>
          <Link to="/cart" className="btn-secondary-sm">
            Mi Carrito ({totalItems})
          </Link>
          {isAdmin && (
            <>
              <Link to="/admin/vinyls" className="btn-secondary-sm">
                Admin Vinilos
              </Link>
              <Link to="/admin/genres" className="btn-secondary-sm">
                Admin Géneros
              </Link>
            </>
          )}
          <button type="button" onClick={handleLogout} className="btn-danger-sm">
            Cerrar Sesión
          </button>
        </div>
      </div>
    </section>
  );
}

export default Profile;
