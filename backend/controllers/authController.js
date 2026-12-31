import bcrypt from 'bcryptjs';
import {emailDeliveryConfigured, sendAccountEmail} from '../services/emailService.js';
import {verifyFactor} from '../services/platformSecurity.js';
import { User } from '../models/User.js';
import { Subscription } from '../models/Subscription.js';
import { UniversityInstitution } from '../models/UniversityInstitution.js';
import { ENV } from '../config/env.js';
import { SUBSCRIPTION_PLANS } from '../config/plans.js';
import { ConnectSession } from '../models/Connect.js';
import { signToken, verifyToken } from '../utils/jwt.js';
import { generateOpaqueToken, hashToken } from '../utils/crypto.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

export async function issueSession(user, req) {
  const ua=String(req.get('user-agent')||'').toLowerCase();
  const label=ua.includes('mobile')?'Mobile browser':ua.includes('electron')?'Desktop app':'Browser session';
  const session=new ConnectSession({owner:user._id,label,lastSeen:new Date()});
  const token=signToken(user,session._id),decoded=verifyToken(token);
  session.expiresAt=new Date(decoded.exp*1000);await session.save();return token;
}
async function initializeDefaultSubscription(user) {
  const defaultPlanId =
    user.role === 'company'
      ? 'company_pro'
      : user.role === 'university'
      ? 'university_annual'
      : 'student_free';
  const plan = SUBSCRIPTION_PLANS[defaultPlanId];
  await Subscription.create({
    userId: user._id,
    universityId: user.universityId || null,
    planId: defaultPlanId,
    billingCycle: defaultPlanId === 'university_annual' ? 'custom_annual_contract' : 'monthly',
    pricePkr: plan.priceMonthlyPkr || 0,
    status: defaultPlanId === 'student_free' ? 'active' : 'trial',
    aiCreditsBalance: plan.monthlyAiCredits,
    paymentGatewayConfigured: ENV.paymentGatewayEnabled,
    paymentProvider: ENV.paymentProvider,
  });
}

