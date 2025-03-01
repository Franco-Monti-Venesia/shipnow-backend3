import userService from '../services/user.service.js';

export const getAll = async (req, res) => {
  try {
    const users = await userService.getAll();
    res.json({ status: 'success', payload: users });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const getById = async (req, res) => {
  try {
    const user = await userService.getById(req.params.uid);
    res.json({ status: 'success', payload: user });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const create = async (req, res) => {
  try {
    const user = await userService.create(req.body);
    res.status(201).json({ status: 'success', payload: user });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const remove = async (req, res) => {
  try {
    await userService.delete(req.params.uid);
    res.json({ status: 'success', message: 'Usuario eliminado' });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};
