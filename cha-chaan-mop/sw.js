// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9f5c574a8298.js');self.addEventListener('install',()=>self.skipWaiting());