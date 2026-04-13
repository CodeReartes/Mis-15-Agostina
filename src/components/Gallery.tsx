import { useState, useEffect, useRef } from 'react';
import { collection, onSnapshot, addDoc, serverTimestamp, query, orderBy, deleteDoc, doc, limit } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { motion } from 'motion/react';
import Masonry from 'react-masonry-css';
import { Camera, Upload, Trash2, Plus } from 'lucide-react';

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

interface Photo {
  id: string;
  url: string;
  authorName: string;
  authorUid: string;
  createdAt: any;
}

export function Gallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [photoLimit, setPhotoLimit] = useState(15);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'photos'), orderBy('createdAt', 'desc'), limit(photoLimit));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newPhotos = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Photo[];
      setPhotos(newPhotos);
    }, (error) => {
      console.error("Error fetching photos:", error);
      handleFirestoreError(error, OperationType.LIST, 'photos');
    });

    return () => unsubscribe();
  }, []);

  const handleSavePhoto = async (dataUrl: string) => {
    if (!auth.currentUser) {
      setErrorMsg("Debes iniciar sesión para compartir una foto.");
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }
    try {
      await addDoc(collection(db, 'photos'), {
        url: dataUrl,
        authorName: auth.currentUser.displayName || 'Invitado',
        authorUid: auth.currentUser.uid,
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error("Error saving photo:", error);
      setErrorMsg("Hubo un error al guardar la foto.");
      setTimeout(() => setErrorMsg(null), 3000);
      handleFirestoreError(error, OperationType.CREATE, 'photos');
    }
  };

  const handleDeletePhoto = async (photoId: string, authorUid: string) => {
    if (!auth.currentUser || auth.currentUser.uid !== authorUid) return;
    try {
      await deleteDoc(doc(db, 'photos', photoId));
    } catch (error) {
      console.error("Error deleting photo:", error);
      handleFirestoreError(error, OperationType.DELETE, `photos/${photoId}`);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!auth.currentUser) {
      setErrorMsg("Debes iniciar sesión para subir una foto.");
      setTimeout(() => setErrorMsg(null), 3000);
      return;
    }

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Resize to ensure it fits in Firestore document limit (1MB)
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        const MAX_HEIGHT = 800;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        handleSavePhoto(dataUrl).finally(() => setIsUploading(false));
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const breakpointColumnsObj = {
    default: 3,
    1100: 3,
    700: 2,
    500: 1
  };

  return (
    <section id="gallery" className="relative z-10 py-24 px-4 max-w-7xl mx-auto">
      <div className="text-center mb-16">
        <h2 className="font-serif text-4xl md:text-5xl text-white mb-4">Galería de fotos</h2>
        <p className="font-sans text-gray-400">Todos los momentos compartidos de la fiesta</p>
      </div>

      <div className="flex flex-col sm:flex-row justify-center gap-4 mb-8">
        <input 
          type="file" 
          accept="image/*" 
          className="hidden" 
          ref={fileInputRef}
          onChange={handleFileUpload}
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading}
          className="flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 text-white font-sans transition-colors"
        >
          <Upload size={20} />
          {isUploading ? 'Subiendo...' : 'Subir foto'}
        </button>
      </div>

      {errorMsg && (
        <div className="text-center mb-8">
          <span className="bg-rose-500/20 text-rose-300 px-4 py-2 rounded-full font-sans text-sm border border-rose-500/30">
            {errorMsg}
          </span>
        </div>
      )}

      {photos.length === 0 ? (
        <div className="text-center py-20 glass-panel rounded-3xl">
          <Camera className="mx-auto text-gray-500 mb-4" size={48} />
          <h3 className="text-xl text-white font-serif mb-2">Todavía no hay fotos</h3>
          <p className="text-gray-400 font-sans">Sé el primero en subir una foto de la fiesta</p>
        </div>
      ) : (
        <Masonry
          breakpointCols={breakpointColumnsObj}
          className="masonry-grid"
          columnClassName="masonry-grid_column"
        >
          {photos.map((photo, i) => (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              key={photo.id}
              className="mb-4 relative group rounded-2xl overflow-hidden"
            >
              <img src={photo.url} alt="Momento de la fiesta" className="w-full h-auto object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-4 flex items-end justify-between opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-300">
                <p className="text-white font-sans text-sm font-medium">Subido por {photo.authorName}</p>
                {auth.currentUser?.uid === photo.authorUid && (
                  <button 
                    onClick={() => handleDeletePhoto(photo.id, photo.authorUid)}
                    className="text-rose-400 hover:text-rose-300 transition-colors bg-black/50 p-2 rounded-full backdrop-blur-sm"
                    title="Eliminar foto"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </Masonry>
      )}

      {photos.length >= photoLimit && (
        <div className="mt-12 flex justify-center">
          <button
            onClick={() => setPhotoLimit(prev => prev + 15)}
            className="flex items-center gap-2 px-8 py-3 rounded-full bg-transparent border border-gold-400/30 hover:border-gold-400 text-gold-300 transition-colors font-sans uppercase tracking-widest text-sm"
          >
            <Plus size={18} />
            Cargar más fotos
          </button>
        </div>
      )}
    </section>
  );
}
