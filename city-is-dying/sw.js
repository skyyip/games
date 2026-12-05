// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b67fe6af7892.js');self.addEventListener('install',()=>self.skipWaiting());