import express from "express";
import mysql from "mysql2/promise";

const app = express();
app.use(express.json());

const dbConfig = {
  host: "localhost",
  user: "root",        
  database: "retail_store",
  port:3306
};


async function runQuery(query, params = []) {
  const conn = await mysql.createConnection(dbConfig);
  const [result] = await conn.execute(query, params);
  await conn.end();
  return result;
}

app.get("/setup", async (req, res) => {
  try {
    // 1 Create tables
    await runQuery(`
      CREATE TABLE IF NOT EXISTS Suppliers (
        SupplierID INT AUTO_INCREMENT PRIMARY KEY,
        SupplierName VARCHAR(50),
        ContactNumber VARCHAR(20)
      );
    `);

    await runQuery(`
      CREATE TABLE IF NOT EXISTS Products (
        ProductID INT AUTO_INCREMENT PRIMARY KEY,
        ProductName VARCHAR(50),
        Price DECIMAL(10,2),
        StockQuantity INT,
        SupplierID INT,
        FOREIGN KEY (SupplierID) REFERENCES Suppliers(SupplierID)
      );
    `);

    await runQuery(`
      CREATE TABLE IF NOT EXISTS Sales (
        SaleID INT AUTO_INCREMENT PRIMARY KEY,
        ProductID INT,
        Quantity INT,
        SaleDate DATE,
        FOREIGN KEY (ProductID) REFERENCES Products(ProductID)
      );
    `);

    // 2 Add Category column
    await runQuery(`ALTER TABLE Products ADD COLUMN Category VARCHAR(50);`);

    // 3 Remove Category column
    await runQuery(`ALTER TABLE Products DROP COLUMN Category;`);

    // 4 Change ContactNumber length
    await runQuery(`ALTER TABLE Suppliers MODIFY COLUMN ContactNumber VARCHAR(15);`);

    // 5 Add NOT NULL to ProductName
    await runQuery(`ALTER TABLE Products MODIFY COLUMN ProductName VARCHAR(50) NOT NULL;`);

    // 6 Inserts
    await runQuery(`INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)`, [
      "FreshFoods",
      "01001234567",
    ]);

    const supplier = await runQuery(`SELECT SupplierID FROM Suppliers WHERE SupplierName = ?`, [
      "FreshFoods",
    ]);

    const supplierID = supplier[0].SupplierID;

    await runQuery(
      `INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)`,
      ["Milk", 15.0, 50, supplierID, "Bread", 10.0, 30, supplierID, "Eggs", 20.0, 40, supplierID]
    );

    const milk = await runQuery(`SELECT ProductID FROM Products WHERE ProductName = ?`, ["Milk"]);
    const milkID = milk[0].ProductID;

    await runQuery(`INSERT INTO Sales (ProductID, Quantity, SaleDate) VALUES (?, ?, ?)`, [
      milkID,
      2,
      "2025-05-20",
    ]);

    // 7 Update price of Bread
    await runQuery(`UPDATE Products SET Price = ? WHERE ProductName = ?`, [25.0, "Bread"]);

    // 8 Delete Eggs
    await runQuery(`DELETE FROM Products WHERE ProductName = ?`, ["Eggs"]);

    // 9 Total quantity sold per product
    const totalSold = await runQuery(`
      SELECT P.ProductName, SUM(S.Quantity) AS TotalSold
      FROM Products P
      LEFT JOIN Sales S ON P.ProductID = S.ProductID
      GROUP BY P.ProductName;
    `);

    // 10 Product with highest stock
    const highestStock = await runQuery(`SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1;`);

    // 11 Suppliers starting with F
    const suppliersF = await runQuery(`SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%';`);

    // 12 Products never sold
    const neverSold = await runQuery(`
      SELECT P.*
      FROM Products P
      LEFT JOIN Sales S ON P.ProductID = S.ProductID
      WHERE S.SaleID IS NULL;
    `);

    // 13 All sales with product name
    const allSales = await runQuery(`
      SELECT S.SaleID, P.ProductName, S.Quantity, S.SaleDate
      FROM Sales S
      JOIN Products P ON S.ProductID = P.ProductID;
    `);

    res.json({
      message: "Database setup completed successfully!",
      totalSold,
      highestStock,
      suppliersF,
      neverSold,
      allSales,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
