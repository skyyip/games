// Firebase Web App identifiers are public. Firestore Rules protect user data.
export const firebaseConfig = {
  apiKey: 'AIzaSyCCxzK8zG6_OhapJjZy7HN1oMBs4SqGZmI',
  authDomain: 'foucs-cells.firebaseapp.com',
  databaseURL: 'https://foucs-cells-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'foucs-cells',
  storageBucket: 'foucs-cells.firebasestorage.app',
  messagingSenderId: '905175377624',
  appId: '1:905175377624:web:b3fc32f2445d18b3d659ad'
};
export const firebaseReady = ['apiKey', 'authDomain', 'projectId', 'appId'].every(key => Boolean(firebaseConfig[key]));
