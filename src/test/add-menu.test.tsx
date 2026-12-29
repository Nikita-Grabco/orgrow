import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AddMenu } from "@/components/layout/add-menu";

const openAddTask = vi.fn();
const openAddActivity = vi.fn();
const openAddHabit = vi.fn();
const addNote = vi.fn();
const navigate = vi.fn();

vi.mock("@/store/planner-store", () => ({
  usePlanner: () => ({ openAddTask, openAddActivity, openAddHabit, addNote }),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => navigate }));

function setup() {
  render(
    <AddMenu>
      <button type="button">Añadir</button>
    </AddMenu>,
  );
  fireEvent.click(screen.getByRole("button", { name: "Añadir" }));
}

describe("AddMenu", () => {
  beforeEach(() => {
    openAddTask.mockClear();
    openAddActivity.mockClear();
  });

  it("pregunta si es tarea o actividad antes de abrir nada", async () => {
    setup();
    expect(await screen.findByText("¿Qué quieres añadir?")).toBeTruthy();
    expect(openAddTask).not.toHaveBeenCalled();
    expect(openAddActivity).not.toHaveBeenCalled();
  });

  it("Tarea abre el formulario de tarea y cierra la hoja", async () => {
    setup();
    fireEvent.click(await screen.findByRole("button", { name: /Tarea/ }));
    expect(openAddTask).toHaveBeenCalledTimes(1);
    expect(openAddActivity).not.toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByText("¿Qué quieres añadir?")).toBeNull());
  });

  it("Actividad abre el formulario de actividad", async () => {
    setup();
    fireEvent.click(await screen.findByRole("button", { name: /Actividad/ }));
    expect(openAddActivity).toHaveBeenCalledTimes(1);
    expect(openAddTask).not.toHaveBeenCalled();
  });

  it("ofrece hábito y lista, y ya no fecha importante ni marcar días", async () => {
    setup();
    fireEvent.click(await screen.findByRole("button", { name: /Hábito/ }));
    expect(openAddHabit).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("Fecha importante")).toBeNull();
    expect(screen.queryByText("Marcar días")).toBeNull();
  });

  it("Lista pregunta el tipo, la crea y lleva a Notas", async () => {
    setup();
    fireEvent.click(await screen.findByRole("button", { name: /^Lista/ }));
    expect(addNote).not.toHaveBeenCalled();
    fireEvent.click(await screen.findByRole("button", { name: "Compra" }));
    expect(addNote).toHaveBeenCalledWith({
      content: "🛒 Lista de la compra\n- [ ]",
      kind: "por-hacer",
    });
    expect(navigate).toHaveBeenCalledWith({ to: "/notas" });
  });
});
