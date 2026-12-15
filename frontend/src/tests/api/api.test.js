import { afterEach, describe, expect, test, vi } from 'vitest';

import { deleteFileByName } from '../../api/deleteFileByName';
import { fetchComparison } from '../../api/fetchComparison';
import { fetchCountryCounts } from '../../api/fetchCountryCounts';
import { fetchDates } from '../../api/fetchDates';
import { fetchGenreStats } from '../../api/fetchGenreStats';
import { fetchRatingsByDate } from '../../api/fetchRatingsByDate';
import { fetchTitleTypeCounts } from '../../api/fetchTitleTypeCounts';
import { fetchYearCount } from '../../api/fetchYearCount';
import { fetchYearlyAverage } from '../../api/fetchYearlyAverage';
import { fillCountries, stopFillCountries } from '../../api/fillCountries';

const API_BASE_URL = 'http://localhost:8080/api/imdb-ratings';

const jsonResponse = (data, options = {}) => ({
  ok: true,
  json: vi.fn().mockResolvedValue(data),
  ...options
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchDates', () => {
  test('fetches and sorts dates chronologically', async () => {
    const dates = ['03.02.2024', '01.01.2023', '02.02.2024', '01.02.2024', '02.01.2024'];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(dates));
    const setSortedDates = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await fetchDates(setSortedDates);

    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/file-names`);
    expect(setSortedDates).toHaveBeenCalledWith([
      '01.01.2023',
      '02.01.2024',
      '01.02.2024',
      '02.02.2024',
      '03.02.2024'
    ]);
  });

  test('propagates request errors', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(fetchDates(vi.fn())).rejects.toBe(error);
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchDates(vi.fn())).rejects.toThrow('Failed to fetch dates');
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchDates(vi.fn())).rejects.toThrow('Failed to fetch dates');
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchDates(vi.fn())).rejects.toThrow('Failed to fetch dates');
  });
});

describe('fetchRatingsByDate', () => {
  test('fetches ratings for an encoded date and returns them through the callback', async () => {
    const ratings = [{ title: 'Example' }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(ratings));
    const setDataset = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await fetchRatingsByDate(setDataset, '02.03.2024 &+');

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/ratings-by-date?date=02.03.2024%20%26%2B`
    );
    expect(setDataset).toHaveBeenCalledWith(ratings);
  });

  test('rejects when the server responds with an error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchRatingsByDate(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch ratings by date'
    );
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchRatingsByDate(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch ratings by date'
    );
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchRatingsByDate(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch ratings by date'
    );
  });
});

describe('fetchYearCount', () => {
  test('fetches counts using the encoded start date', async () => {
    const data = { totalItems: 2, years: [{ year: 2024, count: 2 }] };
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(data));
    const setDataset = vi.fn();
    const setTotal = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await fetchYearCount(setDataset, setTotal, '01.01.2024 &');

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/year-count?fromDate=01.01.2024%20%26`
    );
    expect(setTotal).toHaveBeenCalledWith(2);
    expect(setDataset).toHaveBeenCalledWith(data.years);
  });

  test('uses an empty start date by default and propagates request errors', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('API unavailable'));
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchYearCount(vi.fn(), vi.fn())).rejects.toThrow('API unavailable');
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/year-count?fromDate=`);
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchYearCount(vi.fn(), vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch year count'
    );
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchYearCount(vi.fn(), vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch year count'
    );
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchYearCount(vi.fn(), vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch year count'
    );
  });
});

describe('fetchCountryCounts', () => {
  test('returns country counts', async () => {
    const counts = [{ country: 'Canada', count: 3 }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(counts));
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchCountryCounts()).resolves.toEqual(counts);
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/country-counts`);
  });

  test('rejects when the server responds with an error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchCountryCounts()).rejects.toThrow('Failed to fetch country counts');
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchCountryCounts()).rejects.toThrow('Failed to fetch country counts');
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchCountryCounts()).rejects.toThrow('Failed to fetch country counts');
  });

  test('propagates request errors', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(fetchCountryCounts()).rejects.toBe(error);
  });
});

describe('deleteFileByName', () => {
  test('deletes the named file and returns the server message', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue('Deleted')
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(deleteFileByName('01.01.2024.csv')).resolves.toBe('Deleted');
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/delete-by-file/01.01.2024.csv`, {
      method: 'DELETE'
    });
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(deleteFileByName('01.01.2024.csv')).rejects.toThrow('Failed to delete');
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(deleteFileByName('01.01.2024.csv')).rejects.toThrow('Failed to delete');
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(deleteFileByName('01.01.2024.csv')).rejects.toThrow('Failed to delete');
  });

  test('propagates request errors', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(deleteFileByName('01.01.2024.csv')).rejects.toBe(error);
  });
});

describe('fetchComparison', () => {
  test('fetches comparison rows and encodes the search term', async () => {
    const rows = [{ title: 'Example' }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(rows));
    const setRows = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await fetchComparison('01.01.2023', '01.01.2024', 'A & B', setRows);

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/compare?from=01.01.2023&to=01.01.2024&search=A%20%26%20B`
    );
    expect(setRows).toHaveBeenCalledWith(rows);
  });

  test('uses an empty search term and rejects error responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchComparison('from', 'to', '', vi.fn())).rejects.toThrow(
      'Failed to fetch comparison'
    );
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/compare?from=from&to=to&search=`);
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchComparison('from', 'to', 'search', vi.fn())).rejects.toThrow(
      'Failed to fetch comparison'
    );
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchComparison('from', 'to', 'search', vi.fn())).rejects.toThrow(
      'Failed to fetch comparison'
    );
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchComparison('from', 'to', 'search', vi.fn())).rejects.toThrow(
      'Failed to fetch comparison'
    );
  });
});

