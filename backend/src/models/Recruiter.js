import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const recruiterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 100
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
      select: false
    },
    role: {
      type: String,
      enum: ['admin', 'recruiter', 'hiring_manager'],
      default: 'recruiter'
    },
    designation: {
      type: String,
      trim: true,
      default: 'Talent Acquisition Specialist'
    },
    department: {
      type: String,
      trim: true,
      default: 'Talent Acquisition'
    },
    avatarColor: {
      type: String,
      default: '#16866A'
    },
    resetPasswordToken: {
      type: String,
      select: false
    },
    resetPasswordExpires: {
      type: Date,
      select: false
    },
    lastLoginAt: {
      type: Date
    }
  },
  {
    timestamps: true
  }
);

recruiterSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

recruiterSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

recruiterSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    role: this.role,
    designation: this.designation,
    department: this.department,
    avatarColor: this.avatarColor,
    lastLoginAt: this.lastLoginAt,
    createdAt: this.createdAt
  };
};

export const Recruiter = mongoose.model('Recruiter', recruiterSchema);
