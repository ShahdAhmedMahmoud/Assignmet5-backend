const mysql = require('mysql2');

const express = require('express');

const app = express();
const PORT = 3000;
app.get('/', (req, res) => {
  res.send('Hello World!');
});
const connection =  mysql.createConnection({
  host: '127.0.0.1',
  user: 'root',
  password: 'root',
  database: 'assignment5' 
}) 

connection.connect((err) => {
  if (err) {
    console.log('Error connecting to the database:', err);
   
  }
    console.log('Connected to the MySQL database.');
});

app.use(express.json());
// 2:Add a column “Category” to the Products table.
app.put('/products/add-category-column', (req, res,next) => {
    const query = `ALTER TABLE products ADD COLUMN category VARCHAR(50)`;
    connection.execute(
      query,
      (err, results) => {
        if (err) {
            console.log('Error executing query:', err);
            return res.status(500).json({ error: 'Database error' });
          }
            return res.status(200).json({ message: 'Category column added successfully' });
        });  
});
//3:Remove the “Category” column from Products.
app.delete('/products/remove-category-column', (req, res,next) => {
    const query = `ALTER TABLE products DROP COLUMN category`;
    connection.execute(
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                return res.status(200).json({ message: 'Category column removed successfully' });
            });
}); 
// 4- Change “ContactNumber” column in Suppliers to VARCHAR (15).
app.put('/suppliers/change-contactnumber-column', (req, res,next) => {
    const query = `ALTER TABLE suppliers MODIFY COLUMN ContactNumber VARCHAR(15)`;
    connection.execute( 
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                return res.status(200).json({ message: 'ContactNumber column modified successfully' });
            });
});
// 5- Add a NOT NULL constraint to ProductName.
app.put('/products/add-notnull-productname', (req, res,next) => {
    const query = `ALTER TABLE products MODIFY COLUMN ProductName VARCHAR(100) NOT NULL`;
    connection.execute( 
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                return res.status(200).json({ message: 'NOT NULL constraint added to ProductName successfully' });
            });
});
//6- Perform Basic Inserts: (0.5 Grade)
// a. Add a supplier with the name 'FreshFoods' and contact number '01001234567'.
// b. Insert the following three products, all provided by 'FreshFoods':
// i. 'Milk' with a price of 15.00 and stock quantity of 50.
// ii. 'Bread' with a price of 10.00 and stock quantity of 30.
// iii. 'Eggs' with a price of 20.00 and stock quantity of 40.
// c. Add a record for the sale of 2 units of 'Milk' made on '2025-05-20'.
app.post('/inserts/add-supplier-products-sale', (req, res,next) => {
    const insertSupplierQuery = `INSERT INTO suppliers (supplierName, ContactNumber) VALUES ('FreshFoods', '01001234567')`;
    connection.execute(
        insertSupplierQuery,    
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                const supplierId = results.insertId;
                const insertProductsQuery = `INSERT INTO products (ProductName, price, StockQuantity, SupplierID) VALUES 
                ('Milk', 15.00, 50, ${supplierId}),
                ('Bread', 10.00, 30, ${supplierId}),
                ('Eggs', 20.00, 40, ${supplierId})`;
                connection.execute(
                    insertProductsQuery,    
                    (err, results) => {
                        if (err) {
                            console.log('Error executing query:', err);
                            return res.status(500).json({ error: 'Database error' });
                          }
                            const insertSaleQuery = `INSERT INTO sales (productID, quantitySold, SaleDate) VALUES 
                            ((SELECT ProductID FROM products WHERE ProductName = 'Milk' AND SupplierID = ${supplierId}), 2, '2025-05-20')`;
                            connection.execute(
                                insertSaleQuery,    
                                (err, results) => {
                                    if (err) {  
                                        console.log('Error executing query:', err);
                                        return res.status(500).json({ error: 'Database error' });
                                      }
                                        return res.status(200).json({ message: 'Supplier, products, and sale record added successfully' });
                                    }
                            );
                        }
                );
        }
    );
});

//7- Update the price of 'Bread' to 25.00.
app.put('/products/update-bread-price', (req, res,next) => {
    const query = `UPDATE products SET price = 25.00 WHERE ProductName = 'Bread'`;
    connection.execute( 
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
                }
                return res.status(200).json({ message: 'Price of Bread updated successfully' });
            });
});

// 8- Delete the product 'Eggs'.
app.delete('/products/delete-eggs', (req, res,next) => {
    const query = `DELETE FROM products WHERE ProductName = 'Eggs'`;
    connection.execute(
        query,
        (err, results) => {
            if (err) {  
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                return res.status(200).json({ message: 'Product Eggs deleted successfully' });
            });
});

// 9- Retrieve the total quantity sold for each product.
app.get('/products/total-quantity-sold', (req, res,next) => {
    const query = `
    SELECT productID, SUM(quantitySold) AS totalQuantitySold FROM sales GROUP BY productID;
    `;
    connection.execute(
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                return res.status(200).json({ data: results });
            });
});
//10-Get the product with the highest stock.
app.get('/products/highest-stock', (req, res,next) => {
    const query = `
    SELECT * FROM products ORDER BY StockQuantity DESC LIMIT 1;
    `;
    connection.execute(
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              } 
                return res.status(200).json({ data: results });
            });
});

// 11-Find suppliers with names starting with 'F'.
app.get('/suppliers/names-starting-with-f', (req, res,next) => {
    const query = `
    SELECT * FROM suppliers WHERE supplierName LIKE 'F%';
    `;
    connection.execute(
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              } 
                return res.status(200).json({ data: results });
            });
});

//12-Show all products that have never been sold.
app.get('/products/never-sold', (req, res,next) => {
    const query = `
    SELECT * FROM products WHERE ProductID NOT IN (SELECT DISTINCT productID FROM sales);
    `;
    connection.execute(
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                return res.status(200).json({ data: results });
            });
});
//13-Get all sales along with product name and sale date.
app.get('/sales/with-product-name-and-date', (req, res,next) => {
    const query = `
    SELECT s.saleID, p.ProductName, s.SaleDate FROM sales s JOIN products p ON s.productID = p.ProductID;   
    `;
    connection.execute(
        query,
        (err, results) => {
            if (err) {
                console.log('Error executing query:', err);
                return res.status(500).json({ error: 'Database error' });
              }
                return res.status(200).json({ data: results });
            });
});
//14-Create a user “store_manager” and give them SELECT, INSERT, and UPDATE permissions on all tables.





app.use("{/*demo}", (req, res,next) => {
  return res.status(404).json({ error: 'Route not found' });
});
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});