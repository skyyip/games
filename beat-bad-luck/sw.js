// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-32ead2be161b.js');self.addEventListener('install',()=>self.skipWaiting());