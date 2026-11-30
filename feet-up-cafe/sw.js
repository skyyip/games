// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-5a2f200260ec.js');self.addEventListener('install',()=>self.skipWaiting());