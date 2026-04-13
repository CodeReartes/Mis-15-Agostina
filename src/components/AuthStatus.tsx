import { useState, useEffect } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { LogIn, LogOut } from 'lucide-react';

export function AuthStatus() {
  const [user, setUser] = useState(auth.currentUser);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Login error:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50">
      {user ? (
        <div className="flex items-center gap-4 glass-panel px-4 py-2 rounded-full">
          <div className="flex items-center gap-2">
            {user.photoURL && (
              <img src={user.photoURL} alt="Profile" className="w-6 h-6 rounded-full" />
            )}
            <span className="text-white text-sm font-sans hidden sm:inline-block">
              {user.displayName?.split(' ')[0]}
            </span>
          </div>
          <button 
            onClick={handleLogout}
            className="text-gray-400 hover:text-white transition-colors"
            title="Cerrar sesión"
          >
            <LogOut size={18} />
          </button>
        </div>
      ) : (
        <button
          onClick={handleLogin}
          className="flex items-center gap-2 glass-panel px-4 py-2 rounded-full text-white hover:bg-white/10 transition-colors font-sans text-sm"
        >
          <LogIn size={18} />
          <span className="hidden sm:inline-block">Iniciar sesión</span>
        </button>
      )}
    </div>
  );
}
