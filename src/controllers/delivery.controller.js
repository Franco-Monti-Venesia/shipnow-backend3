import { deliveryService } from '../services/delivery.service.js';
export const getAll      = async (req, res, next) => { try { res.json({ status: 'success', payload: await deliveryService.getAll() }); } catch (e) { next(e); } };
export const getById     = async (req, res, next) => { try { res.json({ status: 'success', payload: await deliveryService.getById(req.params.did) }); } catch (e) { next(e); } };
export const create      = async (req, res, next) => { try { res.status(201).json({ status: 'success', payload: await deliveryService.create(req.body) }); } catch (e) { next(e); } };
export const updateStatus= async (req, res, next) => { try { res.json({ status: 'success', payload: await deliveryService.updateStatus(req.params.did, req.body.status) }); } catch (e) { next(e); } };
export const remove      = async (req, res, next) => { try { await deliveryService.delete(req.params.did); res.json({ status: 'success', message: 'Entrega eliminada' }); } catch (e) { next(e); } };
