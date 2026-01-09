import React from 'react';

// Design System Components
export const Card = ({ children, className = '', hover = false, glass = false }) => {
  const baseClasses = "rounded-2xl border transition-all duration-300";
  const glassClasses = glass ? "bg-white/10 backdrop-blur-xl border-white/20" : "bg-white/95 border-gray-200/50";
  const hoverClasses = hover ? "hover:transform hover:scale-[1.02] hover:shadow-xl" : "";
  
  return (
    <div className={`${baseClasses} ${glassClasses} ${hoverClasses} ${className}`}>
      {children}
    </div>
  );
};

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  disabled = false, 
  loading = false,
  icon = null,
  onClick,
  className = ''
}) => {
  const variants = {
    primary: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg hover:shadow-xl',
    success: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg hover:shadow-xl',
    danger: 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg hover:shadow-xl',
    warning: 'bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg hover:shadow-xl',
    ghost: 'bg-white/10 backdrop-blur-sm border border-white/20 text-gray-700 hover:bg-white/20'
  };
  
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };
  
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        ${variants[variant]} 
        ${sizes[size]} 
        rounded-xl font-medium transition-all duration-300 
        hover:transform hover:scale-105 active:scale-95
        disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
        flex items-center justify-center gap-2
        ${className}
      `}
    >
      {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
      {icon && !loading && <span>{icon}</span>}
      {children}
    </button>
  );
};

export const Input = ({ 
  type = 'text', 
  placeholder, 
  value, 
  onChange, 
  icon = null,
  error = null,
  className = ''
}) => {
  return (
    <div className="relative">
      {icon && (
        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
          {icon}
        </div>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`
          w-full px-4 py-3 ${icon ? 'pl-12' : ''} 
          bg-white/90 backdrop-blur-sm border-2 border-gray-200/50 
          rounded-xl transition-all duration-300
          focus:outline-none focus:border-blue-500 focus:bg-white focus:shadow-lg
          placeholder-gray-400
          ${error ? 'border-red-500 bg-red-50/50' : ''}
          ${className}
        `}
      />
      {error && (
        <div className="absolute -bottom-6 left-0 text-red-500 text-sm font-medium">
          {error}
        </div>
      )}
    </div>
  );
};

export const Badge = ({ children, variant = 'default', size = 'sm' }) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    safe: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-lg',
    danger: 'bg-gradient-to-r from-red-500 to-pink-600 text-white shadow-lg animate-pulse',
    warning: 'bg-gradient-to-r from-orange-500 to-yellow-500 text-white shadow-lg',
    info: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg'
  };
  
  const sizes = {
    sm: 'px-3 py-1 text-xs',
    md: 'px-4 py-2 text-sm'
  };
  
  return (
    <span className={`
      ${variants[variant]} 
      ${sizes[size]} 
      rounded-full font-bold uppercase tracking-wide
      inline-flex items-center justify-center
    `}>
      {children}
    </span>
  );
};

export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      <Card className="relative max-w-md w-full mx-4 p-6 animate-fadeIn">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold text-gray-800">{title}</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>
        {children}
      </Card>
    </div>
  );
};

export const LoadingSpinner = ({ size = 'md', color = 'blue' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };
  
  const colors = {
    blue: 'border-blue-500',
    white: 'border-white',
    gray: 'border-gray-500'
  };
  
  return (
    <div className={`
      ${sizes[size]} 
      border-4 border-gray-200 ${colors[color]} border-t-transparent 
      rounded-full animate-spin
    `} />
  );
};

export const StatusIndicator = ({ status, label }) => {
  const statusColors = {
    active: 'bg-emerald-500 shadow-emerald-500/50',
    warning: 'bg-orange-500 shadow-orange-500/50',
    danger: 'bg-red-500 shadow-red-500/50',
    inactive: 'bg-gray-400'
  };
  
  return (
    <div className="flex items-center gap-2">
      <div className={`
        w-3 h-3 rounded-full ${statusColors[status]} 
        ${status !== 'inactive' ? 'animate-pulse shadow-lg' : ''}
      `} />
      <span className="text-sm font-medium">{label}</span>
    </div>
  );
};

export const ProgressBar = ({ progress, label, color = 'blue' }) => {
  const colors = {
    blue: 'bg-blue-500',
    green: 'bg-emerald-500',
    red: 'bg-red-500',
    orange: 'bg-orange-500'
  };
  
  return (
    <div className="space-y-2">
      {label && <div className="text-sm font-medium text-gray-700">{label}</div>}
      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
        <div 
          className={`h-full ${colors[color]} transition-all duration-500 ease-out`}
          style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        />
      </div>
    </div>
  );
};

export const FloatingActionButton = ({ onClick, icon, className = '' }) => {
  return (
    <button
      onClick={onClick}
      className={`
        fixed bottom-6 right-6 w-14 h-14 
        bg-gradient-to-r from-blue-500 to-purple-600 
        text-white rounded-full shadow-2xl
        hover:scale-110 active:scale-95 
        transition-all duration-300
        flex items-center justify-center
        z-50
        ${className}
      `}
    >
      {icon}
    </button>
  );
};

export const Notification = ({ type, message, onClose }) => {
  const types = {
    success: 'bg-emerald-500 border-emerald-600',
    error: 'bg-red-500 border-red-600',
    warning: 'bg-orange-500 border-orange-600',
    info: 'bg-blue-500 border-blue-600'
  };
  
  const icons = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
  };
  
  return (
    <div className={`
      ${types[type]} text-white px-6 py-4 rounded-xl shadow-2xl
      border-l-4 flex items-center gap-3
      animate-slideUp
    `}>
      <span className="text-xl">{icons[type]}</span>
      <span className="font-medium flex-1">{message}</span>
      {onClose && (
        <button onClick={onClose} className="text-white/80 hover:text-white">
          ✕
        </button>
      )}
    </div>
  );
};