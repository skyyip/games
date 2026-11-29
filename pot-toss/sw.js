// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-530415b3b666.js');self.addEventListener('install',()=>self.skipWaiting());