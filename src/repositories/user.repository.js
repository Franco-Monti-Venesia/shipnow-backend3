import User from '../models/user.model.js';

class UserRepository {
  /**
   * Devuelve usuarios paginados.
   * @param {object} pagination - { skip, limit }
   * @returns {{ docs: User[], total: number }}
   */
  async getAll({ skip = 0, limit = 20 } = {}) {
    const [docs, total] = await Promise.all([
      User.find().select('-__v -password').skip(skip).limit(limit).lean(),
      User.countDocuments()
    ]);
    return { docs, total };
  }

  async getById(id)       { return User.findById(id).select('-__v').lean(); }
  async getByEmail(email) { return User.findOne({ email: email.toLowerCase() }).lean(); }

  async create(data) {
    const u = await User.create(data);
    const { password, __v, ...obj } = u.toObject();
    return obj;
  }

  async delete(id) { return User.findByIdAndDelete(id).lean(); }
}

export default new UserRepository();
