// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9f67d5f4191c.js');self.addEventListener('install',()=>self.skipWaiting());