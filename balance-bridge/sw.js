// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-f8cc867a6c95.js');self.addEventListener('install',()=>self.skipWaiting());