import mongoose from 'mongoose';
import { isSupabaseConfigured } from './supabase.js';

export const connectDB = async () => {
  if (isSupabaseConfigured()) {
    console.log('✅ Conectado a Supabase (PostgreSQL) correctamente');
    return;
  }

  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vinilos_ecommerce';
    await mongoose.connect(uri);
    console.log('✅ Conectado a MongoDB correctamente');
  } catch (error) {
    console.error('❌ Error al conectar a la base de datos:', error.message);
    process.exit(1);
  }
};
