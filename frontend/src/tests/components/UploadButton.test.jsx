import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import UploadButton from "../../components/UploadButton";

describe("UploadButton", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  test("renders the upload button", () => {
    render(<UploadButton onUploadSuccess={() => {}} />);

    expect(screen.getByRole("button", { name: /upload/i })).toBeInTheDocument();
  });

  test("button click triggers the file input", () => {
    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const clickSpy = vi.spyOn(fileInput, "click");

    fireEvent.click(screen.getByRole("button", { name: /upload/i }));

    expect(clickSpy).toHaveBeenCalledTimes(1);
  });

  test("does nothing when no file is selected", () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    render(<UploadButton onUploadSuccess={() => {}} />);

    fireEvent.change(screen.getByTestId("file-input"), {
      target: { files: [] },
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByTestId("snackbar")).not.toBeInTheDocument();
  });

  test("shows a snackbar for an invalid file type", async () => {
    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const invalidFile = new File(["hello"], "badfile.txt", { type: "text/plain" });

    fireEvent.change(fileInput, { target: { files: [invalidFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent(
      "Please upload a valid CSV file."
    );
  });

  test("shows a snackbar for an invalid date in the filename", async () => {
    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const invalidDateFile = new File(["data"], "invalid_date.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [invalidDateFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent(
      "Please upload file with valid date format dd.mm.yyyy."
    );
  });

  test("calls onUploadSuccess after a successful upload", async () => {
    const onUploadSuccess = vi.fn();
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: true,
          text: () => Promise.resolve("Success"),
        })
      )
    );
    render(<UploadButton onUploadSuccess={onUploadSuccess} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    await waitFor(() => expect(onUploadSuccess).toHaveBeenCalledTimes(1));
    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload successful!");
  });

  test("shows a snackbar when the upload fails", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: false })));
    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request rejects", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.reject(new Error("API is down"))));
    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request times out", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({ ok: true, text: () => Promise.resolve("Success") }), 6000);
          })
      )
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(
      await screen.findByTestId("snackbar", {}, { timeout: 6000 })
    ).toHaveTextContent("Upload failed.");
  }, 7000);

  test("shows a snackbar when the upload request returns an error message", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          text: () => Promise.resolve("Server error"),
        })
      )
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        Promise.resolve({
          ok: false,
          text: () => Promise.resolve("Unexpected response"),
        })
      )
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve("Unexpected response") }))
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve("Unexpected response") }))
    );

    render(<UploadButton onUploadSuccess={() => {}} />);

    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve("Unexpected response") }))
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve("Unexpected response") }))
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve("Unexpected response") }))
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve("Unexpected response") }))
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });

  test("shows a snackbar when the upload request returns an unexpected response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => Promise.resolve({ ok: false, text: () => Promise.resolve("Unexpected response") }))
    );

    render(<UploadButton onUploadSuccess={() => {}} />);
    const fileInput = screen.getByTestId("file-input");
    const validFile = new File(["data"], "15.08.2023.csv", { type: "text/csv" });

    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(await screen.findByTestId("snackbar")).toHaveTextContent("Upload failed.");
  });
});
