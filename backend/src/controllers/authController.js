import { Recruiter } from '../models/Recruiter.js';
import { env } from '../config/env.js';
import { generatePasswordResetToken, hashResetToken, signAuthToken } from '../services/tokenService.js';
import { logActivity } from '../services/activityService.js';
import { AppError } from '../utils/AppError.js';
import { sendSuccess } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, designation, department } = req.body;

  const existing = await Recruiter.findOne({ email });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409);
  }

  const recruiter = await Recruiter.create({
    name,
    email,
    password,
    designation: designation || 'Talent Acquisition Specialist',
    department: department || 'Talent Acquisition',
    role: 'recruiter'
  });

  const token = signAuthToken(recruiter);

  await logActivity({
    actor: recruiter._id,
    actorName: recruiter.name,
    action: 'recruiter_registered',
    category: 'auth',
    description: `${recruiter.name} created a recruiter workspace account.`
  });

  return sendSuccess(res, { token, user: recruiter.toSafeJSON() }, 'Account created successfully.', 201);
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const recruiter = await Recruiter.findOne({ email }).select('+password');
  if (!recruiter || !(await recruiter.comparePassword(password))) {
    throw new AppError('Invalid email or password.', 401);
  }

  recruiter.lastLoginAt = new Date();
  await recruiter.save({ validateBeforeSave: false });

  const token = signAuthToken(recruiter);

  await logActivity({
    actor: recruiter._id,
    actorName: recruiter.name,
    action: 'recruiter_login',
    category: 'auth',
    description: `${recruiter.name} signed in to TalentDesk.`
  });

  return sendSuccess(res, { token, user: recruiter.toSafeJSON() }, 'Signed in successfully.');
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, { user: req.recruiter.toSafeJSON() }, 'Profile retrieved successfully.');
});

export const updateProfile = asyncHandler(async (req, res) => {
  const { name, designation, department } = req.body;
  const recruiter = req.recruiter;

  if (name !== undefined) recruiter.name = name;
  if (designation !== undefined) recruiter.designation = designation;
  if (department !== undefined) recruiter.department = department;

  await recruiter.save();
  return sendSuccess(res, { user: recruiter.toSafeJSON() }, 'Profile updated successfully.');
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const recruiter = await Recruiter.findById(req.recruiter._id).select('+password');

  if (!recruiter || !(await recruiter.comparePassword(currentPassword))) {
    throw new AppError('Current password is incorrect.', 400);
  }

  recruiter.password = newPassword;
  await recruiter.save();

  return sendSuccess(res, null, 'Password updated successfully.');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const recruiter = await Recruiter.findOne({ email }).select('+resetPasswordToken +resetPasswordExpires');

  const responsePayload = {};
  if (recruiter) {
    const { rawToken, hashedToken, expiresAt } = generatePasswordResetToken();
    recruiter.resetPasswordToken = hashedToken;
    recruiter.resetPasswordExpires = expiresAt;
    await recruiter.save({ validateBeforeSave: false });

    if (!env.isProduction) {
      responsePayload.devResetToken = rawToken;
      responsePayload.devResetUrl = `${env.clientUrl}/reset-password?token=${rawToken}`;
    }
  }

  return sendSuccess(
    res,
    responsePayload,
    'If an account matches that email, a password reset link has been generated.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  const hashedToken = hashResetToken(token);

  const recruiter = await Recruiter.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() }
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!recruiter) {
    throw new AppError('Password reset token is invalid or has expired.', 400);
  }

  recruiter.password = password;
  recruiter.resetPasswordToken = undefined;
  recruiter.resetPasswordExpires = undefined;
  await recruiter.save();

  return sendSuccess(res, null, 'Password has been reset successfully. You can now sign in.');
});
