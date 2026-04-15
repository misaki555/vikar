import { expect } from "chai";
import { isAdmin } from "../src/utils/roles";

describe("isAdmin", () => {
  it("returns true when user has Admin role", () => {
    const roles = ["User", "Admin"];
    const result = isAdmin(roles);

    expect(result).to.equal(true);
  });

  it("returns false when user is not Admin", () => {
    const roles = ["User"];
    const result = isAdmin(roles);

    expect(result).to.equal(false);
  });
});
