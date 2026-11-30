// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1544a80bc46e.js');self.addEventListener('install',()=>self.skipWaiting());