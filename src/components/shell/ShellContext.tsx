import { createContext, useContext } from "react";

interface ShellContextType {
  toggleZenMode: () => void;
  isZenMode: boolean;
}

export const ShellContext = createContext<ShellContextType | undefined>(
  undefined,
);

export function useShell() {
  const context = useContext(ShellContext);
  if (!context) {
    throw new Error("useShell must be used within a ShellProvider");
  }
  return context;
}
