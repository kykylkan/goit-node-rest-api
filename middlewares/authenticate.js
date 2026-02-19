import jwt from 'jsonwebtoken';

import HttpError from '../helpers/HttpError.js';
import { User } from '../models/User.js';

const { JWT_SECRET = '' } = process.env;

const authenticate = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw HttpError(401, 'Not authorized');
    }

    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      throw HttpError(401, 'Not authorized');
    }

    if (!JWT_SECRET) {
      throw HttpError(500, 'Missing JWT_SECRET');
    }

    let payload;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch {
      throw HttpError(401, 'Not authorized');
    }

    const user = await User.findByPk(payload.id);
    if (!user || user.token !== token) {
      throw HttpError(401, 'Not authorized');
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export default authenticate;
