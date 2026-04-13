import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, serverTimestamp, query, orderBy, deleteDoc, updateDoc, doc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion } from 'motion/react';
import { MessageSquareHeart, Send, Trash2, Pencil, X, Check } from 'lucide-react';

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
    email: string | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email || undefined,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId || undefined,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface Message {
  id: string;
  text: string;
  authorName: string;
  authorUid: string;
  createdAt: any;
}

export function Messages() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newMsgs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Message[];
      setMessages(newMsgs);
    }, (error) => {
      console.error("Error fetching messages:", error);
      handleFirestoreError(error, OperationType.LIST, 'messages');
    });

    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    
    if (!auth.currentUser) {
      setErrorMsg("Debes iniciar sesión para dejar un mensaje.");
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'messages'), {
        text: newMessage.trim(),
        authorName: auth.currentUser.displayName || 'Invitado',
        authorUid: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
      setNewMessage('');
    } catch (error) {
      console.error("Error saving message:", error);
      setErrorMsg("Hubo un error al guardar el mensaje.");
      setTimeout(() => setErrorMsg(null), 3000);
      handleFirestoreError(error, OperationType.CREATE, 'messages');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, authorUid: string) => {
    if (!auth.currentUser || auth.currentUser.uid !== authorUid) return;
    
    try {
      await deleteDoc(doc(db, 'messages', id));
    } catch (error) {
      console.error("Error deleting message:", error);
      handleFirestoreError(error, OperationType.DELETE, `messages/${id}`);
    }
  };

  const startEdit = (msg: Message) => {
    setEditingId(msg.id);
    setEditText(msg.text);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditText('');
  };

  const saveEdit = async (id: string, authorUid: string) => {
    if (!auth.currentUser || auth.currentUser.uid !== authorUid) return;
    if (!editText.trim()) return;

    try {
      await updateDoc(doc(db, 'messages', id), {
        text: editText.trim()
      });
      setEditingId(null);
      setEditText('');
    } catch (error) {
      console.error("Error updating message:", error);
      handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
    }
  };

  return (
    <section id="messages" className="relative z-10 py-24 px-4 max-w-4xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="font-serif text-4xl md:text-5xl text-white mb-4">Dejale un mensaje</h2>
        <p className="font-sans text-gray-400">Escribile unas palabras a Agostina en su día</p>
      </div>

      {errorMsg && (
        <div className="text-center mb-8">
          <span className="bg-rose-500/20 text-rose-300 px-4 py-2 rounded-full font-sans text-sm border border-rose-500/30">
            {errorMsg}
          </span>
        </div>
      )}

      <div className="glass-panel rounded-3xl p-6 md:p-10 mb-16">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Escribe tu mensaje aquí..."
              className="w-full bg-galactic-800/50 border border-gold-400/20 rounded-2xl p-6 text-white placeholder-gray-500 focus:outline-none focus:border-gold-400/50 transition-colors resize-none h-32 font-sans"
              maxLength={1000}
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting || !newMessage.trim()}
              className="flex items-center gap-2 px-8 py-3 rounded-full bg-gold-500 hover:bg-gold-400 text-galactic-900 font-bold font-sans uppercase tracking-widest transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send size={18} />
              {isSubmitting ? 'Enviando...' : 'Enviar mensaje'}
            </button>
          </div>
        </form>
      </div>

      <div className="space-y-6">
        {messages.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquareHeart className="mx-auto text-gray-500 mb-4" size={48} />
            <h3 className="text-xl text-white font-serif mb-2">Sin mensajes todavía</h3>
            <p className="text-gray-400 font-sans">Sé el primero en dejarle un mensaje</p>
          </div>
        ) : (
          messages.map((msg, i) => (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              key={msg.id}
              className="glass-panel rounded-2xl p-6 border-l-4 border-l-gold-400/50 relative group"
            >
              {editingId === msg.id ? (
                <div className="flex flex-col gap-3">
                  <textarea
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    className="w-full bg-galactic-900/50 border border-gold-400/30 rounded-xl p-3 text-white focus:outline-none focus:border-gold-400 transition-colors resize-none h-24 font-sans text-sm"
                    maxLength={1000}
                  />
                  <div className="flex justify-end gap-2">
                    <button onClick={cancelEdit} className="p-2 text-gray-400 hover:text-white transition-colors rounded-lg bg-white/5">
                      <X size={16} />
                    </button>
                    <button onClick={() => saveEdit(msg.id, msg.authorUid)} className="p-2 text-emerald-400 hover:text-emerald-300 transition-colors rounded-lg bg-emerald-400/10">
                      <Check size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-white font-sans text-lg mb-4 leading-relaxed pr-12">"{msg.text}"</p>
                  <p className="text-gold-300 font-sans text-sm font-semibold uppercase tracking-wider">
                    — {msg.authorName}
                  </p>
                  
                  {auth.currentUser?.uid === msg.authorUid && (
                    <div className="absolute top-4 right-4 flex gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button 
                        onClick={() => startEdit(msg)}
                        className="text-gray-400 hover:text-gold-300 transition-colors p-2 bg-black/20 rounded-full"
                        title="Editar mensaje"
                      >
                        <Pencil size={14} />
                      </button>
                      <button 
                        onClick={() => handleDelete(msg.id, msg.authorUid)}
                        className="text-gray-400 hover:text-rose-400 transition-colors p-2 bg-black/20 rounded-full"
                        title="Eliminar mensaje"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </>
              )}
            </motion.div>
          ))
        )}
      </div>
    </section>
  );
}
