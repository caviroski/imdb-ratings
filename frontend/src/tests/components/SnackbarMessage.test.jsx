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
});
