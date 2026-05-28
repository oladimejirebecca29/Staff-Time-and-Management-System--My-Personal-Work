const Joi = require('joi');

// Validate User Registration
exports.validateRegister = (data) => {
  const schema = Joi.object({
    surname: Joi.string().min(2).required(),
    othername: Joi.string().min(2).required(),
    phonenumber: Joi.string().length(11).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('ADMIN', 'STAFF')
  });
  return schema.validate(data);
};

// Validate Exit Reason
exports.validateExit = (data) => {
  const schema = Joi.object({
    reason: Joi.string().min(5).max(100).required()
  });
  return schema.validate(data);
};