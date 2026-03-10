import { nanoid } from "nanoid";
import { sendVerifyEmail } from "../services/emailService.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import gravatar from 'gravatar';
import path from 'path';
import fs from 'fs/promises';

import HttpError from '../helpers/HttpError.js';
import { User } from '../models/User.js';

const { JWT_SECRET = '' } = process.env;

const createToken = (payload) => {
  if (!JWT_SECRET) {
    throw HttpError(500, 'Missing JWT_SECRET');
  }
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '23h' });
};

export const register = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      throw HttpError(409, 'Email in use');
    }

    const hashPassword = await bcrypt.hash(password, 10);
    const avatarURL = gravatar.url(email, { s: '250', d: 'retro' }, true);
    const verificationToken = nanoid();

    const user = await User.create({
      email,
      password: hashPassword,
      avatarURL,
      verificationToken,
    });

    await sendVerifyEmail(email, verificationToken);

    res.status(201).json({
      user: {
        email: user.email,
        subscription: user.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw HttpError(401, 'Email or password is wrong');
    }

    const passwordCompare = await bcrypt.compare(password, user.password);
    if (!passwordCompare) {
      throw HttpError(401, 'Email or password is wrong');
    }

    if (!user.verify) {
      throw HttpError(401, 'Email not verified');
    }

    const token = createToken({ id: user.id });
    await user.update({ token });

    res.status(200).json({
      token,
      user: {
        email: user.email,
        subscription: user.subscription,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req, res, next) => {
  try {
    const { id } = req.user;
    const user = await User.findByPk(id);
    if (!user) {
      throw HttpError(401, 'Not authorized');
    }

    await user.update({ token: null });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};

export const current = async (req, res, next) => {
  try {
    const { email, subscription } = req.user;
    res.status(200).json({ email, subscription });
  } catch (error) {
    next(error);
  }
};

export const updateSubscription = async (req, res, next) => {
  try {
    const { id } = req.user;
    const { subscription } = req.body;

    const user = await User.findByPk(id);
    if (!user) {
      throw HttpError(401, 'Not authorized');
    }

    await user.update({ subscription });

    res.status(200).json({
      email: user.email,
      subscription: user.subscription,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAvatar = async (req, res, next) => {
  try {
    const { id } = req.user;

    if (!req.file) {
      throw HttpError(400, 'Avatar file is required');
    }

    const user = await User.findByPk(id);
    if (!user) {
      throw HttpError(401, 'Not authorized');
    }

    const { path: tempPath, originalname } = req.file;
    const ext = path.extname(originalname) || '.jpg';
    const fileName = `${id}_${Date.now()}${ext}`;
    const avatarsDir = path.resolve('public', 'avatars');
    const finalPath = path.join(avatarsDir, fileName);

    await fs.rename(tempPath, finalPath);

    const avatarURL = `/avatars/${fileName}`;
    await user.update({ avatarURL });

    res.status(200).json({ avatarURL });
  } catch (error) {
    next(error);
  }
};


export const verifyEmail = async (req, res, next) => {
  try {
    const { verificationToken } = req.params;

    const user = await User.findOne({ where: { verificationToken } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    await user.update({
      verify: true,
      verificationToken: null,
    });

    res.json({ message: "Verification successful" });
  } catch (error) {
    next(error);
  }
};

export const resendVerifyEmail = async (req, res, next) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ message: "missing required field email" });
    }

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    if (user.verify) {
      return res.status(400).json({
        message: "Verification has already been passed",
      });
    }

    await sendVerifyEmail(email, user.verificationToken);

    res.json({ message: "Verification email sent" });
  } catch (error) {
    next(error);
  }
};
