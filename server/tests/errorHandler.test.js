const { handleMongooseError } = require('../utils/errorHandler');

describe('handleMongooseError', () => {
  it('returns duplicate field message for code 11000', () => {
    const error = { code: 11000, keyValue: { phone: '01700000000' } };
    expect(handleMongooseError(error)).toBe('phone already exists');
  });

  it('returns generic "field" message when keyValue is missing', () => {
    const error = { code: 11000 };
    expect(handleMongooseError(error)).toBe('field already exists');
  });

  it('returns joined messages for ValidationError', () => {
    const error = {
      name: 'ValidationError',
      errors: {
        name: { message: 'Name is required' },
        price: { message: 'Price must be positive' },
      },
    };
    expect(handleMongooseError(error)).toBe('Name is required, Price must be positive');
  });

  it('returns invalid field message for CastError', () => {
    const error = { name: 'CastError', path: '_id', value: 'not-a-valid-id' };
    expect(handleMongooseError(error)).toBe('Invalid _id: not-a-valid-id');
  });

  it('returns null for unrecognized error types', () => {
    const error = { name: 'SomeOtherError', message: 'random failure' };
    expect(handleMongooseError(error)).toBeNull();
  });
});