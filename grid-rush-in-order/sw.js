// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-af789733d83c.js');self.addEventListener('install',()=>self.skipWaiting());