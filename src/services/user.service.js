import userRepository from '../repositories/user.repository.js';
import { USER_ROLES } from '../constants/index.js';

class UserService {
  async getAll() {
    return userRepository.getAll();
  }

  async getById(id) {
    const user = await userRepository.getById(id);
    if (!user) throw { status: 404, message: 'Usuario no encontrado' };
    return user;
  }

  async create(data) {
    const { firstName, lastName, email, password, role } = data;

    // Validaciones de negocio
    if (!firstName || !lastName || !email || !password)
      throw { status: 400, message: 'Faltan datos obligatorios: firstName, lastName, email, password' };

    // Regla de negocio: no se puede crear un admin por esta vía
    if (role === USER_ROLES.ADMIN)
      throw { status: 403, message: 'No podés crear un usuario con rol admin' };

    // Validar duplicado de email
    const existing = await userRepository.getByEmail(email);
    if (existing) throw { status: 409, message: 'El email ya está registrado' };

    return userRepository.create({
      firstName,
      lastName,
      email,
      password,
      role: role || USER_ROLES.CUSTOMER
    });
  }

  async delete(id) {
    const user = await userRepository.delete(id);
    if (!user) throw { status: 404, message: 'Usuario no encontrado' };
    return user;
  }
}

export default new UserService();
