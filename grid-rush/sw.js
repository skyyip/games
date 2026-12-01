// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-e5459015f6fe.js');self.addEventListener('install',()=>self.skipWaiting());