import { userService } from '../services/user.service.js';
import logger from '../config/logger.js';

export const getAll = async (req, res, next) => {
  try {
    const result = await userService.getAll(req.pagination);
    res.json({ 
      status: 'success', 
      ...result,
      payload: result.docs || result 
    });
  } catch (e) { next(e); }
};

export const getById = async (req, res, next) => {
  try {
    const user = await userService.getById(req.params.uid);
    res.json({ 
      status: 'success', 
      user,
      payload: user 
    });
  } catch (e) { next(e); }
};

export const create = async (req, res, next) => {
  try {
    const user = await userService.create(req.body);
    logger.info(`Usuario creado: ${user.email}`);
    res.status(201).json({ 
      status: 'success', 
      user,
      payload: user 
    });
  } catch (e) { next(e); }
};

export const remove = async (req, res, next) => {
  try {
    await userService.delete(req.params.uid);
    res.json({ status: 'success', message: 'Usuario eliminado' });
  } catch (e) { next(e); }
};