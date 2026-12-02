// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-8bf4855802eb.js');self.addEventListener('install',()=>self.skipWaiting());