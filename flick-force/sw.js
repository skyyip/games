// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1d2902a6b00d.js');self.addEventListener('install',()=>self.skipWaiting());