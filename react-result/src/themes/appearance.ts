import { createContext, useContext } from "react";

export type Theme = "light" | "dark";

export const Appearance = createContext<{
  theme: Theme;
  toggleTheme: () => void;
}>({
  theme: "light",
  toggleTheme: () => {},
});

export const useAppearance = () => useContext(Appearance);

export const chartTheme = {
  light: {
    background: "#ffffff",
    text: "#22392b",
    muted: "#4c6454",
    grid: "#e2eae2",
    positive: "#16856c",
    negative: "#c94253",
    neutral: "#8392a6",
    palette: ["#176c49", "#905322", "#137f72", "#7869a3"],
  },
  dark: {
    background: "#202e26",
    text: "#e9f1ea",
    muted: "#b5c9ba",
    grid: "#384c3f",
    positive: "#51c8a6",
    negative: "#fa7e8c",
    neutral: "#a0abbc",
    palette: ["#80d7ae", "#f0b57b", "#91cedd", "#b1a3e4"],
  },
};
