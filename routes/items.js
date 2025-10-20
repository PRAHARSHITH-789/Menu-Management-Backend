const express = require('express');
const router = express.Router();
const Item = require('../models/Item');
const Category = require('../models/Category');
const SubCategory = require('../models/SubCategory');

/**
 * Create Item
 * POST /api/items
 * Body should include name, baseAmount, discount (optional), plus either category or subcategory
 * If tax fields are omitted, inherit from subcategory or category.
 */
router.post('/items', async (req, res) => {
  const { name, image, description, category: categoryId, subcategory: subcatId, baseAmount, discount } = req.body;
  if (!baseAmount && baseAmount !== 0) return res.status(400).json({ error: 'baseAmount is required' });

  // fetch subcategory or category to inherit tax fields
  let taxApplicability, tax, taxType;

  if (subcatId) {
    const subcat = await SubCategory.findById(subcatId);
    if (!subcat) return res.status(404).json({ error: 'SubCategory not found' });
    taxApplicability = (req.body.taxApplicability === undefined) ? subcat.taxApplicability : req.body.taxApplicability;
    tax = (req.body.tax === undefined) ? subcat.tax : req.body.tax;
    taxType = req.body.taxType || subcat.taxType || 'none';
  } else if (categoryId) {
    const cat = await Category.findById(categoryId);
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    taxApplicability = (req.body.taxApplicability === undefined) ? cat.taxApplicability : req.body.taxApplicability;
    tax = (req.body.tax === undefined) ? cat.tax : req.body.tax;
    taxType = req.body.taxType || cat.taxType || 'none';
  } else {
    // no parent provided: allow but tax fields must be explicit
    taxApplicability = req.body.taxApplicability === undefined ? false : req.body.taxApplicability;
    tax = req.body.tax === undefined ? 0 : req.body.tax;
    taxType = req.body.taxType || 'none';
  }

  const item = new Item({
    name, image, description,
    category: categoryId || null,
    subcategory: subcatId || null,
    taxApplicability, tax, taxType,
    baseAmount, discount: discount || 0
  });

  await item.save();
  res.status(201).json(item);
});

/**
 * Get all items
 * GET /api/items
 */
router.get('/items', async (req, res) => {
  const items = await Item.find().populate('category', 'name').populate('subcategory', 'name');
  res.json(items);
});

/**
 * Get items under a category
 * GET /api/categories/:categoryId/items
 */
router.get('/categories/:categoryId/items', async (req, res) => {
  const categoryId = req.params.categoryId;
  // items directly under category
  const direct = await Item.find({ category: categoryId }).populate('subcategory', 'name');
  // items under subcategories of the category
  const subcats = await SubCategory.find({ category: categoryId }).select('_id');
  const subcatIds = subcats.map(s => s._id);
  const inSubcats = await Item.find({ subcategory: { $in: subcatIds } }).populate('subcategory', 'name');
  res.json({ direct, inSubcats });
});

/**
 * Get items under a subcategory
 * GET /api/subcategories/:subcatId/items
 */
router.get('/subcategories/:subcatId/items', async (req, res) => {
  const items = await Item.find({ subcategory: req.params.subcatId }).populate('category', 'name');
  res.json(items);
});

/**
 * Get item by id
 * GET /api/items/:id
 */
router.get('/items/:id', async (req, res) => {
  const item = await Item.findById(req.params.id).populate('category', 'name').populate('subcategory', 'name');
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

/**
 * Get item by name
 * GET /api/items/name/:name
 */
router.get('/items/name/:name', async (req, res) => {
  const item = await Item.findOne({ name: new RegExp('^' + req.params.name + '$', 'i') });
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

/**
 * Edit item
 * PUT /api/items/:id
 */
router.put('/items/:id', async (req, res) => {
  // If baseAmount/discount change we want pre-save hooks to recompute total. So use findById, set, save.
  const item = await Item.findById(req.params.id);
  if (!item) return res.status(404).json({ error: 'Item not found' });
  Object.assign(item, req.body);
  await item.save();
  res.json(item);
});

/**
 * Search items by name (partial, case-insensitive)
 * GET /api/items/search?q=burger
 */
router.get('/items/search', async (req, res) => {
  const q = req.query.q || '';
  if (!q) return res.status(400).json({ error: 'Query param q required' });
  const regex = new RegExp(q, 'i');
  const items = await Item.find({ name: regex }).limit(50);
  res.json(items);
});

module.exports = router;
