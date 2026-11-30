import User from '../schemas/userSchema.js';
import { isSupabaseConfigured, supabaseRest, mapUserFromSupabase } from '../config/supabase.js';

export const getAllUsersService = async () => {
  if (isSupabaseConfigured()) {
    const rows = await supabaseRest('users', {
      query: 'select=id,name,email,role,created_at&order=created_at.desc'
    });
    return (rows || []).map(mapUserFromSupabase);
  }
  return await User.find().select('-password').sort({ createdAt: -1 });
};

export const getUserByIdService = async (id) => {
  if (isSupabaseConfigured()) {
    const row = await supabaseRest('users', {
      query: `id=eq.${encodeURIComponent(id)}&select=id,name,email,role,created_at`,
      single: true
    });
    return mapUserFromSupabase(row);
  }
  return await User.findById(id).select('-password');
};

export const deleteUserService = async (id) => {
  if (isSupabaseConfigured()) {
    const row = await supabaseRest('users', {
      method: 'DELETE',
      query: `id=eq.${encodeURIComponent(id)}`,
      single: true
    });
    return mapUserFromSupabase(row);
  }
  return await User.findByIdAndDelete(id);
};
