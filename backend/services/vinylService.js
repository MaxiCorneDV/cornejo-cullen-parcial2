import Vinyl from '../schemas/vinylSchema.js';
import { isSupabaseConfigured, supabaseRest, mapVinylFromSupabase } from '../config/supabase.js';

export const getAllVinylsService = async (filters = {}) => {
  if (isSupabaseConfigured()) {
    const params = ['select=*', 'order=created_at.desc'];
    if (filters.genre && filters.genre !== 'Todos') {
      params.push(`genre=eq.${encodeURIComponent(filters.genre)}`);
    }
    if (filters.search) {
      const s = encodeURIComponent(`*${filters.search}*`);
      params.push(`or=(title.ilike.${s},artist.ilike.${s})`);
    }
    const rows = await supabaseRest('vinyls', { query: params.join('&') });
    return (rows || []).map(mapVinylFromSupabase);
  }

  const query = {};
  if (filters.genre && filters.genre !== 'Todos') {
    query.genre = filters.genre;
  }
  if (filters.search) {
    query.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { artist: { $regex: filters.search, $options: 'i' } }
    ];
  }
  return await Vinyl.find(query).sort({ createdAt: -1 });
};

export const getVinylByIdService = async (id) => {
  if (isSupabaseConfigured()) {
    const row = await supabaseRest('vinyls', {
      query: `id=eq.${encodeURIComponent(id)}&select=*`,
      single: true
    });
    return mapVinylFromSupabase(row);
  }
  return await Vinyl.findById(id);
};

export const createVinylService = async (vinylData) => {
  if (isSupabaseConfigured()) {
    const payload = {
      title: vinylData.title,
      artist: vinylData.artist,
      year: Number(vinylData.year),
      price: Number(vinylData.price),
      stock: Number(vinylData.stock ?? 10),
      genre: vinylData.genre,
      cover_url: vinylData.coverUrl || vinylData.cover_url,
      description: vinylData.description,
      format: vinylData.format || 'LP 12" 180g'
    };
    const row = await supabaseRest('vinyls', {
      method: 'POST',
      body: payload,
      single: true
    });
    return mapVinylFromSupabase(row);
  }

  const vinyl = new Vinyl(vinylData);
  return await vinyl.save();
};

export const updateVinylService = async (id, vinylData) => {
  if (isSupabaseConfigured()) {
    const payload = {
      title: vinylData.title,
      artist: vinylData.artist,
      year: Number(vinylData.year),
      price: Number(vinylData.price),
      stock: Number(vinylData.stock ?? 10),
      genre: vinylData.genre,
      cover_url: vinylData.coverUrl || vinylData.cover_url,
      description: vinylData.description,
      format: vinylData.format || 'LP 12" 180g',
      updated_at: new Date().toISOString()
    };
    const row = await supabaseRest('vinyls', {
      method: 'PATCH',
      query: `id=eq.${encodeURIComponent(id)}`,
      body: payload,
      single: true
    });
    return mapVinylFromSupabase(row);
  }

  return await Vinyl.findByIdAndUpdate(id, vinylData, { new: true, runValidators: true });
};

export const deleteVinylService = async (id) => {
  if (isSupabaseConfigured()) {
    const row = await supabaseRest('vinyls', {
      method: 'DELETE',
      query: `id=eq.${encodeURIComponent(id)}`,
      single: true
    });
    return mapVinylFromSupabase(row);
  }
  return await Vinyl.findByIdAndDelete(id);
};
