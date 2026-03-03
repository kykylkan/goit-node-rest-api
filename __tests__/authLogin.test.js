import { jest } from '@jest/globals';

process.env.JWT_SECRET = 'test_secret';

const mockUser = {
  id: 1,
  email: 'test@example.com',
  subscription: 'starter',
  password: 'hashed',
  update: jest.fn(),
};

const User = {
  findOne: jest.fn(),
};

const bcrypt = {
  compare: jest.fn(),
};

const jwt = {
  sign: jest.fn(),
};

jest.unstable_mockModule('../models/User.js', () => ({ User }));
jest.unstable_mockModule('bcryptjs', () => ({ default: bcrypt }));
jest.unstable_mockModule('jsonwebtoken', () => ({ default: jwt }));

const { login } = await import('../controllers/authControllers.js');

describe('login controller', () => {
  test('should return 200, token and user with email and subscription', async () => {
    User.findOne.mockResolvedValue(mockUser);
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue('token123');

    const req = { body: { email: 'test@example.com', password: 'pass' } };

    const res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn(),
    };

    const next = jest.fn();

    await login(req, res, next);

    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith({
      token: 'token123',
      user: {
        email: 'test@example.com',
        subscription: 'starter',
      },
    });

    expect(mockUser.update).toHaveBeenCalledWith({ token: 'token123' });
    expect(next).not.toHaveBeenCalled();
  });
});
