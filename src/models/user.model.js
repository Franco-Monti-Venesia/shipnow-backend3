import mongoose from 'mongoose';

const documentSchema = new mongoose.Schema({
  originalName:  { type: String, required: true },
  generatedName: { type: String, required: true },
  path:          { type: String, required: true },
  mimetype:      { type: String, required: true },
  size:          { type: Number, required: true },
  docType:       { type: String, enum: ['dni','licencia','contrato','otro'], required: true },
  uploadedAt:    { type: Date, default: Date.now }
}, { _id: false });

const userSchema = new mongoose.Schema({
  firstName:  { type: String, required: true, trim: true },
  lastName:   { type: String, required: true, trim: true },
  email:      { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:   { type: String, required: true, select: false },
  role:       { type: String, enum: ['admin','customer','driver','store'], default: 'customer' },
  documents:  { type: [documentSchema], default: [] }
}, { timestamps: true, versionKey: false });

export default mongoose.model('User', userSchema);
