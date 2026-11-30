import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../schemas/userSchema.js';
import { isSupabaseConfigured, supabaseRest } from '../config/supabase.js';

const signToken = (userObj) => {
  const secret = process.env.JWT_SECRET || 'clave_secreta_parcial2_aplicaciones_hibridas_2026';
  const id = userObj._id || userObj.id;
  return jwt.sign(
    { id, email: userObj.email, role: userObj.role, name: userObj.name },
    secret,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );
};

export const registerUserService = async ({ name, email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  if (isSupabaseConfigured()) {
    const existing = await supabaseRest('users', {
      query: `email=eq.${encodeURIComponent(normalizedEmail)}&select=*`,
      single: true
    });
    if (existing) {
      throw new Error('El email ya está registrado.');
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const created = await supabaseRest('users', {
      method: 'POST',
      body: {
        name: name.trim(),
        email: normalizedEmail,
        password: hashedPassword,
        role: 'user'
      },
      single: true
    });

    const token = signToken(created);
    return {
      token,
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        createdAt: created.created_at
      }
    };
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new Error('El email ya está registrado.');
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  // Todo usuario registrado desde la plataforma recibe siempre rol 'user' (nunca 'admin')
  const newUser = new User({
    name: name.trim(),
    email: normalizedEmail,
    password: hashedPassword,
    role: 'user'
  });

  await newUser.save();

  const token = signToken(newUser);

  return {
    token,
    user: {
      id: newUser._id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      createdAt: newUser.createdAt
    }
  };
};

export const loginUserService = async ({ email, password }) => {
  const normalizedEmail = email.toLowerCase().trim();

  if (isSupabaseConfigured()) {
    const user = await supabaseRest('users', {
      query: `email=eq.${encodeURIComponent(normalizedEmail)}&select=*`,
      single: true
    });
    if (!user) {
      throw new Error('Credenciales inválidas.');
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      throw new Error('Credenciales inválidas.');
    }

    const token = signToken(user);
    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at
      }
    };
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new Error('Credenciales inválidas.');
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new Error('Credenciales inválidas.');
  }

  const token = signToken(user);

  return {
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt
    }
  };
};

export const updateProfileService = async (userId, { name, email, password }) => {
  const normalizedEmail = email ? email.toLowerCase().trim() : undefined;

  if (isSupabaseConfigured()) {
    const currentUser = await supabaseRest('users', {
      query: `id=eq.${encodeURIComponent(userId)}&select=*`,
      single: true
    });
    if (!currentUser) {
      throw new Error('Usuario no encontrado.');
    }

    if (normalizedEmail && normalizedEmail !== currentUser.email) {
      const emailTaken = await supabaseRest('users', {
        query: `email=eq.${encodeURIComponent(normalizedEmail)}&select=id`,
        single: true
      });
      if (emailTaken && emailTaken.id !== userId) {
        throw new Error('El correo electrónico ya está en uso por otra cuenta.');
      }
    }

    const updatePayload = {
      name: name ? name.trim() : currentUser.name,
      email: normalizedEmail || currentUser.email,
      updated_at: new Date().toISOString()
    };

    if (password && password.trim().length > 0) {
      const salt = await bcrypt.genSalt(10);
      updatePayload.password = await bcrypt.hash(password, salt);
    }

    const updated = await supabaseRest('users', {
      method: 'PATCH',
      query: `id=eq.${encodeURIComponent(userId)}`,
      body: updatePayload,
      single: true
    });

    const token = signToken(updated);
    return {
      token,
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        createdAt: updated.created_at
      }
    };
  }

  const currentUser = await User.findById(userId);
  if (!currentUser) {
    throw new Error('Usuario no encontrado.');
  }

  if (normalizedEmail && normalizedEmail !== currentUser.email) {
    const emailTaken = await User.findOne({ email: normalizedEmail });
    if (emailTaken && String(emailTaken._id) !== String(userId)) {
      throw new Error('El correo electrónico ya está en uso por otra cuenta.');
    }
    currentUser.email = normalizedEmail;
  }

  if (name && name.trim()) {
    currentUser.name = name.trim();
  }

  if (password && password.trim().length > 0) {
    const salt = await bcrypt.genSalt(10);
    currentUser.password = await bcrypt.hash(password, salt);
  }

  await currentUser.save();

  const token = signToken(currentUser);

  return {
    token,
    user: {
      id: currentUser._id,
      name: currentUser.name,
      email: currentUser.email,
      role: currentUser.role,
      createdAt: currentUser.createdAt
    }
  };
};
