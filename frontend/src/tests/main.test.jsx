import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

describe('application entry point', () => {
  beforeEach(() => {
    vi.resetModules();
    document.body.innerHTML = '<div id="root"></div>';
  });

  afterEach(() => {
    vi.doUnmock('react-dom/client');
    vi.doUnmock('../App.jsx');
    vi.resetModules();
    vi.restoreAllMocks();
    document.body.innerHTML = '';
  });

  test('mounts the app into the root element', async () => {
    const rootElement = document.getElementById('root');
    const render = vi.fn();
    const createRoot = vi.fn(() => ({ render }));
    const AppMock = () => null;
    vi.doMock('react-dom/client', () => ({ createRoot }));
    vi.doMock('../App.jsx', () => ({ default: AppMock }));

    await import('../main.jsx');

    expect(createRoot).toHaveBeenCalledWith(rootElement);
    expect(render).toHaveBeenCalledTimes(1);
    expect(render.mock.calls[0][0].props.children.props.children.type).toBe(AppMock);
  });

  test('throws a clear error when the root element is missing', async () => {
    document.body.innerHTML = '';
    const createRoot = vi.fn();
    vi.doMock('react-dom/client', () => ({ createRoot }));
    vi.doMock('../App.jsx', () => ({ default: () => null }));

    await expect(import('../main.jsx')).rejects.toThrow(
      'Application root element "#root" was not found.'
    );
    expect(createRoot).not.toHaveBeenCalled();
  });
});
