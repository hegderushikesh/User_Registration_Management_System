import { removeUploadByUrl } from '../middleware/uploadMiddleware.js';
import User from '../models/User.js';

const UPDATABLE_FIELDS = [
  'fullName',
  'email',
  'mobileNumber',
  'age',
  'dateOfBirth',
  'gender',
  'country',
  'state',
  'hobbies',
  'address',
  'termsAccepted',
  'status',
];

const createHttpError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * POST /api/users
 * Register a new user with optional profile picture upload.
 */
export const registerUser = async (req, res, next) => {
  try {
    const existingUser = await User.findOne({ email: req.body.email });
    if (existingUser) {
      return next(createHttpError('An account with this email already exists.', 409));
    }

    const userData = {
      fullName: req.body.fullName,
      email: req.body.email,
      password: req.body.password,
      mobileNumber: req.body.mobileNumber,
      age: req.body.age,
      dateOfBirth: req.body.dateOfBirth,
      gender: req.body.gender,
      country: req.body.country,
      state: req.body.state,
      hobbies: req.body.hobbies ?? [],
      profilePicture: req.file
        ? `/uploads/${req.file.filename}`
        : req.body.profilePicture || '',
      address: req.body.address ?? '',
      termsAccepted: req.body.termsAccepted,
      status: req.body.status ?? 'Active',
    };

    const createdUser = await User.create(userData);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: createdUser,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/users
 * Retrieve paginated users with optional search (fullName/email) and status filter.
 */
export const getUsers = async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {};
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';

    if (search) {
      const searchRegex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ fullName: searchRegex }, { email: searchRegex }];
    }

    if (status) {
      filter.status = status;
    }

    const [users, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      message: 'Users retrieved successfully',
      data: users,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/users/:id
 * Retrieve complete details for a single user.
 */
export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(createHttpError('User not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'User retrieved successfully',
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/users/:id
 * Update user information without overwriting an existing password when empty.
 */
export const updateUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return next(createHttpError('User not found', 404));
    }

    for (const field of UPDATABLE_FIELDS) {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    }

    if (typeof req.body.password === 'string' && req.body.password.trim() !== '') {
      user.password = req.body.password;
    }

    const previousPicture = user.profilePicture;
    if (req.file) {
      user.profilePicture = `/uploads/${req.file.filename}`;
    } else if (req.body.profilePicture !== undefined) {
      user.profilePicture = req.body.profilePicture;
    }

    const updatedUser = await user.save();

    if (req.file && previousPicture) {
      await removeUploadByUrl(previousPicture);
    }

    return res.status(200).json({
      success: true,
      message: 'User updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/users/:id
 * Delete a user and remove any locally stored profile picture.
 */
export const deleteUser = async (req, res, next) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return next(createHttpError('User not found', 404));
    }

    if (deletedUser.profilePicture) {
      await removeUploadByUrl(deletedUser.profilePicture);
    }

    return res.status(200).json({
      success: true,
      message: 'User deleted successfully',
      data: { id: deletedUser._id },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/users/:id/status
 * Activate or deactivate a user.
 */
export const updateUserStatus = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!user) {
      return next(createHttpError('User not found', 404));
    }

    return res.status(200).json({
      success: true,
      message: `User status updated to ${user.status}`,
      data: user,
    });
  } catch (error) {
    return next(error);
  }
};
