import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import type { MockedFunction } from "jest-mock";
import FrontPage from "./frontpage";

describe("FrontPage", () => {
  let fetchMock: MockedFunction<typeof fetch>;
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    jest.spyOn(window, "alert").mockImplementation(() => { });
    localStorage.clear();

    fetchMock = jest.fn() as unknown as MockedFunction<typeof fetch>;
    globalThis.fetch = fetchMock;
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  const fillLogin = (email: string, password: string) => {
    fireEvent.change(screen.getByPlaceholderText("Email"), {
      target: { value: email },
    });
    fireEvent.change(screen.getByPlaceholderText("Adgangskode"), {
      target: { value: password },
    });
  };

  const submit = () => {
    fireEvent.click(screen.getByRole("button", { name: /Log ind/i }));
  };

  it("renders title, inputs and login button", () => {
    render(<FrontPage />);
    expect(screen.getByText(/Velkommen til En Hjælpende Hånd/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Email")).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Adgangskode")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Log ind/i })).toBeInTheDocument();
  });

  it("allows user to type email and password", () => {
    render(<FrontPage />);
    const emailInput = screen.getByPlaceholderText("Email") as HTMLInputElement;
    const passwordInput = screen.getByPlaceholderText("Adgangskode") as HTMLInputElement;

    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "secret" } });

    expect(emailInput.value).toBe("test@example.com");
    expect(passwordInput.value).toBe("secret");
  });

  it("calls fetch with correct payload on submit", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "abc",
        role: "Supervisor",
        email: "test@example.com",
      }),
    } as Response);

    render(<FrontPage />);
    fillLogin("test@example.com", "secret");
    submit();

    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    expect(fetchMock).toHaveBeenCalledWith("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "test@example.com", password: "secret" }),
    });
  });

  it("shows alert when response is not ok", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: false,
      json: async () => ({}),
    } as Response);

    render(<FrontPage />);
    fillLogin("wrong@example.com", "wrong");
    submit();

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Forkert email eller adgangskode");
    });

    expect(localStorage.getItem("token")).toBeNull();
  });

  it("shows alert when fetch throws (server not reachable)", async () => {
    fetchMock.mockRejectedValueOnce(new Error("Network error"));

    render(<FrontPage />);
    fillLogin("test@example.com", "secret");
    submit();

    await waitFor(() => {
      expect(window.alert).toHaveBeenCalledWith("Kunne ikke forbinde til serveren");
    });
  });

  /**
   * Success-cases: Vi tester localStorage.
   * Redirect testes i E2E, fordi JSDOM navigation via window.location.href
   * ikke er pålidelig og kan trigge catch/alert i testmiljø. [2](https://socket.dev/npm/package/jest-location-mock)[3](https://www.benmvp.com/blog/mocking-window-location-methods-jest-jsdom/)[1](https://www.codestudy.net/blog/getting-typeerror-jest-fn-is-not-a-function/)
   */
  it("stores token/role/email on success (Admin)", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "admintoken",
        role: "Admin",
        email: "admin@example.com",
      }),
    } as Response);

    render(<FrontPage />);
    fillLogin("admin@example.com", "secret");
    submit();

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("admintoken");
      expect(localStorage.getItem("role")).toBe("Admin");
      expect(localStorage.getItem("email")).toBe("admin@example.com");
    });
  });

  it("stores token/role/email on success (Supervisor)", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "t1",
        role: "Supervisor",
        email: "sup@example.com",
      }),
    } as Response);

    render(<FrontPage />);
    fillLogin("sup@example.com", "secret");
    submit();

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("t1");
      expect(localStorage.getItem("role")).toBe("Supervisor");
      expect(localStorage.getItem("email")).toBe("sup@example.com");
    });
  });

  it("stores token/role/email on success (Staff)", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "t2",
        role: "Staff",
        email: "staff@example.com",
      }),
    } as Response);

    render(<FrontPage />);
    fillLogin("staff@example.com", "secret");
    submit();

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("t2");
      expect(localStorage.getItem("role")).toBe("Staff");
      expect(localStorage.getItem("email")).toBe("staff@example.com");
    });
  });

  it("stores token/role/email on success (Substitute)", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "t3",
        role: "Substitute",
        email: "sub@example.com",
      }),
    } as Response);

    render(<FrontPage />);
    fillLogin("sub@example.com", "secret");
    submit();

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("t3");
      expect(localStorage.getItem("role")).toBe("Substitute");
      expect(localStorage.getItem("email")).toBe("sub@example.com");
    });
  });

  it("stores token/role/email on success (unknown role)", async () => {
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        token: "t4",
        role: "SomethingElse",
        email: "x@example.com",
      }),
    } as Response);

    render(<FrontPage />);
    fillLogin("x@example.com", "secret");
    submit();

    await waitFor(() => {
      expect(localStorage.getItem("token")).toBe("t4");
      expect(localStorage.getItem("role")).toBe("SomethingElse");
      expect(localStorage.getItem("email")).toBe("x@example.com");
    });
  });
});
