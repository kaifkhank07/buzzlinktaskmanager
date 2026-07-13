import React from "react";

export default function GradientHeading({
  children,
  className = "",
  as: Component = "h2",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
}) {
  return (
    <Component
      className={`bg-gradient-to-br from-white via-[#d5d8f6] to-[#fdf7fe] bg-clip-text text-transparent build-semibold ${className}`}
    >
      {children}
    </Component>
  );
}
