import { useEffect, useState } from 'react';

import { ResponsiveChoropleth } from '@nivo/geo';

import worldFeatures from '../data/world_countries.json';
import { fetchCountryCounts } from '../api/fetchCountryCounts';

export const countryMapping = {
    'United States': 'USA',
    'United Kingdom': 'GBR',
    'Japan': 'JPN',
    'Australia': 'AUS',
    'South Africa': 'ZAF',
    'India': 'IND',
    'Mexico': 'MEX',
    'Sweden': 'SWE',
    'Germany': 'DEU',
    'France': 'FRA',
    'Canada': 'CAN',
    'Poland': 'POL',
    'Italy': 'ITA',
    'North Macedonia': 'MKD',
    'Spain': 'ESP',
    'New Zealand': 'NZL',
    'Austria': 'AUT',
    'Denmark': 'DNK',
    'Chile': 'CHL',
    'Finland': 'FIN',
    'South Korea': 'KOR',
    'Ireland': 'IRL',
    'Russia': 'RUS',
    'Lebanon': 'LBN',
    'Romania': 'ROU',
    'Serbia': 'SRB',
    'Norway': 'NOR',
    'Greece': 'GRC',
    'Slovenia': 'SVN',
    'Jamaica': 'JAM',
    'Bosnia and Herzegovina': 'BIH',
    'Argentina': 'ARG',
    'Pakistan': 'PAK',
    'Israel': 'ISR',
    'Iran': 'IRN',
    'Iceland': 'ISL',
    'Netherlands': 'NLD',
    'Thailand': 'THA',
    'Belgium': 'BEL',
    'Luxembourg': 'LUX',
    'Czech Republic': 'CZE',
    'Brazil': 'BRA',
    'Croatia': 'HRV',
    'Switzerland': 'CHE',
    // Historical countries mapped to their modern equivalents
    'West Germany': 'DEU',
    'Soviet Union': 'RUS',
    'Yugoslavia': 'SRB',
    'Socialist Federal Republic of Yugoslavia': 'SRB',
    'Federal Republic of Yugoslavia': 'SRB',
    'German Reich': 'DEU',
    'Socialist Republic of Macedonia': 'MKD',
    "People's Republic of China": 'CHN',
    'Hong Kong': 'CHN'
  };

export default function WorldMap() {
  const [data, setData] = useState([]);

  useEffect(() => {
    let isMounted = true;

    fetchCountryCounts()
      .then((arr) => {
        if (!isMounted) {
          return;
        }

        if (!Array.isArray(arr)) {
          setData([]);
          return;
        }

        const totalsByCountry = new Map();

        arr.forEach((item) => {
          if (!item || typeof item.country !== 'string' || !item.country.trim()) {
            return;
          }

          const value = Number(item.count);
          if (!Number.isFinite(value) || value < 0) {
            return;
          }

          const id = countryMapping[item.country] || item.country;
          totalsByCountry.set(id, (totalsByCountry.get(id) || 0) + value);
        });

        setData(
          Array.from(totalsByCountry, ([id, value]) => ({ id, value }))
        );
      })
      .catch((error) => {
        if (isMounted) {
          console.error(error);
          setData([]);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const maxValue = data.reduce((maximum, item) => Math.max(maximum, item.value), 0);

  return (
    <div style={{ height: '600px', width: '100%' }} data-testid="world-map">
      <ResponsiveChoropleth
        data={data}
        features={worldFeatures.features}
        margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
        domain={[0, Math.max(maxValue, 1)]}
        unknownColor="#fff"
        label="properties.name"
        projectionScale={150}
        projectionTranslation={[0.5, 0.5]}
        projectionRotation={[0, 0, 0]}
        colors="blues"
        borderWidth={1.5}
        borderColor="#333"
      />
    </div>
  );
}
