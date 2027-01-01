import { describe, expect, it } from "vitest";
import { oauthReturnPath } from "./oauth-return-path";

describe("oauthReturnPath", () => {
  it("mantém o pedido de conexão inteiro", () => {
    expect(oauthReturnPath("/.lovable/oauth/consent?authorization_id=abc123")).toBe("/.lovable/oauth/consent?authorization_id=abc123");
  });
  it("recusa endereços de fora", () => {
    for (const v of ["https://fora.invalid/x", "//fora.invalid/x", "/\\fora.invalid/", "/a\nb", "javascript:alert(1)", "", null, undefined, 7]) {
      expect(oauthReturnPath(v)).toBe("/");
    }
  });
});
