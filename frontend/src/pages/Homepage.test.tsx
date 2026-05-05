import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import type { MockedFunction } from "jest-mock";
import HomePage from "./homepage";

// Mock child components så testen kun handler om HomePage og er stabil.
// Vi matcher main's forventning: "Ingen vikarer fundet"
jest.mock("../components/ScheduleGrid", () => () => <div>ScheduleGrid</div>);
jest.mock("../components/Subslist", () => () => <div>Ingen vikarer fundet</div>);

describe("HomePage", () => {
  let fetchMock: MockedFunction<typeof fetch>;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    fetchMock = jest.fn(async (input: RequestInfo | URL) => {
      const url = typeof input === "string" ? input : input.toString();

      if (url.includes("/api/users/stats")) {
        return {
          ok: true,
          json: async () => ({ houses: 1, staff: 2, subs: 3 }),
        } as Response;
      }

      if (url.includes("/api/absences/pending")) {
        return {
          ok: true,
          json: async () => ([]),
        } as Response;
      }

      return {
        ok: true,
        json: async () => ({}),
      } as Response;
    }) as unknown as MockedFunction<typeof fetch>;

    globalThis.fetch = fetchMock;
    localStorage.clear();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  const renderPage = () =>
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    );

  it("renders the dashboard title", async () => {
    renderPage();

    // Vent på at useEffect-fetchen er startet (undgår act-warnings)
    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls).toEqual(
        expect.arrayContaining(["/api/users/stats", "/api/absences/pending"])
      );
    });

    expect(screen.getByText(/Børnehave skema planlægger/i)).toBeInTheDocument();
  });

  it("switches to Subs tab when clicking Vikarer", async () => {
    renderPage();

    await waitFor(() => {
      const urls = fetchMock.mock.calls.map((c) => String(c[0]));
      expect(urls).toEqual(
        expect.arrayContaining(["/api/users/stats", "/api/absences/pending"])
      );
    });

    const tab = screen.getByText("Vikarer", { selector: "div" });
    fireEvent.click(tab);

    // Matcher main-forventningen
    expect(await screen.findByText(/Ingen vikarer fundet/i)).toBeInTheDocument();
  });
});
