import { orderService } from '../services/order.service.js';
export const getAll      = async (req, res, next) => { try { res.json({ status: 'success', payload: await orderService.getAll() }); } catch (e) { next(e); } };
export const getById     = async (req, res, next) => { try { res.json({ status: 'success', payload: await orderService.getById(req.params.oid) }); } catch (e) { next(e); } };
export const create      = async (req, res, next) => { try { res.status(201).json({ status: 'success', payload: await orderService.create(req.body) }); } catch (e) { next(e); } };
export const updateStatus= async (req, res, next) => { try { res.json({ status: 'success', payload: await orderService.updateStatus(req.params.oid, req.body.status) }); } catch (e) { next(e); } };
export const remove      = async (req, res, next) => { try { await orderService.delete(req.params.oid); res.json({ status: 'success', message: 'Pedido eliminado' }); } catch (e) { next(e); } };
