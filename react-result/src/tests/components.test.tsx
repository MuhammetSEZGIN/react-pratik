import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { DataTable } from "../components/tables/DataTable";
import { BaseChart } from "../components/charts/BaseChart";

vi.mock("../components/charts/engine", () => ({
  init: vi.fn(),
}));

describe("interactive controls", () => {
  it("sorts, paginates, normalizes search and toggles visible columns", async () => {
    const user = userEvent.setup();
    const rows = [
      { station: "Gölet", score: 3 },
      { station: "İskele", score: 2 },
      { station: "Bahçe", score: 1 },
    ];
    render(
      <DataTable
        name="Test"
        rows={rows}
        pageSize={2}
        columns={[
          {
            id: "station",
            title: "İstasyon",
            value: (row) => row.station,
            fixed: true,
          },
          { id: "score", title: "Puan", value: (row) => row.score },
        ]}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Sonraki sayfa" }));
    expect(screen.getByRole("cell", { name: "Bahçe" })).toBeInTheDocument();
    const sort = screen.getByRole("button", { name: "Puan sütununu sırala" });
    await user.click(sort);
    if (sort.parentElement?.getAttribute("aria-sort") !== "ascending")
      await user.click(sort);
    expect(
      within(screen.getByRole("table")).getAllByRole("row")[1],
    ).toHaveTextContent("Bahçe");
    await user.type(screen.getByRole("searchbox"), "is");
    expect(screen.getByRole("cell", { name: "İskele" })).toBeInTheDocument();
    expect(
      screen.queryByRole("cell", { name: "Bahçe" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByText("Sütunlar"));
    await user.click(screen.getByRole("checkbox", { name: "Puan" }));
    expect(
      screen.queryByRole("columnheader", { name: /Puan/ }),
    ).not.toBeInTheDocument();
  });

  it("keeps the accessible table available when all chart values are missing", async () => {
    const user = userEvent.setup();
    render(
      <BaseChart
        title="Bisiklet sayısı"
        option={{}}
        empty
        table={
          <table aria-label="Eksik gözlemler">
            <tbody>
              <tr>
                <td>—</td>
              </tr>
            </tbody>
          </table>
        }
      />,
    );
    expect(
      screen.getByText("Bu seçim için veri bulunamadı."),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tablo" }));
    expect(
      screen.getByRole("table", { name: "Eksik gözlemler" }),
    ).toBeInTheDocument();
  });
});
