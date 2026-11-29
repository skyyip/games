// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-41503de32b5d.js');self.addEventListener('install',()=>self.skipWaiting());