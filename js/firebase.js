// js/firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyB8xBQlYFBeCIQ5Hhbh4bzxc2k5nuh27v4",
  authDomain: "ayla-corretora.firebaseapp.com",
  projectId: "ayla-corretora",
  storageBucket: "ayla-corretora.appspot.com", // 👈 certo
  messagingSenderId: "832339542365",
  appId: "1:832339542365:web:b07e1ec2961c3f429fa8b4"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Exporta os serviços
export const db = getFirestore(app);
export const auth = getAuth(app);

