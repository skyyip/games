// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-9303e814852e.js');self.addEventListener('install',()=>self.skipWaiting());