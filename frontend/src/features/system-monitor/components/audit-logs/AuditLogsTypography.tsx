import React from 'react';

export const Typography = ({ variant = 'body', weight = 'regular', color = 'text-zinc-900', className = '', children }: any) => {
  const baseStyle = "font-sans antialiased tracking-tight";
  const variants: any = {
    h1: "text-2xl sm:text-3xl",
    h2: "text-lg sm:text-xl",
    h3: "text-base font-semibold",
    body: "text-sm",
    caption: "text-xs",
    mono: "font-mono text-xs",
  };
  const weights: any = {
    regular: "font-normal",
    medium: "font-medium",
    semibold: "font-semibold", 
    bold: "font-bold",
  };
  const classes = `${baseStyle} ${variants[variant]} ${weights[weight]} ${color} ${className}`;
  return <span className={classes}>{children}</span>;
};
