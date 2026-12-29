import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ConfirmDeleteHost } from "@/components/common/confirm-delete";
import { ChecklistCard } from "@/components/notes/checklist-card";
import { parseChecklist } from "@/lib/checklist";
import type { Note } from "@/types/planner";

const editNote = vi.fn((_id: string, _patch: { content: string }) => true);
const deleteNote = vi.fn();

vi.mock("@/store/planner-store", () => ({
  usePlanner: () => ({
    editNote,
    deleteNote,
    addNote: vi.fn(),
    addTask: vi.fn(),
    togglePinNote: vi.fn(),
  }),
}));

const NOTE: Note = {
  id: "n-1",
  content: "🛒 Compra\n- [ ] Lehce\n- [x] Pan",
  kind: "por-hacer",
  pinned: false,
  createdAt: 1,
};

beforeEach(() => {
  editNote.mockClear();
  deleteNote.mockClear();
  render(
    <>
      <ChecklistCard note={NOTE} list={parseChecklist(NOTE.content)!} />
      <ConfirmDeleteHost />
    </>,
  );
});

const openEditor = () => {
  fireEvent.click(screen.getByRole("button", { name: "Editar Lehce" }));
  return screen.getByLabelText("Editar elemento");
};

describe("editar un elemento de la lista", () => {
  it("corrige el texto y conserva lo demás", () => {
    const box = openEditor();
    expect(box).toHaveValue("Lehce");
    fireEvent.change(box, { target: { value: " Leche " } });
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(editNote).toHaveBeenCalledExactlyOnceWith("n-1", {
      content: "🛒 Compra\n- [ ] Leche\n- [x] Pan",
    });
    expect(screen.queryByLabelText("Editar elemento")).toBeNull();
  });

  it("Escape descarta y un texto vacío no borra el elemento", () => {
    let box = openEditor();
    fireEvent.change(box, { target: { value: "Otra cosa" } });
    fireEvent.keyDown(box, { key: "Escape" });
    box = openEditor();
    expect(box).toHaveValue("Lehce");
    fireEvent.change(box, { target: { value: "  " } });
    fireEvent.blur(box);
    expect(editNote).not.toHaveBeenCalled();
    expect(screen.getByRole("checkbox", { name: "Lehce" })).toBeInTheDocument();
  });
});

describe("confirmar antes de borrar", () => {
  it("quitar un elemento pregunta; Cancelar no lo quita", async () => {
    fireEvent.click(screen.getByRole("button", { name: "Quitar Lehce" }));
    let dialog = await screen.findByRole("alertdialog");
    expect(within(dialog).getByText("Lehce")).toBeInTheDocument();
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancelar" }));
    expect(editNote).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Quitar Lehce", hidden: true }));
    dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Sí, eliminar" }));
    expect(editNote).toHaveBeenCalledExactlyOnceWith("n-1", { content: "🛒 Compra\n- [x] Pan" });
  });

  it("la lista entera solo se borra tras confirmar", async () => {
    fireEvent.click(screen.getByRole("button", { name: "Eliminar lista" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(deleteNote).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Sí, eliminar" }));
    expect(deleteNote).toHaveBeenCalledExactlyOnceWith("n-1");
  });
});
