import productService from '../services/product.service.js';

export const getAll = async (req, res) => {
  try {
    const products = await productService.getAll();
    res.json({ status: 'success', payload: products });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const getById = async (req, res) => {
  try {
    const product = await productService.getById(req.params.pid);
    res.json({ status: 'success', payload: product });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const create = async (req, res) => {
  try {
    const product = await productService.create(req.body);
    res.status(201).json({ status: 'success', payload: product });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const update = async (req, res) => {
  try {
    const product = await productService.update(req.params.pid, req.body);
    res.json({ status: 'success', payload: product });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};

export const remove = async (req, res) => {
  try {
    await productService.delete(req.params.pid);
    res.json({ status: 'success', message: 'Producto eliminado' });
  } catch (err) {
    res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
};
