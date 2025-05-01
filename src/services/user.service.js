// user.service.js
import userRepository from '../repositories/user.repository.js';
import { USER_ROLES } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';

class UserService {
  async getAll() { return userRepository.getAll(); }
  async getById(id) { const u = await userRepository.getById(id); if (!u) throw Errors.userNotFound(); return u; }
  async create(data) {
    const { firstName, lastName, email, password, role } = data;
    if (!firstName || !lastName || !email || !password) throw Errors.userMissingFields();
    if (role === USER_ROLES.ADMIN) throw Errors.userAdminForbidden();
    if (role && !Object.values(USER_ROLES).includes(role)) throw Errors.userInvalidRole();
    if (await userRepository.getByEmail(email)) throw Errors.userAlreadyExists();
    return userRepository.create({ firstName, lastName, email, password, role: role || USER_ROLES.CUSTOMER });
  }
  async delete(id) { const u = await userRepository.delete(id); if (!u) throw Errors.userNotFound(); return u; }
}
export const userService = new UserService();
