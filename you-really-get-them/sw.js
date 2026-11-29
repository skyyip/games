// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-663e73f00668.js');self.addEventListener('install',()=>self.skipWaiting());