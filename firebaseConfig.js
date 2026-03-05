import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore'; // YENİ: Baza üçün import
// Firebase-dən kopyaladığın o konfiqurasiya obyektini aşağıdakı ilə əvəz et:
const firebaseConfig = {
    apiKey: "AIzaSyAAMOAWYx5VUdTAFV3oZnZ-cG_emD5JBS4",
    authDomain: "myaiapp-54c3f.firebaseapp.com",
    projectId: "myaiapp-54c3f",
    storageBucket: "myaiapp-54c3f.firebasestorage.app",
    messagingSenderId: "637028006191",
    appId: "1:637028006191:web:056d700e6567791df049da"
};

// Tətbiqi və Autentifikasiyanı başlat
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app); // YENİ: Bazanı koda çıxarırıq