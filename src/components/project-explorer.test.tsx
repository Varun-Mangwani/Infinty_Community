import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DEMO_PROJECTS } from "@/data/projects";
import { ProjectExplorer } from "@/components/project-explorer";

describe("ProjectExplorer", () => {
  it("renders all projects with cover images", () => {
    render(<ProjectExplorer projects={DEMO_PROJECTS} />);
    expect(screen.getAllByText("TraceGrid CLI").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Civic Bus Index").length).toBeGreaterThan(0);
    expect(screen.getAllByRole("img").length).toBeGreaterThanOrEqual(
      DEMO_PROJECTS.length,
    );
  });

  it("filters projects by search input and technology selector", () => {
    render(<ProjectExplorer projects={DEMO_PROJECTS} />);
    const search = screen.getAllByLabelText(/search/i)[0];

    fireEvent.change(search, { target: { value: "Syllabus" } });
    expect(screen.getAllByText("Syllabus Diff").length).toBeGreaterThan(0);
    expect(screen.queryByText("TraceGrid CLI")).not.toBeInTheDocument();

    fireEvent.click(
      screen.getAllByRole("button", { name: /clear search query/i })[0],
    );
    expect(screen.getAllByText("TraceGrid CLI").length).toBeGreaterThan(0);

    const tech = screen.getByLabelText(/language/i);
    fireEvent.change(tech, { target: { value: "PostgreSQL" } });
    expect(screen.getAllByText("Civic Bus Index").length).toBeGreaterThan(0);
    expect(screen.queryByText("TraceGrid CLI")).not.toBeInTheDocument();
  });

  it("filters by difficulty and shows empty state with reset action", () => {
    render(<ProjectExplorer projects={DEMO_PROJECTS} />);
    const difficulty = screen.getByLabelText(/difficulty/i);
    const category = screen.getByLabelText(/category/i);

    fireEvent.change(difficulty, { target: { value: "beginner" } });
    fireEvent.change(category, { target: { value: "Security" } });

    expect(
      screen.getByText("No projects match these filters"),
    ).toBeInTheDocument();

    const resetButtons = screen.getAllByRole("button", {
      name: /reset filters/i,
    });
    fireEvent.click(resetButtons[0]);
    expect(screen.getAllByText("TraceGrid CLI").length).toBeGreaterThan(0);
  });

  it("defaults to grid gallery view and toggles to index table view", () => {
    render(<ProjectExplorer projects={DEMO_PROJECTS} />);
    const gridBtn = screen.getByRole("button", { name: /grid view/i });
    const tableBtn = screen.getByRole("button", { name: /table view/i });

    expect(gridBtn).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(tableBtn);
    expect(tableBtn).toHaveAttribute("aria-pressed", "true");
    expect(gridBtn).toHaveAttribute("aria-pressed", "false");
  });
});
