import productService from '../services/product.service.js';

export const getAll = async (req, res, next) => {
  try {
    const products = await productService.getAll();
    res.json({ status: 'success', payload: products });
  } catch (err) { next(err); }
};

export const getById = async (req, res, next) => {
  try {
    const product = await productService.getById(req.params.pid);
    res.json({ status: 'success', payload: product });
  } catch (err) { next(err); }
};

export const create = async (req, res, next) => {
  try {
    const product = await productService.create(req.body);
    res.status(201).json({ status: 'success', payload: product });
  } catch (err) { next(err); }
};

export const update = async (req, res, next) => {
  try {
    const product = await productService.update(req.params.pid, req.body);
    res.json({ status: 'success', payload: product });
  } catch (err) { next(err); }
};

export const remove = async (req, res, next) => {
  try {
    await productService.delete(req.params.pid);
    res.json({ status: 'success', message: 'Producto eliminado' });
  } catch (err) { next(err); }
};
