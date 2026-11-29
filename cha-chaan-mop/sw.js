// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-76f1d8f26e63.js');self.addEventListener('install',()=>self.skipWaiting());