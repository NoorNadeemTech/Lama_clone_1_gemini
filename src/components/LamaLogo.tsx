import React from "react";

interface LamaLogoProps {
  className?: string;
  color?: "black" | "white";
  size?: "sm" | "md" | "lg";
}

export function LamaLogo({
  className = "",
  color = "black",
  size = "md",
}: LamaLogoProps) {
  const fill = color === "white" ? "#FFFFFF" : "#000000";
  const dims =
    size === "lg"
      ? { width: 148, height: 34 }
      : size === "sm"
      ? { width: 88, height: 20 }
      : { width: 108, height: 25 };

  return (
    <svg
      width={dims.width}
      height={dims.height}
      viewBox="0 0 216 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="LAMA"
      role="img"
      className={className}
    >
      {/* L */}
      <path d="M4 6H9.8V37.2H33V42H4V6Z" fill={fill} />
      {/* A (minimalist high-fashion stylized crossbar) */}
      <path
        d="M66.2 6H71.6L89.6 42H83.5L78.6 31.8H59.2L54.3 42H48.2L66.2 6ZM61.4 27.2H76.4L68.9 11.4L61.4 27.2Z"
        fill={fill}
      />
      {/* M */}
      <path
        d="M109 6H115.6L131.5 31.4L147.4 6H154V42H148.4V15.4L133.2 39.2H129.8L114.6 15.4V42H109V6Z"
        fill={fill}
      />
      {/* A */}
      <path
        d="M189.2 6H194.6L212.6 42H206.5L201.6 31.8H182.2L177.3 42H171.2L189.2 6ZM184.4 27.2H199.4L191.9 11.4L184.4 27.2Z"
        fill={fill}
      />
    </svg>
  );
}
