import Genre from '../schemas/genreSchema.js';
import { isSupabaseConfigured, supabaseRest, mapGenreFromSupabase } from '../config/supabase.js';

export const getAllGenresService = async () => {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest('genres', { query: 'select=*&order=name.asc' });
    return (rows || []).map(mapGenreFromSupabase);
  }
  return await Genre.find().sort({ name: 1 });
};

export const getGenreByIdService = async (id) => {
  if (isSupabaseConfigured()) {
    const row = await supabaseRest('genres', {
      query: `id=eq.${encodeURIComponent(id)}&select=*`,
      single: true
    });
    return mapGenreFromSupabase(row);
  }
  return await Genre.findById(id);
};

export const createGenreService = async (genreData) => {
  if (isSupabaseConfigured()) {
    const payload = {
      name: genreData.name,
      description: genreData.description,
      origin_decade: genreData.originDecade || genreData.origin_decade || '1970s'
    };
    const row = await supabaseRest('genres', {
      method: 'POST',
      body: payload,
      single: true
    });
    return mapGenreFromSupabase(row);
  }

  const genre = new Genre(genreData);
  return await genre.save();
};

export const updateGenreService = async (id, genreData) => {
  if (isSupabaseConfigured()) {
    const payload = {
      name: genreData.name,
      description: genreData.description,
      origin_decade: genreData.originDecade || genreData.origin_decade || '1970s',
      updated_at: new Date().toISOString()
    };
    const row = await supabaseRest('genres', {
      method: 'PATCH',
      query: `id=eq.${encodeURIComponent(id)}`,
      body: payload,
      single: true
    });
    return mapGenreFromSupabase(row);
  }

  return await Genre.findByIdAndUpdate(id, genreData, { new: true, runValidators: true });
};

export const deleteGenreService = async (id) => {
  if (isSupabaseConfigured()) {
    const row = await supabaseRest('genres', {
      method: 'DELETE',
      query: `id=eq.${encodeURIComponent(id)}`,
      single: true
    });
    return mapGenreFromSupabase(row);
  }
  return await Genre.findByIdAndDelete(id);
};
