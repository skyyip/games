// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2ca324976d82.js');self.addEventListener('install',()=>self.skipWaiting());