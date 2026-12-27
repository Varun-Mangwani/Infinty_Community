import React from "react";
import InfinityLoader from "@/components/InfinityLoader/InfinityLoader";

export type RouteLoaderVariant =
  | "default"
  | "community"
  | "dashboard"
  | "projects"
  | "detail"
  | "profile";

interface RouteLoaderProps {
  label: string;
  variant?: RouteLoaderVariant;
}

export function RouteLoader({ label, variant = "default" }: RouteLoaderProps) {
  return <InfinityLoader label={label} variant={variant} />;
}
