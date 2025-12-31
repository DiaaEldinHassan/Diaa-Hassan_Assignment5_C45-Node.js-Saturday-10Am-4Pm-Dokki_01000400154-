

-- 2) Add a column "Category" to Products

ALTER TABLE Products
ADD COLUMN Category VARCHAR(50);


-- 3) Remove the "Category" column from Products

ALTER TABLE Products
DROP COLUMN Category;


-- 4) Change ContactNumber in Suppliers to VARCHAR(15)

ALTER TABLE Suppliers
MODIFY ContactNumber VARCHAR(15);


-- 5) Add NOT NULL constraint to ProductName

ALTER TABLE Products
MODIFY ProductName VARCHAR(100) NOT NULL;


-- 6) BASIC INSERTS


-- a) Add supplier "FreshFoods"
INSERT INTO Suppliers (SupplierName, ContactNumber)
VALUES ('FreshFoods', '01001234567');


-- b) Insert products provided by "FreshFoods"
INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID)
VALUES
('Milk', 15.00, 50,
 (SELECT SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods')),
('Bread', 10.00, 30,
 (SELECT SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods')),
('Eggs', 20.00, 40,
 (SELECT SupplierID FROM Suppliers WHERE SupplierName = 'FreshFoods'));


-- c) Add a sale of 2 units of "Milk" on 2025-05-20
INSERT INTO Sales (ProductID, QuantitySold, SaleDate)
VALUES (
  (SELECT ProductID FROM Products WHERE ProductName = 'Milk'),
  2,
  '2025-05-20'
);


-- 7) Update price of "Bread" to 25.00

UPDATE Products
SET Price = 25.00
WHERE ProductName = 'Bread';


-- 8) Delete the product "Eggs"

DELETE FROM Products
WHERE ProductName = 'Eggs';


-- 9) Retrieve total quantity sold for each product

SELECT
  p.ProductName,
  COALESCE(SUM(s.QuantitySold), 0) AS TotalQuantitySold
FROM Products p
LEFT JOIN Sales s
  ON p.ProductID = s.ProductID
GROUP BY p.ProductID;


-- 10) Get the product with the highest stock

SELECT *
FROM Products
ORDER BY StockQuantity DESC
LIMIT 1;


-- 11) Find suppliers with names starting with 'F'

SELECT *
FROM Suppliers
WHERE SupplierName LIKE 'F%';


-- 12) Show products that have never been sold

SELECT p.*
FROM Products p
LEFT JOIN Sales s
  ON p.ProductID = s.ProductID
WHERE s.ProductID IS NULL;


-- 13) Get all sales with product name and sale date

SELECT
  p.ProductName,
  s.QuantitySold,
  s.SaleDate
FROM Sales s
JOIN Products p
  ON s.ProductID = p.ProductID;


-- 14) Create user "store_manager" and grant permissions

CREATE USER 'store_manager'@'localhost'
IDENTIFIED BY '123456';

GRANT SELECT, INSERT, UPDATE
ON *.*
TO 'store_manager'@'localhost';


-- 15) Revoke UPDATE permission from store_manager

REVOKE UPDATE
ON *.*
FROM 'store_manager'@'localhost';


-- 16) Grant DELETE permission only on Sales table

GRANT DELETE
ON Sales
TO 'store_manager'@'localhost';
