// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-3cbf5f6f1b90.js');self.addEventListener('install',()=>self.skipWaiting());