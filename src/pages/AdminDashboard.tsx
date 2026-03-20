import { useEffect, useState } from 'react';
import { collection, getDocs, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '@/firebase';
import { User } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface Feedback {
  id: string;
  userId: string;
  type: string;
  messageId?: string;
  content?: string;
  timestamp: number;
}

interface UserProfile {
  id: string;
  email: string;
  displayName: string;
  role?: 'admin' | 'user';
}

export function AdminDashboard({ user }: { user: User | null }) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [activeUsersCount, setActiveUsersCount] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.email !== 'nahatahiren@gmail.com') return;

    const unsubscribePresence = onSnapshot(collection(db, 'presence'), (snapshot) => {
      setActiveUsersCount(snapshot.size);
    });

    const fetchData = async () => {
      try {
        const usersSnapshot = await getDocs(collection(db, 'users'));
        const usersData = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as UserProfile[];
        setUsers(usersData);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'users');
      }

      try {
        const feedbackSnapshot = await getDocs(collection(db, 'feedback'));
        const feedbackData = feedbackSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Feedback[];
        setFeedback(feedbackData);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'feedback');
      }
    };

    fetchData();
    return () => unsubscribePresence();
  }, [user]);

  const toggleAdminStatus = async (userId: string, currentRole: string | undefined) => {
    try {
      const newRole = currentRole === 'admin' ? 'user' : 'admin';
      await updateDoc(doc(db, 'users', userId), { role: newRole });
      setUsers(users.map(u => u.id === userId ? { ...u, role: newRole as 'admin' | 'user' } : u));
    } catch (error) {
      console.error('Error updating role:', error);
      alert('Failed to update role');
    }
  };

  if (user?.email !== 'nahatahiren@gmail.com') {
    return <div className="p-8 text-white bg-black min-h-screen">Access Denied</div>;
  }

  return (
    <div className="p-8 text-white bg-black min-h-screen">
      <button 
        onClick={() => navigate('/')} 
        className="flex items-center gap-2 text-gray-400 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={20} /> Back to Chat
      </button>

      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#1e1f20] p-6 rounded-2xl border border-white/10">
          <h2 className="text-xl font-semibold mb-2">Total Users</h2>
          <p className="text-4xl font-bold text-blue-400">{users.length}</p>
        </div>
        <div className="bg-[#1e1f20] p-6 rounded-2xl border border-white/10">
          <h2 className="text-xl font-semibold mb-2">Active Users</h2>
          <p className="text-4xl font-bold text-green-400">{activeUsersCount}</p>
        </div>
        <div className="bg-[#1e1f20] p-6 rounded-2xl border border-white/10">
          <h2 className="text-xl font-semibold mb-2">Total Feedback</h2>
          <p className="text-4xl font-bold text-purple-400">{feedback.length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="bg-[#1e1f20] p-6 rounded-2xl border border-white/10">
          <h2 className="text-xl font-semibold mb-4">Users</h2>
          <div className="space-y-2">
            {users.map(u => (
              <div key={u.id} className="bg-[#131314] p-3 rounded-lg border border-white/5 text-sm flex justify-between items-center">
                <span>{u.displayName || 'No Name'} - <span className="text-gray-400">{u.email}</span></span>
                <button 
                  onClick={() => toggleAdminStatus(u.id, u.role)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold ${u.role === 'admin' ? 'bg-red-900 text-red-200' : 'bg-green-900 text-green-200'}`}
                >
                  {u.role === 'admin' ? 'Revoke Admin' : 'Make Admin'}
                </button>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-[#1e1f20] p-6 rounded-2xl border border-white/10">
          <h2 className="text-xl font-semibold mb-4">User Feedback</h2>
          <div className="space-y-4">
            {feedback.map(f => (
              <div key={f.id} className="bg-[#131314] p-4 rounded-lg border border-white/5">
                <div className="flex justify-between mb-2">
                  <span className="font-medium text-blue-300 capitalize">{f.type.replace('-', ' ')}</span>
                  <span className="text-sm text-gray-400">{new Date(f.timestamp).toLocaleString()}</span>
                </div>
                <p className="text-gray-300 text-sm">{f.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
