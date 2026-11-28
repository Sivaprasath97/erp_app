const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true, 
    unique: true, 
    trim: true,
    lowercase: true 
  },
  displayName: { 
    type: String, 
    required: true, 
    trim: true 
  },
  description: { 
    type: String, 
    default: '' 
  },
  isSystem: { 
    type: Boolean, 
    default: false 
  },
  permissions: {
    // Dashboard Module
    viewDashboard: { type: Boolean, default: true },
    exportDashboardBrief: { type: Boolean, default: false },
    
    // Reports Module
    viewReports: { type: Boolean, default: true },
    createReports: { type: Boolean, default: false },
    deleteReports: { type: Boolean, default: false },
    exportReports: { type: Boolean, default: false },

    // Analytics Module
    viewAnalytics: { type: Boolean, default: false },

    // Activity Log Module
    viewActivityLog: { type: Boolean, default: false },

    // Role & User Admin Management
    manageRoles: { type: Boolean, default: false },
    manageUsers: { type: Boolean, default: false }
  }
}, { timestamps: true });

module.exports = mongoose.model('Role', roleSchema);
