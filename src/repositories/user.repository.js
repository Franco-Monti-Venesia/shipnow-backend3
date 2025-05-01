import User from '../models/user.model.js';
class UserRepository {
  async getAll() { return User.find().select('-__v -password').lean(); }
  async getById(id) { return User.findById(id).select('-__v').lean(); }
  async getByEmail(email) { return User.findOne({ email: email.toLowerCase() }).lean(); }
  async create(data) { const u = await User.create(data); const { password, __v, ...obj } = u.toObject(); return obj; }
  async delete(id) { return User.findByIdAndDelete(id).lean(); }
}
export default new UserRepository();
