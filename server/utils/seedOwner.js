import User from '../models/User.js';

const seedOwner = async () => {
  try {
    const ownerExists = await User.findOne({ role: 'owner' });
    if (ownerExists) {
      console.log('Owner account already exists, skipping seed.');
      return;
    }

    await User.create({
      name: 'Owner',
      email: process.env.OWNER_EMAIL || 'owner@taskflow.com',
      password: process.env.OWNER_PASSWORD || 'Owner@123',
      role: 'owner',
      isOnline: false,
    });

    console.log('Owner account created successfully.');
  } catch (error) {
    console.error('Error seeding owner:', error.message);
  }
};

export default seedOwner;
