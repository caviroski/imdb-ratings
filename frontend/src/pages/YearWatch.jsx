import { useState, useEffect } from 'react';

import { BarChart } from '@mui/x-charts/BarChart';

import SelectDate from '../components/SelectDate';
import SnackbarMessage from '../components/SnackbarMessage';
import { fetchDates } from '../api/fetchDates';
import { fetchYearCount } from '../api/fetchYearCount';

export default function YearWatch() {
  const [date, setDate] = useState([]);
  const [dataset, setDataset] = useState([]);
  const [total, setTotal] = useState(0);
  const [snack, setSnack] = useState({ open: false, message: '' });

  useEffect(() => {
    const loadDates = async () => {
      let loadedDates = [];

      try {
        await fetchDates((dates) => {
          loadedDates = dates;
          setDate(dates);
        });
      } catch {
        setSnack({ open: true, message: 'Failed to load available dates.', color: '#e84118' });
        setDate([]);
        return;
      }

      if (loadedDates.length === 0) {
        setSnack({ open: true, message: 'No available dates found.', color: '#e84118' });
        return;
      }

      try {
        await fetchYearCount(setDataset, setTotal, '');
      } catch {
        setSnack({ open: true, message: 'Failed to load year statistics.', color: '#e84118' });
      }
    };
    loadDates();
  }, []);

  useEffect(() => {
    setOptions(date.map(d => ({ label: d, value: d })));
  }, [date]);

  const optionsBackend = date.map(d => ({
    label: d,
    value: d
  }));

  const [options, setOptions] = useState([...optionsBackend]);
  const [fromDate, setFromDate] = useState('');

  const handleChange = async (event) => {
    const selectedDate = event.target.value;
    setFromDate(selectedDate);

    if (!selectedDate) {
      setSnack({ open: true, message: 'Please select a date', color: '#e84118' });
      return;
    }

    if (!date.includes(selectedDate)) {
      setSnack({ open: true, message: 'Invalid date selected', color: '#e84118' });
      return;
    }

    try {
      await fetchYearCount(setDataset, setTotal, selectedDate);
    } catch {
      setSnack({ open: true, message: 'Failed to load year statistics.', color: '#e84118' });
      setDataset([]);
      setTotal(0);
    }
  };

  const handleCloseSnackbar = () => {
    setSnack({ ...snack, open: false });
  };

  return (
    <div>
      <p style={{ textAlign: 'center' }}>
        How many enteries are watched from every year shown in linear graph.
      </p>
      <p style={{ marginBottom: '50px', textAlign: 'center' }}>
        Total watched: { total } items
      </p>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-evenly',
          gap: '2rem',
        }}
      >
        <SelectDate
          value={fromDate}
          onChange={handleChange}
          label="Pick Date"
          options={options}
          inputProps={{ 'data-testid': 'select-date' }}
        />
      </div>

      <div
        style={{
          marginTop: '20px'
        }}
      >
        <BarChart
          dataset={dataset}
          xAxis={[{ 
            height: 40,
            scaleType: 'band',
            dataKey: 'year',
            tickLabelStyle: { angle: 90, fontSize: 12 },
            tickLabelInterval: () => true,
            valueFormatter: (v) => String(v)
          }]}
          yAxis={[{ position: 'none', min: 0, max: 300 }]}
          series={[{ dataKey: 'itemsNum', valueFormatter: (v) => String(v) }]}
          layout="vertical"
          height={350}
          onItemClick={(event, item) => {
            if (item?.dataIndex !== undefined) {
              const clickedYear = dataset[item.dataIndex]?.year;
              const url = `https://www.imdb.com/search/title/?release_date=${clickedYear}-01-01,${clickedYear}-12-31&my_ratings=restrict&count=250`;
              window.open(url, '_blank');
            }
          }}
        />
      </div>
      <SnackbarMessage
        open={snack.open}
        message={snack.message}
        onClose={handleCloseSnackbar}
        backgroundColor={snack.color}
        duration={snack.duration}
      />
    </div>
  )
}
