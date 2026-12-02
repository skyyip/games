// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9711bbecd1b2.js');self.addEventListener('install',()=>self.skipWaiting());