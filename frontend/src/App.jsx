import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import VinylDetail from './pages/VinylDetail';
import Cart from './pages/Cart';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminVinyls from './pages/AdminVinyls';
import AdminGenres from './pages/AdminGenres';
import Profile from './pages/Profile';
import Error404 from './pages/404';
import './App.css';

function App() {
  return (
    <div className="app-container">
      <Navbar />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/vinyl/:id" element={<VinylDetail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/profile"
            element={
              <ProtectedRoute adminOnly={false}>
                <Profile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <Navigate to="/admin/vinyls" replace />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/vinyls"
            element={
              <ProtectedRoute>
                <AdminVinyls />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/genres"
            element={
              <ProtectedRoute>
                <AdminGenres />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Error404 />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

export default App;
