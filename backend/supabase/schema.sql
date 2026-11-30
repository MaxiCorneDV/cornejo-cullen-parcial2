-- ============================================================================
-- SCRIPT SQL PARA SUPABASE (PostgreSQL)
-- Proyecto: Yukari Records - E-Commerce de Discos de Vinilo
-- Alumno: Cornejo Cullen | Aplicaciones Híbridas - Final
-- Instrucciones: Copiar y pegar este script en el "SQL Editor" de Supabase y darle a "Run".
-- ============================================================================

-- 1. Habilitar extensión para UUIDs (si no está habilitada)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Tabla de Usuarios (users)
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) >= 3),
  email TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabla de Géneros Musicales (genres)
CREATE TABLE IF NOT EXISTS public.genres (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  origin_decade TEXT NOT NULL DEFAULT '1970s',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabla de Discos de Vinilo (vinyls)
CREATE TABLE IF NOT EXISTS public.vinyls (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1940 AND year <= 2030),
  price NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  stock INTEGER NOT NULL DEFAULT 10 CHECK (stock >= 0),
  genre TEXT NOT NULL,
  cover_url TEXT NOT NULL,
  description TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT 'LP 12" 180g',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Desactivar RLS o crear políticas públicas para consumo desde el Backend API REST
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.genres DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.vinyls DISABLE ROW LEVEL SECURITY;

-- 6. Insertar Usuario Administrador Único (admin@vinilos.com / contraseña: 123456)
INSERT INTO public.users (name, email, password, role)
VALUES (
  'Administrador',
  'admin@vinilos.com',
  '$2a$10$X7G.e7rU5yC6f8H0zN1kO.9wM4lP2qR8sT0uV1wX2yZ3aB4cD5eF6',
  'admin'
)
ON CONFLICT (email) DO NOTHING;

-- 7. Insertar los 4 Géneros Musicales Iniciales
INSERT INTO public.genres (name, description, origin_decade)
VALUES
  ('Anime Soundtrack', 'Bandas sonoras originales de series y películas de animación japonesa en ediciones de colección.', '1990s'),
  ('Video Game OST', 'Música orquestal, electrónica y vocal de grandes videojuegos en prensajes especiales y box sets.', '2010s'),
  ('Alternative R&B', 'Sonidos oscuros, atmosféricos y vanguardistas de la trilogía original de mixtapes de The Weeknd.', '2010s'),
  ('Synthwave / R&B', 'Producciones conceptuales con sintetizadores retro-futuristas, dream pop y R&B cinematográfico.', '2020s')
ON CONFLICT (name) DO NOTHING;

-- 8. Insertar los 12 Discos de Vinilo Iniciales
INSERT INTO public.vinyls (title, artist, year, price, stock, genre, cover_url, description, format)
VALUES
  (
    'Berserk (Original Soundtrack)',
    'Susumu Hirasawa',
    1997,
    54000,
    8,
    'Anime Soundtrack',
    '/images/berserk.jpg',
    'Banda sonora original del mítico anime de fantasía oscura Berserk (1997), compuesta por Susumu Hirasawa. Incluye los temas icónicos Forces, Gatsu y Behelit en prensaje japonés remasterizado.',
    'LP 12" 180g Audiophile Edition'
  ),
  (
    'NieR:Automata (Original Soundtrack)',
    'Keiichi Okabe (MONACA)',
    2017,
    62000,
    6,
    'Video Game OST',
    '/images/nier-automata.jpg',
    'Edición oficial de Square Enix con las composiciones orquestales y vocales de Keiichi Okabe e interpretaciones de Emi Evans y J''Nique Nicole, incluyendo Weight of the World y City Ruins.',
    '2xLP 12" 180g Gatefold'
  ),
  (
    'Cyberpunk: Edgerunners (Original Series Soundtrack)',
    'Akira Yamaoka & Marcin Przybyłowicz',
    2022,
    58500,
    10,
    'Anime Soundtrack',
    '/images/cyberpunk-edgerunners.jpg',
    'Edición especial en vinilo amarillo neón de la serie de Studio Trigger y CD Projekt RED. Arte de portada exclusivo de Lucy e himnos electrónicos de Night City.',
    'LP 12" Neon Yellow Vinyl'
  ),
  (
    'Persona 3 Reload: Megamix',
    'Atlus Sound Team (Azumi Takahashi & Lotus Juice)',
    2024,
    59000,
    9,
    'Video Game OST',
    '/images/persona3-reload.webp',
    'Selección Megamix de la banda sonora de Persona 3 Reload en vinilo blanco translúcido con salpicaduras azules. Incluye It''s Going Down Now, Full Moon Full Life y Mass Destruction -Reload-.',
    'LP 12" Blue & White Splatter Vinyl'
  ),
  (
    'Stellar Blade (Collector''s Edition Soundtrack)',
    'Shift Up Sound Team & MONACA',
    2024,
    78000,
    5,
    'Video Game OST',
    '/images/stellar-blade.webp',
    'Box Set de colección de 4 vinilos con efecto splatter azul galáctico y obi strip. Recopila la banda sonora sci-fi completa de Stellar Blade bajo la dirección creativa de Hyung-Tae Kim.',
    '4xLP 12" Blue Splatter Box Set'
  ),
  (
    'One Last Kiss (Evangelion: 3.0+1.0)',
    'Hikaru Utada',
    2021,
    49500,
    11,
    'Anime Soundtrack',
    '/images/one-last-kiss.jpg',
    'Vinilo de 12 pulgadas con portada ilustrada de Rei Ayanami que reúne los temas principales de Rebuild of Evangelion interpretados por Hikaru Utada, incluyendo One Last Kiss y Beautiful World.',
    'LP 12" Edición Ilustrada Rei Ayanami'
  ),
  (
    'House of Balloons (10th Anniversary Edition)',
    'The Weeknd',
    2011,
    65000,
    7,
    'Alternative R&B',
    '/images/house-of-balloons.jpg',
    'Edición especial por el 10° aniversario del mixtape debut de The Weeknd con arte escultórico reimaginado por Daniel Arsham. Incluye High for This, Wicked Games y House of Balloons / Glass Table Girls.',
    '2xLP 12" Edición Daniel Arsham'
  ),
  (
    'Thursday (10th Anniversary Picture Disc)',
    'The Weeknd',
    2011,
    68000,
    6,
    'Alternative R&B',
    '/images/thursday.jpg',
    'Edición coleccionista 10° Aniversario de Thursday en doble Picture Disc ilustrado por el artista japonés Mr. Yanen. Incluye Lonely Star, The Zone (feat. Drake) y The Birds Pt. 1 & 2.',
    '2xLP 12" Picture Disc (Arte Mr. Yanen)'
  ),
  (
    'Echoes of Silence',
    'The Weeknd',
    2011,
    56000,
    9,
    'Alternative R&B',
    '/images/echoes-of-silence.png',
    'El capítulo final de la trilogía original de mixtapes de The Weeknd en doble vinilo de 180 gramos. Incluye D.D. (Dirty Diana), Montreal, Outside, XO / The Host e Initiation.',
    '2xLP 12" 180g Gatefold'
  ),
  (
    'After Hours (Collector''s Blood Splatter Edition)',
    'The Weeknd',
    2020,
    64000,
    10,
    'Synthwave / R&B',
    '/images/after-hours.png',
    'Cuarto álbum de estudio de The Weeknd en doble vinilo transparente con salpicaduras rojas. Incluye los éxitos globales Blinding Lights, Save Your Tears, Heartless y After Hours.',
    '2xLP 12" Clear w/ Red Blood Splatter'
  ),
  (
    'Dawn FM (Collector''s Edition)',
    'The Weeknd',
    2022,
    59500,
    12,
    'Synthwave / R&B',
    '/images/dawn-fm.jpg',
    'Álbum conceptual synth-pop narrado por Jim Carrey como una estación de radio hacia el más allá. Incluye Take My Breath, Sacrifice, Out of Time e Is There Someone Else?.',
    '2xLP 12" Edición Portada Alternativa'
  ),
  (
    'Hurry Up Tomorrow',
    'The Weeknd',
    2025,
    61000,
    14,
    'Synthwave / R&B',
    '/images/hurry-up-tomorrow.jpg',
    'El cierre épico de la trilogía moderna iniciada con After Hours y Dawn FM. Prensaje original en vinilo negro de alta fidelidad con producción electrónica y cinematográfica.',
    'LP 12" First Pressing Black Vinyl'
  );
