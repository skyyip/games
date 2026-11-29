// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-302bf6d9f208.js');self.addEventListener('install',()=>self.skipWaiting());