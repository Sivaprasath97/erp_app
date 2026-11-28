const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  role: { type: String, default: 'analyst' }, // Matches Role.name
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  preferences: {
    notifications: { type: Boolean, default: true },
    defaultExportFormat: { type: String, default: 'csv' },
    theme: { type: String, default: 'light' }
  }
}, { timestamps: true });

userSchema.index({ createdAt: -1 });

userSchema.pre('save', async function() {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
