import mongoose from 'mongoose';

const productSchema = new mongoose.Schema({
  name:        { type: String, required: true, trim: true },
  description: { type: String, trim: true },
  price:       { type: Number, required: true, min: 0 },
  stock:       { type: Number, required: true, min: 0, default: 0 },
  category:    { type: String, trim: true },
  status:      { type: String, enum: ['available','out_of_stock'], default: 'available' }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Product', productSchema);
