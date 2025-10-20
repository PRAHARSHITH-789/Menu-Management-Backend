const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CategorySchema = new Schema({
  name: { type: String, required: true, unique: true, trim: true },
  image: { type: String, default: '' },
  description: { type: String, default: '' },
  taxApplicability: { type: Boolean, default: false },
  tax: { type: Number, default: 0 },
  taxType: { type: String, enum: ['percentage', 'flat', 'none'], default: 'none' }
}, { timestamps: true });

module.exports = mongoose.model('Category', CategorySchema);
