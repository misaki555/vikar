import { render, screen, fireEvent } from "@testing-library/react";
import HomePage from "./homepage";

describe("HomePage", () => {
  it("renders the dashboard title", () => {
    render(<HomePage />);

    const title = screen.getByText(/Daycare Schedule Manager/i);
    expect(title).toBeInTheDocument();
  });
});

it("switches to Subs tab when clicking 'Vikarer'", () => {
  render(<HomePage />);

  // Find fanen "Vikarer"
  const subsTab = screen.getByText("Vikarer");

  // Klik på fanen
  fireEvent.click(subsTab);

  // Bekræft at indholdet skifter
  expect(screen.getByText("Vikar oversigt")).toBeInTheDocument();
});
