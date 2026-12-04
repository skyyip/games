// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9275bdc6362c.js');self.addEventListener('install',()=>self.skipWaiting());