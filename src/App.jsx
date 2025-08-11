import React, { useState, useEffect } from 'react';
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  AlertTriangle,
  CheckCircle,
  Facebook,
  Github,
  ChevronLeft,
  Loader2,
  CheckCheck
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

// A component to display messages (instead of alerts)
const Message = ({ message, type }) => {
  if (!message) return null;

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getColor = () => {
    switch (type) {
      case 'success':
        return "bg-green-100 border-green-400 text-green-700";
      case 'error':
        return "bg-red-100 border-red-400 text-red-700";
      default:
        return "bg-gray-100 border-gray-400 text-gray-700";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className={`p-3 rounded-lg border-l-4 mb-4 ${getColor()} flex items-center gap-2 transition-all duration-300`}
    >
      {getIcon()}
      <p className="text-sm font-medium">{message}</p>
    </motion.div>
  );
};

// Password strength meter component
const PasswordStrengthMeter = ({ password }) => {
  const getStrength = (password) => {
    if (!password) return 0;
    let strength = 0;
    if (password.length >= 8) strength += 1;
    if (/[a-z]/.test(password)) strength += 1;
    if (/[A-Z]/.test(password)) strength += 1;
    if (/[0-9]/.test(password)) strength += 1;
    if (/[^A-Za-z0-9]/.test(password)) strength += 1;
    return strength;
  };

  const strength = getStrength(password);
  const strengthText = ['Weak', 'Fair', 'Good', 'Strong', 'Very Strong'][strength];
  const strengthColors = ['bg-red-500', 'bg-orange-400', 'bg-yellow-400', 'bg-green-500', 'bg-green-600'];

  return (
    <div className="mt-2">
      <div className="flex space-x-1 mb-1">
        {[0, 1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full ${i < strength ? strengthColors[strength] : 'bg-gray-200'}`}
          />
        ))}
      </div>
      {password.length > 0 && (
        <p className={`text-xs font-semibold ${strength < 2 ? 'text-red-500' : 'text-gray-500'}`}>
          {strengthText}
        </p>
      )}
    </div>
  );
};

// Social login buttons component
const SocialLoginButtons = () => (
  <div className="flex flex-col sm:flex-row gap-2 mt-4">
    <button className="flex-1 w-full bg-white text-gray-700 font-semibold py-2 px-4 rounded-lg border border-gray-300 shadow-sm hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center gap-2">
      <Facebook size={20} className="text-blue-600" />
      <span>Continue with Facebook</span>
    </button>
    <button className="flex-1 w-full bg-white text-gray-700 font-semibold py-2 px-4 rounded-lg border border-gray-300 shadow-sm hover:bg-gray-50 transition-colors duration-200 flex items-center justify-center gap-2">
      <Github size={20} className="text-gray-900" />
      <span>Continue with GitHub</span>
    </button>
  </div>
);

// Generic Input component with a label and icon
const Input = ({ label, type, name, value, onChange, icon: Icon, onIconClick, showIconToggle }) => {
  return (
    <div className="relative mb-4">
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <Icon className="h-5 w-5 text-gray-400" />
        </div>
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          className="block w-full pl-10 pr-10 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition-colors duration-200"
          required
        />
        {showIconToggle && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer" onClick={onIconClick}>
            {type === 'password' ? <EyeOff className="h-5 w-5 text-gray-400" /> : <Eye className="h-5 w-5 text-gray-400" />}
          </div>
        )}
      </div>
    </div>
  );
};

// Main Login component
const Login = ({ setView, onLoginSuccess }) => {
  const [formData, setFormData] = useState({ email: '', password: '', rememberMe: false });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const validate = () => {
    if (!formData.email || !formData.password) {
      setMessage('Please fill in all fields.');
      setMessageType('error');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setMessage('Please enter a valid email address.');
      setMessageType('error');
      return false;
    }
    setMessage('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed.');
      }

      onLoginSuccess();
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
    >
      <h2 className="text-3xl font-bold text-gray-900 text-center mb-6">Log in to your account</h2>
      <SocialLoginButtons />
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-gray-500">Or continue with</span>
        </div>
      </div>
      <Message message={message} type={messageType} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          icon={Mail}
        />
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          value={formData.password}
          onChange={handleChange}
          icon={Lock}
          showIconToggle
          onIconClick={() => setShowPassword(!showPassword)}
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <input
              id="rememberMe"
              name="rememberMe"
              type="checkbox"
              checked={formData.rememberMe}
              onChange={handleChange}
              className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
            />
            <label htmlFor="rememberMe" className="ml-2 block text-sm text-gray-900">
              Remember me
            </label>
          </div>
          <button
            type="button"
            onClick={() => setView('forgot-password')}
            className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Forgot your password?
          </button>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="animate-spin h-5 w-5" />
          ) : (
            'Log in'
          )}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">
        Don't have an account?{' '}
        <button
          type="button"
          onClick={() => setView('signup')}
          className="font-medium text-indigo-600 hover:text-indigo-500"
        >
          Sign up
        </button>
      </p>
    </motion.div>
  );
};

// Main Signup component
const Signup = ({ setView, onSignupSuccess }) => {
  const [formData, setFormData] = useState({ email: '', password: '', confirmPassword: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validate = () => {
    if (!formData.email || !formData.password || !formData.confirmPassword) {
      setMessage('Please fill in all fields.');
      setMessageType('error');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setMessage('Please enter a valid email address.');
      setMessageType('error');
      return false;
    }
    if (formData.password.length < 8) {
      setMessage('Password must be at least 8 characters long.');
      setMessageType('error');
      return false;
    }
    if (formData.password !== formData.confirmPassword) {
      setMessage('Passwords do not match.');
      setMessageType('error');
      return false;
    }
    setMessage('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Signup failed.');
      }

      onSignupSuccess();
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => setView('login')} className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200">
          <ChevronLeft className="h-5 w-5 text-gray-500" />
        </button>
        <h2 className="text-3xl font-bold text-gray-900 text-center flex-grow">Create a new account</h2>
      </div>
      <SocialLoginButtons />
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-300" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="bg-white px-2 text-gray-500">Or continue with</span>
        </div>
      </div>
      <Message message={message} type={messageType} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          icon={Mail}
        />
        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          name="password"
          value={formData.password}
          onChange={handleChange}
          icon={Lock}
          showIconToggle
          onIconClick={() => setShowPassword(!showPassword)}
        />
        <PasswordStrengthMeter password={formData.password} />
        <Input
          label="Confirm Password"
          type={showPassword ? 'text' : 'password'}
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          icon={Lock}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="animate-spin h-5 w-5" />
          ) : (
            'Sign up'
          )}
        </button>
      </form>
    </motion.div>
  );
};

// Main Forgot Password component
const ForgotPassword = ({ setView }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isSent, setIsSent] = useState(false);

  const validate = () => {
    if (!email) {
      setMessage('Please enter your email address.');
      setMessageType('error');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setMessage('Please enter a valid email address.');
      setMessageType('error');
      return false;
    }
    setMessage('');
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setMessage('');
    setMessageType('');

    try {
      const response = await fetch('http://localhost:5000/api/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to send reset link.');
      }

      setMessage(data.message);
      setMessageType('success');
      setIsSent(true);
    } catch (error) {
      setMessage(error.message);
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-2 mb-4">
        <button onClick={() => setView('login')} className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-200">
          <ChevronLeft className="h-5 w-5 text-gray-500" />
        </button>
        <h2 className="text-3xl font-bold text-gray-900 text-center flex-grow">Forgot Password</h2>
      </div>
      <p className="mt-2 text-center text-sm text-gray-600 mb-6">
        Enter your email address and we'll send you a link to reset your password.
      </p>
      <Message message={message} type={messageType} />
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email address"
          type="email"
          name="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          icon={Mail}
        />
        <button
          type="submit"
          disabled={loading || isSent}
          className="w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <Loader2 className="animate-spin h-5 w-5" />
          ) : (
            'Reset password'
          )}
        </button>
      </form>
    </motion.div>
  );
};

// Main App component
const App = () => {
  const [view, setView] = useState('login');
  const [isAuth, setIsAuth] = useState(false);

  const handleLogin = () => {
    setIsAuth(true);
    setView('home');
  };

  const handleSignup = () => {
    setView('email-verification');
  };

  const renderView = () => {
    switch (view) {
      case 'login':
        return <Login setView={setView} onLoginSuccess={handleLogin} />;
      case 'signup':
        return <Signup setView={setView} onSignupSuccess={handleSignup} />;
      case 'forgot-password':
        return <ForgotPassword setView={setView} />;
      case 'email-verification':
        return (
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
            className="text-center p-8 bg-white rounded-2xl shadow-xl max-w-md w-full"
          >
            <CheckCheck size={64} className="mx-auto text-green-500 mb-4" />
            <h2 className="text-2xl font-bold mb-2">Check Your Email</h2>
            <p className="text-gray-600">We've sent a verification link to your email address. Please check your inbox to continue.</p>
            <button
              onClick={() => setView('login')}
              className="mt-6 w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors duration-200"
            >
              Back to Login
            </button>
          </motion.div>
        );
      case 'home':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center p-8 bg-white rounded-2xl shadow-xl max-w-md w-full"
          >
            <User size={64} className="mx-auto text-indigo-500 mb-4" />
            <h2 className="text-3xl font-bold mb-2">Welcome!</h2>
            <p className="text-gray-600">You are successfully authenticated.</p>
            <button
              onClick={() => {
                setIsAuth(false);
                setView('login');
              }}
              className="mt-6 w-full flex justify-center py-2 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
            >
              Log Out
            </button>
          </motion.div>
        );
      default:
        return <Login setView={setView} onLoginSuccess={handleLogin} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4 sm:p-6 lg:p-8 font-sans antialiased">
      <style>{`
        @import url('https://rsms.me/inter/inter.css');
        html { font-family: 'Inter', sans-serif; }
        @supports (font-variation-settings: normal) {
          html { font-family: 'Inter var', sans-serif; }
        }
        body { background-color: #f3f4f6; }
      `}</style>
      <div className="bg-white rounded-2xl shadow-xl p-8 sm:p-10 lg:p-12 max-w-md w-full">
        <AnimatePresence mode="wait">
          {renderView()}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default App;
