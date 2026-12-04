// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-89a29bcb1ae8.js');self.addEventListener('install',()=>self.skipWaiting());