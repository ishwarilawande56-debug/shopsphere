// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FormField } from "@/components/form-field";

afterEach(cleanup);

describe("FormField", () => {
  it("shows the label and sends typed text to onChange", () => {
    const onChange = vi.fn();
    render(<FormField id="email" label="Email" value="" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });
    expect(onChange).toHaveBeenCalledWith("a@b.co");
  });

  it("shows an error message and marks the input invalid", () => {
    render(<FormField id="phone" label="Phone" value="1" error="Enter a valid phone number" onChange={() => {}} />);
    expect(screen.getByRole("alert").textContent).toContain("valid phone");
    expect(screen.getByLabelText("Phone").getAttribute("aria-invalid")).toBe("true");
  });
});
