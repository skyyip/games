// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-868e50a0a3c1.js');self.addEventListener('install',()=>self.skipWaiting());