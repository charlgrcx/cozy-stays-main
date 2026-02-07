const Room = require('../models/Room');
const { logAction } = require('../services/auditService');

/**
 * PUT /api/admin/room
 */
async function updateRoom(req, res, next) {
  try {
    const { title, description, pricePerNight, amenities, rules, locationText } = req.body;

    const room = await Room.getSingleton();
    
    room.title = title;
    room.description = description;
    room.pricePerNight = pricePerNight;
    room.amenities = amenities;
    room.rules = rules;
    room.locationText = locationText;
    
    await room.save();

    // Audit log
    await logAction(req.session.userId, 'UPDATE', 'Room', room._id, req.ip);

    res.json(room);
  } catch (error) {
    next(error);
  }
}

module.exports = { updateRoom };
