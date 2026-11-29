// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-b4556b0a1fde.js');self.addEventListener('install',()=>self.skipWaiting());