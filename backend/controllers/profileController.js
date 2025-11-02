const Profile = require('../models/Profile');

// @desc    Get user profile
// @route   GET /api/v1/profile
// @access  Private
exports.getProfile = async (req, res, next) => {
  try {
    let profile = await Profile.findOne({ user: req.user._id });

    // Create profile if it doesn't exist
    if (!profile) {
      profile = await Profile.create({ user: req.user._id });
    }

    // Populate user email
    await profile.populate('user', 'email');

    // Get recent vital signs from separate collection
    const VitalSign = require('../models/VitalSign');
    const recentVitalSigns = await VitalSign.find({ user: req.user._id })
      .sort({ date: -1 })
      .limit(5)
      .select('type value unit date');

    res.status(200).json({
      email: profile.user.email,
      name: profile.name,
      age: profile.age,
      gender: profile.gender,
      height: profile.height,
      weight: profile.weight,
      medicalConditions: profile.medicalConditions,
      fitnessGoals: profile.fitnessGoals || [],
      vitalSigns: recentVitalSigns || []
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/v1/profile
// @access  Private
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, age, gender, height, weight, medicalConditions } = req.body;

    // Validation
    if (name !== undefined && name.trim().length < 2) {
      return res.status(400).json({
        error: 'Name must be at least 2 characters'
      });
    }

    if (age !== undefined) {
      const ageNum = parseInt(age);
      if (isNaN(ageNum) || ageNum < 0 || ageNum > 150) {
        return res.status(400).json({
          error: 'Age must be a valid number between 0 and 150'
        });
      }
    }

    if (height !== undefined && height.value !== undefined) {
      const heightNum = parseFloat(height.value);
      if (isNaN(heightNum) || heightNum <= 0) {
        return res.status(400).json({
          error: 'Height must be a valid positive number'
        });
      }
    }

    if (weight !== undefined && weight.value !== undefined) {
      const weightNum = parseFloat(weight.value);
      if (isNaN(weightNum) || weightNum <= 0) {
        return res.status(400).json({
          error: 'Weight must be a valid positive number'
        });
      }
    }

    let profile = await Profile.findOne({ user: req.user._id });

    if (!profile) {
      profile = await Profile.create({ user: req.user._id });
    }

    // Check for duplicate email (email is unique per user, handled by User model)
    // No need to check here as email is in User model, not Profile

    // Update fields
    if (name !== undefined) profile.name = name.trim();
    if (age !== undefined) profile.age = parseInt(age);
    if (gender !== undefined) profile.gender = gender;
    if (height !== undefined) {
      profile.height = {
        value: parseFloat(height.value),
        unit: height.unit || 'cm'
      };
    }
    if (weight !== undefined) {
      profile.weight = {
        value: parseFloat(weight.value),
        unit: weight.unit || 'kg'
      };
    }
    if (medicalConditions !== undefined) {
      // Filter out empty conditions
      profile.medicalConditions = Array.isArray(medicalConditions) 
        ? medicalConditions.filter(c => c && c.trim())
        : [];
    }

    profile.updatedAt = Date.now();
    await profile.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      profile: {
        name: profile.name,
        age: profile.age,
        gender: profile.gender,
        height: profile.height,
        weight: profile.weight,
        medicalConditions: profile.medicalConditions
      }
    });
  } catch (error) {
    next(error);
  }
};

