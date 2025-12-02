/// <reference types="vitest" />
import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";

import App from "../App";

describe("App", () => {
  it("renders the main heading", () => {
    render(<App />);
    expect(screen.getByRole("heading", { name: /Late Night Food Ordering/i })).toBeInTheDocument();
  });
});
