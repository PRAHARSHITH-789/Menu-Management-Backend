require('dotenv').config();
require('express-async-errors'); // auto catch async errors
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');

const categoriesRouter = require('./routes/categories');
const subcategoriesRouter =require('./routes/Subcategories1')
const itemsRouter = require('./routes/items');

const app = express();
app.use(express.json());
app.use(morgan('dev'));
app.use(cors());

// routes
app.use('/api', categoriesRouter);
app.use('/api', subcategoriesRouter);
app.use('/api', itemsRouter);

// global error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 4000;
mongoose.connect(process.env.MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => {
    console.log('MongoDB connected');
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch(err => {
    console.error('MongoDB connection error:', err);
  });
