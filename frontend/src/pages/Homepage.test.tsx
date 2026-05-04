import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HomePage from "./homepage";

describe("HomePage", () => {
  it("renders the dashboard title", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

    const title = screen.getByText(/Daycare Schedule Manager/i);
    expect(title).toBeInTheDocument();
  });
});

it("switches to Subs tab when clicking 'Vikarer'", () => {
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );

  const subsTab = screen.getByText("Vikarer");
  fireEvent.click(subsTab);

  expect(screen.getByText("Vikar oversigt")).toBeInTheDocument();
});
