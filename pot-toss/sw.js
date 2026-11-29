// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f874e2fc8c49.js');self.addEventListener('install',()=>self.skipWaiting());