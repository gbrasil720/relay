import { expect, test } from "vitest";
import { mix } from "./pixels";

test("mix interpolates hex channels", () => {
  expect(mix("#000000", "#FFFFFF", 0.5)).toBe("#808080");
});
