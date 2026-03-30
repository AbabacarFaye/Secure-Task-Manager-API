const express = require('express');
const morgan = require('morgan');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
const passport = require('passport');
const mongoSanitize = require('express-mongo-sanitize');
const xss = require('xss-clean');

// Import routes
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Import middlewares
const { errorHandler, notFound } = require('./middlewares/errorMiddleware');

// Passport config
require('./config/passport');

// Connect Database
const connectDB = require('./config/db');

const app = express();

// Connect Database
connectDB();

// Body Parser
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// Dev Logging Middleware
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Security Middleware (Helmet)
app.use(helmet());

// Data sanitization against NoSQL query injection
app.use(mongoSanitize());

// Data sanitization against XSS
app.use(xss());

// Enable CORS
app.use(cors());

// Make sure to initialize passport
app.use(passport.initialize());

// Routes
// We applied rate limiting inside authRoutes specifically for login if requested, 
// but we can also apply a general overall limit here.
// Let's remove the global strict limit and apply it to auth later, but keeping a generous one globally.

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/tasks', taskRoutes); // for the exact instruction "POST /tasks", "GET /tasks" etc

// Error Middlewares
app.use(notFound);
app.use(errorHandler);

module.exports = app;
