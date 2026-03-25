const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

// User Schema (same as the main User model)
const userSchema = new mongoose.Schema({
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

const User = mongoose.model('User', userSchema, 'users');

const updateUserRole = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/hr-system';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // Find and update the user
    const email = 'abhishek@gmail.com';
    const newRole = 'admin';

    const user = await User.findOne({ email });

    if (!user) {
      console.log(`User with email ${email} not found!`);
      console.log('\nAvailable users in database:');
      const allUsers = await User.find({}, 'email name role');
      allUsers.forEach(u => {
        console.log(`  - ${u.email} (${u.name}) - Role: ${u.role}`);
      });
    } else {
      console.log(`Found user: ${user.name} (${user.email})`);
      console.log(`Current role: ${user.role}`);
      
      user.role = newRole;
      await user.save();
      
      console.log(`✅ Role updated to: ${newRole}`);
    }

    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

updateUserRole();
