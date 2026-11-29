// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1ff2c56ebb29.js');self.addEventListener('install',()=>self.skipWaiting());