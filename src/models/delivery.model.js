import mongoose from 'mongoose';

const deliverySchema = new mongoose.Schema({
  order:       { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  driver:      { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status:      { type: String, enum: ['pending','assigned','in_transit','delivered'], default: 'pending' },
  priority:    { type: String, enum: ['low','normal','high'], default: 'normal' },
  assignedAt:  { type: Date, default: null },
  deliveredAt: { type: Date, default: null }
}, { timestamps: true, versionKey: false });

export default mongoose.model('Delivery', deliverySchema);
