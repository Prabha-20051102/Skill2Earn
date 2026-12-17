const AdminAuditLog = require('../models/AdminAuditLog');

const logAdminAction = async ({
  adminId,
  targetUserId = null,
  targetEntity,
  targetEntityId = null,
  action,
  reason = '',
  metadata = null,
}) => {
  return AdminAuditLog.create({
    adminId,
    targetUserId,
    targetEntity,
    targetEntityId,
    action,
    reason,
    metadata,
    timestamp: new Date(),
  });
};

module.exports = { logAdminAction };
