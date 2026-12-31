import { User } from '../models/User.js';
import { PassportShare } from '../models/PassportShare.js';
import { newShareToken } from '../services/passportService.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function getMyProfile(req, res) {
  return sendSuccess(res, 200, { user: req.user.toSafeJSON() });
}

export async function updateMyProfile(req, res, next) {
  try {
    const allowedTop = ['name'];
    const allowedProfile = [
      'title',
      'bio',
      'university',
      'department',
      'companyName',
      'sector',
      'website',
      'location',
      'targetRole',
      'github',
      'linkedin',
    ];
    const allowedPrefs = [
      'opportunityAlerts',
      'mentorDigest',
      'publicProofProfile',
      'shareWithUniversities',
    ];

    const user = await User.findById(req.user._id);
    if (!user) return sendError(res, 404, 'User not found.');

    for (const field of allowedTop) {
      if (req.body[field] !== undefined) user[field] = req.body[field];
    }

    if (req.body.profile && typeof req.body.profile === 'object') {
      for (const field of allowedProfile) {
        if (req.body.profile[field] !== undefined) {
          user.profile[field] = req.body.profile[field];
        }
      }
    }

    if (req.body.preferences && typeof req.body.preferences === 'object') {
      for (const field of allowedPrefs) {
        if (typeof req.body.preferences[field] === 'boolean') {
          user.preferences[field] = req.body.preferences[field];
        }
      }
    }

    if (req.body.preferences?.publicProofProfile === false) {
      await PassportShare.findOneAndUpdate({ owner: user._id }, { $set: { enabled: false, token: newShareToken() } });
    }
    await user.save();
    return sendSuccess(res, 200, { user: user.toSafeJSON() }, 'Profile updated successfully.');
  } catch (err) {
    return next(err);
  }
}
