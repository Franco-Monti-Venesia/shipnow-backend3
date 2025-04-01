import deliveryService from '../services/delivery.service.js';

export const getAll = async (req, res, next) => {
  try {
    const deliveries = await deliveryService.getAll();
    res.json({ status: 'success', payload: deliveries });
  } catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    const delivery = await deliveryService.getById(req.params.did);
    res.json({ status: 'success', payload: delivery });
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const delivery = await deliveryService.create(req.body);
    res.status(201).json({ status: 'success', payload: delivery });
  } catch (err) { next(err); }
};

export const updateStatus = async (req, res, next) => {
  try {
    const delivery = await deliveryService.updateStatus(req.params.did, req.body.status);
    res.json({ status: 'success', payload: delivery });
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await deliveryService.delete(req.params.did);
    res.json({ status: 'success', message: 'Entrega eliminada' });
  } catch (err) { next(err); }
};
