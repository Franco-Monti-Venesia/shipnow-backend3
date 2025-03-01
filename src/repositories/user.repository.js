import User from '../models/user.model.js';

class UserRepository {
  async getAll() {
    return User.find().select('-__v -password').lean();
  }

  async getById(id) {
    return User.findById(id).select('-__v').lean();
  }

  async getByEmail(email) {
    return User.findOne({ email: email.toLowerCase() }).lean();
  }

  async create(data) {
    const user = await User.create(data);
    const { password, __v, ...userObj } = user.toObject();
    return userObj;
  }

  async delete(id) {
    return User.findByIdAndDelete(id).lean();
  }
}

export default new UserRepository();
