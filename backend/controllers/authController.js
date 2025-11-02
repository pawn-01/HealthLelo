const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');

// @desc    Register user
// @route   POST /api/v1/auth/register
// @access  Public
exports.register = async (req, res, next) => {
  try {
    const { email, password, profileData } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: 'Please provide email and password'
      });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({
        error: 'Please provide a valid email address'
      });
    }

    // Validate password length
    if (password.length < 6) {
      return res.status(400).json({
        error: 'Password must be at least 6 characters'
      });
    }

    // Check if user exists (duplicate email check)
    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({
        error: 'User already exists with this email'
      });
    }

    // Validate profile data if provided
    if (profileData) {
      if (profileData.name && profileData.name.trim().length < 2) {
        return res.status(400).json({
          error: 'Name must be at least 2 characters'
        });
      }

      if (profileData.age) {
        const age = parseInt(profileData.age);
        if (isNaN(age) || age < 0 || age > 150) {
          return res.status(400).json({
            error: 'Age must be a valid number between 0 and 150'
          });
        }
      }

      if (profileData.height && profileData.height.value) {
        const height = parseFloat(profileData.height.value);
        if (isNaN(height) || height <= 0) {
          return res.status(400).json({
            error: 'Height must be a valid positive number'
          });
        }
      }

      if (profileData.weight && profileData.weight.value) {
        const weight = parseFloat(profileData.weight.value);
        if (isNaN(weight) || weight <= 0) {
          return res.status(400).json({
            error: 'Weight must be a valid positive number'
          });
        }
      }
    }

    // Hash password before creating user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create user
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword
    });

    // Create profile with personal information if provided
    if (profileData) {
      const Profile = require('../models/Profile');
      const profileFields = {};
      
      if (profileData.name) profileFields.name = profileData.name.trim();
      if (profileData.age) profileFields.age = parseInt(profileData.age);
      if (profileData.gender) profileFields.gender = profileData.gender;
      if (profileData.height && profileData.height.value) {
        profileFields.height = {
          value: parseFloat(profileData.height.value),
          unit: profileData.height.unit || 'cm'
        };
      }
      if (profileData.weight && profileData.weight.value) {
        profileFields.weight = {
          value: parseFloat(profileData.weight.value),
          unit: profileData.weight.unit || 'kg'
        };
      }
      if (profileData.medicalConditions && Array.isArray(profileData.medicalConditions)) {
        profileFields.medicalConditions = profileData.medicalConditions.filter(c => c && c.trim());
      }

      await Profile.create({
        user: user._id,
        ...profileFields
      });
    }

    res.status(201).json({
      message: 'User created successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Login user
// @route   POST /api/v1/auth/login
// @access  Public
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({
        error: 'Please provide email and password'
      });
    }

    // Check if user exists (select password explicitly since it's set to select: false)
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({
        error: 'Invalid credentials'
      });
    }

    // Check password by comparing with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        error: 'Invalid credentials'
      });
    }

    // Generate token
    const token = generateToken(user._id);

    res.status(200).json({
      token
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Forgot password
// @route   POST /api/v1/auth/forgot-password
// @access  Public
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        error: 'Please provide an email address'
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      return res.status(404).json({
        error: 'User not found'
      });
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(20).toString('hex');
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(resetToken)
      .digest('hex');

    // Set expiration (10 minutes)
    user.resetPasswordToken = resetPasswordToken;
    user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

    await user.save({ validateBeforeSave: false });

    // Create reset URL
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:4200'}/reset-password/${resetToken}`;

    // Send email
    const message = `You are receiving this email because you requested a password reset. Please make a PUT request to: \n\n ${resetUrl}`;

    try {
      await sendEmail({
        email: user.email,
        subject: 'Password Reset Request',
        message
      });

      res.status(200).json({
        message: 'Password reset email sent'
      });
    } catch (error) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpire = undefined;
      await user.save({ validateBeforeSave: false });

      return res.status(500).json({
        error: 'Email could not be sent'
      });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Reset password
// @route   POST /api/v1/auth/reset-password/:token
// @access  Public
exports.resetPassword = async (req, res, next) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({
        error: 'Please provide a new password'
      });
    }

    // Hash token to compare with database
    const resetPasswordToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    // Find user with matching token and check expiration
    const user = await User.findOne({
      resetPasswordToken,
      resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({
        error: 'Invalid token'
      });
    }

    // Hash new password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Set new password
    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();

    res.status(200).json({
      message: 'Password reset successful'
    });
  } catch (error) {
    next(error);
  }
};

