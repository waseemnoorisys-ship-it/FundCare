import dotenv from 'dotenv';
import Joi from 'joi';

dotenv.config();

const envSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'test', 'production').default('development'),
  PORT: Joi.number().default(5000),
  MONGODB_URI: Joi.string().required(),
  REDIS_HOST: Joi.string().default('127.0.0.1'),
  REDIS_PORT: Joi.number().default(6379),
  JWT_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN_PATIENT: Joi.string().default('30d'),
  JWT_REFRESH_EXPIRES_IN_WEB: Joi.string().default('8h'),
  CLIENT_URLS: Joi.string().default('http://localhost:3000,http://localhost:5173'),
  EMAIL_HOST: Joi.string().default('smtp.gmail.com'),
  EMAIL_PORT: Joi.number().default(587),
  EMAIL_USER: Joi.string().allow('', null).optional(),
  EMAIL_PASS: Joi.string().allow('', null).optional(),
  STRIPE_SECRET_KEY: Joi.string().allow('', null).optional(),
  STRIPE_PUBLISHABLE_KEY: Joi.string().allow('', null).optional(),
  STRIPE_WEBHOOK_SECRET: Joi.string().allow('', null).optional(),
  ADMIN_UPI_ID: Joi.string().default('carefund@icici')
}).unknown(true);

const { error, value } = envSchema.validate(process.env);

if (error) {
  console.error('Invalid environment variables:', error.message);
  process.exit(1);
}

export const env = value;
