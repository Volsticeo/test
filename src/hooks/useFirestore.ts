import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  orderBy, 
  limit,
  where,
  DocumentData,
  QueryConstraint 
} from 'firebase/firestore';
import { db } from '../config/firebase';

export function useFirestore<T>(
  collectionName: string,
  constraints: QueryConstraint[] = []
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const q = query(collection(db, collectionName), ...constraints);
    
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const items: T[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          // Convert Firestore timestamps to Date objects
          const processedData = Object.keys(data).reduce((acc, key) => {
            const value = data[key];
            if (value && typeof value === 'object' && value.toDate) {
              acc[key] = value.toDate();
            } else {
              acc[key] = value;
            }
            return acc;
          }, {} as any);
          
          items.push({ id: doc.id, ...processedData } as T);
        });
        setData(items);
        setLoading(false);
      },
      (err) => {
        console.error('Firestore error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [collectionName, JSON.stringify(constraints)]);

  return { data, loading, error };
}