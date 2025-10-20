const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const Item = require('../models/Item');

/**
 * Create Category
 * POST /api/categories
 */
router.post('/categories', async (req, res) => {
  const { name, image, description, taxApplicability, tax, taxType } = req.body;
  const category = new Category({ name, image, description, taxApplicability, tax, taxType });
  await category.save();
  res.status(201).json(category);
});

/**
 * Get all categories
 * GET /api/categories
 */
router.get('/categories', async (req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  res.json(categories);
});

/**
 * Get category by id (populate subcategories and items)
 * GET /api/categories/:id
 */
router.get('/categories/:id', async (req, res) => {
  const { id } = req.params;
  const category = await Category.findById(id).lean();
  if (!category) return res.status(404).json({ error: 'Category not found' });

  const subcategories = await SubCategory.find({ category: id });
  // items under the category (items that reference the category directly or items inside subcategories)
  const itemsDirect = await Item.find({ category: id });
  const subcatIds = subcategories.map(s => s._id);
  const itemsInSubcats = await Item.find({ subcategory: { $in: subcatIds } });

  res.json({ ...category, subcategories, itemsDirect, itemsInSubcats });
});

/**
 * Get category by name
 * GET /api/categories/name/:name
 */
router.get('/categories/name/:name', async (req, res) => {
  const cat = await Category.findOne({ name: new RegExp('^' + req.params.name + '$', 'i') });
  if (!cat) return res.status(404).json({ error: 'Category not found' });
  res.json(cat);
});

/**
 * Edit category
 * PUT /api/categories/:id
 */
router.put('/categories/:id', async (req, res) => {
  const updated = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ error: 'Category not found' });
  res.json(updated);
});

module.exports = router;
