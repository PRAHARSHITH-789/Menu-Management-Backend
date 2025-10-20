const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ItemSchema = new Schema({
  name: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  description: { type: String, default: '' },
  category: { type: Schema.Types.ObjectId, ref: 'Category' }, // optional
  subcategory: { type: Schema.Types.ObjectId, ref: 'SubCategory' }, // optional
  taxApplicability: { type: Boolean },
  tax: { type: Number },
  taxType: { type: String, enum: ['percentage', 'flat', 'none'] },
  baseAmount: { type: Number, required: true, min: 0 },
  discount: { type: Number, default: 0, min: 0 },
  totalAmount: { type: Number, min: 0 }
}, { timestamps: true });

// compute totalAmount before saving
ItemSchema.pre('save', function(next) {
  this.totalAmount = (this.baseAmount || 0) - (this.discount || 0);
  if (this.totalAmount < 0) this.totalAmount = 0;
  next();
});

module.exports = mongoose.model('Item', ItemSchema);
