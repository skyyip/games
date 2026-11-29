// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-43380140c3b7.js');self.addEventListener('install',()=>self.skipWaiting());