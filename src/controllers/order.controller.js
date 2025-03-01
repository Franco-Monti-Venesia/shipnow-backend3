import orderService from '../services/order.service.js';

export const getAll = async (req, res) => {
  try {
    const orders = await orderService.getAll();
    res.json({ status: 'success', payload: orders });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const getById = async (req, res) => {
  try {
    const order = await orderService.getById(req.params.oid);
    res.json({ status: 'success', payload: order });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const create = async (req, res) => {
  try {
    const result = await orderService.create(req.body);
    res.status(201).json({ status: 'success', payload: result });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const order = await orderService.updateStatus(req.params.oid, req.body.status);
    res.json({ status: 'success', payload: order });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const remove = async (req, res) => {
  try {
    await orderService.delete(req.params.oid);
    res.json({ status: 'success', message: 'Pedido eliminado' });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};
