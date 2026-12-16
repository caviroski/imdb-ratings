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
  BarChart: ({ onItemClick, series, xAxis }) => {
    const showTick = xAxis[0].tickLabelInterval();
    const formattedYear = xAxis[0].valueFormatter(2000);
    const formattedCount = series[0].valueFormatter(5);

    return (
      <>
        <button
          data-testid="bar-chart-mock"
          onClick={(event) => onItemClick(event, { dataIndex: 0 })}
        >
          {showTick ? `${formattedYear}: ${formattedCount}` : 'No tick'}
        </button>
        <button
          data-testid="bar-chart-without-item"
          onClick={(event) => onItemClick(event, undefined)}
        >
          Empty chart event
        </button>
      </>
    );
  },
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
    expect(screen.getByTestId("bar-chart-mock")).toHaveTextContent("2000: 5");
    expect(await screen.findByText("Total watched: 15 items")).toBeInTheDocument();
    expect(fetchDates).toHaveBeenCalledTimes(1);
    expect(fetchYearCount).toHaveBeenCalledWith(expect.any(Function), expect.any(Function), "");

    const openWindow = vi.spyOn(window, "open").mockImplementation(() => null);
    fireEvent.click(screen.getByTestId("bar-chart-mock"));
    expect(openWindow).toHaveBeenCalledWith(
      "https://www.imdb.com/search/title/?release_date=2000-01-01,2000-12-31&my_ratings=restrict&count=250",
      "_blank"
    );
    fireEvent.click(screen.getByTestId("bar-chart-without-item"));
    expect(openWindow).toHaveBeenCalledTimes(1);
  });

  test("shows a snackbar when loading dates fails", async () => {
    fetchDates.mockImplementationOnce(() => {
      throw new Error("Failed to fetch dates");
    });

    render(<YearWatch />);

    expect(await screen.findByText("Failed to load available dates.")).toBeInTheDocument();
  });

  test("shows a snackbar when loading year counts fails", async () => {
    fetchDates.mockImplementationOnce((setDates) => setDates(["01.01.2010"]));
    fetchYearCount.mockImplementationOnce(() => {
      throw new Error("Failed to fetch year count");
    });

    render(<YearWatch />);

    expect(await screen.findByText("Failed to load year statistics.")).toBeInTheDocument();
  });

  test("shows a message and skips loading year counts when no dates are available", async () => {
    fetchDates.mockImplementationOnce((setDates) => setDates([]));

    render(<YearWatch />);

    expect(await screen.findByText("No available dates found.")).toBeInTheDocument();
    expect(fetchYearCount).not.toHaveBeenCalled();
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
    fireEvent.click(screen.getByRole("button", { name: /close/i }));
    await waitFor(() =>
      expect(screen.queryByText(/Invalid date selected/)).not.toBeInTheDocument()
    );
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

    expect(await screen.findByText("Failed to load year statistics.")).toBeInTheDocument();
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

});
