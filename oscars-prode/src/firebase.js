import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
  apiKey: "AIzaSyC78pqlNJ3tfRzUuLokNBZhL6U0J8CgZfM",
  authDomain: "oscars-prode.firebaseapp.com",
  databaseURL: "https://oscars-prode-default-rtdb.firebaseio.com",
  projectId: "oscars-prode",
  storageBucket: "oscars-prode.firebasestorage.app",
  messagingSenderId: "686532864203",
  appId: "1:686532864203:web:15d7ba8df2d880677c134e"
};

const app = initializeApp(firebaseConfig);
export const db = getDatabase(app);
