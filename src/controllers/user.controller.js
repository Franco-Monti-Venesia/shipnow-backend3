import { userService } from '../services/user.service.js';
export const getAll  = async (req, res, next) => { try { res.json({ status: 'success', payload: await userService.getAll() }); } catch (e) { next(e); } };
export const getById = async (req, res, next) => { try { res.json({ status: 'success', payload: await userService.getById(req.params.uid) }); } catch (e) { next(e); } };
export const create  = async (req, res, next) => { try { res.status(201).json({ status: 'success', payload: await userService.create(req.body) }); } catch (e) { next(e); } };
export const remove  = async (req, res, next) => { try { await userService.delete(req.params.uid); res.json({ status: 'success', message: 'Usuario eliminado' }); } catch (e) { next(e); } };
