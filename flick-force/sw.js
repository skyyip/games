// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-66ca4d382d06.js');self.addEventListener('install',()=>self.skipWaiting());