import React from "react";
import { colors, radii, shadows, spacing } from "../styles/theme";

interface CardProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
}

export default function Card({ children, style }: CardProps) {
  const cardStyle: React.CSSProperties = {
    backgroundColor: colors.cardBg,
    padding: spacing.cardPadding,
    borderRadius: radii.card,
    textAlign: "center",
    boxShadow: shadows.card,
  };

  return <div style={{ ...cardStyle, ...style }}>{children}</div>;
}
