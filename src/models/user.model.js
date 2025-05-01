import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  firstName:  { type: String, required: true, trim: true },
  lastName:   { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:   { type: String, required: true, select: false },
  role:       { type: String, enum: ['admin','customer','driver','store'], default: 'customer' },
  documents:  { type: Array, default: [] }
}, { timestamps: true, versionKey: false });

const User = mongoose.model('User', userSchema);
export default User;