describe('fetchGenreStats', () => {
  test('fetches genre stats with an optional cutoff date', async () => {
    const stats = [{ genre: 'Drama', count: 5 }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(stats));
    const setDataset = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await fetchGenreStats(setDataset, '01.01.2024 &');

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/genre-stats?cutoffDate=01.01.2024%20%26`
    );
    expect(setDataset).toHaveBeenCalledWith(stats);
  });

  test('omits an empty cutoff date and rejects error responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchGenreStats(vi.fn(), '')).rejects.toThrow('Failed to fetch genre stats');
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/genre-stats`);
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchGenreStats(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch genre stats'
    );
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchGenreStats(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch genre stats'
    );
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchGenreStats(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch genre stats'
    );
  });

  test('propagates request errors', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(fetchGenreStats(vi.fn(), '01.01.2024')).rejects.toBe(error);
  });

  test('propagates request errors when cutoff date is empty', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(fetchGenreStats(vi.fn(), '')).rejects.toBe(error);
  });
});

describe('fetchTitleTypeCounts', () => {
  test('fetches title type counts with an optional start date', async () => {
    const counts = [{ type: 'Movie', count: 5 }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(counts));
    const setDataset = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await fetchTitleTypeCounts(setDataset, '01.01.2024 &');

    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/title-type-count?fromDate=01.01.2024%20%26`
    );
    expect(setDataset).toHaveBeenCalledWith(counts);
  });

  test('omits an empty start date and rejects error responses', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchTitleTypeCounts(vi.fn(), '')).rejects.toThrow(
      'Failed to fetch title type counts'
    );
    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/title-type-count`);
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchTitleTypeCounts(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch title type counts'
    );
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchTitleTypeCounts(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch title type counts'
    );
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchTitleTypeCounts(vi.fn(), '01.01.2024')).rejects.toThrow(
      'Failed to fetch title type counts'
    );
  });
});

describe('fetchYearlyAverage', () => {
  test('fetches yearly averages with an empty cutoff date by default', async () => {
    const averages = [{ year: 2024, average: 8.5 }];
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(averages));
    const setDataset = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await fetchYearlyAverage(setDataset);

    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/yearly-average?cutoffDate=`);
    expect(setDataset).toHaveBeenCalledWith(averages);
  });

  test('rejects with the response status when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));

    await expect(fetchYearlyAverage(vi.fn(), '01.01.2024')).rejects.toThrow(
      'HTTP error! status: 503'
    );
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(fetchYearlyAverage(vi.fn(), '01.01.2024')).rejects.toThrow(
      'HTTP error! status: 500'
    );
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchYearlyAverage(vi.fn(), '01.01.2024')).rejects.toThrow(
      'HTTP error! status: undefined'
    );
  });

  test('propagates request errors', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(fetchYearlyAverage(vi.fn(), '01.01.2024')).rejects.toBe(error);
  });

  test('propagates request errors when cutoff date is empty', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(fetchYearlyAverage(vi.fn(), '')).rejects.toBe(error);
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(fetchYearlyAverage(vi.fn(), '01.01.2024')).rejects.toThrow(
      'HTTP error! status: undefined'
    );
  });
});

describe('fillCountries', () => {
  test('starts the fill request and logs the server response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue('Updated 3 countries')
    });
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.stubGlobal('fetch', fetchMock);

    await fillCountries();

    expect(fetchMock).toHaveBeenCalledWith(`${API_BASE_URL}/fill-missing-countries`, {
      method: 'POST'
    });
    expect(log).toHaveBeenCalledWith('Starting to fill missing countries...');
    expect(log).toHaveBeenCalledWith('Updated 3 countries');
  });

  test('logs a success message when the server returns no message', async () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({ ok: true, text: vi.fn().mockResolvedValue('') })
    );

    await fillCountries();

    expect(log).toHaveBeenCalledWith('Countries filled successfully!');
  });

  test('rejects when the fill request fails', async () => {
    vi.spyOn(console, 'log').mockImplementation(() => {});
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));

    await expect(fillCountries()).rejects.toThrow('Request failed with status code 503');
  });
});

describe('stopFillCountries', () => {
  test('stops the fill request and returns the server response', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue('Stopped')
    });
    vi.stubGlobal('fetch', fetchMock);

    await expect(stopFillCountries()).resolves.toBe('Stopped');
    expect(fetchMock).toHaveBeenCalledWith(
      `${API_BASE_URL}/stop-filling-missing-countries`,
      { method: 'POST' }
    );
  });

  test('propagates request errors', async () => {
    const error = new Error('API unavailable');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(error));

    await expect(stopFillCountries()).rejects.toBe(error);
  });

  test('rejects when the server responds with an error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 503 }));

    await expect(stopFillCountries()).rejects.toThrow('Request failed with status code 503');
  });

  test('rejects when the server response is not ok', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));

    await expect(stopFillCountries()).rejects.toThrow('Request failed with status code 500');
  });

  test('rejects when the server response is not ok and has no status', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

    await expect(stopFillCountries()).rejects.toThrow('Request failed with status code undefined');
  });
});
