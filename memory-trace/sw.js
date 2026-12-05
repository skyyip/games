// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-4f7c0c5c1af6.js');self.addEventListener('install',()=>self.skipWaiting());