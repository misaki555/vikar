import React from "react";
import { colors, fonts, fontSizes, radii, spacing } from "../styles/theme";

type Variant = "primary" | "secondary";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
}

export default function Button({
  variant = "primary",
  fullWidth = false,
  style,
  children,
  ...rest
}: ButtonProps) {
  const base: React.CSSProperties = {
    padding: "12px 22px",
    width: fullWidth ? spacing.inputWidth : undefined,
    backgroundColor: variant === "primary" ? colors.primary : colors.primaryLight,
    color: variant === "primary" ? colors.white : colors.textDark,
    border: "none",
    borderRadius: radii.button,
    cursor: "pointer",
    fontSize: fontSizes.body,
    fontFamily: fonts.base,
  };

  return (
    <button style={{ ...base, ...style }} {...rest}>
      {children}
    </button>
  );
}
