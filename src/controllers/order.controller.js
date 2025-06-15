import { orderService } from '../services/order.service.js';

export const getAll = async (req, res, next) => {
  try {
    const filters = {};
    if (req.query.status)   filters.status   = req.query.status;
    if (req.query.customer) filters.customer = req.query.customer;
    const result = await orderService.getAll(req.pagination, filters);
    res.json({ 
      status: 'success', 
      ...result,
      payload: result.docs || result 
    });
  } catch (e) { next(e); }
};

export const getById = async (req, res, next) => {
  try {
    const order = await orderService.getById(req.params.oid);
    res.json({ 
      status: 'success', 
      order,
      payload: order 
    });
  } catch (e) { next(e); }
};

export const create = async (req, res, next) => {
  try {
    const result = await orderService.create(req.body);
    const order = result.order || result;
    const orderData = typeof order.toObject === 'function' ? order.toObject() : order;

    res.status(201).json({ 
      status: 'success', 
      ...result,
      order,
      payload: {
        ...orderData,
        order
      }
    });
  } catch (e) { next(e); }
};

export const updateStatus = async (req, res, next) => {
  try {
    const order = await orderService.updateStatus(req.params.oid, req.body.status);
    res.json({ 
      status: 'success', 
      order,
      payload: order 
    });
  } catch (e) { next(e); }
};

export const remove = async (req, res, next) => {
  try {
    await orderService.delete(req.params.oid);
    res.json({ status: 'success', message: 'Pedido eliminado' });
  } catch (e) { next(e); }
};