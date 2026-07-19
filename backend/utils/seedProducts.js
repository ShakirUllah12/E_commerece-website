const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env') });

const seedProducts = async () => {
  try {
    // Connect to database
    await connectDB();

    console.log('Finding admin user...');
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.error('ERROR: No admin user found in database. Seed script aborted.');
      return;
    }
    console.log(`Using admin user: ${adminUser.name} (${adminUser.email})`);

    // Define 12 realistic sample products
    const sampleProducts = [
      {
        name: "SoundWave Pro ANC Headphones",
        brand: "AudioTech",
        description: "Experience rich acoustic detail and hybrid active noise cancellation with the SoundWave Pro headphones. Features up to 40 hours of battery life and rapid USB-C charging.",
        price: 199.99,
        category: "Electronics",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=1", "https://picsum.photos/400?random=2"]
      },
      {
        name: "AeroCharge Wireless Charging Station",
        brand: "PowerGrid",
        description: "Sleek 3-in-1 wireless charging dock for powering your smartphone, smartwatch, and wireless earbuds simultaneously with fast-charge capability.",
        price: 49.99,
        category: "Electronics",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=3"]
      },
      {
        name: "AeroLoft Premium Puffer Jacket",
        brand: "UrbanCraft",
        description: "Waterproof, lightweight puffer jacket insulated with eco-friendly synthetic fill. Designed to keep you warm down to sub-zero temperatures with built-in wind protection.",
        price: 129.99,
        category: "Clothing",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=4", "https://picsum.photos/400?random=5"]
      },
      {
        name: "Classic Comfort Fit Denim Jeans",
        brand: "DenimCo",
        description: "Premium stretch denim offering durability and timeless comfort. Fits straight through the leg with a classic five-pocket configuration.",
        price: 59.99,
        category: "Clothing",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=6"]
      },
      {
        name: "SwiftRun Knit Sneakers",
        brand: "AeroAthletics",
        description: "Ultra-breathable running shoes featuring a flexible knit upper and responsive foam cushioning. Engineered for maximum velocity and daily comfort.",
        price: 89.99,
        category: "Shoes",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=7", "https://picsum.photos/400?random=8"]
      },
      {
        name: "Stratus Waterproof Hiking Boots",
        brand: "SummitGear",
        description: "Heavy-duty outdoor hiking boots with a waterproof membrane, protective rubber toe-cap, and high-traction rubber outsole for all-terrain tracking.",
        price: 149.99,
        category: "Shoes",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=9"]
      },
      {
        name: "Architectures of Tomorrow",
        brand: "TechPress",
        description: "A comprehensive guide to cloud architecture design patterns and high-availability systems. Written by industry leaders for developers and architects.",
        price: 34.99,
        category: "Books",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=10"]
      },
      {
        name: "The Silent Chronicles",
        brand: "StoryBook",
        description: "An award-winning espionage thriller set in the heart of modern-day Europe, packed with suspenseful twists, dynamic action, and high-stakes strategy.",
        price: 14.99,
        category: "Books",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=11"]
      },
      {
        name: "CulinaryPro Multi-Cooker & Instant Pot",
        brand: "ChefCraft",
        description: "Versatile 8-in-1 multi-cooker acting as pressure cooker, slow cooker, rice cooker, and steamer. Includes digital touchscreen menu and safety valves.",
        price: 119.99,
        category: "Home & Kitchen",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=12", "https://picsum.photos/400?random=13"]
      },
      {
        name: "Artisanal Glass Carafe Set",
        brand: "Vitreous",
        description: "Hand-blown borosilicate glass carafe set including a 1.5L pitcher and four matching tumblers, suitable for hot or cold beverages.",
        price: 39.99,
        category: "Home & Kitchen",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=14"]
      },
      {
        name: "QuantumView 4K Ultra Short Throw Projector",
        brand: "OptiCore",
        description: "Transform your living room into a premium home cinema. Projects up to a 120-inch screen with stunning 4K UHD resolution and HDR support.",
        price: 1299.99,
        category: "Electronics",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=15"]
      },
      {
        name: "BrewMaster Precision Espresso Machine",
        brand: "ChefCraft",
        description: "Extract premium quality espresso shot-by-shot with a 15-bar Italian pump, PID temperature control, and built-in steam milk frother.",
        price: 349.99,
        category: "Home & Kitchen",
        stock: Math.floor(Math.random() * 41) + 10,
        images: ["https://picsum.photos/400?random=16"]
      }
    ].map(product => ({
      ...product,
      user: adminUser._id
    }));

    // Clean out existing products
    console.log('Cleaning up existing product collection...');
    await Product.deleteMany({});

    // Seed collection
    console.log('Seeding products...');
    const createdProducts = await Product.insertMany(sampleProducts);
    console.log(`SUCCESS: Successfully seeded ${createdProducts.length} products.`);

  } catch (error) {
    console.error(`ERROR seeding database: ${error.message}`);
    return;
  } finally {
    // Close mongoose connection
    await mongoose.connection.close();
    console.log('Database connection closed.');
  }
};

seedProducts();
