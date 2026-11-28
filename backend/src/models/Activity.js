const mongoose = require('mongoose');

const ACTIVITY_TYPES = [
  'LOGIN',
  'LOGOUT',
  'REGISTER',
  'REPORT_CREATED',
  'REPORT_UPDATED',
  'REPORT_DELETED',
  'REPORT_EXPORTED',
  'PASSWORD_CHANGED',
  'ROLE_CREATED',
  'ROLE_UPDATED',
  'ROLE_DELETED',
  'USER_CREATED',
  'USER_UPDATED',
  'USER_DELETED'
];

const activitySchema = new mongoose.Schema({
  // Optional so system/admin events without a resolvable actor are still recorded
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  activityType: { type: String, required: true, enum: ACTIVITY_TYPES },
  description: { type: String, required: true },
  relatedReport: { type: mongoose.Schema.Types.ObjectId, ref: 'Report', default: null },
  metadata: { ipAddress: String, userAgent: String, extraInfo: mongoose.Schema.Types.Mixed },
  timestamp: { type: Date, default: Date.now }
}, { timestamps: true });

activitySchema.index({ timestamp: -1 }); // global audit feed (sorted, paginated)
activitySchema.index({ userId: 1, timestamp: -1 });
activitySchema.index({ activityType: 1 });

/** Fire-and-forget audit logging: never blocks or fails the request. */
activitySchema.statics.log = function log(entry) {
  this.create(entry).catch((err) => console.error('Failed to record activity:', err.message));
};

module.exports = mongoose.model('Activity', activitySchema);
module.exports.ACTIVITY_TYPES = ACTIVITY_TYPES;
