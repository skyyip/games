// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8bb8d0637b4c.js');self.addEventListener('install',()=>self.skipWaiting());