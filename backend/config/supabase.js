import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL ? process.env.SUPABASE_URL.trim().replace(/\/$/, '') : '';
const supabaseKey = process.env.SUPABASE_KEY ? process.env.SUPABASE_KEY.trim() : '';

export const isSupabaseConfigured = () => {
  return (
    Boolean(supabaseUrl && supabaseKey) &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('tu-proyecto.supabase.co')
  );
};

// Cliente REST ligero para Supabase (compatible con @supabase/supabase-js y sin requerir reinstalar paquetes si aún no corrieron npm install)
export const supabaseRest = async (table, { method = 'GET', query = '', body = null, single = false } = {}) => {
  const url = `${supabaseUrl}/rest/v1/${table}${query ? `?${query}` : ''}`;
  const headers = {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation'
  };

  const response = await fetch(url, {
    method,
    headers,
    ...(body ? { body: JSON.stringify(body) } : {})
  });

  if (!response.ok) {
    let errText = await response.text();
    try {
      const errJson = JSON.parse(errText);
      errText = errJson.message || errJson.details || errText;
    } catch {
      // ignore
    }
    throw new Error(errText || `Error de Supabase (${response.status})`);
  }

  if (response.status === 204) return null;
  const data = await response.json();
  if (single) {
    return Array.isArray(data) ? data[0] || null : data;
  }
  return data;
};

// Normalizadores para mantener compatibilidad total con el Frontend (_id, camelCase)
export const mapVinylFromSupabase = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    artist: row.artist,
    year: Number(row.year),
    price: Number(row.price),
    stock: Number(row.stock),
    genre: row.genre,
    coverUrl: row.cover_url ?? row.coverUrl,
    description: row.description,
    format: row.format || 'LP 12" 180g',
    createdAt: row.created_at || row.createdAt
  };
};

export const mapGenreFromSupabase = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    description: row.description,
    originDecade: row.origin_decade ?? row.originDecade ?? '1970s',
    createdAt: row.created_at || row.createdAt
  };
};

export const mapUserFromSupabase = (row) => {
  if (!row) return null;
  return {
    _id: row.id,
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    createdAt: row.created_at || row.createdAt
  };
};
