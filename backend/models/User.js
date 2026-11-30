import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^\+?[0-9]{7,15}$/;

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Full name must be at least 2 characters long'],
      maxlength: [100, 'Full name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
      match: [EMAIL_REGEX, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters long'],
      select: false,
    },
    mobileNumber: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [
        MOBILE_REGEX,
        'Mobile number must contain 7 to 15 digits with an optional leading +',
      ],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [1, 'Age must be at least 1'],
      max: [120, 'Age cannot exceed 120'],
      validate: {
        validator: Number.isInteger,
        message: 'Age must be a whole number',
      },
    },
    dateOfBirth: {
      type: Date,
      required: [true, 'Date of birth is required'],
      validate: {
        validator: (value) => {
          if (!(value instanceof Date) || Number.isNaN(value.getTime())) return false;
          const now = new Date();
          const todayIso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
            2,
            '0'
          )}-${String(now.getDate()).padStart(2, '0')}`;
          return value.toISOString().slice(0, 10) < todayIso;
        },
        message: 'Date of birth must be in the past',
      },
    },
    gender: {
      type: String,
      required: [true, 'Gender is required'],
      trim: true,
      enum: {
        values: ['Male', 'Female', 'Other', 'Prefer not to say'],
        message: '{VALUE} is not a valid gender option',
      },
    },
    country: {
      type: String,
      required: [true, 'Country is required'],
      trim: true,
      minlength: [2, 'Country must be at least 2 characters long'],
      maxlength: [100, 'Country cannot exceed 100 characters'],
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
      minlength: [2, 'State must be at least 2 characters long'],
      maxlength: [100, 'State cannot exceed 100 characters'],
    },
    hobbies: {
      type: [
        {
          type: String,
          trim: true,
          minlength: [1, 'Hobby cannot be empty'],
          maxlength: [50, 'Each hobby cannot exceed 50 characters'],
        },
      ],
      default: [],
    },
    profilePicture: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      trim: true,
      maxlength: [500, 'Address cannot exceed 500 characters'],
      default: '',
    },
    termsAccepted: {
      type: Boolean,
      required: [true, 'Terms acceptance is required'],
      validate: {
        validator: (value) => value === true,
        message: 'You must accept the terms and conditions',
      },
    },
    status: {
      type: String,
      enum: {
        values: ['Active', 'Inactive'],
        message: 'Status must be either Active or Inactive',
      },
      default: 'Active',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Explicit unique index on email to enforce uniqueness at the database level
userSchema.index({ email: 1 }, { unique: true });

/**
 * Hash plain-text passwords before saving a user document.
 */
userSchema.pre('save', async function hashPasswordBeforeSave() {
  if (!this.isModified('password')) {
    return;
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
});

/**
 * Hash plain-text passwords when updated via findOneAndUpdate / findByIdAndUpdate.
 */
userSchema.pre('findOneAndUpdate', async function hashPasswordOnUpdate() {
  const update = this.getUpdate();
  if (!update) {
    return;
  }

  const plainPassword = update.password ?? update.$set?.password;
  if (plainPassword === undefined) {
    return;
  }

  if (typeof plainPassword !== 'string' || plainPassword.length < 8) {
    const error = new Error('Password must be at least 8 characters long');
    error.statusCode = 400;
    throw error;
  }

  const salt = await bcrypt.genSalt(12);
  const hashedPassword = await bcrypt.hash(plainPassword, salt);

  if (update.password) {
    update.password = hashedPassword;
  }
  if (update.$set?.password) {
    update.$set.password = hashedPassword;
  }
});

/**
 * Convert MongoDB duplicate key errors (E11000) into a descriptive 409 error.
 */
const handleDuplicateEmailError = (error, _doc, next) => {
  if (error?.code === 11000 && (error.keyPattern?.email || error.keyValue?.email)) {
    const duplicateError = new Error('An account with this email already exists.');
    duplicateError.statusCode = 409;
    duplicateError.name = 'DuplicateEmailError';
    return next(duplicateError);
  }
  return next(error);
};

userSchema.post('save', handleDuplicateEmailError);
userSchema.post('findOneAndUpdate', handleDuplicateEmailError);

/**
 * Compare a candidate plain-text password against the user's stored hash.
 */
userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);

export default User;
