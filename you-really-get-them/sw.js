// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-1c3c6463d9cc.js');self.addEventListener('install',()=>self.skipWaiting());