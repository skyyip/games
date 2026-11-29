// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-36d1ae818411.js');self.addEventListener('install',()=>self.skipWaiting());