import express from 'express';
import {
  deleteUser,
  getUserById,
  getUsers,
  registerUser,
  updateUser,
  updateUserStatus,
} from '../controllers/userController.js';
import { uploadProfilePicture } from '../middleware/uploadMiddleware.js';
import {
  getUsersQueryValidation,
  handleValidationErrors,
  registerUserValidation,
  updateStatusValidation,
  updateUserValidation,
  validateObjectId,
} from '../utils/validators.js';

const router = express.Router();

router
  .route('/')
  .post(
    uploadProfilePicture,
    registerUserValidation,
    handleValidationErrors,
    registerUser
  )
  .get(getUsersQueryValidation, handleValidationErrors, getUsers);

router
  .route('/:id')
  .get(validateObjectId, handleValidationErrors, getUserById)
  .put(
    validateObjectId,
    handleValidationErrors,
    uploadProfilePicture,
    updateUserValidation,
    handleValidationErrors,
    updateUser
  )
  .delete(validateObjectId, handleValidationErrors, deleteUser);

router.patch(
  '/:id/status',
  validateObjectId,
  updateStatusValidation,
  handleValidationErrors,
  updateUserStatus
);

export default router;
