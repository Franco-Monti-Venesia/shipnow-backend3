import { deliveryService } from '../services/delivery.service.js';

export const getAll = async (req, res, next) => {
  try {
    const filters = {};
    if (req.query.status) filters.status = req.query.status;
    if (req.query.driver) filters.driver = req.query.driver;
    const result = await deliveryService.getAll(req.pagination, filters);
    res.json({ status: 'success', ...result });
  } catch (e) { next(e); }
};

export const getById = async (req, res, next) => {
  try {
    const delivery = await deliveryService.getById(req.params.did);
    res.json({ status: 'success', delivery });
  } catch (e) { next(e); }
};

export const create = async (req, res, next) => {
  try {
    const delivery = await deliveryService.create(req.body);
    res.status(201).json({ status: 'success', delivery });
  } catch (e) { next(e); }
};

export const updateStatus = async (req, res, next) => {
  try {
    const delivery = await deliveryService.updateStatus(req.params.did, req.body.status);
    res.json({ status: 'success', delivery });
  } catch (e) { next(e); }
};

export const remove = async (req, res, next) => {
  try {
    await deliveryService.delete(req.params.did);
    res.json({ status: 'success', message: 'Entrega eliminada' });
  } catch (e) { next(e); }
};
