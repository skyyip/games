// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-d7f7088b0b75.js');self.addEventListener('install',()=>self.skipWaiting());