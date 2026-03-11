import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {
  collection, query, orderBy, onSnapshot,
  addDoc, serverTimestamp, doc, updateDoc,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuth } from './AuthContext';
import { Submission, SubmissionStatus } from '../types';

// ── Types ──────────────────────────────────────────────────────
interface SubmissionsContextType {
  submissions: Submission[];
  loading:     boolean;
  addSubmission: (data: Omit<Submission, 'id' | 'createdAt' | 'status'>) => Promise<void>;
}

const SubmissionsContext = createContext<SubmissionsContextType>({
  submissions:   [],
  loading:       true,
  addSubmission: async () => {},
});
export const useSubmissions = () => useContext(SubmissionsContext);

// ── Provider ───────────────────────────────────────────────────
export function SubmissionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [loading, setLoading]         = useState(true);

  useEffect(() => {
    if (!user) {
      setSubmissions([]);
      setLoading(false);
      return;
    }

    // Real-time listener on this user's submissions sub-collection
    const colRef = collection(db, 'users', user.uid, 'submissions');
    const q      = query(colRef, orderBy('createdAt', 'desc'));

    const unsub = onSnapshot(q, (snap) => {
      const docs: Submission[] = snap.docs.map(d => ({
        id:             d.id,
        description:    d.data().description,
        hours:          d.data().hours,
        orgType:        d.data().orgType,
        supervisorName: d.data().supervisorName,
        supervisorEmail:d.data().supervisorEmail,
        district:       d.data().district,
        status:         d.data().status as SubmissionStatus,
        createdAt:      d.data().createdAt?.toDate?.() ?? new Date(),
      }));
      setSubmissions(docs);
      setLoading(false);
    }, (err) => {
      console.error('SubmissionsContext: Firestore error', err);
      setLoading(false);
    });

    return unsub; // Unsubscribe when user changes or unmount
  }, [user?.uid]);

  const addSubmission = async (data: Omit<Submission, 'id' | 'createdAt' | 'status'>) => {
    if (!user) throw new Error('Not signed in');
    const colRef = collection(db, 'users', user.uid, 'submissions');
    await addDoc(colRef, {
      ...data,
      status:    'pending' as SubmissionStatus,
      createdAt: serverTimestamp(),
      // This will trigger the Cloud Function to email the supervisor
      supervisorNotified: false,
    });
  };

  return (
    <SubmissionsContext.Provider value={{ submissions, loading, addSubmission }}>
      {children}
    </SubmissionsContext.Provider>
  );
}
