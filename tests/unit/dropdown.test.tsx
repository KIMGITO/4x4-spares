/* eslint-disable ts-patterns/no-magic-numbers -- option counts and indices are test data */
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Dropdown, type DropdownOption, filterOptions, isSearchable, SEARCH_THRESHOLD } from "@/components/ui/dropdown";
import { Select } from "@/components/ui/form";

const SHORT: readonly DropdownOption[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "newest", label: "Newest" },
];

const MAKES: readonly DropdownOption[] = ["Toyota", "Nissan", "Mitsubishi", "Isuzu", "Subaru", "Mazda", "Suzuki", "Lexus"].map(
  (name) => ({ value: name.toLowerCase(), label: name }),
);

/** The dropdown button, whose name is its label followed by the current value. */
function trigger(label: string): HTMLElement {
  return screen.getByRole("button", { name: (name) => name.startsWith(label) });
}

describe("isSearchable (D-39: more than 6 options get a search box)", () => {
  it("is false up to the threshold and true above it", () => {
    expect(SEARCH_THRESHOLD).toBe(6);
    expect(isSearchable(6)).toBe(false);
    expect(isSearchable(7)).toBe(true);
  });
});

describe("filterOptions", () => {
  it("matches any part of the label, ignoring case and spaces around the query", () => {
    expect(filterOptions(MAKES, "  SU ").map((o) => o.label)).toEqual(["Mitsubishi", "Isuzu", "Subaru", "Suzuki"]);
  });

  it("keeps every option for an empty query", () => {
    expect(filterOptions(MAKES, "")).toHaveLength(MAKES.length);
  });
});

describe("Dropdown", () => {
  it("has no search box with 6 or fewer options", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Sort by" options={SHORT} defaultValue="featured" />);
    await user.click(trigger("Sort by"));
    expect(screen.getByRole("listbox", { name: "Sort by" })).toBeInTheDocument();
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(3);
  });

  it("shows a search box that filters when there are more than 6 options", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Make" options={MAKES} />);
    await user.click(trigger("Make"));
    const search = screen.getByRole("combobox", { name: "Search make" });
    expect(search).toHaveFocus();
    await user.type(search, "su");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual(["Mitsubishi", "Isuzu", "Subaru", "Suzuki"]);
    await user.clear(search);
    await user.type(search, "zzz");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(screen.getByText("No matches")).toBeInTheDocument();
  });

  it("opened by touch, leaves the search box unfocused so no phone keyboard opens (D-91)", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Make" options={MAKES} />);
    await user.pointer({ keys: "[TouchA]", target: trigger("Make") });
    const search = screen.getByRole("combobox", { name: "Search make" });
    expect(search).not.toHaveFocus();
    expect(screen.getByRole("listbox", { name: "Make" })).toHaveFocus();
    await user.pointer({ keys: "[TouchA]", target: search });
    expect(search).toHaveFocus();
  });

  it("picks an option with the keyboard, closes and returns focus to the button", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Dropdown label="Make" options={MAKES} onChange={onChange} />);
    const button = trigger("Make");
    button.focus();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("niss{Enter}");
    expect(onChange).toHaveBeenCalledWith("nissan");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(button).toHaveFocus();
    expect(button).toHaveTextContent("Nissan");
  });

  it("closes on Escape without changing the value", async () => {
    const user = userEvent.setup();
    render(<Dropdown label="Sort by" options={SHORT} defaultValue="featured" />);
    const button = trigger("Sort by");
    await user.click(button);
    await user.keyboard("{ArrowDown}{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(button).toHaveTextContent("Featured");
  });

  it("marks the chosen option as selected and posts it through a hidden input", async () => {
    const user = userEvent.setup();
    const { container } = render(<Dropdown label="Sort by" name="sort" options={SHORT} defaultValue="featured" />);
    await user.click(trigger("Sort by"));
    await user.click(screen.getByRole("option", { name: "Newest" }));
    expect(container.querySelector('input[type="hidden"][name="sort"]')).toHaveValue("newest");
    await user.click(trigger("Sort by"));
    expect(screen.getByRole("option", { name: "Newest" })).toHaveAttribute("aria-selected", "true");
  });

  it("closes when clicking outside", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <p>Outside</p>
        <Dropdown label="Sort by" options={SHORT} />
      </div>,
    );
    await user.click(trigger("Sort by"));
    await user.click(screen.getByText("Outside"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });
});

describe("Select (labelled Dropdown)", () => {
  it("is named by its visible label and the current value", () => {
    render(<Select label="Make" options={MAKES} defaultValue="toyota" hint="Pick a make" />);
    const button = screen.getByRole("button", { name: "Make Toyota" });
    expect(button).toHaveAccessibleDescription("Pick a make");
  });
});
