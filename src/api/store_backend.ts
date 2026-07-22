import { Express, Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { Product, Order, Coupon, StoreConfig } from '../types/store';
import { INITIAL_PRODUCTS } from '../data/store_initial_products';

const DATA_DIR = path.join(process.cwd(), 'store_data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const ORDERS_FILE = path.join(DATA_DIR, 'orders.json');
const COUPONS_FILE = path.join(DATA_DIR, 'coupons.json');
const CONFIG_FILE = path.join(DATA_DIR, 'config.json');

// Ensure directories exist
function ensureDirs() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

// Helpers for data reading and writing
function readProducts(): Product[] {
  ensureDirs();
  try {
    if (!fs.existsSync(PRODUCTS_FILE)) {
      fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(INITIAL_PRODUCTS, null, 2));
      return INITIAL_PRODUCTS;
    }
    const data = fs.readFileSync(PRODUCTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading products:', err);
    return INITIAL_PRODUCTS;
  }
}

function writeProducts(products: Product[]) {
  ensureDirs();
  fs.writeFileSync(PRODUCTS_FILE, JSON.stringify(products, null, 2));
}

function readOrders(): Order[] {
  ensureDirs();
  try {
    if (!fs.existsSync(ORDERS_FILE)) {
      fs.writeFileSync(ORDERS_FILE, JSON.stringify([], null, 2));
      return [];
    }
    const data = fs.readFileSync(ORDERS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading orders:', err);
    return [];
  }
}

function writeOrders(orders: Order[]) {
  ensureDirs();
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
}

function readCoupons(): Coupon[] {
  ensureDirs();
  try {
    if (!fs.existsSync(COUPONS_FILE)) {
      const defaultCoupons: Coupon[] = [
        { code: 'ZENTRIX10', discountPercent: 10, isEnabled: true },
        { code: 'WELCOME20', discountPercent: 20, isEnabled: true },
        { code: 'FREEDOM50', discountPercent: 50, isEnabled: true }
      ];
      fs.writeFileSync(COUPONS_FILE, JSON.stringify(defaultCoupons, null, 2));
      return defaultCoupons;
    }
    const data = fs.readFileSync(COUPONS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading coupons:', err);
    return [];
  }
}

function writeCoupons(coupons: Coupon[]) {
  ensureDirs();
  fs.writeFileSync(COUPONS_FILE, JSON.stringify(coupons, null, 2));
}

function readConfig(): StoreConfig {
  ensureDirs();
  const defaultConfig: StoreConfig = {
    bundleDiscounts: {
      choose2: 10,
      choose3: 15,
      choose5: 20,
      all10INR: 179999,
      all10USD: 2499
    }
  };
  try {
    if (!fs.existsSync(CONFIG_FILE)) {
      fs.writeFileSync(CONFIG_FILE, JSON.stringify(defaultConfig, null, 2));
      return defaultConfig;
    }
    const data = fs.readFileSync(CONFIG_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Error reading config:', err);
    return defaultConfig;
  }
}

function writeConfig(config: StoreConfig) {
  ensureDirs();
  fs.writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function registerStoreRoutes(app: Express) {
  // Ensure storage is initialized on startup
  ensureDirs();
  readProducts();
  readCoupons();
  readConfig();

  // Admin secret check helper
  const verifyAdmin = (req: Request, res: Response, next: any) => {
    const authHeader = req.headers.authorization;
    if (authHeader === 'Bearer zentrix_admin_2026') {
      next();
    } else {
      res.status(401).json({ error: 'Unauthorized: Admin passkey invalid' });
    }
  };

  // 1. PUBLIC: Get all products
  app.get('/api/store/products', (req: Request, res: Response) => {
    try {
      const products = readProducts();
      res.json(products);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve products' });
    }
  });

  // 2. PUBLIC: Apply Coupon check
  app.post('/api/store/coupons/apply', (req: Request, res: Response) => {
    try {
      const { code } = req.body;
      if (!code) {
        return res.status(400).json({ error: 'Coupon code is required' });
      }
      const coupons = readCoupons();
      const coupon = coupons.find(c => c.code.toUpperCase() === code.trim().toUpperCase() && c.isEnabled);
      if (coupon) {
        res.json({ success: true, code: coupon.code, discountPercent: coupon.discountPercent });
      } else {
        res.status(404).json({ error: 'Invalid or expired coupon code' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Error validating coupon' });
    }
  });

  // 3. PUBLIC: Get Bundle configs
  app.get('/api/store/config', (req: Request, res: Response) => {
    try {
      const config = readConfig();
      res.json(config);
    } catch (err) {
      res.status(500).json({ error: 'Failed to fetch store configurations' });
    }
  });

  // 4. PUBLIC: Order Checkout
  app.post('/api/store/checkout', (req: Request, res: Response) => {
    try {
      const { customerName, companyName, email, phone, country, currency, items, couponCode, paymentMethod } = req.body;

      if (!customerName || !email || !phone || !country || !items || !Array.isArray(items) || items.length === 0) {
        return res.status(400).json({ error: 'Please provide all required customer and product details.' });
      }

      const products = readProducts();
      const config = readConfig();
      const coupons = readCoupons();

      // Resolve items and compute core total
      let coreTotal = 0;
      const validatedItems = items.map((item: any) => {
        const prod = products.find(p => p.id === item.productId);
        if (!prod) {
          throw new Error(`Product not found: ${item.productId}`);
        }
        const price = currency === 'INR' ? prod.salePriceINR : prod.salePriceUSD;
        coreTotal += price;
        return {
          productId: prod.id,
          productName: prod.name,
          price
        };
      });

      // Calculate bundle discounts if applicable
      let bundleDiscountPercent = 0;
      const itemCount = validatedItems.length;

      // Check if buying all 10
      const isAll10 = itemCount === 10;
      let finalAmountBeforeCoupon = coreTotal;

      if (isAll10) {
        finalAmountBeforeCoupon = currency === 'INR' ? config.bundleDiscounts.all10INR : config.bundleDiscounts.all10USD;
      } else {
        if (itemCount >= 5) {
          bundleDiscountPercent = config.bundleDiscounts.choose5;
        } else if (itemCount >= 3) {
          bundleDiscountPercent = config.bundleDiscounts.choose3;
        } else if (itemCount >= 2) {
          bundleDiscountPercent = config.bundleDiscounts.choose2;
        }
        if (bundleDiscountPercent > 0) {
          finalAmountBeforeCoupon = coreTotal * (1 - bundleDiscountPercent / 100);
        }
      }

      // Check coupon
      let couponDiscountPercent = 0;
      let appliedCouponCode = '';
      if (couponCode) {
        const coupon = coupons.find(c => c.code.toUpperCase() === couponCode.trim().toUpperCase() && c.isEnabled);
        if (coupon) {
          couponDiscountPercent = coupon.discountPercent;
          appliedCouponCode = coupon.code;
        }
      }

      const finalTotal = finalAmountBeforeCoupon * (1 - couponDiscountPercent / 100);
      const savingsAmount = coreTotal - finalTotal;

      // Create Order Record
      const orderId = `ZAI-ORD-${Math.floor(100000 + Math.random() * 900000)}`;
      const newOrder: Order = {
        id: orderId,
        customerName,
        companyName: companyName || 'N/A',
        email,
        phone,
        country,
        currency,
        items: validatedItems,
        couponApplied: appliedCouponCode || undefined,
        discountAmount: Number(savingsAmount.toFixed(2)),
        totalAmount: Number(finalTotal.toFixed(2)),
        status: 'completed', // Real-time order fulfillment instant credit simulation
        paymentMethod: paymentMethod || 'Stripe',
        createdAt: new Date().toISOString(),
        downloadsCount: 0
      };

      const orders = readOrders();
      orders.push(newOrder);
      writeOrders(orders);

      res.json({
        success: true,
        order: newOrder,
        originalCost: coreTotal,
        discountedCost: finalTotal,
        savings: savingsAmount
      });
    } catch (err: any) {
      console.error('Checkout error:', err);
      res.status(500).json({ error: err.message || 'Checkout failed' });
    }
  });

  // 5. PUBLIC: Order Details Lookup
  app.post('/api/store/orders/lookup', (req: Request, res: Response) => {
    try {
      const { email, orderId } = req.body;
      if (!email || !orderId) {
        return res.status(400).json({ error: 'Order ID and email are required' });
      }

      const orders = readOrders();
      const order = orders.find(o => o.id.toUpperCase() === orderId.trim().toUpperCase() && o.email.toLowerCase() === email.trim().toLowerCase());

      if (order) {
        res.json(order);
      } else {
        res.status(404).json({ error: 'No matching order found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Failed to look up order' });
    }
  });

  // 6. PUBLIC: Secure download link
  app.get('/api/store/download/:orderId', (req: Request, res: Response) => {
    try {
      const { orderId } = req.params;
      const { productId } = req.query;

      if (!orderId || !productId) {
        return res.status(400).send('Order ID and Product ID are required to initiate download.');
      }

      const orders = readOrders();
      const order = orders.find(o => o.id === orderId && o.status === 'completed');

      if (!order) {
        return res.status(403).send('Invalid or unpaid order access.');
      }

      // Check if product belongs to order
      const hasProduct = order.items.some(item => item.productId === productId);
      if (!hasProduct) {
        return res.status(403).send('Product is not part of this purchased order.');
      }

      // Update downloads count
      order.downloadsCount += 1;
      writeOrders(orders);

      const products = readProducts();
      const product = products.find(p => p.id === productId);

      // Check for actual custom uploaded file
      if (product && product.filename) {
        const customFilePath = path.join(UPLOADS_DIR, `${product.id}_${product.filename}`);
        if (fs.existsSync(customFilePath)) {
          res.setHeader('Content-Disposition', `attachment; filename="${product.filename}"`);
          res.setHeader('Content-Type', 'application/octet-stream');
          return fs.createReadStream(customFilePath).pipe(res);
        }
      }

      // Dynamic placeholder creation on-the-fly containing complete instructions and installation manuals
      // to keep the download 100% real and interactive
      const cleanProductName = product ? product.name : 'ZentrixAI Automation Solution';
      const cleanInstallGuide = product ? product.installationGuide : 'Check zentrix.ai tutorials';

      const fileContent = `===========================================================
  ZENTRIXAI PREMIUM AUTOMATION SYSTEM LICENSE & INSTALLATION KIT
  Order Number: ${order.id}
  Customer Name: ${order.customerName}
  Target Product: ${cleanProductName}
  Commercial License: Licensed and Authorized for Commercial Business Operations.
===========================================================

  THANK YOU FOR YOUR PURCHASE!
  You have successfully unlocked the ultimate ${cleanProductName} package.

  -----------------------------------------------------------
  INSTALLATION GUIDE:
  -----------------------------------------------------------
  ${cleanInstallGuide}

  -----------------------------------------------------------
  SYSTEM SPECIFICATIONS & DOCUMENTATION:
  -----------------------------------------------------------
  What is included:
  ${product?.whatsIncluded.map(item => `  * ${item}`).join('\n') || '  * Core n8n/Make Workflow Config File\n  * Complete Prompt Setup Parameters'}

  Requirements:
  ${product?.systemRequirements.map(reqItem => `  * ${reqItem}`).join('\n') || '  * Active n8n / Make canvas accounts'}

  Support Info:
  ${product?.supportInfo || '  * support@zentrix.ai for help desk requests'}

===========================================================
  (C) 2026 ZentrixAI Solutions. All rights reserved.
===========================================================`;

      res.setHeader('Content-Disposition', `attachment; filename="${product?.id || 'zentrix'}_automation_pack.txt"`);
      res.setHeader('Content-Type', 'text/plain');
      return res.send(fileContent);

    } catch (err) {
      console.error('Download processing error:', err);
      res.status(500).send('An error occurred while building your digital file delivery package.');
    }
  });

  // ================= ADMIN SECURE ENDPOINTS =================

  // Admin login check
  app.post('/api/store/admin/login', (req: Request, res: Response) => {
    try {
      const { passcode } = req.body;
      if (passcode === 'admin123' || passcode === 'zentrix_admin_2026') {
        res.json({ success: true, token: 'zentrix_admin_2026' });
      } else {
        res.status(401).json({ error: 'Incorrect administrator passcode.' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Server error' });
    }
  });

  // Admin: Get all orders
  app.get('/api/store/admin/orders', verifyAdmin, (req: Request, res: Response) => {
    try {
      const orders = readOrders();
      res.json(orders);
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve admin orders' });
    }
  });

  // Admin: Get revenue analytics
  app.get('/api/store/admin/analytics', verifyAdmin, (req: Request, res: Response) => {
    try {
      const orders = readOrders();
      const products = readProducts();

      let revenueINR = 0;
      let revenueUSD = 0;
      let orderCountINR = 0;
      let orderCountUSD = 0;
      let totalDownloads = 0;

      const productSalesMap: Record<string, number> = {};

      orders.forEach(order => {
        if (order.status === 'completed') {
          if (order.currency === 'INR') {
            revenueINR += order.totalAmount;
            orderCountINR += 1;
          } else {
            revenueUSD += order.totalAmount;
            orderCountUSD += 1;
          }
          totalDownloads += order.downloadsCount;

          order.items.forEach(item => {
            productSalesMap[item.productId] = (productSalesMap[item.productId] || 0) + 1;
          });
        }
      });

      const parsedSales = Object.entries(productSalesMap).map(([id, qty]) => {
        const prod = products.find(p => p.id === id);
        return {
          id,
          name: prod ? prod.name : 'Unknown Product',
          category: prod ? prod.category : 'N/A',
          quantity: qty
        };
      });

      res.json({
        revenueINR: Math.round(revenueINR),
        revenueUSD: Math.round(revenueUSD),
        totalOrders: orders.length,
        orderCountINR,
        orderCountUSD,
        totalDownloads,
        productSales: parsedSales,
        customerCount: new Set(orders.map(o => o.email.toLowerCase())).size
      });
    } catch (err) {
      res.status(500).json({ error: 'Analytics failure' });
    }
  });

  // Admin: Add/Update Product
  app.post('/api/store/admin/products', verifyAdmin, (req: Request, res: Response) => {
    try {
      const inputProduct: Product = req.body;
      if (!inputProduct.name || !inputProduct.category) {
        return res.status(400).json({ error: 'Product name and category are required' });
      }

      const products = readProducts();
      const existingIndex = products.findIndex(p => p.id === inputProduct.id);

      if (existingIndex >= 0) {
        // Update existing product
        products[existingIndex] = {
          ...products[existingIndex],
          ...inputProduct
        };
      } else {
        // Add new product
        const newProduct: Product = {
          ...inputProduct,
          id: inputProduct.id || `prod-${Date.now()}`,
          rating: 4.9,
          businessCount: 1,
          isEnabled: true
        };
        products.push(newProduct);
      }

      writeProducts(products);
      res.json({ success: true, products: readProducts() });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update catalog product' });
    }
  });

  // Admin: Toggle Product active status
  app.post('/api/store/admin/products/toggle', verifyAdmin, (req: Request, res: Response) => {
    try {
      const { id } = req.body;
      const products = readProducts();
      const idx = products.findIndex(p => p.id === id);
      if (idx >= 0) {
        products[idx].isEnabled = !products[idx].isEnabled;
        writeProducts(products);
        res.json({ success: true, products });
      } else {
        res.status(404).json({ error: 'Product not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Error toggling product status' });
    }
  });

  // Admin: Delete Product
  app.post('/api/store/admin/products/delete', verifyAdmin, (req: Request, res: Response) => {
    try {
      const { id } = req.body;
      const products = readProducts();
      const filtered = products.filter(p => p.id !== id);
      writeProducts(filtered);
      res.json({ success: true, products: filtered });
    } catch (err) {
      res.status(500).json({ error: 'Error deleting product' });
    }
  });

  // Admin: Upload automation attachment (Base64)
  app.post('/api/store/admin/upload', verifyAdmin, (req: Request, res: Response) => {
    try {
      const { productId, filename, fileBase64 } = req.body;

      if (!productId || !filename || !fileBase64) {
        return res.status(400).json({ error: 'Product ID, filename, and file content are required.' });
      }

      const products = readProducts();
      const prodIdx = products.findIndex(p => p.id === productId);

      if (prodIdx === -1) {
        return res.status(404).json({ error: 'Product not found.' });
      }

      // Decode base64
      const fileBuffer = Buffer.from(fileBase64, 'base64');
      const safeFilename = filename.replace(/[^a-zA-Z0-9.\-_]/g, '_');
      const finalPath = path.join(UPLOADS_DIR, `${productId}_${safeFilename}`);

      fs.writeFileSync(finalPath, fileBuffer);

      // Update product info
      products[prodIdx].filename = safeFilename;
      products[prodIdx].fileUrl = `/api/store/download/SECURE_ORD?productId=${productId}`;
      writeProducts(products);

      res.json({
        success: true,
        filename: safeFilename,
        products: readProducts()
      });
    } catch (err) {
      console.error('File upload error:', err);
      res.status(500).json({ error: 'Failed to upload administrative digital file' });
    }
  });

  // Admin: Get Coupons list
  app.get('/api/store/admin/coupons', verifyAdmin, (req: Request, res: Response) => {
    try {
      res.json(readCoupons());
    } catch (err) {
      res.status(500).json({ error: 'Failed to retrieve coupons list' });
    }
  });

  // Admin: Add/Update Coupon
  app.post('/api/store/admin/coupons', verifyAdmin, (req: Request, res: Response) => {
    try {
      const { code, discountPercent, isEnabled } = req.body;
      if (!code || isNaN(discountPercent)) {
        return res.status(400).json({ error: 'Coupon code and discount rate are required' });
      }

      const coupons = readCoupons();
      const cleanCode = code.trim().toUpperCase();
      const existingIdx = coupons.findIndex(c => c.code === cleanCode);

      if (existingIdx >= 0) {
        coupons[existingIdx] = { code: cleanCode, discountPercent, isEnabled: isEnabled !== false };
      } else {
        coupons.push({ code: cleanCode, discountPercent, isEnabled: true });
      }

      writeCoupons(coupons);
      res.json({ success: true, coupons });
    } catch (err) {
      res.status(500).json({ error: 'Failed to update coupons list' });
    }
  });

  // Admin: Toggle Coupon status
  app.post('/api/store/admin/coupons/toggle', verifyAdmin, (req: Request, res: Response) => {
    try {
      const { code } = req.body;
      const coupons = readCoupons();
      const idx = coupons.findIndex(c => c.code === code);
      if (idx >= 0) {
        coupons[idx].isEnabled = !coupons[idx].isEnabled;
        writeCoupons(coupons);
        res.json({ success: true, coupons });
      } else {
        res.status(404).json({ error: 'Coupon not found' });
      }
    } catch (err) {
      res.status(500).json({ error: 'Failed to toggle coupon status' });
    }
  });

  // Admin: Delete Coupon
  app.post('/api/store/admin/coupons/delete', verifyAdmin, (req: Request, res: Response) => {
    try {
      const { code } = req.body;
      const coupons = readCoupons();
      const filtered = coupons.filter(c => c.code !== code);
      writeCoupons(filtered);
      res.json({ success: true, coupons: filtered });
    } catch (err) {
      res.status(500).json({ error: 'Failed to delete coupon' });
    }
  });

  // Admin: Update Configuration
  app.post('/api/store/admin/config', verifyAdmin, (req: Request, res: Response) => {
    try {
      const newConfig: StoreConfig = req.body;
      writeConfig(newConfig);
      res.json({ success: true, config: readConfig() });
    } catch (err) {
      res.status(500).json({ error: 'Failed to save store configurations' });
    }
  });
}
