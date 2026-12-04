// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7d9960cad76d.js');self.addEventListener('install',()=>self.skipWaiting());