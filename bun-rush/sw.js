// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-23e9a29b6c9e.js');self.addEventListener('install',()=>self.skipWaiting());