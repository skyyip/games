// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9c6e11f556e4.js');self.addEventListener('install',()=>self.skipWaiting());