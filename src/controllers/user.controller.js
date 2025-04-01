import userService from '../services/user.service.js';

export const getAll = async (req, res, next) => {
  try {
    const users = await userService.getAll();
    res.json({ status: 'success', payload: users });
  } catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    const user = await userService.getById(req.params.uid);
    res.json({ status: 'success', payload: user });
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const user = await userService.create(req.body);
    res.status(201).json({ status: 'success', payload: user });
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await userService.delete(req.params.uid);
    res.json({ status: 'success', message: 'Usuario eliminado' });
  } catch (err) { next(err); }
};
