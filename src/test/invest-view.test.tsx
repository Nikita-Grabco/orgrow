import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { InvestView } from "@/components/invest/invest-view";
import type { InvestmentsRepository } from "@/services/investments-repository";
import { InvestmentsProvider } from "@/store/investments-store";
import type { Investment } from "@/types/investments";

vi.mock("@/services/supabase-client", () => ({
  getSupabaseClient: () => ({ auth: { getSession: async () => ({ data: { session: null } }) } }),
}));
vi.mock("@/services/market-data", () => ({ getMarketSeries: vi.fn() }));

beforeAll(() => {
  class RO {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", RO);
});

function memoryRepository(initial: Investment[] = []): InvestmentsRepository {
  let data = [...initial];
  return {
    list: async () => data,
    create: async (item) => ((data = [...data, item]), item),
    update: async (item) => ((data = data.map((x) => (x.id === item.id ? item : x))), item),
    remove: async (id) => void (data = data.filter((x) => x.id !== id)),
  };
}

describe("InvestView", () => {
  it("sin inversiones enseña el estado vacío y no datos de ejemplo", async () => {
    render(
      <InvestmentsProvider repository={memoryRepository()}>
        <InvestView />
      </InvestmentsProvider>,
    );
    expect(await screen.findByText("Aún no tienes inversiones apuntadas")).toBeTruthy();
    expect(screen.queryByText("NVDA")).toBeNull();
  });

  it("permite añadir una inversión y la muestra en la cartera", async () => {
    render(
      <InvestmentsProvider repository={memoryRepository()}>
        <InvestView />
      </InvestmentsProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: /Añadir mi primera inversión/ }));
    fireEvent.change(await screen.findByLabelText("Símbolo"), { target: { value: "aapl" } });
    fireEvent.change(screen.getByLabelText("Cantidad"), { target: { value: "12" } });
    fireEvent.change(screen.getByLabelText("Precio medio de compra en euros"), {
      target: { value: "150,5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Añadir" }));

    await waitFor(() => expect(screen.getByText("Mis inversiones")).toBeTruthy());
    expect(screen.getAllByText("AAPL").length).toBeGreaterThan(0);
  });

  it("no deja guardar con datos inválidos", async () => {
    render(
      <InvestmentsProvider repository={memoryRepository()}>
        <InvestView />
      </InvestmentsProvider>,
    );
    fireEvent.click(await screen.findByRole("button", { name: /Añadir mi primera inversión/ }));
    fireEvent.change(await screen.findByLabelText("Símbolo"), { target: { value: "AAPL" } });
    fireEvent.change(screen.getByLabelText("Cantidad"), { target: { value: "abc" } });
    const submit = screen.getByRole("button", { name: "Añadir" }) as HTMLButtonElement;
    expect(submit.disabled).toBe(true);
  });
});
