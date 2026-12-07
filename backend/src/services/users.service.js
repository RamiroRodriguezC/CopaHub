import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/UsersModel.js';
import Team from '../models/TeamsModel.js';
import { AppError } from '../utils/AppError.js';
import { ErrorType } from '../constants/errorTypes.js';
import Tournament from '../models/TournamentsModel.js';
import { requireDB } from '../config/db.js';
import { isValidEmail, isValidPhone } from '../utils/validation.js';

const EXCLUDED = '-hashedPassword';

const validate = (data, isUpdate = false) => {
  const errors = [];

  if (!isUpdate || data.name !== undefined) {
    if (!data.name || typeof data.name !== 'string') errors.push('name es requerido');
    else if (data.name.trim().length > 60) errors.push('name no puede superar los 60 caracteres');
  }
  if (!isUpdate || data.lastName !== undefined) {
    if (!data.lastName || typeof data.lastName !== 'string') errors.push('lastName es requerido');
    else if (data.lastName.trim().length > 60) errors.push('lastName no puede superar los 60 caracteres');
  }
  if (data.phoneNumber !== undefined && data.phoneNumber !== '') {
    if (!isValidPhone(data.phoneNumber)) {
      errors.push('phoneNumber debe contener solo números (entre 6 y 20 dígitos)');
    }
  }
  if (data.bio !== undefined && typeof data.bio === 'string' && data.bio.length > 300) {
    errors.push('bio no puede superar los 300 caracteres');
  }
  if (!isUpdate || data.email !== undefined) {
    if (!data.email) errors.push('email es requerido');
    else if (!isValidEmail(data.email)) errors.push('email no tiene un formato válido');
  }
  if (!isUpdate || data.dateOfBirth !== undefined) {
    if (!data.dateOfBirth) errors.push('dateOfBirth es requerido');
    else if (isNaN(Date.parse(data.dateOfBirth))) errors.push('dateOfBirth no es una fecha válida');
  }
  if (!isUpdate || data.username !== undefined) {
    if (!data.username || typeof data.username !== 'string') errors.push('username es requerido');
    else if (data.username.length < 3) errors.push('username debe tener al menos 3 caracteres');
  }
  if (!isUpdate || data.hashedPassword !== undefined) {
    if (!data.hashedPassword) errors.push('hashedPassword es requerido');
  }

  return errors;
};

export const findAll = async () => {
  requireDB();
  return User.find({ isDeleted: false }).select(EXCLUDED);
};

export const findById = async (id) => {
  requireDB();
  return User.findOne({ _id: id, isDeleted: false }).select(EXCLUDED);
};

export const findByEmail = async (email) => {
  requireDB();
  return User.findOne({ email, isDeleted: false });
};

export const create = async (data) => {
  requireDB();

  const errors = validate(data);
  if (errors.length) throw new AppError(ErrorType.VALIDATION_ERROR, errors.join('; '));

  // El alta pública nunca puede asignar roles privilegiados (evita auto-registrarse como ADMIN)
  data.globalRole = 'USER';

  const exists = await User.findOne({ email: data.email });
  if (exists) throw new AppError(ErrorType.CONFLICT, 'El email ya está registrado');

  const existingUser = await User.findOne({ username: data.username });
  if (existingUser) throw new AppError(ErrorType.CONFLICT, 'El nombre de usuario ya está registrado');

  const salt = await bcrypt.genSalt(10);
  data.hashedPassword = await bcrypt.hash(data.hashedPassword, salt);

  const user = await User.create(data);
  return User.findById(user._id).select(EXCLUDED);
};

export const update = async (id, data, requester) => {
  requireDB();

  const errors = validate(data, true);
  if (errors.length) throw new AppError(ErrorType.VALIDATION_ERROR, errors.join('; '));

  // Un usuario no puede cambiar su propio rol: solo un admin puede hacerlo
  if (data.globalRole !== undefined && requester?.globalRole !== 'ADMIN') {
    throw new AppError(ErrorType.FORBIDDEN, 'No puedes modificar tu rol de usuario.');
  }

  if (data.email) {
    const dup = await User.findOne({ email: data.email, _id: { $ne: id } });
    if (dup) throw new AppError(ErrorType.CONFLICT, 'El email ya está registrado por otro usuario');
  }
  if (data.username) {
    const dup = await User.findOne({ username: data.username, _id: { $ne: id } });
    if (dup) throw new AppError(ErrorType.CONFLICT, 'El nombre de usuario ya está registrado por otro usuario');
  }

  if (data.hashedPassword) {
    const salt = await bcrypt.genSalt(10);
    data.hashedPassword = await bcrypt.hash(data.hashedPassword, salt);
  }

  const user = await User.findByIdAndUpdate(id, data, { new: true, runValidators: true }).select(EXCLUDED);
  if (!user) throw new AppError(ErrorType.USER_NOT_FOUND, 'User not found');
  return user;
};

export const findUserTournaments = async (userId) => {
  requireDB();
  const user = await User.findById(userId).select('tournaments');
  if (!user) throw new AppError(ErrorType.USER_NOT_FOUND);
  const ids = (user.tournaments || []).map(t => t.tournamentId);

  const orConditions = [
    { _id: { $in: ids } },
    { organizerId: userId },
    { 'moderators.userId': userId },
  ];

  if (mongoose.Types.ObjectId.isValid(userId)) {
    const userObjId = new mongoose.Types.ObjectId(userId);
    orConditions.push({ organizerId: userObjId });
    orConditions.push({ 'moderators.userId': userObjId });
  }

  return Tournament.find({
    $or: orConditions,
    isDeleted: false,
  });
};

export const findUserTeams = async (userId) => {
  requireDB();
  const user = await User.findById(userId).select('teams');
  if (!user) throw new AppError(ErrorType.USER_NOT_FOUND);
  const ids = user.teams.map(t => t.teamId);
  if (ids.length === 0) return [];
  return Team.find({ _id: { $in: ids }, isDeleted: false });
};

export const validatePassword = async (password, usuario) => {
  return bcrypt.compare(password, usuario.hashedPassword);
};

export const generateToken = (usuario) => {
  const payload = {
    id: usuario._id,
    email: usuario.email,
    username: usuario.username,
    globalRole: usuario.globalRole
  };

  return jwt.sign(
    payload,
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
  );
};
