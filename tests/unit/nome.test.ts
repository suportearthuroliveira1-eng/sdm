import { describe, expect, it } from "vitest";
import { primeiroNome } from "@/lib/domain/nome";

describe("primeiro nome", () => {
  it("pula tratamento e capitaliza", () => {
    expect(primeiroNome("Dona Maria das Graças")).toBe("Maria");
    expect(primeiroNome("Sra. Ana")).toBe("Ana");
    expect(primeiroNome("joana silva")).toBe("Joana");
    expect(primeiroNome("Dona")).toBe("Dona");
    expect(primeiroNome("")).toBe("");
    expect(primeiroNome(null)).toBe("");
  });
});
