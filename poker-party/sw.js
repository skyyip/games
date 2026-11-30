// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-17baab78e49c.js');self.addEventListener('install',()=>self.skipWaiting());