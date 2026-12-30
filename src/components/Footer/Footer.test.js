import { render, screen } from "@testing-library/react";
import Footer from "./Footer";

test("credits the author with a safe external link", () => {
  render(<Footer />);
  const link = screen.getByRole("link", { name: "davidlwatsonjr" });
  expect(link).toHaveAttribute("href", "https://davidlwatsonjr.com");
  expect(link).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
  expect(screen.getByRole("contentinfo")).toBeInTheDocument();
});
