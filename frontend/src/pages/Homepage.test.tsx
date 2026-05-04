import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import HomePage from "./homepage";


const renderPage = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>
  );

describe("HomePage", () => {
  it("renders the dashboard title", async () => {
    renderPage();

    expect(
      await screen.findByText(/Daycare Schedule Manager/i)
    ).toBeInTheDocument();
  });

  it("switches to Subs tab when clicking Vikarer", async () => {
    renderPage();

    const tabs = screen.getAllByText("Vikarer");
    const tab = tabs[1]; // the tab, not the stat card

    fireEvent.click(tab);

    await waitFor(() => {
      expect(screen.getByText(/Vikar oversigt/i)).toBeInTheDocument();
    });
  });
});