export async function register(req, res, next) {
  try {
    if (ENV.nodeEnv === 'production' && (process.env.PUBLIC_SIGNUP_ENABLED !== 'true' || !emailDeliveryConfigured())) {
      return sendError(res, 503, 'Public registration is not yet enabled. Explore the demo sandbox while account setup is completed.');
    }
    const { name, email, password, role = 'student', organizationName, universityId } = req.body;
    const existing = await User.findOne({ email });
    if (existing) {
      return sendError(res, 400, 'An account with this email already exists.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const verificationToken = generateOpaqueToken(20);
    const emailVerificationTokenHash = hashToken(verificationToken);

    let resolvedUniversityId = null;
    if (role === 'student' && universityId) {
      const uni = await UniversityInstitution.findById(universityId);
      if (uni) resolvedUniversityId = uni._id;
    } else if (role === 'university') {
      const uni = await UniversityInstitution.create({
        name: organizationName || `${name} University`,
        domain: email.split('@')[1] || `uni-${Date.now()}.edu`,
        location: 'Configured in Portal',
      });
      resolvedUniversityId = uni._id;
    }

    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      universityId: resolvedUniversityId,
      isEmailVerified: false,
      emailVerificationTokenHash,
      emailVerificationExpires: new Date(Date.now() + 24 * 60 * 60 * 1000),
      profile: {
        companyName: role === 'company' ? organizationName || `${name} Team` : '',
        university: role === 'university' ? organizationName || `${name} University` : '',
      },
    });

    if (role === 'university' && resolvedUniversityId) {
      await UniversityInstitution.findByIdAndUpdate(resolvedUniversityId, {
        adminUserId: user._id,
      });
    }

    await initializeDefaultSubscription(user);
    const token = await issueSession(user, req);
    const sent = await sendAccountEmail({to:user.email,token:verificationToken,kind:'verify'});

    return sendSuccess(
      res,
      201,
      {
        token,
        user: user.toSafeJSON(),
        ...(ENV.nodeEnv !== 'production' ? { devVerificationToken: verificationToken } : {}),
        emailDeliveryConfigured: emailDeliveryConfigured(),
        sent,
      },
      'Account registered successfully. Please verify your email.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function adminSetup(req, res, next) {
  try {
    const { name, email, password, setupKey } = req.body;
    if (!ENV.adminSetupKey || ENV.adminSetupKey.startsWith('REPLACE_WITH_') || setupKey !== ENV.adminSetupKey) {
      return sendError(res, 403, 'Invalid ADMIN_SETUP_KEY. Admin setup denied.');
    }

    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) {
      return sendError(res, 403, 'An administrator account has already been initialized.');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const adminUser = await User.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      isEmailVerified: true,
      profile: { title: 'Platform Administrator' },
    });

    const token = await issueSession(adminUser, req);
    return sendSuccess(
      res,
      201,
      { token, user: adminUser.toSafeJSON() },
      'Administrator account initialized safely.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password, factorCode } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash +mfa');
    if (!user) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch || user.signInLocked) {
      return sendError(res, 401, 'Invalid email or password.');
    }

    req.opsLoginActor=user._id;
    if(user.mfaEnabled){try{await verifyFactor(user,factorCode)}catch(e){if(e.status)return sendError(res,e.status,e.message);throw e}}
    const token = await issueSession(user, req);
    return sendSuccess(res, 200, { token, user: user.toSafeJSON() }, 'Signed in successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  const header=req.headers.authorization||'';
  if(header.startsWith('Bearer ')){
    let token;try{token=verifyToken(header.slice(7).trim())}catch{}
    if(token?.sid){try{await ConnectSession.updateOne({_id:token.sid,owner:token.sub},{$set:{revoked:true}})}catch(e){return next(e)}}
  }
  return sendSuccess(
    res,
    200,
    { loggedOut: true },
    'Logged out. Discard bearer token on client.'
  );
}

export async function getMe(req, res) {
  return sendSuccess(res, 200, { user: req.user.toSafeJSON() });
}

export async function verifyEmail(req, res, next) {
  try {
    const { token } = req.body;
    const tokenHash = hashToken(token);
    const user = await User.findOne({
      emailVerificationTokenHash: tokenHash,
      emailVerificationExpires: { $gt: new Date() },
    });

    if (!user) {
      return sendError(res, 400, 'Verification token is invalid or expired.');
    }

    user.isEmailVerified = true;
    user.emailVerificationTokenHash = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();

    return sendSuccess(res, 200, { user: user.toSafeJSON() }, 'Email verified successfully.');
  } catch (err) {
    return next(err);
  }
}

export async function resendVerification(req, res, next) {
  try {
    const user = req.user;
    if (user.isEmailVerified) {
      return sendSuccess(res, 200, { verified: true }, 'Email is already verified.');
    }
    const token = generateOpaqueToken(20);
    user.emailVerificationTokenHash = hashToken(token);
    user.emailVerificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000);
    await user.save();
    const sent = await sendAccountEmail({to:user.email,token,kind:'verify'});

    return sendSuccess(
      res,
      200,
      {
        sent,
        emailDeliveryConfigured: emailDeliveryConfigured(),
        ...(ENV.nodeEnv !== 'production' ? { devVerificationToken: token } : {}),
      },
      'Verification token regenerated.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return sendSuccess(
        res,
        200,
        { emailDeliveryConfigured: emailDeliveryConfigured() },
        'If an account exists for that email, a reset token has been generated.'
      );
    }

    const resetToken = generateOpaqueToken(24);
    user.passwordResetTokenHash = hashToken(resetToken);
    user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    await sendAccountEmail({to:user.email,token:resetToken,kind:'reset'});

    return sendSuccess(
      res,
      200,
      {
        emailDeliveryConfigured: emailDeliveryConfigured(),
        ...(ENV.nodeEnv !== 'production' ? { devResetToken: resetToken } : {}),
      },
      'Password reset instructions generated.'
    );
  } catch (err) {
    return next(err);
  }
}

export async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    const tokenHash = hashToken(token);

    const user = await User.findOne({
      passwordResetTokenHash: tokenHash,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      return sendError(res, 400, 'Password reset token is invalid or expired.');
    }

    user.passwordHash = await bcrypt.hash(password, 12);
    user.sessionVersion=(user.sessionVersion||0)+1;
    await ConnectSession.updateMany({owner:user._id,revoked:false},{$set:{revoked:true}});
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpires = undefined;
    await user.save();

    return sendSuccess(res, 200, { reset: true }, 'Password updated successfully.');
  } catch (err) {
    return next(err);
  }
}
