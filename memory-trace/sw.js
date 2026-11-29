// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-2cdfef41a08c.js');self.addEventListener('install',()=>self.skipWaiting());