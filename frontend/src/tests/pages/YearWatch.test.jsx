import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";

import YearWatch from "../../pages/YearWatch";
import { fetchDates } from "../../api/fetchDates";
import { fetchYearCount } from "../../api/fetchYearCount";

vi.mock("../../api/fetchDates");
vi.mock("../../api/fetchYearCount");
vi.mock("../../components/SelectDate", () => ({
  default: ({ value, onChange, options }) => (
    <select data-testid="select-date" value={value} onChange={onChange}>
      <option value="">Pick Date</option>
      {options.map(({ label, value: optionValue }) => (
        <option key={optionValue} value={optionValue}>
          {label}
        </option>
      ))}
      <option value="invalid-date">Invalid date</option>
    </select>
  ),
}));
vi.mock("@mui/x-charts/BarChart", () => ({
  BarChart: () => <div data-testid="bar-chart-mock">BarChart Mock</div>,
}));

describe("YearWatch", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("renders the chart and total after loading data", async () => {
    fetchDates.mockImplementationOnce((setDates) =>
      setDates(["01.01.2010", "02.02.2020"])
    );
    fetchYearCount.mockImplementationOnce((setDataset, setTotal) => {
      setDataset([
        { year: 2000, count: 5 },
        { year: 2010, count: 10 },
      ]);
      setTotal(15);
    });

    render(<YearWatch />);

    expect(
      screen.getByText("How many enteries are watched from every year shown in linear graph.")
    ).toBeInTheDocument();
    expect(screen.getByTestId("select-date")).toBeInTheDocument();
    expect(screen.getByTestId("bar-chart-mock")).toBeInTheDocument();
    expect(await screen.findByText("Total watched: 15 items")).toBeInTheDocument();
    expect(fetchDates).toHaveBeenCalledTimes(1);
    expect(fetchYearCount).toHaveBeenCalledWith(expect.any(Function), expect.any(Function), "");
  });

  test("shows a snackbar when loading dates fails", async () => {
    fetchDates.mockImplementationOnce(() => {
      throw new Error("Failed to fetch dates");
    });

    render(<YearWatch />);

    expect(
      await screen.findByText(/Get files dates - Failed to fetch dates/)
    ).toBeInTheDocument();
  });

  test("shows a snackbar when loading year counts fails", async () => {
    fetchDates.mockImplementationOnce((setDates) => setDates(["01.01.2010"]));
    fetchYearCount.mockImplementationOnce(() => {
      throw new Error("Failed to fetch year count");
    });

    render(<YearWatch />);

    expect(
      await screen.findByText(/Failed to fetch year count/)
    ).toBeInTheDocument();
  });

  test("shows a snackbar when an unlisted date is selected", async () => {
    fetchDates.mockImplementationOnce((setDates) => setDates(["01.01.2010"]));
    fetchYearCount.mockImplementationOnce(() => {});

    render(<YearWatch />);

    await waitFor(() => expect(fetchDates).toHaveBeenCalledTimes(1));
    fireEvent.change(screen.getByTestId("select-date"), {
      target: { value: "invalid-date" },
    });

    expect(await screen.findByText(/Invalid date selected/)).toBeInTheDocument();
  });

  test("shows a snackbar when the date selection is empty", async () => {
    fetchDates.mockImplementationOnce((setDates) => setDates(["01.01.2010"]));
    fetchYearCount.mockImplementationOnce(() => {});

    render(<YearWatch />);

    await waitFor(() => expect(fetchDates).toHaveBeenCalledTimes(1));
    fireEvent.change(screen.getByTestId("select-date"), {
      target: { value: "" },
    });

    expect(await screen.findByText(/Please select a date/)).toBeInTheDocument();
  });

  test("shows a snackbar when fetching counts fails after selecting a date", async () => {
    fetchDates.mockImplementationOnce((setDates) => setDates(["01.01.2010"]));
    fetchYearCount
      .mockImplementationOnce(() => {})
      .mockImplementationOnce(() => {
        throw new Error("Failed to fetch year count after date selection");
      });

    render(<YearWatch />);

    await waitFor(() => expect(fetchYearCount).toHaveBeenCalledTimes(1));
    fireEvent.change(screen.getByTestId("select-date"), {
      target: { value: "01.01.2010" },
    });

    expect(
      await screen.findByText(/Fetch year count - Failed to fetch year count after date selection/)
    ).toBeInTheDocument();
  });

  test("updates the chart and total when a valid date is selected", async () => {
    fetchDates.mockImplementationOnce((setDates) => setDates(["01.01.2010", "02.02.2020"]));
    fetchYearCount
      .mockImplementationOnce((setDataset, setTotal) => {
        setDataset([
          { year: 2000, count: 5 },
          { year: 2010, count: 10 },
        ]);
        setTotal(15);
      })
      .mockImplementationOnce((setDataset, setTotal) => {
        setDataset([
          { year: 2010, count: 20 },
          { year: 2020, count: 30 },
        ]);
        setTotal(50);
      });

    render(<YearWatch />);

    await waitFor(() => expect(fetchYearCount).toHaveBeenCalledTimes(1));
    fireEvent.change(screen.getByTestId("select-date"), {
      target: { value: "02.02.2020" },
    });

    await waitFor(() => expect(fetchYearCount).toHaveBeenCalledTimes(2));
    expect(await screen.findByText("Total watched: 50 items")).toBeInTheDocument();
  });

  test("shows a snackbar when the upload request times out", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({ ok: true, text: () => Promise.resolve("Success") }), 10000);
          })
      )
    );

    render(<YearWatch />);

    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });
    fireEvent.change(fileInput, { target: { files: [validFile] } });
  });
});
