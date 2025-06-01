import mongoose from 'mongoose';

const voucherSchema = new mongoose.Schema({
  originalName:  { type: String },
  generatedName: { type: String },
  path:          { type: String },
  mimetype:      { type: String },
  size:          { type: Number },
  uploadedAt:    { type: Date, default: Date.now }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  customer:        { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:           [{ name: String, quantity: Number, price: Number }],
  deliveryAddress: { type: String, required: true },
  total:           { type: Number, required: true },
  status:          { type: String, enum: ['created','assigned','picked_up','in_transit','delivered','cancelled'], default: 'created' },
  priority:        { type: String, enum: ['low','normal','high'], default: 'normal' },
  delivery:        { type: mongoose.Schema.Types.ObjectId, ref: 'Delivery', default: null },
  voucher:         { type: voucherSchema, default: null }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Order', orderSchema);
