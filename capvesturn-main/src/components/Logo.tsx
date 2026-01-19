import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
}

const Logo: React.FC<LogoProps> = ({ size = 'md' }) => {
  const sizes = {
    sm: 'h-6',
    md: 'h-8',
    lg: 'h-12',
  };

  return (
    <div className="flex items-center space-x-2">
      <img
        src="/capvesturn.png"
        alt="CAPVESTURN Logo"
        className={`${sizes[size]} w-auto object-contain`}
      />

      <span
        className={`font-bold ${
          size === 'sm'
            ? 'text-lg'
            : size === 'md'
            ? 'text-xl'
            : 'text-3xl'
        } text-gray-800`}
      >
        CAPVESTURN
      </span>
    </div>
  );
};

export default Logo;
