import userRepository from '../repositories/user.repository.js';
import { USER_ROLES } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';

class UserService {
  async getAll() {
    return userRepository.getAll();
  }

  async getById(id) {
    const user = await userRepository.getById(id);
    if (!user) throw Errors.userNotFound();
    return user;
  }

  async create(data) {
    const { firstName, lastName, email, password, role } = data;

    if (!firstName || !lastName || !email || !password)
      throw Errors.userMissingFields();

    if (role === USER_ROLES.ADMIN)
      throw Errors.userAdminForbidden();

    const validRoles = Object.values(USER_ROLES);
    if (role && !validRoles.includes(role))
      throw Errors.userInvalidRole();

    const existing = await userRepository.getByEmail(email);
    if (existing) throw Errors.userAlreadyExists();

    return userRepository.create({
      firstName, lastName, email, password,
      role: role || USER_ROLES.CUSTOMER
    });
  }

  async delete(id) {
    const user = await userRepository.delete(id);
    if (!user) throw Errors.userNotFound();
    return user;
  }
}

export default new UserService();
