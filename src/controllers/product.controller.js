import { productService } from '../services/product.service.js';
export const getAll  = async (req, res, next) => { try { res.json({ status: 'success', payload: await productService.getAll() }); } catch (e) { next(e); } };
export const getById = async (req, res, next) => { try { res.json({ status: 'success', payload: await productService.getById(req.params.pid) }); } catch (e) { next(e); } };
export const create  = async (req, res, next) => { try { res.status(201).json({ status: 'success', payload: await productService.create(req.body) }); } catch (e) { next(e); } };
export const update  = async (req, res, next) => { try { res.json({ status: 'success', payload: await productService.update(req.params.pid, req.body) }); } catch (e) { next(e); } };
export const remove  = async (req, res, next) => { try { await productService.delete(req.params.pid); res.json({ status: 'success', message: 'Producto eliminado' }); } catch (e) { next(e); } };
