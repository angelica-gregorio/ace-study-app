import { cn } from '../lib/utils';
import React from 'react';

interface IconProps extends React.HTMLAttributes<HTMLSpanElement> {
  name: string;
  size?: number | string;
  filled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export function Icon({ name, size = 24, filled = false, className, style, ...props }: IconProps) {
  return (
    <span
      className={cn("material-symbols-rounded block", className)}
      style={{ 
        fontSize: size, 
        fontVariationSettings: filled ? "'FILL' 1" : "'FILL' 0",
        ...style 
      }}
      {...props}
    >
      {name}
    </span>
  );
}
