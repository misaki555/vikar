import React from "react";
import { colors, fonts, fontSizes, radii, spacing } from "../styles/theme";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export default function Input({ label, style, id, ...rest }: InputProps) {
  const inputStyle: React.CSSProperties = {
    padding: "12px 16px",
    width: spacing.inputWidth,
    borderRadius: radii.input,
    border: `1px solid ${colors.border}`,
    fontSize: fontSizes.body,
    color: colors.textDark,
    backgroundColor: colors.white,
    fontFamily: fonts.base,
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    marginBottom: "4px",
    fontSize: fontSizes.body,
    color: colors.textMid,
    fontFamily: fonts.base,
    textAlign: "left",
    width: spacing.inputWidth,
  };

  return (
    <div>
      {label && <label htmlFor={id} style={labelStyle}>{label}</label>}
      <input id={id} style={{ ...inputStyle, ...style }} {...rest} />
    </div>
  );
}
