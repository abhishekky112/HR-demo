const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  department: { type: String },
  position: { type: String },
  phone: { type: String },
  address: { type: String },
  joinDate: { type: Date, default: Date.now }
});

const User = mongoose.model('User', UserSchema, 'users');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/hr-system');
    
    const existingAdmin = await User.findOne({ email: 'admin@hr.com' });
    
    if (existingAdmin) {
      console.log('Admin user already exists!');
      console.log('Email: admin@hr.com');
      console.log('Password: admin123');
    } else {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      const admin = new User({
        name: 'Admin User',
        email: 'admin@hr.com',
        password: hashedPassword,
        role: 'admin',
        department: 'Administration',
        position: 'System Administrator'
      });
      
      await admin.save();
      console.log('Admin user created successfully!');
      console.log('Email: admin@hr.com');
      console.log('Password: admin123');
    }
    
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

seedAdmin();
