import { User } from '../models/User.js';
import { Opportunity } from '../models/Opportunity.js';
import { Application } from '../models/Application.js';
import { UniversityInstitution } from '../models/UniversityInstitution.js';
import { Subscription } from '../models/Subscription.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function getAdminOverview(_req, res, next) {
  try {
    const [usersCount, opportunitiesCount, applicationsCount, universitiesCount, subscriptions] =
      await Promise.all([
        User.countDocuments(),
        Opportunity.countDocuments(),
        Application.countDocuments(),
        UniversityInstitution.countDocuments(),
        Subscription.find().select('planId status aiCreditsBalance'),
      ]);

    const roleBreakdown = await User.aggregate([
      { $group: { _id: '$role', count: { $sum: 1 } } },
    ]);

    return sendSuccess(res, 200, {
      counts: {
        users: usersCount,
        opportunities: opportunitiesCount,
        applications: applicationsCount,
        universities: universitiesCount,
        subscriptions: subscriptions.length,
      },
      roleBreakdown,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listAllUsers(_req, res, next) {
  try {
    const users = await User.find()
      .select('name email role isEmailVerified universityId createdAt profile.readinessScore')
      .sort({ createdAt: -1 })
      .limit(100);
    return sendSuccess(res, 200, users);
  } catch (err) {
    return next(err);
  }
}

export async function moderateOpportunity(req, res, next) {
  try {
    const { status } = req.body;
    if (!['open', 'paused', 'closed'].includes(status)) {
      return sendError(res, 400, 'Invalid moderation status.');
    }
    const opp = await Opportunity.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!opp) return sendError(res, 404, 'Opportunity not found.');
    return sendSuccess(res, 200, opp, `Opportunity status moderated to ${status}.`);
  } catch (err) {
    return next(err);
  }
}
