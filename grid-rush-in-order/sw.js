// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-7b12431f598d.js');self.addEventListener('install',()=>self.skipWaiting());