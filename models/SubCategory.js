const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const SubCategorySchema = new Schema({
  name: { type: String, required: true, trim: true },
  image: { type: String, default: '' },
  description: { type: String, default: '' },
  category: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
  taxApplicability: { type: Boolean },
  tax: { type: Number },
  taxType: { type: String, enum: ['percentage', 'flat', 'none'] }
}, { timestamps: true });

// ensure the name is unique per category
SubCategorySchema.index({ name: 1, category: 1 }, { unique: true });

module.exports = mongoose.model('SubCategory', SubCategorySchema);
