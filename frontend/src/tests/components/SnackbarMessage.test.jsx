import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";

import SnackbarMessage from "../../components/SnackbarMessage";

describe("SnackbarMessage", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  test("renders the message when open", () => {
    const message = "This is a test message";

    render(<SnackbarMessage open message={message} onClose={() => {}} />);

    expect(screen.getByText(message)).toBeInTheDocument();
  });

  test("does not render the message when closed", () => {
    const message = "This is a test message";

    render(<SnackbarMessage open={false} message={message} onClose={() => {}} />);

    expect(screen.queryByText(message)).not.toBeInTheDocument();
  });

  test("calls onClose when the duration elapses", () => {
    vi.useFakeTimers();
    const message = "This is a test message";
    const handleClose = vi.fn();

    render(<SnackbarMessage open message={message} onClose={handleClose} duration={1000} />);

    expect(screen.getByText(message)).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test("calls onClose when the close button is clicked", () => {
    const message = "This is a test message";
    const handleClose = vi.fn();

    render(<SnackbarMessage open message={message} onClose={handleClose} />);

    const closeButton = screen.getByRole("button", { name: /close/i });
    closeButton.click();

    expect(handleClose).toHaveBeenCalledTimes(1);
  });

  test("does not call onClose when the duration elapses if open is false", () => {
    vi.useFakeTimers();
    const message = "This is a test message";
    const handleClose = vi.fn();

    render(<SnackbarMessage open={false} message={message} onClose={handleClose} duration={1000} />);

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(handleClose).not.toHaveBeenCalled();
  });

  test("does not call onClose when the close button is clicked if open is false", () => {
    const message = "This is a test message";
    const handleClose = vi.fn();

    render(<SnackbarMessage open={false} message={message} onClose={handleClose} />);

    const closeButton = screen.queryByRole("button", { name: /close/i });
    expect(closeButton).not.toBeInTheDocument();

    if (closeButton) {
      closeButton.click();
    }

    expect(handleClose).not.toHaveBeenCalled();
  });

  test("renders with the correct severity class", () => {
    const message = "This is a test message";
    const severity = "error";

    render(<SnackbarMessage open message={message} onClose={() => {}} severity={severity} />);

    const snackbarElement = screen.getByText(message).closest(".MuiSnackbar-root");
    expect(snackbarElement).toHaveClass(`MuiSnackbar-${severity}`);
  });

  test("renders with the default severity class when no severity is provided", () => {
    const message = "This is a test message";

    render(<SnackbarMessage open message={message} onClose={() => {}} />);

    const snackbarElement = screen.getByText(message).closest(".MuiSnackbar-root");
    expect(snackbarElement).toHaveClass("MuiSnackbar-info");
  });

  test("renders with the correct severity class when severity is 'success'", () => {
    const message = "This is a test message";
    const severity = "success";

    render(<SnackbarMessage open message={message} onClose={() => {}} severity={severity} />);

    const snackbarElement = screen.getByText(message).closest(".MuiSnackbar-root");
    expect(snackbarElement).toHaveClass(`MuiSnackbar-${severity}`);
  });

  test("renders with the correct severity class when severity is 'warning'", () => {
    const message = "This is a test message";
    const severity = "warning";

    render(<SnackbarMessage open message={message} onClose={() => {}} severity={severity} />);

    const snackbarElement = screen.getByText(message).closest(".MuiSnackbar-root");
    expect(snackbarElement).toHaveClass(`MuiSnackbar-${severity}`);
  });

  test("uses the default color and omits the close action for an unknown severity", () => {
    const message = "This is a test message";

    render(<SnackbarMessage open message={message} severity="unknown" />);

    const content = screen.getByText(message).closest(".MuiSnackbarContent-root");
    expect(content).toHaveStyle({ backgroundColor: "#143ceeff" });
    expect(screen.queryByRole("button", { name: /close/i })).not.toBeInTheDocument();
  });
});
