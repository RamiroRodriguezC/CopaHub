import handle from '../utils/handle.js';
import * as tournamentsService from '../services/tournamentsService.js';
import * as matchesService from '../services/matchesService.js';
import * as fixtureService from '../services/fixtureService.js';
import { AppError } from '../utils/AppError.js';
import { ErrorType } from '../constants/errorTypes.js';

export const getAll = handle(async (req) => {
  const { status } = req.query;
  const data = await tournamentsService.findAll({ status });
  return { data, count: data.length };
});

export const getById = handle(async (req) => {
  const data = await tournamentsService.findById(req.params.id);
  if (!data) throw new AppError(ErrorType.TOURNAMENT_NOT_FOUND);
  return { data };
});

export const create = handle(async (req) => {
  const data = await tournamentsService.create({ ...req.body, organizerId: req.user.id });
  return { data };
});

export const update = handle(async (req) => {
  const data = await tournamentsService.update(req.params.id, req.body);
  return { data };
});

export const updateStatus = handle(async (req) => {
  const data = await tournamentsService.updateStatus(req.params.id, req.body.status, {
    actorId: req.user.id,
    champion: req.body.champion,
  });
  return { data };
});

export const getParticipants = handle(async (req) => {
  const data = await tournamentsService.findParticipants(req.params.id);
  return { data, count: data.length };
});

export const postParticipant = handle(async (req) => {
  const data = await tournamentsService.addParticipant(req.params.id, req.body, { actorId: req.user.id });
  return { data, count: data.length };
});

export const getRounds = handle(async (req) => {
  const data = await tournamentsService.findRounds(req.params.id);
  return { data, count: data.length };
});

export const postRound = handle(async (req) => {
  const data = await tournamentsService.addRound(req.params.id, req.body);
  return { data, count: data.length };
});

export const getApplications = handle(async (req) => {
  const data = await tournamentsService.findApplications(req.params.id);
  return { data, count: data.length };
});

export const generateFixture = handle(async (req) => {
  const data = await fixtureService.generateFixture(req.params.id, req.body);
  return { data };
});

export const getTournamentFields = handle(async (req) => {
  const data = await tournamentsService.findFields(req.params.id);
  return { data, count: data.length };
});

export const getMatches = handle(async (req) => {
  const data = await matchesService.findByTournament(req.params.id);
  return { data, count: data.length };
});

export const postTournamentField = handle(async (req) => {
  const data = await tournamentsService.addField(req.params.id, req.body);
  return { data };
});

export const putTournamentField = handle(async (req) => {
  const data = await tournamentsService.updateTournamentField(req.params.id, req.params.fieldId, req.body);
  return { data };
});

export const deleteTournamentField = handle(async (req) => {
  const data = await tournamentsService.removeTournamentField(req.params.id, req.params.fieldId);
  return { data, message: 'Cancha eliminada correctamente' };
});

export const getModerators = handle(async (req) => {
  const data = await tournamentsService.findModerators(req.params.id);
  return { data, count: data.length };
});

export const postModerator = handle(async (req) => {
  const data = await tournamentsService.addModerator(req.params.id, req.body, { actorId: req.user.id });
  return { data, message: 'Moderador agregado correctamente' };
});

export const deleteModerator = handle(async (req) => {
  const data = await tournamentsService.removeModerator(req.params.id, req.params.userId, { actorId: req.user.id });
  return { data, message: 'Moderador revocado correctamente' };
});
