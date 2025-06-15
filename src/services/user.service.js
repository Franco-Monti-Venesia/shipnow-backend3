import userRepository from '../repositories/user.repository.js';
import { USER_ROLES } from '../constants/index.js';
import { Errors } from '../errors/app.error.js';

class UserService {
  /**
   * Lista usuarios con paginación.
   * @param {object} pagination - { skip, limit, page }
   */
  async getAll(pagination) {
    const { docs, total } = await userRepository.getAll(pagination);
    const { page, limit } = pagination;
    return {
      docs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1
    };
  }

  async getById(id) {
    const u = await userRepository.getById(id);
    if (!u) throw Errors.userNotFound();
    return u;
  }

  async create(data) {
    const { firstName, lastName, email, password, role } = data;
    if (!firstName || !lastName || !email || !password) throw Errors.userMissingFields();
    if (role === USER_ROLES.ADMIN)                        throw Errors.userAdminForbidden();
    if (role && !Object.values(USER_ROLES).includes(role)) throw Errors.userInvalidRole();
    if (await userRepository.getByEmail(email))           throw Errors.userAlreadyExists();
    return userRepository.create({ firstName, lastName, email, password, role: role || USER_ROLES.CUSTOMER });
  }

  async delete(id) {
    const u = await userRepository.delete(id);
    if (!u) throw Errors.userNotFound();
    return u;
  }
}

export const userService = new UserService();
