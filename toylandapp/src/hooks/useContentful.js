import { useEffect, useState } from 'react';
import { createClient } from 'contentful';

const client = createClient({
  accessToken: import.meta.env.VITE_CONTENTFUL_ACCESS_TOKEN,
  space: import.meta.env.VITE_CONTENTFUL_SPACE_ID,
});

/**
 * Hook para traer entries de Contentful con tipado seguro
 * @param contentType - El ID del content type en Contentful
 * @param shouldReverse - Si se debe invertir el orden de los entries (por defecto true)
 */
export function useContentful(
  contentType,
  shouldReverse = true,
) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const entries = await client.getEntries({
          content_type: contentType,
        });
console.log('Fetched Entries:', entries);
        let allFields = entries?.items?.map((item) => ({
          ...item.fields,
          id: item.sys.id, // Agregar el ID de Contentful
          sys: item.sys     // Mantener el sys completo por compatibilidad
        })) ?? [];
        if (shouldReverse) {
          allFields = allFields.reverse();
        }
        setData(allFields);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [contentType, shouldReverse]);

  return { data, error, loading };
}