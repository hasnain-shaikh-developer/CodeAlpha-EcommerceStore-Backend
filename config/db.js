// config/db.js - ES Module version (corrected)
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    // 1. Database name connection string mein jod lein
    // 2. Deprecated options hata dein
    const uri = `${process.env.MONGODB_URI}/ecommerce_db?retryWrites=true&w=majority`;
    
    await mongoose.connect(uri);
    // 'useNewUrlParser' aur 'useUnifiedTopology' options hata diye gaye hain
    
    console.log(`✅ MongoDB Atlas Connected!`);
    console.log(`📊 Database: ${mongoose.connection.db.databaseName}`);
    
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;