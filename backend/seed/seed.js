import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { connectDB } from '../config/db.js';
import Vinyl from '../schemas/vinylSchema.js';
import Genre from '../schemas/genreSchema.js';
import User from '../schemas/userSchema.js';
import { initialVinyls, initialGenres } from './seedData.js';

dotenv.config();

const runSeed = async () => {
  await connectDB();

  await Genre.deleteMany({});
  await Vinyl.deleteMany({});

  await Genre.insertMany(initialGenres);
  await Vinyl.insertMany(initialVinyls);

  const adminEmail = 'admin@vinilos.com';
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const hashedPassword = await bcrypt.hash('123456', 10);
    await User.create({
      name: 'Admin Vinilos',
      email: adminEmail,
      password: hashedPassword,
      role: 'admin'
    });
  }

  console.log('✅ Base de datos poblada con 12 discos de vinilo, 6 géneros y usuario admin (admin@vinilos.com / 123456)');
  process.exit(0);
};

runSeed().catch((err) => {
  console.error(err);
  process.exit(1);
});
