# Menu Management Backend (Node.js + Express + MongoDB)

## Overview
Backend API for managing Category → SubCategory → Item hierarchy. Supports create, read, update and search operations.

## Tech stack
- Node.js + Express
- MongoDB + Mongoose
- dotenv, morgan, cors

## Setup (local)
1. Clone repo.
2. `cd menu-backend`
3. `npm install`
4. Create `.env` with:
5. Start MongoDB (e.g., `mongod`), then:
- Development: `npm run dev` (nodemon)
- Production: `npm start`

Server runs at `http://localhost:4000`.

## Endpoints
- `POST /api/categories` — create category
- `GET /api/categories` — list categories
- `GET /api/categories/:id` — category details (includes subcategories & items)
- `PUT /api/categories/:id` — update category

- `POST /api/categories/:categoryId/subcategories` — create subcategory
- `GET /api/subcategories` — list all subcategories
- `GET /api/categories/:categoryId/subcategories` — subcategories for category
- `GET /api/subcategories/:id` — subcategory details
- `PUT /api/subcategories/:id` — update subcategory

- `POST /api/items` — create item (supply `category` or `subcategory`)
- `GET /api/items` — list items
- `GET /api/categories/:categoryId/items` — items under a category
- `GET /api/subcategories/:subcatId/items` — items under a subcategory
- `GET /api/items/:id` — item details
- `PUT /api/items/:id` — update item
- `GET /api/items/search?q=...` — search items by name

## Notes
- SubCategory default tax values are inherited from parent Category if not provided.
- Item default tax values are inherited from SubCategory if provided; if not, from Category.
- `totalAmount` is auto-calculated as `baseAmount - discount`.

- 
   Which database you have chosen and why?

I chose MongoDB as the database because it provides a flexible schema design that suits hierarchical data structures like categories, subcategories, and items. It integrates smoothly with Node.js and Mongoose, allowing efficient handling of relationships and easy scalability.

🧠 3 Things I Learned from This Assignment

How to design and implement hierarchical relationships between collections using Mongoose references and the populate() method.

How to structure clean, modular REST APIs with Express for CRUD operations.

How to handle data validation, error responses, and API testing effectively using Postman.

⚙️ What Was the Most Difficult Part of the Assignment?

The most challenging part was managing the relationships between categories, subcategories, and items — ensuring that the API correctly retrieves and links related data while keeping the schema clean and efficient.

🚀 What I Would Have Done Differently Given More Time

With more time, I would add features such as authentication using JWT for admin control, Swagger API documentation, and filtering/pagination options for better performance and user experience.
