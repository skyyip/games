// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-abe5e189983a.js');self.addEventListener('install',()=>self.skipWaiting());