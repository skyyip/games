// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1a1ca7ae8d80.js');self.addEventListener('install',()=>self.skipWaiting());