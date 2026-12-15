import { API_BASE_URL } from '../config/api';

export const fetchYearCount = async (setDataset, setTotal, fromDate = '') => {
  try {
    const response = await fetch(`${API_BASE_URL}/year-count?fromDate=${encodeURIComponent(fromDate)}`);
    if (!response.ok) {
      throw new Error('Failed to fetch year count');
    }

    const data = await response.json();
    setTotal(data.totalItems);
    setDataset(data.years);
  } catch (error) {
    console.error('Error fetching year count:', error);
    throw error;
  }
};
