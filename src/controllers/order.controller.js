import orderService from '../services/order.service.js';

export const getAll = async (req, res, next) => {
  try {
    const orders = await orderService.getAll();
    res.json({ status: 'success', payload: orders });
  } catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    const order = await orderService.getById(req.params.oid);
    res.json({ status: 'success', payload: order });
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const result = await orderService.create(req.body);
    res.status(201).json({ status: 'success', payload: result });
  } catch (err) { next(err); }
};

export const updateStatus = async (req, res, next) => {
  try {
    const order = await orderService.updateStatus(req.params.oid, req.body.status);
    res.json({ status: 'success', payload: order });
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await orderService.delete(req.params.oid);
    res.json({ status: 'success', message: 'Pedido eliminado' });
  } catch (err) { next(err); }
};
