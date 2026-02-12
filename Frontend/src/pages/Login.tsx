import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiLock, FiMail, FiUser, FiAlertCircle } from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { APP_NAME } from '@/utils/constants';
import { validateEmail, validatePassword, validateName, getPasswordStrength } from '@/utils/validators';
import toast from 'react-hot-toast';

export const Login = () => {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login, signup, isLoading } = useAuth();

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (isSignup) {
      // Validate name
      const nameValidation = validateName(name);
      if (!nameValidation.isValid) {
        newErrors.name = nameValidation.error!;
      }
    }

    // Validate email
    const emailValidation = validateEmail(email);
    if (!emailValidation.isValid) {
      newErrors.email = emailValidation.error!;
    }

    // Validate password
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      newErrors.password = passwordValidation.error!;
    }

    // Validate confirm password for signup
    if (isSignup && password !== confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const clearForm = () => {
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setName('');
    setErrors({});
  };

  const handleTabSwitch = (signup: boolean) => {
    setIsSignup(signup);
    clearForm();
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix the errors in the form');
      return;
    }

    if (isSignup) {
      await signup({ email, password, name });
    } else {
      await login({ email, password });
    }
  };

  const passwordStrength = password ? getPasswordStrength(password) : null;

  return (
    <div className="min-h-screen bg-gradient-ocean flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-white/10 rounded-full blur-3xl animate-pulse delay-1000" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-white/20">
          <div className="text-center mb-8">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              className="w-16 h-16 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg"
            >
              <FiLock className="text-white" size={28} />
            </motion.div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent mb-2">
              {APP_NAME}
            </h1>
            <p className="text-gray-600 text-sm">Intelligent Document Assistant</p>
          </div>

          {/* Tab Switcher */}
          <div className="flex gap-2 mb-6 bg-gray-100 p-1 rounded-xl">
            <button
              onClick={() => handleTabSwitch(false)}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                !isSignup
                  ? 'bg-white text-primary-600 shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => handleTabSwitch(true)}
              className={`flex-1 py-2 px-4 rounded-lg font-medium transition-all ${
                isSignup
                  ? 'bg-white text-primary-600 shadow-md'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Sign Up
            </button>
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={isSignup ? 'signup' : 'signin'}
              initial={{ opacity: 0, x: isSignup ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: isSignup ? -20 : 20 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleAuthSubmit}
              className="space-y-4"
            >
              {isSignup && (
                <div>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-10 text-gray-400" />
                    <Input
                      label="Full Name"
                      type="text"
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (errors.name) {
                          const validation = validateName(e.target.value);
                          setErrors({ ...errors, name: validation.error || '' });
                        }
                      }}
                      placeholder="John Doe"
                      className="pl-10"
                      required
                    />
                  </div>
                  {errors.name && (
                    <div className="flex items-center gap-1 text-error text-sm mt-1">
                      <FiAlertCircle size={14} />
                      <span>{errors.name}</span>
                    </div>
                  )}
                </div>
              )}

              <div>
                <div className="relative">
                  <FiMail className="absolute left-3 top-10 text-gray-400" />
                  <Input
                    label="Email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) {
                        const validation = validateEmail(e.target.value);
                        setErrors({ ...errors, email: validation.error || '' });
                      }
                    }}
                    placeholder="you@example.com"
                    className="pl-10"
                    required
                  />
                </div>
                {errors.email && (
                  <div className="flex items-center gap-1 text-error text-sm mt-1">
                    <FiAlertCircle size={14} />
                    <span>{errors.email}</span>
                  </div>
                )}
              </div>

              <div>
                <div className="relative">
                  <FiLock className="absolute left-3 top-10 text-gray-400" />
                  <Input
                    label="Password"
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errors.password) {
                        const validation = validatePassword(e.target.value);
                        setErrors({ ...errors, password: validation.error || '' });
                      }
                    }}
                    placeholder="••••••••"
                    className="pl-10"
                    required
                  />
                </div>
                {errors.password && (
                  <div className="flex items-center gap-1 text-error text-sm mt-1">
                    <FiAlertCircle size={14} />
                    <span>{errors.password}</span>
                  </div>
                )}
                {isSignup && password && passwordStrength && (
                  <div className="mt-2">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="text-gray-600">Password strength:</span>
                      <span className={`font-medium ${
                        passwordStrength.level === 'weak' ? 'text-error' :
                        passwordStrength.level === 'medium' ? 'text-warning' :
                        'text-success'
                      }`}>
                        {passwordStrength.level.toUpperCase()}
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all ${
                          passwordStrength.level === 'weak' ? 'bg-error' :
                          passwordStrength.level === 'medium' ? 'bg-warning' :
                          'bg-success'
                        }`}
                        style={{ width: `${(passwordStrength.score / 7) * 100}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {isSignup && (
                <div>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-10 text-gray-400" />
                    <Input
                      label="Confirm Password"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => {
                        setConfirmPassword(e.target.value);
                        if (errors.confirmPassword && e.target.value === password) {
                          const newErrors = { ...errors };
                          delete newErrors.confirmPassword;
                          setErrors(newErrors);
                        }
                      }}
                      placeholder="••••••••"
                      className="pl-10"
                      required
                    />
                  </div>
                  {errors.confirmPassword && (
                    <div className="flex items-center gap-1 text-error text-sm mt-1">
                      <FiAlertCircle size={14} />
                      <span>{errors.confirmPassword}</span>
                    </div>
                  )}
                </div>
              )}

              <Button type="submit" fullWidth loading={isLoading} className="mt-6">
                {isSignup ? 'Create Account' : 'Sign In'}
              </Button>
            </motion.form>
          </AnimatePresence>

          <p className="mt-6 text-center text-xs text-gray-500">
            Secure access to company policy information
          </p>
        </div>
      </motion.div>
    </div>
  );
};
