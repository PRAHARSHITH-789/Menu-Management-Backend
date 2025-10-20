const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');
const Item = require('../models/Item');

/**
 * Create subcategory under a category
 * POST /api/categories/:categoryId/subcategories
 * If taxApplicability/tax omitted, default to category's values
 */
router.post('/categories/:categoryId/subcategories', async (req, res) => {
  const { categoryId } = req.params;
  const category = await Category.findById(categoryId);
  if (!category) return res.status(404).json({ error: 'Parent category not found' });

  const { name, image, description } = req.body;
  // apply defaults if not provided
  const taxApplicability = (req.body.taxApplicability === undefined) ? category.taxApplicability : req.body.taxApplicability;
  const tax = (req.body.tax === undefined) ? category.tax : req.body.tax;
  const taxType = req.body.taxType || category.taxType || 'none';

  const subcat = new SubCategory({ name, image, description, category: categoryId, taxApplicability, tax, taxType });
  await subcat.save();
  res.status(201).json(subcat);
});

/**
 * Get all subcategories
 * GET /api/subcategories
 */
router.get('/subcategories', async (req, res) => {
  const subs = await SubCategory.find().populate('category', 'name');
  res.json(subs);
});

/**
 * Get subcategories under a category
 * GET /api/categories/:categoryId/subcategories
 */
router.get('/categories/:categoryId/subcategories', async (req, res) => {
  const subs = await SubCategory.find({ category: req.params.categoryId });
  res.json(subs);
});

/**
 * Get subcategory by id (also items)
 * GET /api/subcategories/:id
 */
router.get('/subcategories/:id', async (req, res) => {
  const sub = await SubCategory.findById(req.params.id).populate('category', 'name');
  if (!sub) return res.status(404).json({ error: 'SubCategory not found' });
  const items = await Item.find({ subcategory: req.params.id });
  res.json({ sub, items });
});

/**
 * Get subcategory by name
 * GET /api/subcategories/name/:name
 */
router.get('/subcategories/name/:name', async (req, res) => {
  const sub = await SubCategory.findOne({ name: new RegExp('^' + req.params.name + '$', 'i') });
  if (!sub) return res.status(404).json({ error: 'SubCategory not found' });
  res.json(sub);
});

/**
 * Edit subcategory
 * PUT /api/subcategories/:id
 */
router.put('/subcategories/:id', async (req, res) => {
  const updated = await SubCategory.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!updated) return res.status(404).json({ error: 'SubCategory not found' });
  res.json(updated);
});

module.exports = router;

