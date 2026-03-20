import { useState } from 'react';
import { X, Send } from 'lucide-react';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '@/firebase';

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

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  messageId?: string;
  type: 'thumbs-up' | 'thumbs-down' | 'feature-request';
}

export function FeedbackModal({ isOpen, onClose, messageId, type }: FeedbackModalProps) {
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!auth.currentUser) return;
    setIsSubmitting(true);
    const feedbackData = {
      userId: auth.currentUser.uid,
      type,
      ...(messageId && { messageId }),
      content,
      timestamp: Date.now()
    };
    console.log('Submitting feedback:', feedbackData);
    try {
      await addDoc(collection(db, 'feedback'), feedbackData);
      onClose();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'feedback');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-[#1e1f20] p-6 rounded-2xl w-full max-w-md border border-white/10">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-white">
            {type === 'feature-request' ? 'Feature Request' : 'Provide Feedback'}
          </h2>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder={type === 'feature-request' ? 'Describe the feature you would like to see...' : 'Tell us more about your experience...'}
          className="w-full h-32 bg-[#131314] text-white rounded-lg p-3 mb-4 border border-white/10 focus:border-blue-500 outline-none"
        />
        <button
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          {isSubmitting ? 'Submitting...' : 'Submit'} <Send size={16} />
        </button>
      </div>
    </div>
  );
}
