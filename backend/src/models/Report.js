const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId: { type: String, required: true, unique: true },
  reportName: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Financial', 'Operations', 'Marketing', 'Sales', 'Human Resources', 'Compliance'] 
  },
  description: { type: String, required: true },
  reportingPeriod: { 
    type: String, 
    required: true, 
    enum: ['Daily', 'Weekly', 'Monthly', 'Quarterly', 'Annual'] 
  },
  status: { 
    type: String, 
    required: true, 
    enum: ['Draft', 'Pending', 'Processing', 'Completed', 'Failed'],
    default: 'Pending'
  },
  reportData: {
    metrics: [{ name: String, value: Number, benchmark: Number, unit: String }],
    summary: { totalRecords: Number, processedTimeMs: Number, accuracyRate: Number },
    tableHeaders: [String],
    tableRows: [[mongoose.Schema.Types.Mixed]]
  },
  notes: { type: String, default: '' },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  downloadCount: { type: Number, default: 0 }
}, { timestamps: true });

reportSchema.index({ reportName: 'text', description: 'text' });
reportSchema.index({ category: 1, status: 1, createdAt: -1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Report', reportSchema);
