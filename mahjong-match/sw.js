// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3f6bd9cc9d98.js');self.addEventListener('install',()=>self.skipWaiting());