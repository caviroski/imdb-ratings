import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { test, vi } from 'vitest';
import App from './App.jsx';

vi.mock('./pages/Upload', () => ({
  default: () => <div data-testid="upload-route">Upload route</div>
}));
vi.mock('./pages/Compare', () => ({
  default: () => <div data-testid="compare-route">Compare route</div>
}));
vi.mock('./pages/YearWatch', () => ({
  default: () => <div data-testid="year-watch-route">Year watch route</div>
}));
vi.mock('./pages/Statistics', () => ({
  default: () => <div data-testid="statistics-route">Statistics route</div>
}));
vi.mock('./pages/AllData', () => ({
  default: () => <div data-testid="all-data-route">All data route</div>
}));
vi.mock('./pages/WorldMap', () => ({
  default: () => <div data-testid="world-map-route">World map route</div>
}));

test('renders navigation links and default route', async () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>
  );

  expect(screen.getByText(/Upload File/i)).toBeInTheDocument();
  expect(screen.getByText(/Compare Dates/i)).toBeInTheDocument();
  expect(screen.getByText(/Year Watch/i)).toBeInTheDocument();
  expect(screen.getByText(/Statistics/i)).toBeInTheDocument();
  expect(screen.getByText(/All Data/i)).toBeInTheDocument();
  expect(screen.getByText(/World Map/i)).toBeInTheDocument();
  expect(await screen.findByTestId('upload-route')).toBeInTheDocument();
});

test.each([
  ['/upload', 'upload-route'],
  ['/compare', 'compare-route'],
  ['/year', 'year-watch-route'],
  ['/rating-statistics', 'statistics-route'],
  ['/all-data', 'all-data-route'],
  ['/world-map', 'world-map-route']
])('loads the page for route %s', async (path, testId) => {
  render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>
  );

  expect(await screen.findByTestId(testId)).toBeInTheDocument();
});
