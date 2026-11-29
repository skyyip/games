// Upgrade bridge for previously installed service workers. Application assets use content hashes.
importScripts('./sw-55a209f3a4ff.js');self.addEventListener('install',()=>self.skipWaiting());